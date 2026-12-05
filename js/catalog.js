// Course catalog: courses, lessons (video links) and per-lesson questions live in
// Supabase so the admin app and the site edit the same rows. This module loads them
// into window.COURSES, the shape the pages already use. js/data.js stays as the
// fallback: if the request fails, or the tables are still empty, nothing changes.
//
// Shape produced per course:
//   { id: slug, dbId: uuid, grade, system, track, subject, title:{ar,en},
//     teacher:{ar,en}, price, lessons:[{ id: uuid, title:{ar,en}, provider,
//     video_ref, duration, checkpoints:[{ id, at, q:{ar,en}, opts:[{ar,en}],
//     correct, why:{ar,en} }] }] }
window.Catalog = (function () {
  const STATIC = (window.COURSES || []).slice();
  let rows = { courses: [], lessons: [], questions: [] };
  let loaded = false;

  function txt(row, base) {
    const ar = row[base + "_ar"] || row[base] || "";
    const en = row[base + "_en"] || row[base] || ar;
    return { ar: ar, en: en };
  }

  function option(o) {
    if (o == null) return { ar: "", en: "" };
    if (typeof o === "string") return { ar: o, en: o };
    return { ar: o.ar || o.en || "", en: o.en || o.ar || "" };
  }

  function toSite() {
    const byLesson = {};
    rows.questions.forEach(function (q) {
      (byLesson[q.lesson_id] = byLesson[q.lesson_id] || []).push(q);
    });
    const byCourse = {};
    rows.lessons.forEach(function (l) {
      (byCourse[l.course_id] = byCourse[l.course_id] || []).push(l);
    });
    return rows.courses.map(function (c) {
      const lessons = (byCourse[c.id] || []).slice().sort(function (a, b) {
        return (a.position || 0) - (b.position || 0);
      }).map(function (l) {
        const cps = (byLesson[l.id] || []).slice().sort(function (a, b) {
          return (a.position || 0) - (b.position || 0);
        }).map(function (q) {
          const opts = Array.isArray(q.options) ? q.options.map(option) : [];
          return {
            id: q.id,
            at: q.at_second == null ? null : Number(q.at_second),
            q: { ar: q.question_ar || q.question || "", en: q.question_en || q.question_ar || q.question || "" },
            opts: opts,
            correct: Number(q.correct_index || 0),
            why: {
              ar: q.explanation_ar || "",
              en: q.explanation_en || q.explanation_ar || ""
            }
          };
        });
        return {
          id: l.id,
          slug: l.slug,
          title: txt(l, "title"),
          provider: l.provider || "youtube",
          video_ref: l.video_ref || "",
          duration: Number(l.duration_s || 0),
          checkpoints: cps
        };
      });
      return {
        id: c.slug || c.id,
        dbId: c.id,
        grade: c.grade,
        system: c.system || null,
        track: c.track || null,
        subject: c.subject,
        title: txt(c, "title"),
        teacher: txt(c, "teacher"),
        price: c.price == null ? null : Number(c.price),
        lessons: lessons
      };
    });
  }

  function apply(list) {
    const arr = window.COURSES;
    arr.length = 0;
    list.forEach(function (c) { arr.push(c); });
    loaded = true;
  }

  async function fetchAll() {
    const sb = window.SB;
    if (!sb) return null;
    const res = await Promise.all([
      sb.from("courses").select("*").order("position"),
      sb.from("lessons").select("*").eq("published", true).order("position"),
      sb.from("checkpoints").select("*").order("position")
    ]);
    const err = res.map(function (r) { return r.error; }).filter(Boolean)[0];
    if (err) { console.warn("catalog:", err.message); return null; }
    if (!res[0].data || !res[0].data.length) return null;
    return { courses: res[0].data, lessons: res[1].data || [], questions: res[2].data || [] };
  }

  async function load() {
    const data = await fetchAll();
    if (!data) return false;
    rows = data;
    apply(toSite());
    return true;
  }

  const ready = (async function () {
    try { return await load(); } catch (e) { console.warn("catalog:", e); return false; }
  })();

  return {
    ready: ready,
    loaded: function () { return loaded; },
    reload: load,
    staticCourses: STATIC,
    rows: function () { return rows; },
    siteCourses: toSite
  };
})();
