// Shared UI: brand/nav, language button, footer, and the small email-code login widget.
(function () {
  const C = function () { return window.CONTENT; };
  const yearText = function (tpl) { return String(tpl || "").split("{year}").join(String(new Date().getFullYear())); };

  function renderBrand() {
    const brand = document.getElementById("brand");
    if (!brand) return;
    brand.href = "index.html";
    brand.innerHTML = "";
    brand.appendChild(document.createTextNode(I18N.pick(C().brand)));
    if (C().brand_dot !== false) {
      const b = document.createElement("b");
      b.textContent = ".";
      brand.appendChild(b);
    }
  }

  function renderNav() {
    const nav = document.getElementById("nav");
    if (!nav) return;
    nav.innerHTML = "";
    const links = [["courses", "#courses"], ["why", "#why"], ["how", "#how"]];
    links.forEach(function (pair) {
      const a = document.createElement("a");
      a.href = pair[1];
      a.textContent = I18N.pick(C().nav[pair[0]]);
      nav.appendChild(a);
    });
  }

  function renderTopbar() {
    const el = document.getElementById("topbarText");
    if (el) el.textContent = I18N.pick(C().topbar);
  }

  function renderActions() {
    const b = document.getElementById("loginBtn");
    if (!b) return;
    if (LW.user) {
      b.href = "account.html";
      b.textContent = I18N.t("my_account");
      return;
    }
    b.href = "login.html";
    b.textContent = I18N.pick((C().nav || {}).login) || I18N.t("nav_login");
  }

  function renderFooter() {
    const foot = document.getElementById("foot");
    if (!foot) return;
    const F = C().footer || {};
    foot.innerHTML = "";

    const grid = document.createElement("div");
    grid.className = "wrap foot-grid";

    const brandCol = document.createElement("div");
    brandCol.className = "foot-brand";
    const logo = document.createElement("div");
    logo.className = "logo";
    logo.textContent = I18N.pick(C().brand);
    const about = document.createElement("p");
    about.className = "foot-about";
    about.textContent = I18N.pick(F.about);
    brandCol.appendChild(logo);
    brandCol.appendChild(about);

    const linksCol = document.createElement("div");
    const h4 = document.createElement("h4");
    h4.textContent = I18N.t("footer_links");
    linksCol.appendChild(h4);
    const ul = document.createElement("ul");
    (F.links || []).forEach(function (l) {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = l.url;
      a.textContent = I18N.pick(l.label);
      li.appendChild(a);
      ul.appendChild(li);
    });
    linksCol.appendChild(ul);

    const contactCol = document.createElement("div");
    const h5 = document.createElement("h4");
    h5.textContent = I18N.t("footer_contact");
    contactCol.appendChild(h5);
    if (F.email) {
      const a = document.createElement("a");
      a.className = "foot-mail";
      a.href = "mailto:" + F.email;
      a.dir = "ltr";
      a.textContent = F.email;
      contactCol.appendChild(a);
    }
    if (F.note) {
      const p = document.createElement("p");
      p.className = "foot-note";
      p.textContent = I18N.pick(F.note);
      contactCol.appendChild(p);
    }

    grid.appendChild(brandCol);
    grid.appendChild(linksCol);
    grid.appendChild(contactCol);

    const bar = document.createElement("div");
    bar.className = "foot-bar";
    const barIn = document.createElement("div");
    barIn.className = "wrap";
    barIn.textContent = yearText(I18N.pick(F.copyright));
    bar.appendChild(barIn);

    foot.appendChild(grid);
    foot.appendChild(bar);
  }

  // ---------- small login widget ----------
  const LW = { step: "email", email: "", name: "", user: null, profile: null, error: "", busy: false, mounted: false };

  function field(input) { return input; }

  function buildLogin() {
    const box = document.createElement("div");
    box.className = "lw";

    const title = document.createElement("h3");
    title.className = "lw-title";
    title.textContent = I18N.pick((C().login || {}).title) || I18N.t("login_title");
    box.appendChild(title);

    if (LW.user) {
      const u = LW.user;
      const name = (LW.profile && LW.profile.full_name) || (u.user_metadata && u.user_metadata.full_name) || u.email || "";
      const hello = document.createElement("p");
      hello.className = "lw-hello";
      hello.appendChild(document.createTextNode(I18N.t("welcome", { name: name })));
      if (LW.profile && LW.profile.student_code) {
        const badge = document.createElement("span");
        badge.className = "code-badge";
        badge.textContent = LW.profile.student_code;
        hello.appendChild(document.createTextNode(" "));
        hello.appendChild(badge);
      }
      box.appendChild(hello);

      const row = document.createElement("div");
      row.className = "lw-row";
      const mine = document.createElement("a");
      mine.className = "btn sm";
      mine.href = "account.html";
      mine.textContent = I18N.t("my_account");
      const out = document.createElement("button");
      out.className = "btn sm ghost";
      out.type = "button";
      out.textContent = I18N.t("logout");
      out.onclick = function () { Auth.logout(); };
      row.appendChild(mine);
      row.appendChild(out);
      box.appendChild(row);
      return box;
    }

    if (LW.step === "code") {
      const note = document.createElement("p");
      note.className = "lw-note";
      note.textContent = I18N.t("code_sent", { email: LW.email });
      box.appendChild(note);

      const code = document.createElement("input");
      code.className = "lw-input lw-code";
      code.inputMode = "numeric";
      code.autocomplete = "one-time-code";
      code.dir = "ltr";
      code.placeholder = I18N.t("code_ph");
      code.value = LW.code || "";
      code.oninput = function () { LW.code = code.value; };
      box.appendChild(code);

      const row = document.createElement("div");
      row.className = "lw-row";
      const go = document.createElement("button");
      go.className = "btn";
      go.type = "button";
      go.disabled = LW.busy;
      go.textContent = LW.busy ? "…" : I18N.t("verify");
      go.onclick = submitCode;
      const back = document.createElement("button");
      back.className = "btn ghost";
      back.type = "button";
      back.textContent = I18N.t("change_email");
      back.onclick = function () { LW.step = "email"; LW.code = ""; LW.error = ""; refresh(); };
      row.appendChild(go);
      row.appendChild(back);
      box.appendChild(row);

      if (LW.error) box.appendChild(errorLine(LW.error));
      return box;
    }

    const note = document.createElement("p");
    note.className = "lw-note";
    note.textContent = I18N.t("login_hint");
    box.appendChild(note);

    const name = document.createElement("input");
    name.className = "lw-input";
    name.type = "text";
    name.placeholder = I18N.t("name_ph");
    name.value = LW.name || "";
    name.oninput = function () { LW.name = name.value; };
    box.appendChild(name);

    const email = document.createElement("input");
    email.className = "lw-input";
    email.type = "email";
    email.dir = "ltr";
    email.placeholder = I18N.t("email_ph");
    email.value = LW.email || "";
    email.oninput = function () { LW.email = email.value.trim(); };
    email.onkeydown = function (e) { if (e.key === "Enter") submitEmail(); };
    box.appendChild(email);

    const go = document.createElement("button");
    go.className = "btn block";
    go.type = "button";
    go.disabled = LW.busy;
    go.textContent = LW.busy ? "…" : I18N.t("send_code");
    go.onclick = submitEmail;
    box.appendChild(go);

    const sw = document.createElement("p");
    sw.className = "lw-switch";
    const a = document.createElement("a");
    a.href = "signup.html";
    a.textContent = I18N.t("create_account");
    sw.appendChild(a);
    box.appendChild(sw);

    if (LW.error) box.appendChild(errorLine(LW.error));
    return box;
  }

  function errorLine(msg) {
    const p = document.createElement("p");
    p.className = "lw-err";
    p.textContent = msg;
    return p;
  }

  function refresh() {
    document.querySelectorAll("[data-login-widget]").forEach(function (slot) {
      slot.innerHTML = "";
      slot.appendChild(buildLogin());
    });
  }

  async function submitEmail() {
    if (LW.busy) return;
    if (!LW.email) { LW.error = I18N.t("need_email"); refresh(); return; }
    LW.busy = true; LW.error = ""; refresh();
    const err = await Auth.sendCode(LW.email, LW.name);
    LW.busy = false;
    if (err) { LW.error = I18N.t("send_failed") + (err.message || ""); refresh(); return; }
    LW.step = "code"; LW.code = ""; refresh();
    const c = document.querySelector(".lw-code");
    if (c) c.focus();
  }

  async function submitCode() {
    if (LW.busy) return;
    if (!LW.code) { LW.error = I18N.t("need_code"); refresh(); return; }
    LW.busy = true; LW.error = ""; refresh();
    const r = await Auth.verify(LW.email, LW.code);
    LW.busy = false;
    if (r.error) { LW.error = I18N.t("bad_code"); refresh(); return; }
    LW.user = r.user; LW.step = "email"; LW.code = "";
    if (window.Profile) { try { LW.profile = await Profile.get(); } catch (e) {} }
    refresh();
    document.dispatchEvent(new CustomEvent("loginchange"));
    // A student who has not filled the signup form yet goes there once.
    if (window.Profile && window.Profile.isComplete) {
      try {
        const p = await Profile.get();
        if (!Profile.isComplete(p)) { location.href = "signup.html?complete=1"; return; }
      } catch (e) {}
    }
  }

  async function initLogin() {
    if (!document.querySelector("[data-login-widget]")) return;
    if (window.SB) {
      const u = await Auth.user();
      if (u) {
        LW.user = u;
        if (window.Profile) { try { LW.profile = await Profile.get(); } catch (e) {} }
      }
    }
    refresh();
    renderActions();
  }

  function renderLangButtons() {
    document.querySelectorAll("[data-lang-btn]").forEach(function (b) {
      if (b.dataset.wired) return;
      b.dataset.wired = "1";
      b.addEventListener("click", function () { I18N.toggle(); });
    });
  }

  function renderTitle() {
    const key = document.documentElement.getAttribute("data-title-key");
    if (!key) return;
    const brand = I18N.pick(C().brand);
    document.title = I18N.t(key) + (brand ? " · " + brand : "");
  }

  function renderAll() {
    renderTitle();
    renderTopbar();
    renderBrand();
    renderNav();
    renderActions();
    renderFooter();
    refresh();
  }

  document.addEventListener("langchange", function () {
    renderLangButtons();
    renderAll();
    document.dispatchEvent(new CustomEvent("ui-rendered"));
  });

  window.UI = { renderAll: renderAll, refreshLogin: refresh, renderFooter: renderFooter, renderBrand: renderBrand };

  document.addEventListener("DOMContentLoaded", function () {
    renderLangButtons();
    initLogin();
  });
})();
