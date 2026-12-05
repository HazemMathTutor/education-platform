# Egyptian Baccalaureate platform (placeholder name)

Plain HTML/CSS/JS, no build step. Run locally: `python3 -m http.server 8080` then open http://localhost:8080

## Pages
- `index.html`: promo home page. Hero, promo banners (ads), course cards with images, subjects strip, "why us", "how it works", a small login/signup box, and the footer.
- `login.html`: full login / sign-up page (email + 6-8 digit code, no password).
- `signup.html`: the student form (name, grade, system, specialization, governorate, mobiles, school, gender) plus the test-only notice and consent box.
- `course.html?id=c1`: player + lesson list. The video pauses at checkpoints until the question is solved. A course opens only when it is on the student's account; otherwise the player shows the subscribe card.
- `pay.html?id=c1`: the payment screen. Method (InstaPay / Vodafone Cash), the transfer instructions, then the form where the student enters the name, phone and reference of the transfer they made.
- `account.html`: the student's page. Student code, unlocked courses, payment requests and their status.
- `admin.html`: the owner's page. Pending payment requests, search by student code or name, activate a course, reject a request, manual activation, and the student list with codes.
- Test offline: `course.html?id=c1&provider=mock&autoplay=1&speed=8` (still needs the course on the account).

## Languages
Arabic and English, with the direction switching (RTL / LTR). The button in the header toggles them; the choice is remembered in the browser. `?lang=en` or `?lang=ar` forces one for a link.

## Where the content lives
1. `js/content.js` holds the default copy for every text, banner, course card, payment details and the footer, in both languages.
2. The live copy is stored in Supabase, table `site_settings`, row `id = 'site'`, column `value` (jsonb). The dashboard writes that row. Anything missing from it falls back to the defaults, so a partial edit is safe.
3. Course lists and lessons: `js/data.js` now, Supabase `courses` / `lessons` / `checkpoints` later (see `supabase/schema.sql`).
   Each course carries `grade` (1-3) plus optional `system` (`general` / `bac`) and `track`.
4. Grades live in `js/content.js` under `grades`: first secondary on its own, then two systems
   (ثانوية عامة / بكالوريا) with their own second/third grades and tracks. `js/data.js` exposes
   `window.Grades` to read that model. The sign-up form and the course picker both use it.
5. Brand name: `CONTENT.brand`. Colors: `css/style.css` (`:root`).

## Payment and course activation (simulated)
There is no real payment yet. The whole journey is built so it can be switched on later:

1. Every student gets a short unique **student code** (`HM-1001`, …) from the `profiles.student_code`
   column. It shows next to the name in the admin panel, on the student's account page and after sign-up.
2. On `pay.html` the student picks a method. While `pay.live` is off the page shows a big "محاكاة: مفيش فلوس بتتحول"
   banner with a demo reference, a non-routable label instead of the InstaPay address / Vodafone number,
   and no copy buttons, so nobody can send money to a placeholder. The form is still filled and submitted.
3. That writes a row in `payment_requests` with `status = 'pending'`.
4. In `admin.html` the owner searches by student code or name, matches the transfer and taps
   **فعّل الكورس**. The database function inserts the `enrollments` row, and the course unlocks on the
   student's account immediately (reload `course.html`). **رفض** records a reason instead.
5. **تفعيل يدوي** grants a course to a student without a request, for a transfer that arrived with no form.

Settings (edit `js/content.js`, or override in the `site_settings` row):
- `pay.live` — **the only switch for real money.** `false` (default) = demo labels, no copy buttons, no
  send instructions. `true` = the real address/number below are shown. It is read from `js/content.js`
  only, so the dashboard copy cannot turn it on by itself.
- `pay.instapay.handle` / `pay.instapay.name` — the real InstaPay address (IPA). Empty until filled in.
- `pay.vodafone.number` / `pay.vodafone.name` — the real Vodafone Cash number. Empty until filled in.
- `pay.demo.instapay_label` / `pay.demo.vodafone_label` — the labels shown instead while `live` is off.
- `pay.price_default` and `pay.prices` (`{ c1: 200 }` per course).
- `pay.test_mode` — shows the small "no real payment" note under the title.

Run `supabase/payments.sql` once in the Supabase SQL editor. It adds the student code, the `admins`
table, `payment_requests`, `enrollments`, and the `is_admin()` / `approve_payment()` /
`reject_payment()` / `grant_course()` functions. Authorization is in the database: students can only
insert their own pending request and read their own rows; only an email listed in `admins` can approve,
reject or grant. To add another admin, insert their email into `admins`.

## Data
Student data: `js/store.js` uses Supabase when `js/config.js` has URL + key, otherwise localStorage. Tables: `supabase/schema.sql`.

## Still open
- Real payment verification (a transfer must be matched by hand until a bank/InstaPay integration exists).
- Emailing the student when a course is activated (Brevo SMTP is already set up for Supabase auth mail;
  sending the activation notice needs a small server-side function).
- Teacher dashboard, real content, a custom sender domain for email deliverability.
