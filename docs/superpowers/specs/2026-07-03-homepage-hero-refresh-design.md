# Homepage Hero Refresh — Design

## Goal

Refresh the homepage hero (profile photo, name/intro text, socials) toward a minimal/monochrome aesthetic, as a first pass ahead of a possible broader site refresh later. This pass is intentionally scoped to two things:

1. Restructure the hero layout to be denser and better organized.
2. Replace the site's blue accent color with a warm-neutral tone, applied site-wide (the accent is a CSS custom property used well beyond the hero).

**Out of scope for this pass:** the long-form prose sections below the hero ("What I Work On", "Selected Work", "Tools & Technologies", "Outside the Code", "Connect"), typography/font choices (stays Space Grotesk / Jetbrains Mono), and layout changes to other pages (posts, projects, ctci, about).

## 1. Hero layout restructure

**Current state:** `hero_intro` macro (`themes/apollo/templates/macros/macros.html:94-113`) renders three flex siblings in a row — photo, intro-text, socials — vertically centered with a 32px gap (`themes/apollo/sass/main.scss:58-71`). Socials currently sit in their own column, separate from the text, rather than reading as part of it.

**Changes:**

- Restructure the markup so socials become a child of a text column, not a third flex sibling: `photo | (name + intro text, with socials stacked directly beneath)`.
- Reduce photo size for a denser look: 180px → ~140px on desktop (`main.scss:65-71`); scale down the mobile size proportionally from the current 140px (`main.scss:85-88`).
- Tighten the gap between photo and text column: 32px → ~24px (`main.scss:59-61`).
- Slightly tighten intro-text line-height (currently 1.7 at `main.scss:75`) and reduce top margin above the hero (currently `margin-top: 3rem` at `main.scss:62`) if the denser layout leaves too much surrounding whitespace.
- Socials remain icon-based (not converted to text links) — just repositioned under the text instead of floating as a separate column.
- Mobile breakpoint (`main.scss:79-89`) keeps its existing stacked behavior, with sizes adjusted to match the new denser desktop proportions.

**Files touched:** `themes/apollo/templates/macros/macros.html` (`hero_intro` macro), `themes/apollo/sass/main.scss` (`.intro-container`, `.profile-photo`, `.intro-text` rules and their mobile overrides).

## 2. Accent color swap (site-wide)

**Current state:** both themes define `--primary-color: #0e88c1` (blue) — `themes/apollo/sass/theme/light.scss:18` and `themes/apollo/sass/theme/dark.scss:20`. This variable is used well beyond the hero: heading markers (`_header.scss:139-164`, the `h1::before`–`h6::before` `# ` prefixes), tag borders/backgrounds (`_tags.scss:12,18`), note callouts (`_note.scss:13,77,86`), search UI (`_search.scss:80,123,167,200`), and various misc elements — link underlines, highlight/callout borders, `.primary-color` utility class (`_misc.scss:1-79`).

**Changes:**

- Light theme (`theme/light.scss:18`): `--primary-color` changes from `#0e88c1` to a muted warm ochre/brown, `#8a6f4d`, pulled from the same warm family as the existing cream background (`$bg-0: #f8f3ea`).
- Dark theme (`theme/dark.scss:20`): `--primary-color` changes from `#0e88c1` to a warm tan/gold, `#c9a875`, chosen to read clearly against the near-black background (`$bg-0: #1d1e1e`) while staying in the same warm family as the light theme's accent.
- No other color tokens (`--bg-*`, `--text-*`, `--hover-color`) change in this pass.
- Because the variable is shared, every current consumer (headings, tags, notes, search, misc utility classes) picks up the new color automatically — no per-component changes needed beyond the two variable definitions.

**Files touched:** `themes/apollo/sass/theme/light.scss`, `themes/apollo/sass/theme/dark.scss`.

## 3. Hero effects

All effects are deliberately subtle, consistent with the minimal/monochrome direction, and respect `prefers-reduced-motion` (reduced to instant/no-op state changes for users who've opted out).

- **Photo hover:** photo renders with a grayscale filter at rest; on hover, transitions to full color with a small scale-up (~1.03x), ~250ms ease transition.
- **Social icons hover:** icons sit at reduced opacity (~0.6) at rest, animate to full opacity plus a small upward lift (`translateY(-2px)`) on hover, ~150ms ease. This also fixes an existing inconsistency between themes: light theme currently inverts icon color only on hover (`theme/light.scss:21-24`, `.social :hover { filter: invert(1) }`), while dark theme inverts unconditionally, all the time (`theme/dark.scss:23-25`, `.social>img { filter: invert(1); }`). After this change, both themes use the same opacity/lift hover behavior instead of the invert filter.
- **Entrance animation:** the hero (photo, text, socials as a unit) fades in and slides up slightly on page load (`opacity 0→1`, `translateY(8px)→0`), ~400ms ease-out, once — no scroll trigger, no repeat, since the hero is above the fold.

**Files touched:** `themes/apollo/sass/main.scss` (hero-related rules), `themes/apollo/sass/theme/light.scss` and `theme/dark.scss` (removing/replacing the existing invert-based social hover rules).

## Verification approach

No automated tests apply (static site, template/CSS only). Verification is manual via `zola serve`:

- Hero renders correctly in both light and dark theme (via the site's existing dark-mode toggle).
- Desktop layout (photo | text-with-socials-beneath) and the mobile breakpoint both look right.
- Photo hover, social icon hover, and entrance animation behave as described.
- `prefers-reduced-motion` correctly disables/instantizes the animations (checked via browser dev tools emulation).
- The new warm-neutral accent renders consistently across the rest of the site (headings, tags, notes, search UI) since `--primary-color` changes globally, not just in the hero.
