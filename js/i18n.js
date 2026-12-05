// Language state (Arabic / English) + the UI strings that are not part of the editable content.
// Content itself lives in js/content.js (defaults) and Supabase site_settings (live copy).
(function () {
  const KEY = "ep_lang";
  const q = new URLSearchParams(location.search);
  let lang = q.get("lang") || localStorage.getItem(KEY) || "ar";
  if (lang !== "ar" && lang !== "en") lang = "ar";

  const DICT = {
    ar: {
      lang_btn: "EN", lang_title: "English",
      nav_courses: "الكورسات", nav_why: "ليه منصتنا", nav_how: "إزاي بتشتغل", nav_login: "دخول",
      login_title: "دخول / حساب جديد",
      login_hint: "اكتب إيميلك وهنبعتلك كود. لو أول مرة، هيتعمل لك حساب تلقائي.",
      name_ph: "الاسم (اختياري)",
      email_ph: "you@example.com",
      send_code: "ابعتلي الكود",
      code_sent: "بعتنا كود على {email}. اكتبه هنا (شوف السبام لو مجاش).",
      code_ph: "الكود",
      verify: "دخول",
      change_email: "تغيير الإيميل",
      welcome: "أهلاً، {name}",
      welcome_plain: "أهلاً بيك",
      logout: "خروج",
      need_email: "اكتب الإيميل",
      need_code: "اكتب الكود",
      bad_code: "الكود غلط أو انتهى. جرب تاني أو ابعت كود جديد.",
      send_failed: "مقدرناش نبعت الكود: ",
      points: "النقاط",
      my_courses: "كورساتي",
      all_subjects: "كل المواد",
      lessons: "دروس",
      lesson_one: "درس واحد",
      soon: "قريباً",
      questions_badge: "أسئلة تفاعلية",
      empty_courses: "مفيش كورسات هنا لسه.",
      pick_grade: "١) اختار صفك",
      pick_subject: "٢) اختار المادة",
      subj_courses: "{n} كورسات",
      subj_courses_one: "{n} كورس",
      subj_teachers: "{n} مدرسين",
      subj_teachers_one: "{n} مدرس",
      f_spec_pick: "اختار التخصص",
      all_grades: "كل الصفوف",
      view_note: "بتشوف: {s}",
      view_reset: "رجّعني لكل المواد",
      footer_links: "روابط", footer_contact: "تواصل",
      q_of: "سؤال {i} من {n} · حله علشان تكمل",
      correct: "إجابة صحيحة! +10 نقاط",
      try_again: "مش صح، جرب تاني",
      provider: "مزود الفيديو: {p} · الوقت: {t} ث",
      no_questions: "بدون أسئلة",
      n_questions: "{n} أسئلة",
      lessons_title: "الدروس",
      open_lesson: "افتح الدرس",
      back_home: "الرئيسية",
      not_found: "الكورس مش موجود.",
      su_title: "حساب جديد",
      su_intro: "اكتب بياناتك مرة واحدة. بعد كده هتدخل بكود بيوصلك على إيميلك، من غير باسورد.",
      f_name: "الاسم بالكامل", f_grade: "الصف الدراسي", f_track: "نوع التعليم",
      f_system: "نظام الثانوية", f_system_general: "ثانوية عامة", f_system_bac: "بكالوريا",
      f_specialization: "التخصص", err_spec: "اختار التخصص",
      f_track_general: "عام", f_track_lang: "لغات", f_gov: "المحافظة",
      f_phone: "موبايل الطالب", f_parent: "موبايل ولي الأمر",
      f_school: "المدرسة (اختياري)", f_gender: "النوع (اختياري)", f_optional: "بدون",
      f_gender_m: "ولد", f_gender_f: "بنت", f_email: "الإيميل",
      su_continue: "كمّل", su_save: "احفظ البيانات", su_saved: "تم حفظ بياناتك، جاري التحويل…",
      su_step2_a: "بعتنا كود على", su_step2_b: ". اكتبه هنا علشان نفتح حسابك (شوف السبام لو مجاش).",
      err_name: "اكتب الاسم بالكامل", err_grade: "اختار الصف", err_gov: "اختار المحافظة",
      err_phone: "اكتب رقم موبايل مصري صحيح (010 / 011 / 012 / 015)",
      err_phone_parent: "اكتب رقم موبايل صحيح لولي الأمر",
      err_email: "الإيميل مش صحيح",
      su_save_failed: "مقدرناش نحفظ البيانات:",
      have_account: "عندك حساب؟", login_short: "ادخل من هنا",
      create_account: "حساب جديد؟ سجّل بياناتك",
      my_profile: "بياناتي",
      lang_note: "المنصة بالعربي والإنجليزي"
    },
    en: {
      lang_btn: "ع", lang_title: "العربية",
      nav_courses: "Courses", nav_why: "Why us", nav_how: "How it works", nav_login: "Log in",
      login_title: "Log in / Sign up",
      login_hint: "Enter your email and we'll send you a code. First time? Your account is created automatically.",
      name_ph: "Name (optional)",
      email_ph: "you@example.com",
      send_code: "Send me the code",
      code_sent: "We sent a code to {email}. Enter it here (check spam if it's late).",
      code_ph: "Code",
      verify: "Log in",
      change_email: "Change email",
      welcome: "Welcome, {name}",
      welcome_plain: "Welcome",
      logout: "Log out",
      need_email: "Enter your email",
      need_code: "Enter the code",
      bad_code: "Wrong or expired code. Try again or request a new one.",
      send_failed: "Couldn't send the code: ",
      points: "Points",
      my_courses: "My courses",
      all_subjects: "All subjects",
      lessons: "lessons",
      lesson_one: "1 lesson",
      soon: "Soon",
      questions_badge: "Interactive questions",
      empty_courses: "No courses here yet.",
      pick_grade: "1) Pick your grade",
      pick_subject: "2) Pick the subject",
      subj_courses: "{n} courses",
      subj_courses_one: "{n} course",
      subj_teachers: "{n} teachers",
      subj_teachers_one: "{n} teacher",
      f_spec_pick: "Pick your track",
      all_grades: "All grades",
      view_note: "Showing: {s}",
      view_reset: "Back to all subjects",
      footer_links: "Links", footer_contact: "Contact",
      q_of: "Question {i} of {n} · solve it to continue",
      correct: "Correct! +10 points",
      try_again: "Not quite, try again",
      provider: "Video provider: {p} · time {t}s",
      no_questions: "No questions",
      n_questions: "{n} questions",
      lessons_title: "Lessons",
      open_lesson: "Open lesson",
      back_home: "Home",
      not_found: "Course not found.",
      su_title: "Create your account",
      su_intro: "Fill your details once. After that you sign in with a code sent to your email, no password.",
      f_name: "Full name", f_grade: "Grade", f_track: "Education track",
      f_system: "School system", f_system_general: "General secondary", f_system_bac: "Baccalaureate",
      f_specialization: "Track", err_spec: "Pick your track",
      f_track_general: "General", f_track_lang: "Languages", f_gov: "Governorate",
      f_phone: "Student mobile", f_parent: "Parent mobile",
      f_school: "School (optional)", f_gender: "Gender (optional)", f_optional: "Not set",
      f_gender_m: "Male", f_gender_f: "Female", f_email: "Email",
      su_continue: "Continue", su_save: "Save my details", su_saved: "Saved. Taking you to the site…",
      su_step2_a: "We sent a code to", su_step2_b: ". Enter it here to open your account (check spam if it's late).",
      err_name: "Enter your full name", err_grade: "Pick your grade", err_gov: "Pick your governorate",
      err_phone: "Enter a valid Egyptian mobile (010 / 011 / 012 / 015)",
      err_phone_parent: "Enter a valid parent mobile",
      err_email: "That email doesn't look right",
      su_save_failed: "Couldn't save your details:",
      have_account: "Already have an account?", login_short: "Log in",
      create_account: "New here? Create your account",
      my_profile: "My details",
      lang_note: "Available in Arabic and English"
    }
  };

  function t(key, vars) {
    let s = (DICT[lang] && DICT[lang][key]);
    if (s == null) s = DICT.ar[key];
    if (s == null) s = key;
    if (vars) for (const k in vars) s = s.split("{" + k + "}").join(vars[k]);
    return s;
  }

  function apply() {
    const h = document.documentElement;
    h.setAttribute("lang", lang);
    h.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");
    document.querySelectorAll("[data-t]").forEach(function (el) { el.textContent = t(el.dataset.t); });
    document.querySelectorAll("[data-t-ph]").forEach(function (el) { el.setAttribute("placeholder", t(el.dataset.tPh)); });
    document.querySelectorAll("[data-lang-btn]").forEach(function (el) {
      el.textContent = t("lang_btn");
      el.setAttribute("title", t("lang_title"));
      el.setAttribute("aria-label", t("lang_title"));
    });
    document.dispatchEvent(new CustomEvent("langchange", { detail: { lang: lang } }));
  }

  window.I18N = {
    get lang() { return lang; },
    get dir() { return lang === "ar" ? "rtl" : "ltr"; },
    set: function (l) {
      lang = l === "en" ? "en" : "ar";
      try { localStorage.setItem(KEY, lang); } catch (e) {}
      apply();
    },
    toggle: function () { this.set(lang === "ar" ? "en" : "ar"); },
    // pick({ar:"…",en:"…"}) -> the string for the current language, falling back to Arabic.
    pick: function (v) {
      if (v == null) return "";
      if (typeof v === "string" || typeof v === "number") return String(v);
      return v[lang] != null && v[lang] !== "" ? v[lang] : (v.ar != null ? v.ar : (v.en != null ? v.en : ""));
    },
    t: t,
    apply: apply
  };

  // Old pages call T(...) / L(...) in a few places.
  window.T = t;
  window.L = function (v) { return window.I18N.pick(v); };

  // Apply the language on load (and once the DOM is ready for [data-t] nodes).
  apply();
  document.addEventListener("DOMContentLoaded", apply);
})();
