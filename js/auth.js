// Auth helpers using Supabase email codes (no password).
(function () {
  const sb = window.SB;

  window.Auth = {
    async user() {
      if (!sb) return null;
      const res = await sb.auth.getSession();
      return res.data && res.data.session ? res.data.session.user : null;
    },
    async sendCode(email, name) {
      if (!sb) return { message: "Supabase is not configured" };
      const res = await sb.auth.signInWithOtp({ email: email, options: { shouldCreateUser: true, data: name ? { full_name: name } : {} } });
      return res.error || null;
    },
    async verify(email, token) {
      if (!sb) return { error: { message: "Supabase is not configured" } };
      const res = await sb.auth.verifyOtp({ email: email, token: token, type: "email" });
      return { user: res.data && res.data.user, error: res.error };
    },
    async logout() {
      if (sb) await sb.auth.signOut();
      location.href = "index.html";
    }
  };

  // The small nav link on the course page: "Log in" or "Log out (email)".
  async function paintAuthLink() {
    const a = document.getElementById("authlink");
    if (!a) return;
    const u = await Auth.user();
    if (u) {
      a.textContent = I18N.t("logout") + " (" + u.email + ")";
      a.href = "#";
      a.onclick = function (e) { e.preventDefault(); Auth.logout(); };
    } else {
      a.textContent = I18N.t("nav_login");
      a.href = "login.html";
      a.onclick = null;
    }
  }

  document.addEventListener("DOMContentLoaded", paintAuthLink);
  document.addEventListener("langchange", paintAuthLink);
})();
