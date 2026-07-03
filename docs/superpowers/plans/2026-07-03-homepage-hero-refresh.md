# Homepage Hero Refresh Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refresh the homepage hero (photo, name/intro text, socials) toward a minimal/monochrome look, and swap the site's blue accent for a warm-neutral tone site-wide.

**Architecture:** This is a static Zola site (apollo theme, vendored in `themes/apollo/`). All changes are template (Tera) and Sass edits — no JS, no build tooling beyond Zola's own Sass compiler. Three independent, sequentially-buildable changes: (1) hero markup/layout restructure, (2) a two-variable accent-color swap that cascades through existing `var(--primary-color)` consumers, (3) hero-scoped hover/entrance effects layered on top of (1).

**Tech Stack:** Zola (static site generator), Tera templates, Sass (`compile_sass = true` in `config.toml`).

## Global Constraints

- No automated test suite exists for this repo. Verification is `zola build` (must exit 0, no template/Sass errors) plus a manual visual check via `zola serve` — this is the project's standard correctness check (see `CLAUDE.md`).
- Long-form homepage prose sections ("What I Work On", "Selected Work", "Tools & Technologies", "Outside the Code", "Connect"), font choices, and other pages' layouts (posts/projects/ctci/about) are out of scope — do not touch them.
- The accent color change (`--primary-color`) is intentionally global/site-wide; the layout and hover/animation changes are intentionally scoped to the hero only.
- All new transitions/animations must be neutralized under `@media (prefers-reduced-motion: reduce)`.
- Full spec: `docs/superpowers/specs/2026-07-03-homepage-hero-refresh-design.md`.

---

### Task 1: Hero layout restructure

**Files:**
- Modify: `themes/apollo/templates/macros/macros.html:94-113` (`hero_intro` macro)
- Modify: `themes/apollo/sass/main.scss:57-89` (`.intro-container`, `.profile-photo`, `.intro-text` rules and mobile override)

**Interfaces:**
- Consumes: nothing from other tasks.
- Produces: a new `.intro-content` wrapper div (flex column containing `.intro-text` + `.socials`) that Task 3's hero-effects CSS will select via `.intro-container .social` and `.profile-photo`. The `.intro-container` and `.profile-photo` class names must stay as-is — Task 3 depends on both.

- [ ] **Step 1: Update the `hero_intro` macro markup**

Open `themes/apollo/templates/macros/macros.html` and replace the `hero_intro` macro (lines 94-113):

```html
{% macro hero_intro(section) %}
<div class="intro-container">
    <img
        src="{{ section.extra.profile_image }}"
        alt="{{ section.title }}"
        class="profile-photo"
    />

    <div class="intro-content">
        <div class="intro-text">
            {{ section.extra.intro_title | safe }}
        </div>
        <div class="socials">
                {% for social in config.extra.socials %}
                <a rel="me" href="{{ social.url }}" class="social">
                    <img alt={{ social.name }} src={{ get_url(path="icons/social/" ~ social.icon ~ ".svg") }}>
                </a>
                {% endfor %}
        </div>
    </div>
</div>
{% endmacro hero_intro %}
```

This nests `.intro-text` and `.socials` inside a new `.intro-content` column, instead of having photo/text/socials as three flex siblings.

- [ ] **Step 2: Update the intro layout CSS**

Open `themes/apollo/sass/main.scss` and replace lines 57-89 (from `/* Intro layout */` through the end of the mobile media query):

```scss
/* Intro layout */
.intro-container {
  display: flex;
  align-items: center;
  gap: 24px;
  margin-top: 3rem;
}

.intro-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.profile-photo {
  width: 140px;
  height: 140px;
  object-fit: cover;
  border-radius: 12px;
  flex-shrink: 0;
}

.intro-text {
  max-width: 720px;
  line-height: 1.6;
}

/* Mobile */
@media (max-width: 768px) {
  .intro-container {
    flex-direction: column;
    align-items: flex-start;
  }

  .profile-photo {
    width: 110px;
    height: 110px;
  }
}
```

- [ ] **Step 3: Build the site**

Run: `zola build`
Expected: exits 0, no template or Sass errors (Tera errors surface as `Error: Failed to render '...'`, Sass errors as `Error: Failed to compile Sass file`).

- [ ] **Step 4: Visually verify**

Run: `zola serve` and open `http://127.0.0.1:1111/` in a browser.
Check:
- Desktop (window ≥ 960px wide): photo sits on the left (~140px square), name/intro text and social icons are stacked in a column to its right, gap between photo and text column is visibly tighter than before.
- Resize below 768px: layout stacks vertically (photo above text/socials), photo shrinks further.
- Toggle dark/light theme (top-right icon) — layout is unaffected by theme (this task doesn't touch color).
- Check the whitespace above the hero (`margin-top: 3rem` on `.intro-container`). If, at the new denser size, it looks disproportionately large relative to the tightened photo/text/gap, reduce it to `2rem` in `main.scss` before moving on. Otherwise leave it at `3rem`.

Stop the server (Ctrl+C) once confirmed.

- [ ] **Step 5: Commit**

```bash
git add themes/apollo/templates/macros/macros.html themes/apollo/sass/main.scss
git commit -m "Restructure homepage hero layout for a denser, minimal look"
```

---

### Task 2: Site-wide accent color swap

**Files:**
- Modify: `themes/apollo/sass/theme/light.scss:18`
- Modify: `themes/apollo/sass/theme/dark.scss:20`

**Interfaces:**
- Consumes: nothing from other tasks.
- Produces: nothing consumed by later tasks — this is a self-contained variable change. (Task 3 does not depend on the new color values; the hover/animation effects it adds are colorless — opacity, transform, grayscale filter.)

- [ ] **Step 1: Update the light theme accent**

In `themes/apollo/sass/theme/light.scss`, change line 18:

```diff
-  --primary-color: #0e88c1;
+  --primary-color: #8a6f4d;
```

- [ ] **Step 2: Update the dark theme accent**

In `themes/apollo/sass/theme/dark.scss`, change line 20:

```diff
-  --primary-color: #0e88c1;
+  --primary-color: #c9a875;
```

- [ ] **Step 3: Build the site**

Run: `zola build`
Expected: exits 0, no errors.

- [ ] **Step 4: Visually verify across both themes**

Run: `zola serve` and open `http://127.0.0.1:1111/`.
Check in **light theme**: heading `#`/`##` markers, tag pills, note callout borders, and the search UI accent (open search) all render in the muted brown/ochre (`#8a6f4d`), not blue.
Toggle to **dark theme**: the same elements render in the warm tan/gold (`#c9a875`).
Visit a page with tags (e.g. any post under `/posts/`) and a page with a `note` shortcode if one exists, to confirm the accent applies consistently outside the homepage too — this change is intentionally global.

- [ ] **Step 5: Commit**

```bash
git add themes/apollo/sass/theme/light.scss themes/apollo/sass/theme/dark.scss
git commit -m "Swap site accent color from blue to warm neutral"
```

---

### Task 3: Hero hover and entrance effects

**Files:**
- Modify: `themes/apollo/sass/main.scss` (append to the intro-layout block added in Task 1)

**Interfaces:**
- Consumes: `.intro-container`, `.profile-photo`, `.socials`/`.social` (from Task 1's markup and the theme-level `.social` rules in `light.scss`/`dark.scss:21-25`).
- Produces: nothing consumed by later tasks (final task).

This task intentionally overrides the shared `.social` invert-filter rules (`light.scss:21-24`, `dark.scss:23-25`) **only within the hero** (`.intro-container` scope) — the top-nav social icons outside the hero keep their existing invert-on-hover/always-invert behavior unchanged, since only the hero is in scope for this refresh.

- [ ] **Step 1: Add photo grayscale-to-color hover effect**

In `themes/apollo/sass/main.scss`, find the `.profile-photo` rule added in Task 1 and add a `filter` and `transition`, plus a new hover rule immediately after it:

```scss
.profile-photo {
  width: 140px;
  height: 140px;
  object-fit: cover;
  border-radius: 12px;
  flex-shrink: 0;
  filter: grayscale(1);
  transition: filter 250ms ease, transform 250ms ease;
}

.profile-photo:hover {
  filter: grayscale(0);
  transform: scale(1.03);
}
```

- [ ] **Step 2: Add hero-scoped social icon hover effect**

Append after the mobile media query block in `main.scss`:

```scss
/* Hero socials: opacity/lift hover, overriding the shared invert-on-hover
   behavior from light.scss/dark.scss so both themes behave the same way
   here. Icons outside the hero (top nav) are unaffected. */
.intro-container .social img {
  filter: none !important;
}

.intro-container .social {
  opacity: 0.6;
  transition: opacity 150ms ease, transform 150ms ease;
}

.intro-container .social:hover {
  opacity: 1;
  transform: translateY(-2px);
}
```

- [ ] **Step 3: Add hero entrance animation**

Append to `main.scss`:

```scss
@keyframes hero-fade-in {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.intro-container {
  animation: hero-fade-in 400ms ease-out;
}
```

- [ ] **Step 4: Respect `prefers-reduced-motion`**

Append to `main.scss`:

```scss
@media (prefers-reduced-motion: reduce) {
  .intro-container {
    animation: none;
  }

  .profile-photo,
  .intro-container .social {
    transition: none;
  }
}
```

- [ ] **Step 5: Build the site**

Run: `zola build`
Expected: exits 0, no errors.

- [ ] **Step 6: Visually verify**

Run: `zola serve` and open `http://127.0.0.1:1111/`.
Check:
- On page load, the hero fades/slides in briefly, once.
- Hovering the profile photo: it transitions from grayscale to full color and scales up slightly.
- Hovering a social icon inside the hero: it fades from ~60% to 100% opacity and lifts slightly. Confirm this happens the same way in both light and dark theme.
- Hover a social icon in the **top nav** (outside the hero) — confirm its behavior is unchanged from before this task (light theme: inverts on hover; dark theme: stays inverted).
- In browser dev tools, enable "Emulate CSS prefers-reduced-motion: reduce" (Chrome DevTools → Rendering tab) and reload — confirm the entrance animation and hover transitions no longer animate (state still changes, just instantly).

- [ ] **Step 7: Commit**

```bash
git add themes/apollo/sass/main.scss
git commit -m "Add hero hover and entrance effects"
```
