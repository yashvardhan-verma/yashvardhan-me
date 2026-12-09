# CLAUDE.md

Yashvardhan's personal site (yashvardhan.me): case studies, writing and a public journal. Astro 7, static output, deployed on Netlify.

**Read docs/HANDOVER.md and design/ before changing UI.** `design/*.dc.html` are reference artboards from the design canvas (custom runtime: `<x-dc>`, `<sc-for>`, `{{holes}}`); read them for markup, tokens, copy and spacing, never ship or import them.

## Commands

- `npm run dev` — dev server (shows `draft: true` entries; search is not available in dev)
- `npm run build` — `astro build && pagefind --site dist`; this is what Netlify runs. Build failure = a bad content entry or template error.
- `npm run preview` — serve `dist/` (runs detached; `npx astro preview stop` to stop). Use this to test search.
- `npm run img -- <in> <out.jpg> [maxWidth]` — resize a photo (default 2400px), fix rotation and strip EXIF/GPS before committing it next to its content file. Uses the sharp that Astro installs.
- `npm run strava` — refresh `src/data/strava.json` from Strava (needs `STRAVA_CLIENT_ID`, `STRAVA_CLIENT_SECRET`, `STRAVA_REFRESH_TOKEN`). CI runs it daily (`.github/workflows/strava.yml`) and commits the file.

No test suite: verify with `npm run build`, then look at pages in both themes at 1440px and 390px.

## Content (publishing = one file)

Schemas in `src/content.config.ts`; a bad frontmatter field fails the build.

- `src/content/work/*.mdx` — case studies. Body uses `## ` headings (auto-numbered 01–06 by CSS) plus MDX components available without import: `Todo`, `Figure`, `Callout`, `ArchitectureDiagram`, `Decisions`/`Decision`, `Challenges`/`Challenge` (map in `src/components/mdx.ts`). `featured: n` orders them on Home.
- `src/content/writing/*.md|mdx` — posts. `category` must be one of `WRITING_CATEGORIES` in `src/site.ts`. `home: false` keeps a post off Home and Recent updates (used for the LeetCode notes).
- `src/content/journal/*.md` — journal entries. The `template-*.md` files are the design's placeholder entries, marked `draft: true` (dev only).
- `src/content/now.md`, `src/content/interests.yaml` — Now list and Home's "Beyond engineering" cards (cards with `live:` take stats from `src/data`).
- `src/data/strava.json` (generated, committed: last good sync), `manual-stats.json` (swim PR, hand-edited), `strava-config.json` (athlete id, race names, tracked PR distances). Validated in `src/lib/running.ts`; feeds the Home running panel, the running/swimming cards and trace spans, and the Journal sidebar. Show aggregates and race names only, no maps or locations; label computed values (avg pace, race pace).
- Images: put next to the content file and reference relatively; `cover`/`photo` take `{ src, alt, caption }`, or `{ todo, alt, caption }` to show a placeholder box until the photo exists.

## Rules from the handover

- Invent nothing: no metrics, dates, stories or skills that aren't on the old site or given by Yashvardhan. `[bracketed]` text is a placeholder and must stay visible as a TODO (`<Todo>` or `.todo` class), never be replaced with made-up copy.
- Tokens live only in `src/styles/tokens.css` (`.t-dark` default / `.t-light` on `<html>`). Orange `--acc` = engineering, blue `--acc2` = life; nothing else is coloured.
- Only four things use client JS: trace hero, theme toggle, haptics toggle, journal filters (+ Pagefind, copy buttons, and the Umami analytics script in production builds, see `Base.astro`). Keep it under 50 KB per page; no framework islands.
- iOS haptics only fire from a real tap on a switch label: `src/lib/haptics.ts` overlays invisible labels on the controls in `HAPTIC_TARGETS`. A scripted `label.click()` is silent on iOS.
- Transitions ≤ 200ms on colour/opacity/background only; all neutralised under `prefers-reduced-motion`.
- Ask before adding npm dependencies beyond the stack in docs/HANDOVER.md.

## Gotchas

- Astro 7's default Markdown processor is **Sätteri**, not remark/rehype: `markdown.remarkPlugins` is deprecated and plugins go in `satteri({ hastPlugins })` in `astro.config.mjs`. Ours: `src/lib/figure-plugin.mjs` (image-only paragraph → `<figure>` with the title as caption) and `src/lib/code-plugin.mjs` (code panel + language bar).
- After changing a Markdown plugin, `rm -rf node_modules/.astro .astro` — rendered Markdown is cached and won't pick up plugin changes otherwise.
- Shiki emits both themes as CSS variables (`defaultColor: false`); `src/styles/prose.css` picks one per theme class.
- No-flash theme: the inline script in `src/layouts/Base.astro` sets `t-dark`/`t-light` before paint. Keep it inline (`is:inline`).
- Old URLs (`/projects/*`, `/posts/*`, `/ctci/*`, `/tags/*`, `/home`) 301 via `netlify.toml`. Keep slugs stable.
- Haptics button is hidden unless the device has a coarse pointer and a working path (Android `navigator.vibrate`, iOS 18+ hidden `<input switch>` trick in `src/lib/haptics.ts`; iOS still needs checking on a real iPhone).

## Conventions

- Commit messages: short imperative summary (older history uses `ADD:`/`FIX:`/`IMPR:` prefixes).
- Specs and plans for bigger changes go in `docs/superpowers/specs/` and `docs/superpowers/plans/`.
