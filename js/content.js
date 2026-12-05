// Default copy for the whole site, in Arabic and English.
// Everything here is a FALLBACK: the live copy is stored in Supabase, table `site_settings`,
// row id = 'site', column `value` (jsonb). The dashboard writes that row, so texts, banners,
// course images and the footer can change without touching code.
// Anything missing from the stored copy falls back to the defaults below.
window.CONTENT = {
  brand: { ar: "منصتنا", en: "Our Platform" },
  brand_dot: true,
  topbar: {
    ar: "المنصة شغالة على الموبايل واللابتوب، والكورس بيتفتح بكود بيوصلك على إيميلك.",
    en: "Works on phone and laptop. Each course unlocks with a code sent to your email."
  },
  nav: {
    courses: { ar: "الكورسات", en: "Courses" },
    why: { ar: "ليه منصتنا", en: "Why us" },
    how: { ar: "إزاي بتشتغل", en: "How it works" },
    login: { ar: "دخول", en: "Log in" }
  },
  // Grades: first secondary on its own, then two systems (ثانوية عامة / بكالوريا).
  // Second and third secondary are inside a system, and each system has its own tracks.
  grades: {
    first: { id: "first", level: 1, name: { ar: "أولى ثانوي", en: "First secondary" } },
    levels: [
      { level: 2, name: { ar: "تانية ثانوي", en: "Second secondary" } },
      { level: 3, name: { ar: "تالتة ثانوي", en: "Third secondary" } }
    ],
    systems: [
      {
        id: "general",
        name: { ar: "ثانوية عامة", en: "General secondary" },
        tracks: [
          { id: "sci_bio", name: { ar: "علمي علوم", en: "Science (Biology)" } },
          { id: "sci_math", name: { ar: "علمي رياضة", en: "Science (Mathematics)" } },
          { id: "literary", name: { ar: "أدبي", en: "Literary" } }
        ],
        grades: [
          { id: "general-2", level: 2, name: { ar: "تانية ثانوي", en: "Second secondary" } },
          { id: "general-3", level: 3, name: { ar: "تالتة ثانوي", en: "Third secondary" } }
        ]
      },
      {
        id: "bac",
        name: { ar: "بكالوريا", en: "Baccalaureate" },
        tracks: [
          { id: "arts", name: { ar: "آداب وفنون", en: "Arts and humanities" } },
          { id: "medicine", name: { ar: "طب", en: "Medicine" } },
          { id: "engineering", name: { ar: "هندسة", en: "Engineering" } },
          { id: "business", name: { ar: "تجاري", en: "Business" } }
        ],
        grades: [
          { id: "bac-2", level: 2, name: { ar: "تانية بكالوريا", en: "Second baccalaureate" } },
          { id: "bac-3", level: 3, name: { ar: "تالتة بكالوريا", en: "Third baccalaureate" } }
        ]
      }
    ]
  },
  hero: {
    badge: { ar: "شرح تفاعلي للثانوية العامة", en: "Interactive secondary-school lessons" },
    title: { ar: "اتعلم صح، وافهم قبل ما تكمّل", en: "Learn it right. Understand it before you move on." },
    text: {
      ar: "فيديوهات شرح بتوقف في نص الدرس وتطلب منك تحل سؤال، وتصحح لك على طول، وتجمع نقاطك وتتابع تقدمك خطوة بخطوة.",
      en: "Lessons that pause mid-explanation, ask you a question, mark it instantly, and keep your points and progress saved step by step."
    },
    primary: { ar: "شوف الكورسات", en: "Browse courses" },
    secondary: { ar: "إزاي المنصة بتشتغل", en: "How it works" },
    image: "images/hero.svg"
  },
  login: {
    title: { ar: "دخول / حساب جديد", en: "Log in / Sign up" },
    note: { ar: "بإيميلك وبس، من غير باسورد.", en: "Email only. No password." }
  },
  banners: [
    {
      id: "b1", tone: "teal", icon: "video",
      title: { ar: "شرح بالفيديو + أسئلة تفاعلية", en: "Video lesson + live questions" },
      text: { ar: "الفيديو بيقف لحد ما تحل السؤال، فتتأكد إنك فهمت فعلًا.", en: "The video waits until you solve the question, so you know it landed." },
      cta: { ar: "ابدأ من هنا", en: "Start here" },
      url: "#courses", image: ""
    },
    {
      id: "b2", tone: "amber", icon: "chart",
      title: { ar: "نقاطك وتقدمك محفوظين", en: "Your points and progress are saved" },
      text: { ar: "سجّل دخولك من أي جهاز وكمّل من حيث ما وقفت.", en: "Sign in on any device and continue where you stopped." },
      cta: { ar: "اعمل حساب", en: "Create an account" },
      url: "signup.html", image: ""
    },
    {
      id: "b3", tone: "plum", icon: "books",
      title: { ar: "كل المواد في مكان واحد", en: "Every subject in one place" },
      text: { ar: "عربي، إنجليزي، رياضيات، فيزياء، كيمياء، وأحياء.", en: "Arabic, English, Math, Physics, Chemistry and Biology." },
      cta: { ar: "شوف المواد", en: "See subjects" },
      url: "#courses", image: ""
    }
  ],
  courses: {
    title: { ar: "الكورسات المتاحة", en: "Available courses" },
    subtitle: { ar: "اختار صفك والمادة، وابدأ أول درس.", en: "Pick your grade and subject, then start the first lesson." },
    // Leave empty to build the cards from the course list (js/data.js).
    // The dashboard can fill this to control titles, images and order.
    items: []
  },
  // Subjects strip: the counts are worked out from the course list (js/data.js).
  // `counts` lets the dashboard override a number per subject, e.g. { math: { courses: 12, teachers: 4 } }.
  subjects: {
    title: { ar: "المواد الدراسية", en: "Subjects" },
    subtitle: { ar: "كل مادة وعدد المدرسين والكورسات المتاحة فيها.", en: "Every subject, with its teachers and available courses." },
    counts: {}
  },
  why: {
    title: { ar: "ليه منصتنا", en: "Why our platform" },
    items: [
      { icon: "target", title: { ar: "التركيز على الفهم", en: "Built for understanding" }, text: { ar: "مش مجرد فيديو تشغّله وتسيبه. الدرس بيتأكد إنك فاهم قبل ما تكمّل.", en: "Not just a video you play and leave. The lesson checks that you understood before moving on." } },
      { icon: "brain", title: { ar: "أسئلة في نص الدرس", en: "Questions mid-lesson" }, text: { ar: "الفيديو بيستنى إجابتك، والإجابة الصح بتزود نقاطك على طول.", en: "The video waits for your answer, and a correct one adds points right away." } },
      { icon: "chart", title: { ar: "تقدمك محفوظ", en: "Progress saved" }, text: { ar: "نقاطك والدروس اللي خلصتها محفوظة على حسابك، مش على الجهاز.", en: "Your points and finished lessons live on your account, not on one device." } },
      { icon: "device", title: { ar: "مظبوطة للموبايل", en: "Made for your phone" }, text: { ar: "تفتحها من الموبايل أو اللابتوب في أي وقت، وتقدر تضيفها على الشاشة الرئيسية.", en: "Open it on your phone or laptop any time, and add it to your home screen." } }
    ]
  },
  steps: {
    title: { ar: "إزاي بتشتغل المنصة", en: "How it works" },
    items: [
      { title: { ar: "اختار صفك والمادة", en: "Pick your grade and subject" }, text: { ar: "هتلاقي الكورسات المتاحة ليك على طول.", en: "You'll see the courses open to you right away." } },
      { title: { ar: "اتفرج على الشرح", en: "Watch the lesson" }, text: { ar: "من الموبايل أو اللابتوب، في أي وقت.", en: "On your phone or laptop, whenever you like." } },
      { title: { ar: "جاوب في نص الفيديو", en: "Answer as you watch" }, text: { ar: "الفيديو بيقف لحد ما تحل السؤال.", en: "The video pauses until you solve the question." } },
      { title: { ar: "اجمع نقاطك وكمّل", en: "Collect points and continue" }, text: { ar: "كل إجابة صح بتزود نقاطك وتفتح اللي بعده.", en: "Every correct answer adds points and unlocks the next part." } }
    ]
  },
  cta: {
    title: { ar: "جاهز تبدأ؟", en: "Ready to start?" },
    text: { ar: "سجّل بإيميلك، وهنبعتلك كود دخول على طول.", en: "Sign in with your email and we'll send you a login code right away." },
    button: { ar: "اعمل حساب / دخول", en: "Sign up / Log in" }
  },
  genie: {
    enabled: true,
    delay_seconds: 7,
    cooldown_minutes: 20,
    auto_hide_seconds: 40,
    title: { ar: "محتاج حساب؟", en: "Need an account?" },
    text: { ar: "ادخل لو عندك حساب، أو اعمل حساب جديد في دقيقة واحدة.", en: "Log in if you already have one, or create a new account in a minute." },
    login: { ar: "تسجيل الدخول", en: "Log in" },
    signup: { ar: "مستخدم جديد", en: "New user" }
  },
  // Payment. Real money stays OFF until `live` is set to true in this file.
  // While it is false the page shows the demo labels below and no copy
  // buttons, so nobody can send money to a sample address. The flag is read
  // from this file only: the dashboard copy cannot switch it on by itself.
  // prices: optional per-course override, e.g. { c1: 200 }.
  pay: {
    enabled: true,
    live: false,
    test_mode: true,
    currency: { ar: "ج.م", en: "EGP" },
    price_default: 150,
    prices: {},
    // Real details. Fill these in only when live is turned on; empty means not set yet.
    instapay: { handle: "", name: { ar: "حازم حسن", en: "Hazem Hassan" } },
    vodafone: { number: "", name: { ar: "حازم حسن", en: "Hazem Hassan" } },
    // Shown instead of the real details while live is false.
    demo: {
      instapay_label: { ar: "عنوان تجريبي - لا ترسل أي مبلغ", en: "Demo address - do not send money" },
      vodafone_label: { ar: "رقم تجريبي - لا ترسل أي مبلغ", en: "Demo number - do not send money" }
    }
  },
  footer: {
    about: {
      ar: "منصة شرح تفاعلي للثانوية العامة: فيديوهات بتسألك، ونقاط بتتابع تقدمك.",
      en: "An interactive platform for secondary school: lessons that ask questions, and points that track your progress."
    },
    links: [
      { label: { ar: "الكورسات", en: "Courses" }, url: "#courses" },
      { label: { ar: "إزاي بتشتغل", en: "How it works" }, url: "#how" },
      { label: { ar: "تسجيل الدخول", en: "Log in" }, url: "login.html" }
    ],
    email: "hazem.hassan.math@gmail.com",
    copyright: { ar: "© {year} منصتنا. جميع الحقوق محفوظة.", en: "© {year} Our Platform. All rights reserved." },
    note: { ar: "نسخة تجريبية، والمحتوى بيتحدّث باستمرار.", en: "Beta version, and content keeps improving." }
  }
};

// Deep-merge the stored copy over the defaults (stored values win, missing keys fall back).
function deepMerge(base, extra) {
  if (Array.isArray(base)) return Array.isArray(extra) ? extra : base;
  if (base && typeof base === "object") {
    if (!extra || typeof extra !== "object") return base;
    const out = {};
    for (const k in base) out[k] = k in extra ? deepMerge(base[k], extra[k]) : base[k];
    for (const k in extra) if (!(k in out)) out[k] = extra[k];
    return out;
  }
  return extra === undefined || extra === null ? base : extra;
}

window.SiteContent = {
  defaults: window.CONTENT,
  loaded: false,
  // Load the editable copy from Supabase. Any failure keeps the local defaults.
  load: async function () {
    try {
      if (!window.SB) return window.CONTENT;
      const res = await window.SB.from("site_settings").select("value").eq("id", "site").maybeSingle();
      if (res.error) { console.warn("site_settings:", res.error.message); return window.CONTENT; }
      const stored = res.data && res.data.value;
      if (stored && typeof stored === "object") {
        window.CONTENT = deepMerge(window.CONTENT, stored);
        this.loaded = true;
      }
    } catch (e) {
      console.warn("site_settings load failed", e);
    }
    return window.CONTENT;
  }
};
