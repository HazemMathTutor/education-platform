// Sample course data. Later this comes from the Supabase tables (see supabase/schema.sql).
// Texts are {ar, en}; the pages pick the current language.
// "provider" + "video_ref" are the ONLY video-specific fields: switching to Bunny = change provider to "bunny" and video_ref to the Bunny video GUID.
//
// Grades: first secondary is one grade on its own. Second and third secondary belong to a
// system (ثانوية عامة = "general", بكالوريا = "bac"), and every system has its own tracks
// (general: علمي علوم / علمي رياضة / أدبي, bac: آداب وفنون / طب / هندسة / تجاري).
// The editable copy for all of that lives in js/content.js under `grades`; this file only reads it.
// A course carries grade (1-3) plus optional `system` and `track`: no `system` means it shows
// in every system of that grade, and no `track` means it shows in every track of that system.

window.Grades = (function () {
  function model() {
    return (window.CONTENT && window.CONTENT.grades) || { first: null, levels: [], systems: [] };
  }
  function systems() { return model().systems || []; }
  function first() { return model().first || null; }
  function system(id) {
    const list = systems();
    for (let i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function grade(sysId, level) {
    const s = system(sysId);
    if (!s) return null;
    const list = s.grades || [];
    for (let i = 0; i < list.length; i++) if (list[i].level === level) return list[i];
    return null;
  }
  function tracks(sysId) { const s = system(sysId); return (s && s.tracks) || []; }
  function track(sysId, id) {
    const list = tracks(sysId);
    for (let i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  // 1 / 2 / 3 with a plain name, for the sign-up select.
  function levels() {
    const out = [];
    const f = first();
    if (f) out.push({ level: f.level, name: f.name });
    (model().levels || []).forEach(function (l) {
      if (!out.some(function (o) { return o.level === l.level; })) out.push({ level: l.level, name: l.name });
    });
    return out.sort(function (a, b) { return a.level - b.level; });
  }
  // Full display label for a selection: {level, system, track} -> {ar, en}.
  function label(sel) {
    if (!sel) return { ar: "", en: "" };
    const f = first();
    if (sel.level <= 1 || !sel.system) return f ? f.name : { ar: "", en: "" };
    const g = grade(sel.system, sel.level);
    const base = g ? g.name : { ar: "", en: "" };
    const t = sel.track ? track(sel.system, sel.track) : null;
    if (!t) return base;
    return { ar: base.ar + " · " + t.name.ar, en: base.en + " · " + t.name.en };
  }
  return {
    model: model, systems: systems, first: first, system: system,
    grade: grade, tracks: tracks, track: track, levels: levels, label: label
  };
})();

window.SUBJECTS = [
  { id: "ar", name: { ar: "اللغة العربية", en: "Arabic" }, image: "images/ar.svg", icon: "ع", color: "#0f766e" },
  { id: "en", name: { ar: "اللغة الإنجليزية", en: "English" }, image: "images/en.svg", icon: "E", color: "#b45309" },
  { id: "math", name: { ar: "الرياضيات", en: "Math" }, image: "images/math.svg", icon: "∑", color: "#1d4ed8" },
  { id: "phys", name: { ar: "الفيزياء", en: "Physics" }, image: "images/phys.svg", icon: "⚛", color: "#7c3aed" },
  { id: "chem", name: { ar: "الكيمياء", en: "Chemistry" }, image: "images/chem.svg", icon: "⚗", color: "#be185d" },
  { id: "bio", name: { ar: "الأحياء", en: "Biology" }, image: "images/bio.svg", icon: "✿", color: "#15803d" }
];

const TEACHER = { ar: "أ. حازم حسن", en: "Mr. Hazem Hassan" };

window.COURSES = [
  // ---------- first secondary (no system, no track) ----------
  {
    id: "c1", grade: 1, subject: "phys",
    title: { ar: "الفيزياء: الحركة والقوى", en: "Physics: Motion and Forces" },
    teacher: TEACHER,
    lessons: [
      {
        id: "l1", title: { ar: "مقدمة في الحركة", en: "Introduction to motion" },
        provider: "youtube", video_ref: "M7lc1UVf-VE", duration: 90,
        checkpoints: [
          { at: 20, q: { ar: "إذا تحرك جسم بسرعة ثابتة، فإن عجلته تساوي:", en: "If a body moves at constant speed, its acceleration equals:" }, opts: [{ ar: "صفر", en: "Zero" }, { ar: "سرعة الجسم", en: "Its speed" }, { ar: "ضعف السرعة", en: "Twice its speed" }], correct: 0, why: { ar: "لأن السرعة ثابتة مفيش تغير في السرعة، فالعجلة = صفر.", en: "Constant speed means the speed does not change, so acceleration is zero." } },
          { at: 55, q: { ar: "وحدة قياس السرعة في النظام الدولي:", en: "The SI unit of speed is:" }, opts: [{ ar: "كم/ساعة", en: "km/h" }, { ar: "متر/ثانية", en: "m/s" }, { ar: "متر/ثانية²", en: "m/s²" }], correct: 1 }
        ]
      },
      {
        id: "l2", title: { ar: "قوانين نيوتن (بدون أسئلة)", en: "Newton's laws (no questions)" },
        provider: "youtube", video_ref: "M7lc1UVf-VE", duration: 60, checkpoints: []
      },
      {
        id: "l3", title: { ar: "حل مسائل على الحركة", en: "Solving motion problems" },
        provider: "youtube", video_ref: "M7lc1UVf-VE", duration: 75,
        checkpoints: [
          { at: 30, q: { ar: "القوة = الكتلة ×", en: "Force = mass ×" }, opts: [{ ar: "السرعة", en: "speed" }, { ar: "العجلة", en: "acceleration" }, { ar: "الزمن", en: "time" }], correct: 1 }
        ]
      }
    ]
  },
  { id: "c4", grade: 1, subject: "ar", title: { ar: "النحو: أساسيات الجملة", en: "Grammar: sentence basics" }, teacher: TEACHER, lessons: [] },
  { id: "c5", grade: 1, subject: "en", title: { ar: "Grammar Basics", en: "English: Grammar Basics" }, teacher: TEACHER, lessons: [] },

  // ---------- second secondary ----------
  { id: "c2", grade: 2, system: "general", subject: "math", title: { ar: "الرياضيات: التفاضل", en: "Math: Differentiation" }, teacher: TEACHER, lessons: [] },
  { id: "c3", grade: 2, system: "general", subject: "chem", title: { ar: "الكيمياء: الاتزان الكيميائي", en: "Chemistry: Chemical equilibrium" }, teacher: TEACHER, lessons: [] },
  { id: "c6", grade: 2, system: "general", track: "sci_bio", subject: "bio", title: { ar: "الأحياء: الجهاز العصبي", en: "Biology: The nervous system" }, teacher: TEACHER, lessons: [] },
  { id: "c7", grade: 2, system: "general", track: "sci_math", subject: "math", title: { ar: "الرياضيات: حساب المثلثات", en: "Math: Trigonometry" }, teacher: TEACHER, lessons: [] },
  { id: "c8", grade: 2, system: "bac", track: "engineering", subject: "phys", title: { ar: "الفيزياء: الميكانيكا", en: "Physics: Mechanics" }, teacher: TEACHER, lessons: [] },
  { id: "c9", grade: 2, system: "bac", track: "medicine", subject: "chem", title: { ar: "الكيمياء: الكيمياء العضوية", en: "Chemistry: Organic chemistry" }, teacher: TEACHER, lessons: [] },

  // ---------- third secondary ----------
  { id: "c10", grade: 3, system: "general", subject: "phys", title: { ar: "الفيزياء: الكهرباء", en: "Physics: Electricity" }, teacher: TEACHER, lessons: [] },
  { id: "c12", grade: 3, system: "general", track: "literary", subject: "ar", title: { ar: "النحو: البلاغة", en: "Grammar: Rhetoric" }, teacher: TEACHER, lessons: [] },
  { id: "c11", grade: 3, system: "bac", track: "medicine", subject: "chem", title: { ar: "الكيمياء: التحليل الكيميائي", en: "Chemistry: Chemical analysis" }, teacher: TEACHER, lessons: [] }
];

// Old pages read window.GRADES as a plain list of {ar, en} names.
window.GRADES = window.Grades.levels().map(function (l) { return l.name; });
