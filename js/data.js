// Sample course data. Later this comes from the Supabase tables (see supabase/schema.sql).
// Texts are {ar, en}; the pages pick the current language.
// "provider" + "video_ref" are the ONLY video-specific fields: switching to Bunny = change provider to "bunny" and video_ref to the Bunny video GUID.
window.GRADES = [
  { ar: "الصف الأول الثانوي", en: "First secondary" },
  { ar: "الصف الثاني الثانوي", en: "Second secondary" },
  { ar: "الصف الثالث الثانوي", en: "Third secondary" }
];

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
  {
    id: "c1", grade: 1, subject: "phys",
    title: { ar: "الفيزياء: الحركة والقوى", en: "Physics: Motion and Forces" },
    teacher: TEACHER,
    lessons: [
      {
        id: "l1", title: { ar: "مقدمة في الحركة", en: "Introduction to motion" },
        provider: "youtube", video_ref: "M7lc1UVf-VE", duration: 90,
        checkpoints: [
          { at: 20, q: { ar: "إذا تحرك جسم بسرعة ثابتة، فإن عجلته تساوي:", en: "If a body moves at constant speed, its acceleration equals:" }, opts: [{ ar: "صفر", en: "Zero" }, { ar: "سرعة الجسم", en: "Its speed" }, { ar: "ضعف السرعة", en: "Twice its speed" }], correct: 0 },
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
  { id: "c2", grade: 2, subject: "math", title: { ar: "الرياضيات: التفاضل", en: "Math: Differentiation" }, teacher: TEACHER, lessons: [] },
  { id: "c3", grade: 2, subject: "chem", title: { ar: "الكيمياء: الاتزان الكيميائي", en: "Chemistry: Chemical equilibrium" }, teacher: TEACHER, lessons: [] },
  { id: "c4", grade: 1, subject: "ar", title: { ar: "النحو: أساسيات الجملة", en: "Grammar: sentence basics" }, teacher: TEACHER, lessons: [] },
  { id: "c5", grade: 1, subject: "en", title: { ar: "Grammar Basics", en: "English: Grammar Basics" }, teacher: TEACHER, lessons: [] },
  { id: "c6", grade: 2, subject: "bio", title: { ar: "الأحياء: الجهاز العصبي", en: "Biology: The nervous system" }, teacher: TEACHER, lessons: [] }
];
