// Payment flow (simulated for now) + course access helpers.
// A student sends a request with name + transfer details; the admin matches it by
// student code or name and activates the course on that account. All the checks
// that matter (who may activate, what a student may read) run in the database.
(function () {
  function sb() { return window.SB; }
  function cfg() { return (window.CONTENT && window.CONTENT.pay) || {}; }

  function courseById(id) {
    const list = window.COURSES || [];
    for (let i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  async function currentUser() {
    return window.Auth ? await Auth.user() : null;
  }

  window.Pay = {
    settings: cfg,
    courseById: courseById,

    price: function (course) {
      const c = cfg();
      const over = c.prices || {};
      const id = course && course.id;
      if (id && over[id] != null) return Number(over[id]);
      return Number(c.price_default || 0);
    },

    currency: function () {
      return I18N.pick(cfg().currency || { ar: "ج.م", en: "EGP" });
    },

    money: function (n) {
      const v = Number(n || 0);
      const s = v % 1 === 0 ? String(v) : v.toFixed(2);
      return s + " " + window.Pay.currency();
    },

    async profile() {
      return window.Profile ? await Profile.get() : null;
    },

    async isAdmin() {
      if (!sb()) return false;
      const r = await sb().rpc("is_admin");
      return !r.error && r.data === true;
    },

    // "guest" (not signed in), true (enrolled), false (not enrolled), null (could not check)
    async enrollmentState(courseId) {
      const u = await currentUser();
      if (!u) return "guest";
      const r = await sb().from("enrollments").select("course_id").eq("course_id", courseId).maybeSingle();
      if (r.error) { console.warn("enrollment check:", r.error.message); return null; }
      return !!r.data;
    },

    async myEnrollments() {
      if (!sb()) return [];
      const r = await sb().from("enrollments").select("course_id,course_title,created_at").order("created_at", { ascending: false });
      return r.error ? [] : (r.data || []);
    },

    async myRequests() {
      if (!sb()) return [];
      const r = await sb().from("payment_requests").select("*").order("created_at", { ascending: false });
      return r.error ? [] : (r.data || []);
    },

    async createRequest(row) {
      const u = await currentUser();
      if (!u) return { error: { message: "not signed in" } };
      const payload = {
        user_id: u.id,
        course_id: row.course_id,
        course_title: row.course_title || null,
        method: row.method,
        amount: row.amount,
        payer_name: row.payer_name,
        payer_phone: row.payer_phone || null,
        reference: row.reference || null,
        note: row.note || null
      };
      const r = await sb().from("payment_requests").insert(payload).select().maybeSingle();
      return r.error ? { error: r.error } : { data: r.data };
    },

    // ---------- admin ----------
    async allRequests() {
      if (!sb()) return [];
      const r = await sb().from("payment_requests").select("*").order("created_at", { ascending: false }).limit(200);
      if (r.error) { console.warn("requests:", r.error.message); return []; }
      return r.data || [];
    },

    async allStudents() {
      if (!sb()) return [];
      const r = await sb().from("profiles").select("id,full_name,email,grade,system,specialization,student_code,phone").order("full_name");
      if (r.error) { console.warn("students:", r.error.message); return []; }
      return r.data || [];
    },

    async allEnrollments() {
      if (!sb()) return [];
      const r = await sb().from("enrollments").select("user_id,course_id,course_title,created_at");
      return r.error ? [] : (r.data || []);
    },

    async approve(id) {
      const r = await sb().rpc("approve_payment", { p_request: id });
      return r.error ? { error: r.error } : { data: r.data };
    },

    async reject(id, note) {
      const r = await sb().rpc("reject_payment", { p_request: id, p_note: note || null });
      return r.error ? { error: r.error } : { data: r.data };
    },

    async grant(userId, courseId, title) {
      const r = await sb().rpc("grant_course", { p_user: userId, p_course: courseId, p_title: title || null });
      return r.error ? { error: r.error } : { data: r.data };
    }
  };
})();
