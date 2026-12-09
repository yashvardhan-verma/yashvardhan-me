// Running stats from Strava (src/data/strava.json, written by scripts/fetch-strava.ts)
// plus self-logged figures (src/data/manual-stats.json). See docs/HANDOVER.md "Strava running stats".
// Both files are validated here, so a malformed sync fails the build instead of rendering nonsense.
import { z } from 'astro/zod';
import stravaRaw from '../data/strava.json';
import manualRaw from '../data/manual-stats.json';
import config from '../data/strava-config.json';

const isoDay = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

const Strava = z.object({
  syncedAt: z.string(),
  range: z.object({ from: isoDay, to: isoDay }),
  checkedUntil: z.string(),
  totals: z.object({ km: z.number(), runs: z.number().int(), movingSec: z.number(), longestKm: z.number() }),
  weeks: z.array(z.object({ start: isoDay, km: z.number() })),
  prs: z.array(z.object({ distance: z.string(), sec: z.number(), date: isoDay })),
  races: z.array(z.object({ date: isoDay, name: z.string(), km: z.number(), paceSec: z.number() })),
});

const Manual = z.object({
  swim: z.object({ pr: z.object({ distanceM: z.number(), stroke: z.string(), sec: z.number() }) }),
});

export const strava = Strava.parse(stravaRaw);
export const manual = Manual.parse(manualRaw);
export const stravaProfile = `https://www.strava.com/athletes/${config.athleteId}`;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const day = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return { y, m: MONTHS[m - 1], d };
};
/** "7 Sep" */
export const shortDay = (iso: string) => `${day(iso).d} ${day(iso).m}`;
/** "2 Oct 2026" */
export const longDay = (iso: string) => `${day(iso).d} ${day(iso).m} ${day(iso).y}`;

/** "9 Sep – 9 Dec 2026" (year on both ends only when they differ). */
export function rangeLabel(from: string, to: string) {
  const a = day(from);
  const b = day(to);
  return a.y === b.y ? `${a.d} ${a.m} – ${b.d} ${b.m} ${b.y}` : `${a.d} ${a.m} ${a.y} – ${b.d} ${b.m} ${b.y}`;
}

/** 502 → "8:22", 3566 → "59:26", 4000 → "1:06:40" */
export function clock(sec: number) {
  const s = Math.round(sec);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${r}` : `${m}:${r}`;
}

/** 48960 → "13h 36m" */
export function duration(sec: number) {
  const h = Math.floor(sec / 3600);
  const m = Math.round((sec % 3600) / 60);
  return h ? `${h}h ${m}m` : `${m}m`;
}

/** Trims trailing zeros: 129.9 → "129.9", 12.52 → "12.52", 28 → "28". */
export const km = (n: number) => String(Math.round(n * 100) / 100);

const t = strava.totals;
/** Computed, not a Strava figure: total moving time ÷ total distance. */
export const avgPaceSec = t.km > 0 ? t.movingSec / t.km : 0;

const PR_LABEL: Record<string, string> = { '1 mile': '1 mile', '5k': '5K', '10k': '10K' };
export const prs = config.trackedEfforts
  .map((name) => strava.prs.find((p) => p.distance === name))
  .filter((p): p is NonNullable<typeof p> => !!p)
  .map((p) => ({ label: PR_LABEL[p.distance] ?? p.distance, value: clock(p.sec), date: p.date }));

const tenK = strava.prs.find((p) => p.distance === '10k');
const swim = manual.swim.pr;
/** "25 m free" — the short label used in stat lists. */
export const swimLabel = `${swim.distanceM} m ${swim.stroke === 'freestyle' ? 'free' : swim.stroke}`;
export const swimValue = `${swim.sec} s`;

/** Stats for the Running and Swimming cards on Home ("Beyond engineering"). */
export const liveStats = {
  running: [
    { k: '3 months', v: `${km(t.km)} km` },
    ...(tenK ? [{ k: '10K PR', v: clock(tenK.sec) }] : []),
  ],
  swimming: [
    { k: `${swimLabel} PR`, v: swimValue },
    { k: 'stroke', v: swim.stroke },
  ],
};

/** Detail copy for the life.running / life.swimming trace spans. */
export const traceCopy = {
  running: `${km(t.km)} km over ${t.runs} runs in the last three months${tenK ? `, 10K best ${clock(tenK.sec)}` : ''}. Milestones go in the journal.`,
  swimming: `Learning to swim. Best so far: ${swim.distanceM} m ${swim.stroke} in ${swim.sec} seconds.`,
};

/** PR dates as one phrase: "set 2 Oct 2026" when they share a date. */
export function prDatesLabel() {
  const dates = [...new Set(prs.map((p) => p.date))];
  return dates.length === 1 ? `set ${longDay(dates[0])}` : `latest ${longDay(dates.sort().at(-1)!)}`;
}
