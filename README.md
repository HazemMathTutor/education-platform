# Egyptian Baccalaureate platform (placeholder name)

Plain HTML/CSS/JS, no build step. Run locally: `python3 -m http.server 8080` then open http://localhost:8080

## Pages
- `index.html`: promo home page. Hero, promo banners (ads), course cards with images, "why us", "how it works", a small login/signup box, and the footer with the copyright line.
- `login.html`: full login / sign-up page (email + 6-8 digit code, no password).
- `course.html?id=c1`: player + lesson list. The video pauses at checkpoints until the question is solved. Lessons with no checkpoints play normally.
- Test offline: `course.html?id=c1&provider=mock&autoplay=1&speed=8`

## Languages
Arabic and English, with the direction switching (RTL / LTR). The button in the header toggles them; the choice is remembered in the browser. `?lang=en` or `?lang=ar` forces one for a link.

## Where the content lives
1. `js/content.js` holds the default copy for every text, banner, course card and the footer, in both languages.
2. The live copy is stored in Supabase, table `site_settings`, row `id = 'site'`, column `value` (jsonb). The dashboard writes that row. Anything missing from it falls back to the defaults, so a partial edit is safe.
3. Course lists and lessons: `js/data.js` now, Supabase `courses` / `lessons` / `checkpoints` later (see `supabase/schema.sql`).
   Each course carries `grade` (1-3) plus optional `system` (`general` / `bac`) and `track`.
4. Grades live in `js/content.js` under `grades`: first secondary on its own, then two systems
   (ثانوية عامة / بكالوريا) with their own second/third grades and tracks. `js/data.js` exposes
   `window.Grades` to read that model. The sign-up form and the course picker both use it.
5. Brand name: `CONTENT.brand`. Colors: `css/style.css` (`:root`).

## Data
Student data: `js/store.js` uses Supabase when `js/config.js` has URL + key, otherwise localStorage. Tables: `supabase/schema.sql`.

## Still open
Payments, teacher dashboard, real content, a custom sender domain for email deliverability.
