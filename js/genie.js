// Floating helper ("genie"): waits until the visitor stops moving, then offers Log in / New user.
// Never shows for a signed-in student. Dismissing it keeps it away for a long while.
// Its copy and timings come from CONTENT.genie (editable in Supabase site_settings).
(function () {
  const HIDE_KEY = "ep_genie_hide_until";
  const SKIP_KEY = "ep_genie_skip_session";
  let root = null, bubble = null, idleTimer = null, autoHideTimer = null;
  let loggedIn = false, ready = false, visible = false;

  function conf() {
    const g = (window.CONTENT && window.CONTENT.genie) || {};
    return {
      enabled: g.enabled !== false,
      delay: Math.max(3, Number(g.delay_seconds == null ? 7 : g.delay_seconds)) * 1000,
      cooldown: Math.max(1, Number(g.cooldown_minutes == null ? 20 : g.cooldown_minutes)) * 60 * 1000,
      shortCooldown: 5 * 60 * 1000,
      autoHide: Math.max(15, Number(g.auto_hide_seconds == null ? 40 : g.auto_hide_seconds)) * 1000
    };
  }

  function until() {
    try { return Number(localStorage.getItem(HIDE_KEY) || 0); } catch (e) { return 0; }
  }
  function setUntil(ms) {
    try { localStorage.setItem(HIDE_KEY, String(ms)); } catch (e) {}
  }

  const FACE = '<svg viewBox="0 0 72 72" aria-hidden="true">' +
    '<defs><linearGradient id="gBody" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#1fbfae"/><stop offset="1" stop-color="#0f766e"/></linearGradient></defs>' +
    '<path d="M36 71c-8 0-13-4-13-9 0-4 3-7 7-9-1 4 1 7 5 7 3 0 4-2 7-2s4 2 7 2c4 0 6-3 5-7 4 2 7 5 7 9 0 5-5 9-13 9z" fill="#0f766e" opacity=".45"/>' +
    '<path d="M36 8c12 0 20 9 20 20 0 6-2 9-2 13 0 4 3 6 3 10 0 4-4 6-8 6-4 0-7-3-13-3s-9 3-13 3c-4 0-8-2-8-6 0-4 3-6 3-10 0-4-2-7-2-13C16 17 24 8 36 8z" fill="url(#gBody)"/>' +
    '<path d="M20 20c2-7 8-11 16-11s14 4 16 11c-4-3-10-5-16-5s-12 2-16 5z" fill="#e9a23b"/>' +
    '<circle cx="36" cy="8.5" r="3" fill="#fde68a"/>' +
    '<ellipse cx="29" cy="32" rx="4.6" ry="5.2" fill="#fff"/><ellipse cx="43" cy="32" rx="4.6" ry="5.2" fill="#fff"/>' +
    '<circle cx="30" cy="33" r="2.4" fill="#0b2f2c"/><circle cx="44" cy="33" r="2.4" fill="#0b2f2c"/>' +
    '<path d="M31 42c3 3 7 3 10 0" stroke="#0b2f2c" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
    '<path d="M63 13l1.6 4.2 4.4 1.8-4.4 1.8L63 25l-1.6-4.2L57 19l4.4-1.8z" fill="#fde68a"/>' +
    '<path d="M10 40l1.2 3.1 3.3 1.3-3.3 1.3L10 49l-1.2-3.3L5.5 44.4l3.3-1.3z" fill="#fde68a" opacity=".85"/>' +
    "</svg>";

  function build() {
    if (root) return root;
    const g = (window.CONTENT && window.CONTENT.genie) || {};
    root = document.createElement("div");
    root.className = "genie";
    root.hidden = true;

    bubble = document.createElement("div");
    bubble.className = "genie-bubble";
    bubble.setAttribute("role", "dialog");
    bubble.setAttribute("aria-live", "polite");

    const x = document.createElement("button");
    x.type = "button";
    x.className = "genie-x";
    x.setAttribute("aria-label", I18N.t("close"));
    x.textContent = "×";
    x.onclick = function () { hide(true); };

    const title = document.createElement("div");
    title.className = "genie-title";
    title.textContent = I18N.pick(g.title);

    const text = document.createElement("p");
    text.className = "genie-text";
    text.textContent = I18N.pick(g.text);

    const actions = document.createElement("div");
    actions.className = "genie-actions";
    const a1 = document.createElement("a");
    a1.className = "btn sm";
    a1.href = "login.html";
    a1.textContent = I18N.pick(g.login);
    const a2 = document.createElement("a");
    a2.className = "btn sm ghost";
    a2.href = "signup.html";
    a2.textContent = I18N.pick(g.signup);
    actions.appendChild(a1);
    actions.appendChild(a2);

    bubble.appendChild(x);
    bubble.appendChild(title);
    bubble.appendChild(text);
    bubble.appendChild(actions);

    const face = document.createElement("button");
    face.type = "button";
    face.className = "genie-face";
    face.setAttribute("aria-label", I18N.pick(g.title));
    face.innerHTML = FACE;
    face.onclick = function () { if (visible) hide(true); else show(); };

    root.appendChild(bubble);
    root.appendChild(face);
    document.body.appendChild(root);
    return root;
  }

  function canShow() {
    const c = conf();
    if (!c.enabled || loggedIn || visible) return false;
    if (!document.body || document.body.classList.contains("authpage")) return false;
    return Date.now() >= until();
  }

  function show() {
    if (!canShow()) return;
    build();
    root.hidden = false;
    requestAnimationFrame(function () { root.classList.add("in"); });
    visible = true;
    clearTimeout(autoHideTimer);
    autoHideTimer = setTimeout(function () { hide(false); }, conf().autoHide);
  }

  function hide(dismissed) {
    if (!root) return;
    visible = false;
    root.classList.remove("in");
    setTimeout(function () { if (root && !visible) root.hidden = true; }, 220);
    clearTimeout(autoHideTimer);
    setUntil(Date.now() + (dismissed ? conf().cooldown : conf().shortCooldown));
  }

  function restartIdle() {
    clearTimeout(idleTimer);
    if (loggedIn) return;
    idleTimer = setTimeout(show, conf().delay);
  }

  function onActivity() { restartIdle(); }

  function repaint() {
    if (!root) return;
    const g = (window.CONTENT && window.CONTENT.genie) || {};
    const t = bubble.querySelector(".genie-title");
    const p = bubble.querySelector(".genie-text");
    const links = bubble.querySelectorAll(".genie-actions a");
    const x = bubble.querySelector(".genie-x");
    if (t) t.textContent = I18N.pick(g.title);
    if (p) p.textContent = I18N.pick(g.text);
    if (links[0]) links[0].textContent = I18N.pick(g.login);
    if (links[1]) links[1].textContent = I18N.pick(g.signup);
    if (x) x.setAttribute("aria-label", I18N.t("close"));
  }

  async function boot() {
    if (window.SiteContent && SiteContent.load) { try { await SiteContent.load(); } catch (e) {} }
    if (window.SB && window.Auth) {
      try { loggedIn = !!(await Auth.user()); } catch (e) { loggedIn = false; }
    }
    ready = true;
    if (loggedIn) return;
    ["scroll", "click", "keydown", "touchstart", "wheel"].forEach(function (ev) {
      window.addEventListener(ev, onActivity, { passive: true });
    });
    document.addEventListener("langchange", repaint);
    restartIdle();
  }

  document.addEventListener("DOMContentLoaded", boot);
  window.Genie = { show: show, hide: hide, isLoggedIn: function () { return loggedIn; } };
})();
