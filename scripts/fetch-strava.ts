// Fetches the last N days of running from Strava and writes src/data/strava.json.
// Run: node scripts/fetch-strava.ts   (Node 24+ runs .ts directly; no dependencies)
//
// Env (CI or host secrets, never committed): STRAVA_CLIENT_ID, STRAVA_CLIENT_SECRET, STRAVA_REFRESH_TOKEN.
// Optional STRAVA_TOKEN_OUT: a file path; if Strava rotates the refresh token, the new one is written
// there (never printed) so CI can save it back to its secrets.
//
// Any failure exits non-zero before writing, so the committed file stays the last good snapshot.
// Privacy (docs/HANDOVER.md): only aggregates and race names are kept: no maps, polylines,
// start locations or activity ids.
import { readFile, writeFile, rename } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const DATA = fileURLToPath(new URL('../src/data/strava.json', import.meta.url));
const CONFIG = fileURLToPath(new URL('../src/data/strava-config.json', import.meta.url));
const API = 'https://www.strava.com/api/v3';
const RUN_TYPES = new Set(['Run', 'TrailRun', 'VirtualRun']);
const DAY = 86_400_000;

type Summary = {
  id: number;
  name: string;
  sport_type?: string;
  type?: string;
  distance: number; // metres
  moving_time: number; // seconds
  start_date: string; // UTC
  start_date_local: string; // local wall time, suffixed Z by Strava
  workout_type?: number | null; // 1 = race (runs)
};
type BestEffort = { name: string; elapsed_time: number; start_date_local: string };
type Pr = { distance: string; sec: number; date: string };

function env(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing ${name}`);
  return v;
}

async function strava<T>(path: string, token: string): Promise<T> {
  const res = await fetch(`${API}${path}`, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) throw new Error(`GET ${path.split('?')[0]} → ${res.status} ${res.statusText}`);
  return (await res.json()) as T;
}

async function accessToken(): Promise<string> {
  const res = await fetch('https://www.strava.com/oauth/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: env('STRAVA_CLIENT_ID'),
      client_secret: env('STRAVA_CLIENT_SECRET'),
      grant_type: 'refresh_token',
      refresh_token: env('STRAVA_REFRESH_TOKEN'),
    }),
  });
  if (!res.ok) throw new Error(`Token refresh → ${res.status} ${res.statusText}`);
  const body = (await res.json()) as { access_token: string; refresh_token: string };
  if (body.refresh_token && body.refresh_token !== process.env.STRAVA_REFRESH_TOKEN) {
    const out = process.env.STRAVA_TOKEN_OUT;
    if (out) {
      await writeFile(out, body.refresh_token, { mode: 0o600 });
      console.log('Strava rotated the refresh token; wrote it to STRAVA_TOKEN_OUT.');
    } else {
      console.warn('Strava rotated the refresh token, but STRAVA_TOKEN_OUT is not set: update the secret by hand.');
    }
  }
  return body.access_token;
}

const isoDay = (d: Date) => d.toISOString().slice(0, 10);
const round = (n: number, dp: number) => Math.round(n * 10 ** dp) / 10 ** dp;

/** Monday (as YYYY-MM-DD) of the week containing a YYYY-MM-DD date. */
function monday(day: string): string {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return isoDay(d);
}

async function main() {
  const config = JSON.parse(await readFile(CONFIG, 'utf8')) as {
    windowDays: number;
    trackedEfforts: string[];
    raceNames: string[];
  };
  const previous = JSON.parse(await readFile(DATA, 'utf8')) as { prs: Pr[]; checkedUntil: string };

  const token = await accessToken();
  const now = new Date();
  const from = new Date(now.getTime() - config.windowDays * DAY);
  const after = Math.floor(from.getTime() / 1000);

  const all: Summary[] = [];
  for (let page = 1; ; page++) {
    const batch = await strava<Summary[]>(`/athlete/activities?after=${after}&per_page=200&page=${page}`, token);
    all.push(...batch);
    if (batch.length < 200) break;
  }
  const runs = all.filter((a) => RUN_TYPES.has(a.sport_type ?? a.type ?? ''));

  // Totals
  const totalM = runs.reduce((s, r) => s + r.distance, 0);
  const totals = {
    km: round(totalM / 1000, 1),
    runs: runs.length,
    movingSec: runs.reduce((s, r) => s + r.moving_time, 0),
    longestKm: round(Math.max(0, ...runs.map((r) => r.distance)) / 1000, 2),
  };

  // Weekly buckets, Monday weeks, by local start date; every week in range, empty ones as 0.
  const byWeek = new Map<string, number>();
  for (const r of runs) {
    const w = monday(r.start_date_local.slice(0, 10));
    byWeek.set(w, (byWeek.get(w) ?? 0) + r.distance);
  }
  const weeks: { start: string; km: number }[] = [];
  const last = monday(isoDay(now));
  for (let w = monday(isoDay(from)); w <= last; w = isoDay(new Date(Date.parse(`${w}T00:00:00Z`) + 7 * DAY))) {
    weeks.push({ start: w, km: round((byWeek.get(w) ?? 0) / 1000, 1) });
  }

  // PRs: read best efforts only from activities newer than the last check, keep the fastest ever.
  const tracked = new Set(config.trackedEfforts.map((n) => n.toLowerCase()));
  const prs = new Map(previous.prs.map((p) => [p.distance.toLowerCase(), p]));
  let checkedUntil = previous.checkedUntil;
  const fresh = runs.filter((r) => r.start_date > previous.checkedUntil).sort((a, b) => a.start_date.localeCompare(b.start_date));
  for (const r of fresh) {
    const detail = await strava<{ best_efforts?: BestEffort[] }>(`/activities/${r.id}?include_all_efforts=false`, token);
    for (const e of detail.best_efforts ?? []) {
      const key = e.name.toLowerCase();
      if (!tracked.has(key)) continue;
      const cur = prs.get(key);
      if (!cur || e.elapsed_time < cur.sec) {
        prs.set(key, { distance: key, sec: e.elapsed_time, date: e.start_date_local.slice(0, 10) });
      }
    }
    checkedUntil = r.start_date;
  }

  // Races: tagged as a race on Strava, or named in strava-config.json.
  const raceNames = new Set(config.raceNames.map((n) => n.toLowerCase()));
  const races = runs
    .filter((r) => r.workout_type === 1 || raceNames.has(r.name.trim().toLowerCase()))
    .map((r) => ({
      date: r.start_date_local.slice(0, 10),
      name: r.name.trim(),
      km: round(r.distance / 1000, 2),
      paceSec: Math.round(r.moving_time / (r.distance / 1000)),
    }))
    .sort((a, b) => b.date.localeCompare(a.date));

  const out = {
    syncedAt: now.toISOString(),
    range: { from: isoDay(from), to: isoDay(now) },
    checkedUntil,
    totals,
    weeks,
    prs: config.trackedEfforts.map((n) => prs.get(n.toLowerCase())).filter(Boolean),
    races,
  };
  const tmp = `${DATA}.tmp`;
  await writeFile(tmp, JSON.stringify(out, null, 2) + '\n');
  await rename(tmp, DATA);
  console.log(`Strava: ${totals.runs} runs, ${totals.km} km, ${fresh.length} new activities checked for PRs.`);
}

main().catch((err) => {
  console.error(`fetch-strava failed: ${err instanceof Error ? err.message : err}`);
  console.error('src/data/strava.json was not changed.');
  process.exit(1);
});
