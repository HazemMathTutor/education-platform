// Builds supabase/content.sql from js/data.js so the database starts with exactly
// the courses, lessons and questions the site shows today. Run: node tools/gen_seed.js
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");
const ctx = { window: {}, document: {}, localStorage: {} };
ctx.globalThis = ctx;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, "js/content.js"), "utf8"), ctx, { filename: "content.js" });
vm.runInContext(fs.readFileSync(path.join(root, "js/data.js"), "utf8"), ctx, { filename: "data.js" });
const COURSES = ctx.window.COURSES || [];

function q(v) {
  if (v === null || v === undefined) return "null";
  return "'" + String(v).replace(/'/g, "''") + "'";
}
function n(v) { return v === null || v === undefined || v === "" ? "null" : Number(v); }
function b(v) { return v ? "true" : "false"; }
function json(v) { return q(JSON.stringify(v)); }

const out = [];
let coursePos = 0;
for (const c of COURSES) {
  coursePos += 10;
  out.push(
    "insert into public.courses (slug, title, title_ar, title_en, subject, grade, system, track, teacher, teacher_ar, teacher_en, published, position)\n" +
    "values (" + [
      q(c.id), q((c.title || {}).ar), q((c.title || {}).ar), q((c.title || {}).en),
      q(c.subject), n(c.grade), q(c.system || null), q(c.track || null),
      q((c.teacher || {}).ar), q((c.teacher || {}).ar), q((c.teacher || {}).en),
      "true", String(coursePos)
    ].join(", ") + ")\n" +
    "on conflict (slug) do update set title = excluded.title, title_ar = excluded.title_ar, title_en = excluded.title_en,\n" +
    "  subject = excluded.subject, grade = excluded.grade, system = excluded.system, track = excluded.track,\n" +
    "  teacher = excluded.teacher, teacher_ar = excluded.teacher_ar, teacher_en = excluded.teacher_en, position = excluded.position;"
  );
  let lessonPos = 0;
  for (const l of (c.lessons || [])) {
    lessonPos += 10;
    out.push(
      "insert into public.lessons (course_id, slug, position, title, title_ar, title_en, provider, video_ref, duration_s, published)\n" +
      "select c.id, " + [q(l.id), String(lessonPos), q((l.title || {}).ar), q((l.title || {}).ar), q((l.title || {}).en),
        q(l.provider || "youtube"), q(l.video_ref || ""), n(l.duration)].join(", ") + ", true\n" +
      "  from public.courses c where c.slug = " + q(c.id) + "\n" +
      "on conflict (slug) do update set course_id = excluded.course_id, position = excluded.position,\n" +
      "  title = excluded.title, title_ar = excluded.title_ar, title_en = excluded.title_en,\n" +
      "  provider = excluded.provider, video_ref = excluded.video_ref, duration_s = excluded.duration_s;"
    );
    let qPos = 0;
    for (const cp of (l.checkpoints || [])) {
      qPos += 10;
      out.push(
        "insert into public.checkpoints (lesson_id, position, at_second, question, question_ar, question_en, options, correct_index)\n" +
        "select l.id, " + [String(qPos), n(cp.at), q((cp.q || {}).ar), q((cp.q || {}).ar), q((cp.q || {}).en),
          json(cp.opts || []), n(cp.correct)].join(", ") + "\n" +
        "  from public.lessons l where l.slug = " + q(l.id) + "\n" +
        "on conflict (lesson_id, position) do update set at_second = excluded.at_second, question = excluded.question,\n" +
        "  question_ar = excluded.question_ar, question_en = excluded.question_en, options = excluded.options, correct_index = excluded.correct_index;"
      );
    }
  }
}

process.stdout.write(out.join("\n") + "\n");
