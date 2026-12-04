# Prototype: Egyptian Baccalaureate platform (placeholder name)
Plain HTML/CSS/JS, no build step. Run: `python3 -m http.server 8080` then open http://localhost:8080
- index.html: grade -> subject filter, course cards
- course.html?id=c1: player + lesson list. Video pauses at checkpoints until the question is solved. Lessons with no checkpoints play normally.
- Test offline: course.html?id=c1&provider=mock&autoplay=1&speed=8
- Brand name: js/config.js (BRAND). Colors: css/style.css (:root).
- Video: js/providers/{youtube,bunny}.js share one interface. Switch a lesson by changing provider + video_ref in data (js/data.js now, `lessons` table later).
- Student data: js/store.js uses Supabase when js/config.js has URL+key, else localStorage. Tables: supabase/schema.sql
Not done yet: login (Supabase Auth), payments, teacher dashboard, real content.
Texts, names and images: js/content.js + images/ (placeholders). A dashboard can later store them in a Supabase `site_settings` table.
