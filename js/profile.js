// Student profile in Supabase (`profiles`). One row per auth user, guarded by RLS.
(function () {
  function sb() { return window.SB; }

  // Egyptian mobile: 010/011/012/015 + 8 digits, with or without +20 / 0020 / 0.
  // Returns "+201234567890" or null.
  function normalizePhone(value) {
    const s = String(value == null ? "" : value).replace(/[\s\-()]/g, "");
    const m = s.match(/^(?:\+?20|0020|0)?(1[0125]\d{8})$/);
    return m ? "+20" + m[1] : null;
  }

  const FIELDS = ["full_name", "grade", "system", "specialization", "track", "governorate", "phone", "parent_phone", "school", "gender"];

  window.Profile = {
    normalizePhone: normalizePhone,

    async get() {
      if (!sb() || !window.Auth) return null;
      const u = await Auth.user();
      if (!u) return null;
      const res = await sb().from("profiles").select("*").eq("id", u.id).maybeSingle();
      return res.error ? null : res.data;
    },

    // true when the student filled the signup form (old accounts may only have name + email)
    isComplete(p) {
      if (!(p && p.full_name && p.grade != null && p.governorate && p.phone)) return false;
      // second and third secondary also need the system and the track inside it
      if (p.grade > 1) return !!(p.system && p.specialization);
      return true;
    },

    async save(data) {
      if (!sb() || !window.Auth) return { error: { message: "Supabase is not configured" } };
      const u = await Auth.user();
      if (!u) return { error: { message: "not signed in" } };
      const row = { id: u.id, email: u.email };
      FIELDS.forEach(function (k) {
        if (data[k] !== undefined && data[k] !== "") row[k] = data[k];
      });
      if (row.phone) row.phone = normalizePhone(row.phone) || row.phone;
      if (row.parent_phone) row.parent_phone = normalizePhone(row.parent_phone) || row.parent_phone;
      const res = await sb().from("profiles").upsert(row, { onConflict: "id" }).select().maybeSingle();
      return res.error ? { error: res.error } : { data: res.data };
    }
  };
})();
