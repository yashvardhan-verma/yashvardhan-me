# yashvardhan.me — Claude Code handover

Dec 8, 2026 · @Yashvardhan

## Sharing the design with Claude Code

Put the design source and this doc in the repo, then start Claude Code with the kickoff prompt below. Claude Code works best from files on disk, so the bundle matters more than the link.

1. **Design bundle.** Unzip `yashvardhan-design-handover.zip` (sent alongside this doc in chat) into the repo as `design/`. It holds the 11 artboard files (`*.dc.html`, dark and light) and `canvas.json`. They are the exact markup, colours and spacing to match.
2. **This doc.** Export it as Markdown and save it as `docs/HANDOVER.md`.
3. **CLAUDE.md.** Add one line so every session finds it: `Read docs/HANDOVER.md and design/ before changing UI.`
4. **Canvas link** (for you, and for reference): [yashvardhan.me — redesign](https://claude.ai/code/artifact/dae2307b-533d-4007-a72a-b121e7aaf0ac). Open it to click through the prototype in Play mode.

The `.dc.html` files run on the design canvas's own runtime (`<x-dc>`, `<sc-for>`, `{{holes}}`). They are a visual and structural reference, not code to ship: port each one to real components.

### Kickoff prompt

```
We're rebuilding yashvardhan.me from the design in design/ and the spec in docs/HANDOVER.md.
Read both first. design/*.dc.html are reference artboards (custom runtime, don't ship them).
Propose the repo structure and build order from the handover, then build it in the order given.
Rules: match the design tokens exactly, invent no content (keep [bracketed] placeholders as TODOs),
keep old /projects and /posts URLs working via redirects. Ask before adding dependencies beyond the stack in the doc.
```

## Goal and scope

Rebuild yashvardhan.me as a personal site with three sides: the engineer (case studies), the explorer (writing, Now) and the individual (a public journal). The look is "system trace": dark-first, typography-led, one technical set piece on the homepage.

**Source of truth, in order:** this doc, then `design/*.dc.html`, then the live site for existing content.

**Artboards in the design**

| Artboard | Page | Light copy |
| --- | --- | --- |
| `Main.dc.html` | Home | `MainLight.dc.html` |
| `Project.dc.html` | Work case study (LLM QA) | `ProjectLight.dc.html` |
| `Post.dc.html` | Writing, reading view | `PostLight.dc.html` |
| `Journal.dc.html` | Journal | `JournalLight.dc.html` |
| `JournalEntry.dc.html` | Journal entry | `JournalEntryLight.dc.html` |
| `About.dc.html` | About | `AboutLight.dc.html` |
| `System.dc.html` | Tokens and components | none |

**Content rules**

- Invent nothing: no metrics, dates, races, stories or skills that aren't on the current site or given by Yashvardhan.
- Every `[bracketed]` string is a placeholder. Keep it as a visible TODO in content files, never as invented copy.
- Real figures to reuse as they are: 4 min → 8 s per call and 3× productivity (LLM QA); 18 s → 400 ms query latency (health backend).

## Routes and navigation

Six top-level sections, with permanent (301) redirects from the old `/projects` and `/posts` paths.

| Route | Page | Redirect from |
| --- | --- | --- |
| `/` | Home | `/home` |
| `/work` | Case study index | `/projects` |
| `/work/[slug]` | Case study | `/projects/[slug]/` |
| `/writing` | Post index, filter by category | `/posts` |
| `/writing/[slug]` | Post | `/posts/[slug]/` |
| `/writing/tags/[tag]` | Posts by tag | none |
| `/journal` | Journal timeline, filter by type | none |
| `/journal/[slug]` | Single entry (shareable) | none |
| `/now` | Now page (also shown on Home) | none |
| `/about` | About | `/about` (unchanged) |
| `/rss.xml`, `/journal/rss.xml` | Feeds | none |

**Header nav:** Work, Writing, Journal, Now, About. The active item gets a 2px underline in the section accent (orange; blue on Journal). On the right: search (⌘K), haptics toggle and theme toggle.

**Existing slugs to keep:** `llm-powered-quality-assurance-system`, `automating-driving-tests-with-computer-vision`, `cough-sound-classification`, `engineering-the-backend-for-a-digital-health-platform`, `build-a-kv-store-in-c`, `booleans-are-not-enough`.

## Stack and repo structure

Recommended: a static site in Astro with MDX content collections. Publishing anything (a post, a journal entry, a Now update) means committing one Markdown file. Confirm with Yashvardhan before switching away from the current site's framework.

| Concern | Choice | Why |
| --- | --- | --- |
| Framework | Astro (static output) | Ships near-zero JS; islands only where interactive |
| Content | MDX + content collections with Zod schemas | Typed frontmatter; build fails on a bad entry |
| Styling | Plain CSS with custom properties (tokens below) | Two themes from one variable set |
| Code highlighting | Shiki at build time, dual theme | No client JS; matches both themes |
| Images | `astro:assets` (`<Image>` / `<Picture>`) | AVIF/WebP, responsive sizes, no layout shift |
| Fonts | Self-hosted Inter Tight, JetBrains Mono, Newsreader (woff2, subset) | No third-party request; `font-display: swap` |
| Search | Pagefind | Static index, ⌘K dialog |
| Feeds, sitemap | `@astrojs/rss`, `@astrojs/sitemap` | Required for the RSS links in the design |
| Hosting | Keep the current host | Add redirects in its config |

```
src/
  content/
    work/        # one .mdx per case study
    writing/     # one .mdx per post
    journal/     # one .md per entry
    now.md       # the Now list
  components/   # Header, Footer, TraceHero, ListRow, Metric, Figure, Chip, ThemeToggle, HapticsToggle…
  layouts/      # Base, CaseStudy, Post, JournalEntry
  pages/        # routes from the table above
  styles/       # tokens.css, base.css, prose.css
  assets/images/ # all photos and media, by collection (work/, journal/); see CLAUDE.md
design/         # the handover bundle, reference only
```

## Design tokens

Orange marks engineering and blue marks life outside work; nothing else is coloured. Every text colour below passes WCAG AA (4.5:1) on its theme's backgrounds. Theme is a class on `<html>` (`.t-dark` / `.t-light`); all styles read the variables.

| Token | Dark (default) | Light | Use |
| --- | --- | --- | --- |
| `--bg` | `#0B0C0E` | `#F4F2ED` | Page |
| `--bg2` | `#131519` | `#ECE9E2` | Panels, footer, code blocks |
| `--bg3` | `#1B1E23` | `#E3DFD6` | Hover rows, inline code, photo placeholders |
| `--line` | `#24272D` | `#DAD5CB` | Hairline dividers |
| `--line2` | `#363A42` | `#C6C0B4` | Chip and timeline borders |
| `--fg` | `#ECEAE4` | `#131416` | Headings, body |
| `--fg2` | `#A6AAB1` | `#45484E` | Secondary text |
| `--fg3` | `#868B94` | `#5C6067` | Metadata, captions, placeholders |
| `--acc` | `#FF6A3D` | `#C2410C` | Engineering accent, links on hover, focus ring |
| `--acc2` | `#6EA8FF` | `#1F5FCC` | Life accent (Journal, Beyond engineering) |
| `--accbg` | `rgba(255,106,61,.12)` | `rgba(194,65,12,.1)` | Callouts, highlighted diagram node |
| `--acc2bg` | `rgba(110,168,255,.12)` | `rgba(31,95,204,.1)` | Journal type chips |

**Type**

| Role | Font | Size / line height | Weight, tracking |
| --- | --- | --- | --- |
| Display (h1) | Inter Tight | `clamp(44px, 5.4vw, 72px)` / 1.02 | 600, −0.035em |
| Section (h2) | Inter Tight | 40px / 1.1 (case study: 32px) | 600, −0.03em |
| Item title (h3) | Inter Tight | 24–28px / 1.15 | 600, −0.02em |
| UI and body | Inter Tight | 16–19px / 1.6 | 400 |
| Long-form reading | Newsreader | 21px / 1.7; standfirst 24px italic | 400 |
| Metadata | JetBrains Mono | 12–13px | 400; uppercase labels +0.05em |

**Layout and motion:** content max-width 1200px; reading column 720px; side padding `clamp(20px, 4vw, 48px)`; sections 96px apart; 8px spacing grid; radii 6 (tags), 10 (buttons), 14 (panels). One ease, `cubic-bezier(.22,1,.36,1)` (`--curve`, `--ease` in tokens.css): 240ms hovers; 700ms reveals that run once each (hero lines rise on load; on scroll, `[data-r]` fades up, `[data-rs]` sections slide their `.ln` heading lines up and grow `.bar` bars, `[data-count]` numbers count up), all in `src/lib/motion.ts` + base.css. Nothing moves under `prefers-reduced-motion`. Headings use two weights: section h2s 48px Light 300; the hero's first line in 300, the rest 600. No gradients, glows or glass.

## Components

Lists are hairline rows, not cards; cards appear only for self-contained objects (metric tiles, challenge pairs, the trace panel).

| Component | Where | Notes |
| --- | --- | --- |
| `Header` | All pages | Logo mark "yv" (32px, 1.5px accent border) + name; nav; search, haptics and theme buttons, 44×44px |
| `SectionMarker` | Home, About | Mono index line ("02 / work") over the h2; accent follows the side (orange, blue, grey for explorer) |
| `TraceHero` | Home | Interactive span list + detail panel; see Interactions |
| `ListRow` | Work, Writing, Journal, Home | Index or date column (mono), title + summary, meta column; whole row is one link |
| `Metric` | Work rows, case study | Big number in accent (36–44px) + mono caption; only real figures |
| `Chip` / `Tag` | Writing filters, interests | Pill chips filter (active = filled `--fg`); mono tags label (`#c++`) |
| `Figure` | Case study, Post, Journal | Photo then centred italic caption, then the text continues (see Content model) |
| `ArchitectureDiagram` | Case study | Boxes and arrows; the highlighted node uses `--accbg` + accent border. Build as an inline SVG or an image per project |
| `CodeBlock` | Post | Filename bar + language label, Shiki highlighting, copy button on hover |
| `Callout` | Post | `--accbg` panel with mono "note" label |
| `Timeline` | Home updates, About journey | 1px rail, 11px dots: orange for work/writing, blue for life |
| `JournalEntry` | Journal | Type chip, title, optional Figure, body in serif, stats row (`<dl>`) |
| `ThemeToggle`, `HapticsToggle` | Header | See Interactions |
| `Footer` | All pages | Home: big CTA + email + socials; others: one mono line |

## Page specs

Each page's artboard in `design/` is the reference; these are the parts that matter.

### Home (`Main.dc.html`)

Header on Home also shows the local time ("Noida · 16:58 IST"). Section headings have no index line.

1. **Intro:** location line, h1 in two lines ("I build backend systems" in 300 / "that hold up in production." in 600), one paragraph, interests as one mono line, links (GitHub, LinkedIn, X, Email). TraceHero beside it; stacks below on narrow screens.
2. **How I work:** three tabs (Make it fast, Put AI to work, Automate the manual), each a problem → system → change → result strip from one case study, with a link to it.
3. **Selected work:** four case-study rows with a Metric each, from `content/work` (featured, sorted). Hover: title in accent, arrow slides in.
4. **Where the work runs:** domains (with where) beside the stack grouped as backend, data, applied ai, infrastructure.
5. **Writing & thoughts:** latest posts + category chips.
6. **Beyond engineering:** running panel, then Running, Swimming, Guitar, Drums cards.
7. **Currently exploring** (from `now.md`) beside **Recent updates** (latest journal entries + publish events, newest first).
8. **Footer:** "Working on a backend or applied-AI problem?" then a huge light "Let's talk →" (mailto), email, socials.

### Work case study (`Project.dc.html`)

Breadcrumb, kicker (type · domain · date), h1 in Light 300, standfirst, a "Project information" grid (industry, duration, team, my role, users, stack), wide cover Figure, three Metric tiles. Then a side "On this page" list (left rule; the section being read is marked) and an article in six numbered sections with 36px Light h2s; the Problem's first paragraph is a 24px lead: Problem, Why it was hard, Architecture (diagram + screenshot Figure), Key decisions, Challenges (problem → fix pairs), Results. Previous and next case study links at the end.

### Writing post (`Post.dc.html`)

3px reading-progress bar at the top. Kicker (category · date · read time), h1, italic serif standfirst, wide cover Figure (max 1040px). Side column with contents and tags; article in a 720px serif column with inline Figures, code blocks, pull quotes and callouts. Footer row: reply by email, copy link, share. "More writing" list with category chips below.

### Journal (`Journal.dc.html`)

h1 "Journal", serif standfirst, filter chips (All, Running, Swimming, Music, Books, Life). Entry list beside a side panel: yearly totals (km run, swims, books, entries) computed at build time, a milestones list and the journal RSS link. Each list row is one link: date column; chip, title, optional 2-line summary, inline stats, "Read entry →"; optional 200px 3:2 thumbnail on the right. The body is not shown in the list.

### Journal entry (`JournalEntry.dc.html`)

760px column: "← Journal", chip + date · place, h1, italic serif summary, stats row with large values (first in `--acc2`) between rules, optional "stats from …" note. Photo up to 1040px with caption, then the serif body. Newer / older links at the bottom.

### Now

On Home as section 05, and as its own `/now` page with the same `dl` list (building, studying, trying, training, practising) and an "updated" date.

### About (`About.dc.html`)

h1 "Hi, I'm Yashvardhan." with serif standfirst and a 4:5 portrait (the photo from the old homepage). Sections: journey timeline, how I learn and solve problems (four principles), outside technology (links to Journal filters), what motivates me (large italic quote), contact links.

## Interactions

Client JavaScript is limited to: the trace hero, the theme toggle, the haptics toggle, the journal filters, Home's "How I work" tabs and clock, scroll reveals (`motion.ts`) and the case-study contents highlight (plus Pagefind search). Build each as a small island; everything else is static HTML.

### Trace hero (Home)

- A panel headed `trace GET /yashvardhan · 200 OK · 8 spans`, with eight span rows: `GET /yashvardhan`, `engineer.backend`, `engineer.applied_ai`, `engineer.infra`, `explorer.learning`, `life.running`, `life.swimming`, `life.music`.
- Each row is a `<button aria-pressed>`: a mono label (168px) and a bar placed by left/width percent. Bars are decorative and carry no numbers.
- Bar colours: root `--fg3`, engineer `--acc`, explorer `--fg2`, life `--acc2`. When a span is selected the others drop to 45% opacity; the root selection shows all at full.
- The detail panel below shows the selected span's name, title and one-line description (copy is in `renderVals()` in `Main.dc.html`). Keyboard: Tab between rows; Enter or Space selects.

### Theme toggle

- Default is the OS setting (`prefers-color-scheme`), falling back to dark. A click switches and saves to `localStorage` (`theme`).
- Set the class in an inline `<head>` script before first paint, so there's no flash. The icon shows the theme you'd switch to: sun in dark, moon in light. `aria-label` reads "Switch to light theme" or "Switch to dark theme".
- Shiki code blocks and `theme-color` meta follow the theme.

### Haptics toggle

- Header button with `data-haptics-toggle` and `aria-pressed`. On: phone icon with vibration lines in `--acc`. Off: phone with a slash in `--fg3`. Default on; saved in `localStorage` (`haptics`).
- When on, fire a short tick on: theme toggle, trace span select, journal filter change, chip taps. Never on scroll or page load.
- Implement a `haptic()` helper: use `navigator.vibrate(10)` where it exists (Android). iOS Safari has no Vibration API; investigate the iOS 18+ `<input type="checkbox" switch>` technique (toggling a hidden switch gives a system tick) and verify on a real iPhone.
- Hide the button where neither path works. Respect `prefers-reduced-motion` as an off default.

### Journal filters

Chip buttons with `aria-pressed`; filter client-side by entry `type` and sync to `?type=` in the URL so a filtered view can be shared. With JS off, all entries show.

### Search

⌘K / Ctrl+K and the header button open a Pagefind dialog over work, writing and journal.

## Content model

Every page reads from a content collection with a Zod schema; fields marked optional can be left out.

```yaml
# src/content/work/llm-powered-quality-assurance-system.mdx
title: Scoring call-centre quality with LLMs
summary: QA teams scored calls by hand…        # one line for list rows
date: 2025-04-15
domain: Applied AI · Call centres
role: "[Your role]"                            # optional
timeline: "[Duration]"                        # optional
team: "[Size]"                                # optional
stack: [FastAPI, LangChain, OpenAI, RAG, PostgreSQL]
metrics:                                       # 0–3, real figures only
  - { value: "4 min → 8 s", label: evaluation time per call }
  - { value: "3×", label: QA team productivity }
cover: { src: ./desk.jpg, alt: "…", caption: "…" }   # optional
featured: 1                                    # order on Home; omit to hide
```

```yaml
# src/content/writing/booleans-are-not-enough.mdx
title: "When booleans are not enough: state machines"
standfirst: "…"
date: 2025-06-11
category: Programming      # Backend | System design | AI / ML | Programming | Experiments | Opinions
tags: [automata, state-machines]
cover: { src: ./cover.jpg, alt: "…", caption: "…" }   # optional
```

```yaml
# src/content/journal/2026-03-01-first-marathon.md
title: "[Marathon: name and city]"
date: 2026-03-01
type: running              # running | swimming | music | books | life
label: running             # chip text, e.g. drums or guitar for music
summary: "…"               # optional one line: list row (2-line clamp) + entry standfirst
place: "…"                 # optional, after the date on the entry page
statsSource: Strava        # optional, "stats from …" under the stats row
stats:                     # optional, shown as the stats row
  - { k: distance, v: "42.2 km" }
  - { k: time, v: "…" }
photo: { src: ./finish.jpg, alt: "…", caption: "…" }  # optional
milestone: true            # optional, lists it in the side panel
```

Read time comes from word count. Journal totals (km run, swims, books, entries) are summed from `stats` and `type` at build time.

### Figures (photo with caption)

The Medium pattern: picture, centred italic caption under it, then the text continues. Use one `Figure` component everywhere.

- Frontmatter `cover` / `photo` renders at the top of the case study and post, and inside a journal entry under its title.
- Inside MDX, `<Figure src alt caption width="wide|text" />`: `wide` breaks out to 1040px in posts and 1200px in case studies; `text` stays in the 720px column. Plain Markdown `![alt](src "caption")` should render the same component, with the title as caption.
- Corners 12–14px; caption in Newsreader italic, 16px, `--fg3`, centred; 14px gap. Always set `alt`. Lazy-load everything below the first screen; give the cover `fetchpriority="high"`.
- Examples planned: a desk photo on a case study, a marathon photo on a running entry, a pool photo on a swimming entry.

## Strava running stats

Home and the Journal sidebar show the last 90 days of running from Strava. The token stays server-side: fetch at build time, write a JSON file, rebuild daily. The design shows the real snapshot as of 9 Dec 2026 (athlete 504547408, metric units).

| Shown | Value in design | Source |
| --- | --- | --- |
| Distance | 129.9 km | Sum of Run, TrailRun, VirtualRun `distance` |
| Runs | 17 | Count |
| Moving time | 13h 36m | Sum of `moving_time` |
| Avg pace | 6:17 /km | Computed: total moving time ÷ total distance |
| Longest run | 12.52 km | Max `distance` |
| Weekly distance | 14 bars, Monday weeks, peak 28.6 km (week of 5 Oct) | Grouped by local start date |
| PRs | Mile 8:22, 5K 28:48, 10K 59:26 (all 2 Oct 2026) | Strava best efforts |
| Race days | Fit Gurugram Marathon, Apeejay Half Marathon, Run Yodha Marathon (10.6–10.8 km each) | Activities tagged as races, or a name list in config |
| Swim PR | 25 m freestyle, 22 s | Manual: `src/data/manual-stats.json` (swimming isn't on Strava) |

**Implementation**

1. `scripts/fetch-strava.ts` swaps the refresh token for an access token (`POST https://www.strava.com/oauth/token`), then reads `GET /api/v3/athlete/activities?after=<now − 90 days>&per_page=200`.
2. Keep running sports only. Compute the totals and weekly buckets above. Read PRs from each new activity's `best_efforts` (detailed activity), keeping the fastest per distance in the cache.
3. Write `src/data/strava.json`: `{ syncedAt, range: {from, to}, totals: {km, runs, movingSec, longestKm}, weeks: [{start, km}], prs: [{distance, sec, date}], races: [{date, name, km, paceSec}] }`. Commit it, so a failed fetch falls back to the last good file.
4. Secrets `STRAVA_CLIENT_ID`, `STRAVA_CLIENT_SECRET`, `STRAVA_REFRESH_TOKEN` live in CI or the host's env, never in the repo or the client bundle. Save the rotated refresh token Strava returns.
5. A scheduled CI job (daily, e.g. GitHub Actions cron) runs the script and redeploys. Stay well inside Strava's API rate limits; one list call plus details for new activities is enough.

**Display rules**

- Label it "data from Strava" with the sync date, linking to the Strava profile, and follow Strava's API brand guidelines ("Powered by Strava" attribution).
- Show aggregates and race names only: no maps, polylines or start locations, since most runs start near home.
- The chart is server-rendered HTML/SVG with an `aria-label` summary; weeks with no runs show a faint stub, not a gap.
- Label computed values (avg pace) as computed, not as Strava figures.

## Quality requirements

Performance comes before effects: if an animation or font costs a budget below, it goes.

| Area | Requirement |
| --- | --- |
| Performance | Lighthouse ≥ 95 on all four scores (mobile); LCP < 2.0 s, CLS < 0.05; under 50 KB of JS on any page |
| Fonts | Self-hosted woff2, Latin subset, 2–3 weights per family; preload the display font only |
| Accessibility | Semantic landmarks (`header`, `nav`, `main`, `footer`); one h1 per page; real `<a>` and `<button>`; visible 2px focus ring in `--acc`; 44px touch targets; alt text on every image; skip link |
| Responsive | Works from 360px up; multi-column rows wrap to one column; header nav wraps under the logo; diagram scrolls sideways in its box |
| SEO | Per-page title and description; canonical URLs; Open Graph and Twitter cards (cover image or a generated card); JSON-LD `Person` on Home and About, `Article` on posts and case studies; sitemap; RSS |
| Theming | No flash of the wrong theme; both themes checked on every page |

## Placeholders and known issues

Yashvardhan fills these in; Claude Code leaves them as visible TODOs and invents nothing in their place.

- [ ] Portrait photo for About (the one from the old homepage)
- [ ] Case-study details: role, timeline, team, why it was hard, key decisions, challenges, screenshots, cover photos
- [ ] Cough sound classification: summary, stack and result
- [ ] Guitar and drums stats on Home; the Now list and its date (running comes from Strava; swim PR is set)
- [ ] Journal entries and photos (the six in the design are templates)
- [ ] About: where it started, university, company or role, fourth principle, motivation quote, résumé PDF
- [ ] Footer "built with" line, filled automatically from the stack and deploy date

**Known issues**

- The live `/projects/cough-sound-classification/` page shows the digital-health project's text, not its own. Don't migrate that body; wait for real content.
- The post body in `Post.dc.html` is layout filler. Migrate the real post text from the live site, and drop the sample code block unless the post already has one like it.
- The light artboards are copies of the dark ones. In code there is one component per page; the theme is only the variables.

## Build order and acceptance

Build in this order, shipping a reviewable step at each point:

1. Scaffold Astro, tokens (`tokens.css` with both themes), fonts, `Base` layout, Header (with theme toggle and no-flash script), Footer.
2. Content collections and schemas; migrate the four case studies and two posts from the live site; add redirects.
3. Case study and post layouts, `Figure`, `CodeBlock`, `Callout`, prose styles.
4. Home: every section except the trace hero, reading from collections and `now.md`.
5. Trace hero island.
6. Journal: collection, list, filters, side panel totals, entry pages, journal RSS.
7. About and `/now`.
8. Haptics helper and toggle; Pagefind search; SEO metadata, sitemap, feeds.
9. Audit: Lighthouse, keyboard pass, both themes, 360px width, iPhone check for haptics.

**Done when:**

- [ ] Every page matches its artboard in both themes at 1440px and 390px
- [ ] Old `/projects/*` and `/posts/*` URLs redirect with 301
- [ ] Adding one Markdown file publishes a post, case study or journal entry with no code change
- [ ] Theme and haptics choices persist across pages and reloads, with no theme flash
- [ ] Quality requirements met; no invented content anywhere
