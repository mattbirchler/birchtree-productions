# Birchtree Productions Website

## Project Overview
Portfolio website for Birchtree Productions, LLC - an indie app development company. Built with vanilla HTML, CSS, and JavaScript.

## Design System

### Colors
- **Accent color**: `rgb(136, 57, 239)` (purple)
- **Accent hover**: `rgb(156, 87, 255)`
- **Gradient**: `linear-gradient(135deg, rgb(136, 57, 239) 0%, #db2777 100%)` (app sub-pages only; the homepage uses no gradients)
- All CSS variables are defined in `styles.css`

### Typography
- Font: Atkinson Hyperlegible Next (Google Fonts)
- App icons use 22% border-radius

### Shared Styles
- All pages use `styles.css` as the base stylesheet
- App sub-pages add page-specific styles in a `<style>` block in the head

## Page Structure

### All Pages Must Include
1. **Background shapes** (app sub-pages only) - Floating colored blobs for visual interest. The homepage (`index.html`) deliberately omits these; see `docs/superpowers/specs/2026-07-21-homepage-calm-redesign-design.md`.
   ```html
   <div class="background-shapes">
       <div class="shape shape-1"></div>
       <div class="shape shape-2"></div>
       <div class="shape shape-3"></div>
   </div>
   ```

2. **Scroll indicator** - Bouncing arrow button at bottom of hero section
   ```html
   <a href="#features" class="scroll-indicator fade-in" aria-label="Scroll down">
       <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
           <polyline points="6 9 12 15 18 9"></polyline>
       </svg>
   </a>
   ```

3. **Dynamic copyright year** - Footer uses JavaScript to show current year
   ```html
   <span id="current-year"></span>
   ```
   ```javascript
   document.getElementById('current-year').textContent = new Date().getFullYear();
   ```

4. **Scroll reveal animations** - Elements with class `scroll-reveal` animate in on scroll

5. **Fade-in animations** - Hero content uses class `fade-in`

### App Sub-Pages Structure
Each app page in `apps/[app-name]/index.html` should have:
- Sticky navigation with app icon and name linking back to home (`../../`)
- Hero section with title, subtitle, download buttons, screenshot, and scroll indicator
- Features section with `id="features"` (scroll indicator target)
- CTA section with dark gradient background
- Footer with privacy policy link and copyright

### Navigation Patterns
- Main site: Full navbar with Apps, Creative, About links
- App pages: Minimal nav with app branding and Features/Pricing links
- All navs use backdrop blur effect when scrolled

## CSS Cache Busting
After making changes to `styles.css`, **always run `./cache-bust.sh`** before committing. This updates all HTML files with a hash-based query parameter (e.g. `styles.css?v=be9fc7ad`) so browsers fetch the latest version instead of serving a stale cached copy.

```bash
./cache-bust.sh
```

## Homepage Styles

The homepage uses its own `home.css` and `home.js`, loaded only by
`index.html`, with every CSS rule scoped under `body.calm`. `index.html` does
not load `styles.css`, so `home.css` is the whole homepage design.

**Never modify `styles.css` when working on the homepage.** Run
`python3 tools/check-isolation.py` to verify isolation holds. It fails if any
rule in `home.css` is unscoped or if either homepage asset is referenced by a
sub-page.

The homepage follows the app pages' look (white cards on `#f7f7f7`, MonoLisa
headings) and has no gradients:

- **Hero**: title and tagline beside `.springboard`, a home screen of every
  app icon around the Birchtree mark. Add a new app's icon there. The grid is
  5x5 with the mark in the middle 3x3, leaving 16 spots; 14 hold apps (Birchcast is
  the latest) and the rest are dashed `.springboard-slot`s. Replace a slot with
  the next app's icon.
- **Apps bento** (`.bento` > `.app-tile`, width via `style="--span: 4"` out of
  12, tinted via `--tint`, which should match that app's `--app-accent`).
  Each tile's `.app-tile-stage` uses one treatment: `stage-phone` (one framed
  iPhone), `stage-pair` (a `.shot-front` phone with a `.shot-back` screen
  behind it), `stage-mac-phone` (a `.shot-mac` window with a `.shot-front`
  phone), `stage-window` (Mac or web capture bleeding off the corner; add
  `stage-window-wide` to zoom in), or `stage-cover` (art with its own
  backdrop). The whole tile is clickable through its "Learn more" link.
- **Images**: resized WebP copies in `images/home/`, about 640px wide for
  phones. Phones come from each app's raw App Store captures (e.g.
  `~/Apps/<App>/scripts/listing-screenshots/shots/` or
  `fastlane/screenshots_raw/`), not the captioned listing images, framed in
  Silver. Newer shots (Quick Reviews 4) are framed with Facet on a
  transparent ground: `facet frame shot.png -c fit -b none --shadow 0
  --padding 0 --device "17 Pro Max" --color Silver`. Older ones used the
  `frames` CLI: `frames -c Silver -d "iPhone 17 Pro Max Portrait" shot.png`.

## App Page Live Demos

App sub-pages use the calm system in `app.css` / `app.js` (scoped under
`body.calm-app`, themed per page with `--app-accent`). Each page shows its
features working instead of describing them:

- **Split hero** (`.app-hero.app-hero-split`): copy on the left, a live
  replica of the app on the right in `.app-hero-stage`.
- **Bento of tiles** (`.bento` > `.tile`, width set with `style="--span: 7"`
  out of 12): each tile is a `.tile-stage` holding a small working replica,
  plus a `.tile-copy` heading and one paragraph.
- **Stepped demos**: put `data-steps="900,700"` on a tile and `app.js`
  advances its `data-step` attribute when it scrolls into view. Children can
  follow with `data-step-text="a|b|c"` and `data-count-from` / `data-count-to`.
  A `[data-replay]` button replays it.
- **Page-local files**: the replicas themselves are styled in
  `apps/<app>/<app>.css` and any bespoke interaction lives in
  `apps/<app>/<app>.js`, with classes prefixed per app. Add both to
  `cache-bust.sh`.
- Headings are MonoLisa Text, self-hosted from `fonts/`.

`apps/pastry/` is the reference implementation.

## File Organization

```
/
├── index.html              # Main landing page
├── home.css                # Homepage-only styles (scoped under body.calm)
├── images/home/            # Resized WebP screenshots used by the homepage
├── home.js                 # Homepage-only behavior
├── styles.css              # Shared styles (app sub-pages)
├── cache-bust.sh           # Run after changing styles.css, home.css, or home.js
├── tools/
│   └── check-isolation.py  # Verifies homepage styles cannot reach sub-pages
├── CLAUDE.md               # This file
├── .gitignore
├── images/                 # All images
│   ├── [app-name].png      # App icons (1024x1024 or similar)
│   ├── matt.jpg            # Profile photo
│   └── [app]-[feature].png # App screenshots
└── apps/
    └── [app-name]/
        ├── index.html      # App landing page
        └── privacy.html    # Privacy policy
```

## Screenshot Guidelines
- Hero screenshots: 16:10 aspect ratio
- Feature screenshots: 4:3 aspect ratio
- Images should be edge-to-edge (no gradient backgrounds needed)
- Use placeholder divs during development:
  ```html
  <div class="screenshot-placeholder">
      <span>filename.png</span>
  </div>
  ```

## Common Patterns

### Download Buttons
```html
<div class="download-buttons">
    <a href="https://apps.apple.com/..." class="download-btn download-btn-primary">
        <!-- Apple icon SVG -->
        Download for iPhone & iPad
    </a>
    <a href="https://apps.apple.com/..." class="download-btn download-btn-secondary">
        <!-- Mac icon SVG -->
        Download for Mac
    </a>
</div>
```

### Feature Sections
- Alternate between normal and `-alt` (gray background) sections
- Use `feature-grid` for image + text layouts
- Use `feature-grid-reverse` to flip the layout

### Analytics
All pages include Plausible analytics:
```html
<script defer data-domain="quickstuff.app" src="https://plausible.io/js/script.js"></script>
```

## Content Guidelines
- Emphasize indie development spirit and early web values
- No algorithms, no tracking, no bloat messaging
- Focus on privacy and on-device processing for apps
- Mention "Founded in 2025" in about section
