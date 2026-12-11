# CLAUDE.md

Yashvardhan's personal site (yashvardhan.me): case studies, writing and a public journal. Astro 7, static output, deployed on Netlify.

**Read docs/HANDOVER.md and design/ before changing UI.** `design/*.dc.html` are reference artboards from the design canvas (custom runtime: `<x-dc>`, `<sc-for>`, `{{holes}}`); read them for markup, tokens, copy and spacing, never ship or import them.

## Commands

- `npm run dev` — dev server (shows `draft: true` entries; search is not available in dev)
- `npm run build` — `astro build && pagefind --site dist`; this is what Netlify runs. Build failure = a bad content entry or template error.
- `npm run preview` — serve `dist/` (runs detached; `npx astro preview stop` to stop). Use this to test search.
- `npm run img -- <in> <out.jpg> [maxWidth]` — resize a photo (default 2400px), fix rotation and strip EXIF/GPS; write the output into `src/assets/images/<collection>/`. Uses the sharp that Astro installs.
- `npm run strava` — refresh `src/data/strava.json` from Strava (needs `STRAVA_CLIENT_ID`, `STRAVA_CLIENT_SECRET`, `STRAVA_REFRESH_TOKEN`). CI runs it daily (`.github/workflows/strava.yml`) and commits the file.

No test suite: verify with `npm run build`, then look at pages in both themes at 1440px and 390px.

## Content (publishing = one file)

Schemas in `src/content.config.ts`; a bad frontmatter field fails the build.

- `src/content/work/*.mdx` — case studies. Body uses `## ` headings (auto-numbered 01–06 by CSS) plus MDX components available without import: `Todo`, `Figure`, `Callout`, `ArchitectureDiagram`, `Decisions`/`Decision`, `Challenges`/`Challenge` (map in `src/components/mdx.ts`). `featured: n` orders them on Home.
- `src/content/writing/*.md|mdx` — posts. `category` must be one of `WRITING_CATEGORIES` in `src/site.ts`. `home: false` keeps a post off Home and Recent updates (used for the LeetCode notes).
- `src/content/journal/*.md` — journal entries (design: `Journal.dc.html` list, `JournalEntry.dc.html` entry page). The list shows chip, title, `summary`, inline `stats`, a 200px thumbnail of `photo` and links to the entry; the body only appears on the entry page. Optional `summary` (one line; italic standfirst on the entry page), `place` (after the date), `statsSource` ("stats from …" under the stats), `order` (same-day tie-break, higher first). `draft: true` = dev only.
- `src/content/now.md`, `src/content/interests.yaml` — Now list and Home's "Beyond engineering" cards (cards with `live:` take stats from `src/data`).
- `src/data/strava.json` (generated, committed: last good sync), `manual-stats.json` (swim PR, hand-edited), `strava-config.json` (athlete id, race names, tracked PR distances). Validated in `src/lib/running.ts`; feeds the Home running panel, the running/swimming cards and trace spans, and the Journal sidebar. Show aggregates and race names only, no maps or locations; label computed values (avg pace, race pace).
- Images and other media: all live in `src/assets/` (photos in `src/assets/images/<collection>/`, e.g. `work/`, `journal/`; site-wide ones like `portrait.jpeg` at the top), never next to content files or in `public/`. One place so a future move to a CDN only touches that folder and its references. Reference them relatively from content, e.g. `src: ../../assets/images/journal/rockathon-stage.jpg`, `![alt](../../assets/images/journal/x.jpg "Caption")` or `import x from '../../assets/images/work/x.jpg'` in MDX. `cover`/`photo` take `{ src, alt, caption }`, or `{ todo, alt, caption }` to show a placeholder box until the photo exists.

## Rules from the handover

- Invent nothing: no metrics, dates, stories or skills that aren't on the old site or given by Yashvardhan. `[bracketed]` text is a placeholder and must stay visible as a TODO (`<Todo>` or `.todo` class), never be replaced with made-up copy.
- Tokens live only in `src/styles/tokens.css` (`.t-dark` default / `.t-light` on `<html>`). Orange `--acc` = engineering, blue `--acc2` = life; nothing else is coloured.
- Client JS only for: trace hero, theme toggle, haptics toggle, journal filters, Home's "How I work" tabs and Noida clock, scroll reveals (`src/lib/motion.ts`), case-study contents highlight (+ Pagefind, copy buttons, and the Umami analytics script in production builds, see `Base.astro`). Keep it under 50 KB per page; no framework islands.
- iOS haptics only fire from a real tap on a switch label: `src/lib/haptics.ts` overlays invisible labels on the controls in `HAPTIC_TARGETS`. A scripted `label.click()` is silent on iOS.
- Motion (design/System.dc.html "one ease"): `--curve` / `--ease` in tokens.css, 240ms hovers, 700ms reveals once each. Reveal hooks: `data-r` (fade up, stagger with `style="--i: n"`), `data-rs` on a section (its `.ln` lines slide up, `.bar`s grow), `data-count` (numbers count up). Headings use `<span class="ln"><span>…</span></span>`; Markdown `##` gets it from `src/lib/heading-plugin.mjs`. `<html>.m-on` is set before paint in `Base.astro`; nothing moves under `prefers-reduced-motion`.
- Ask before adding npm dependencies beyond the stack in docs/HANDOVER.md.

## Gotchas

- Astro 7's default Markdown processor is **Sätteri**, not remark/rehype: `markdown.remarkPlugins` is deprecated and plugins go in `satteri({ hastPlugins })` in `astro.config.mjs`. Ours: `src/lib/figure-plugin.mjs` (image-only paragraph → `<figure>` with the title as caption), `src/lib/code-plugin.mjs` (code panel + language bar) and `src/lib/heading-plugin.mjs` (h2 line reveal). Use `ctx.replaceNode` — mutating the node in place is ignored.
- After changing a Markdown plugin, `rm -rf node_modules/.astro .astro` — rendered Markdown is cached and won't pick up plugin changes otherwise.
- Shiki emits both themes as CSS variables (`defaultColor: false`); `src/styles/prose.css` picks one per theme class.
- No-flash theme: the inline script in `src/layouts/Base.astro` sets `t-dark`/`t-light` before paint. Keep it inline (`is:inline`).
- Old URLs (`/projects/*`, `/posts/*`, `/ctci/*`, `/tags/*`, `/home`) 301 via `netlify.toml`. Keep slugs stable.
- Haptics button is hidden unless the device has a coarse pointer and a working path (Android `navigator.vibrate`, iOS 18+ hidden `<input switch>` trick in `src/lib/haptics.ts`; iOS still needs checking on a real iPhone).

## Conventions

- Commit messages: short imperative summary (older history uses `ADD:`/`FIX:`/`IMPR:` prefixes).
- Specs and plans for bigger changes go in `docs/superpowers/specs/` and `docs/superpowers/plans/`.
