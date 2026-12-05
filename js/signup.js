// Sign-up page: collects the student's full data, then sends the email code and creates the account.
// Also used with ?complete=1 by a logged-in student whose profile is still empty.
(function () {
  const $ = function (id) { return document.getElementById(id); };
  const qs = new URLSearchParams(location.search);
  const completeMode = qs.get("complete") === "1";
  // system: general (ثانوية عامة) or bac (بكالوريا); spec: the track inside that system.
  const state = { step: "form", busy: false, email: "", code: "", track: "general", system: "general", spec: "" };

  function val(id) { const el = $(id); return el ? String(el.value || "").trim() : ""; }
  function err(msg) { const e = $("suErr"); if (e) e.textContent = msg || ""; }
  function level() { const n = parseInt(val("grade"), 10); return isNaN(n) ? 1 : n; }

  function fillGrades() {
    const g = $("grade");
    if (!g) return;
    const keep = g.value;
    g.innerHTML = "";
    window.Grades.levels().forEach(function (l) {
      const o = document.createElement("option");
      o.value = String(l.level);
      o.textContent = I18N.pick(l.name);
      g.appendChild(o);
    });
    if (keep) g.value = keep;
  }

  function fillGovs() {
    const gov = $("governorate");
    if (!gov) return;
    const keep = gov.value;
    gov.innerHTML = "";
    (window.GOVERNORATES || []).forEach(function (x) {
      const o = document.createElement("option");
      o.value = x.id;
      o.textContent = I18N.pick(x.name);
      gov.appendChild(o);
    });
    if (keep) gov.value = keep;
  }

  function fillGender() {
    const gen = $("gender");
    if (!gen) return;
    const keep = gen.value;
    gen.innerHTML = "";
    [["", I18N.t("f_optional")], ["male", I18N.t("f_gender_m")], ["female", I18N.t("f_gender_f")]].forEach(function (pair) {
      const o = document.createElement("option");
      o.value = pair[0];
      o.textContent = pair[1];
      gen.appendChild(o);
    });
    gen.value = keep || "";
  }

  // The specialization list depends on the system: general secondary has علمي/أدبي,
  // baccalaureate has its four tracks.
  function fillSpec() {
    const sel = $("specialization");
    if (!sel) return;
    const list = window.Grades.tracks(state.system);
    sel.innerHTML = "";
    const pick = document.createElement("option");
    pick.value = "";
    pick.textContent = I18N.t("f_spec_pick");
    sel.appendChild(pick);
    list.forEach(function (t) {
      const o = document.createElement("option");
      o.value = t.id;
      o.textContent = I18N.pick(t.name);
      sel.appendChild(o);
    });
    if (state.spec && list.some(function (t) { return t.id === state.spec; })) sel.value = state.spec;
    state.spec = sel.value || "";
  }

  function paintTrack() {
    document.querySelectorAll("[data-track]").forEach(function (b) {
      b.classList.toggle("on", b.dataset.track === state.track);
    });
  }

  function paintSystem() {
    document.querySelectorAll("[data-system]").forEach(function (b) {
      b.classList.toggle("on", b.dataset.system === state.system);
    });
  }

  // First secondary has no system and no track. Second and third pick a system, and the
  // track inside it. نوع التعليم (عام / لغات) only applies to general secondary.
  function syncFields() {
    const lvl = level();
    const isFirst = lvl <= 1;
    if (isFirst) state.system = "general";
    const sysField = $("systemField"), specField = $("specField"), trackField = $("trackField");
    if (sysField) sysField.style.display = isFirst ? "none" : "";
    if (specField) specField.style.display = isFirst ? "none" : "";
    if (trackField) trackField.style.display = state.system === "bac" ? "none" : "";
    fillSpec();
    paintSystem();
    paintTrack();
  }

  function collect() {
    const lvl = level();
    return {
      full_name: val("full_name"),
      grade: lvl,
      system: lvl > 1 ? state.system : "general",
      specialization: lvl > 1 ? state.spec : "",
      track: state.system === "bac" ? "" : state.track,
      governorate: val("governorate"),
      phone: val("phone"),
      parent_phone: val("parent_phone"),
      school: val("school"),
      gender: val("gender")
    };
  }

  function validate(d, withEmail) {
    if (!d.full_name) return I18N.t("err_name");
    if (d.grade == null) return I18N.t("err_grade");
    if (d.grade > 1 && !d.specialization) return I18N.t("err_spec");
    if (!d.governorate) return I18N.t("err_gov");
    if (!Profile.normalizePhone(d.phone)) return I18N.t("err_phone");
    if (!Profile.normalizePhone(d.parent_phone)) return I18N.t("err_phone_parent");
    if (withEmail) {
      const em = val("email");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) return I18N.t("err_email");
      const consent = document.getElementById("suConsent");
      if (!consent || !consent.checked) return I18N.t("err_consent");
    }
    return "";
  }

  function busy(on, labelKey) {
    state.busy = on;
    const b = $("suGo");
    if (b) { b.disabled = on; b.textContent = on ? "…" : I18N.t(labelKey); }
  }

  // Show the student code right after the account is created, with a link onward.
  async function showMyCode() {
    const box = document.getElementById("suCodeBox");
    if (!box) return false;
    let p = null;
    try { p = await Profile.get(); } catch (e) {}
    if (!p || !p.student_code) return false;
    const code = document.getElementById("suMyCode");
    if (code) code.textContent = p.student_code;
    box.style.display = "block";
    if (!document.getElementById("suContinue")) {
      const a = document.createElement("a");
      a.id = "suContinue";
      a.className = "btn";
      a.href = "account.html";
      a.style.marginTop = "12px";
      a.textContent = I18N.t("acct_title");
      box.appendChild(a);
    }
    return true;
  }

  async function finish() {
    $("suForm").style.display = "none";
    $("suCode").style.display = "none";
    $("suDone").style.display = "block";
    const shown = await showMyCode();
    if (!shown) setTimeout(function () { location.href = "index.html"; }, 1400);
  }

  async function submitForm() {
    if (state.busy) return;
    const d = collect();
    err("");
    const msg = validate(d, !completeMode);
    if (msg) { err(msg); return; }

    if (completeMode) {
      busy(true, "su_save");
      const r = await Profile.save(d);
      busy(false, "su_save");
      if (r.error) { err(I18N.t("su_save_failed") + " " + r.error.message); return; }
      await finish();
      return;
    }

    state.email = val("email");
    busy(true, "su_continue");
    const sendErr = await Auth.sendCode(state.email, d.full_name);
    busy(false, "su_continue");
    if (sendErr) { err(I18N.t("send_failed") + (sendErr.message || "")); return; }

    state.data = d;
    state.step = "code";
    $("suForm").style.display = "none";
    $("suCode").style.display = "block";
    $("suTo").textContent = state.email;
    const c = $("suCodeInput");
    if (c) c.focus();
  }

  async function submitCode() {
    if (state.busy) return;
    const code = val("suCodeInput");
    err("");
    if (!code) { err(I18N.t("need_code")); return; }
    busy(true, "verify");
    const r = await Auth.verify(state.email, code);
    busy(false, "verify");
    if (r.error) { err(I18N.t("bad_code")); return; }
    const saved = await Profile.save(state.data);
    if (saved.error) console.warn("profile save:", saved.error.message);
    await finish();
  }

  async function prefill() {
    const p = await Profile.get();
    if (!p) return;
    if ($("full_name")) $("full_name").value = p.full_name || "";
    if (p.grade != null && $("grade")) $("grade").value = String(p.grade);
    if (p.system) state.system = p.system;
    if (p.specialization) state.spec = p.specialization;
    if (p.track) state.track = p.track;
    syncFields();
    if (p.specialization && $("specialization")) { $("specialization").value = p.specialization; state.spec = p.specialization; }
    if (p.governorate && $("governorate")) $("governorate").value = p.governorate;
    if ($("phone")) $("phone").value = p.phone || "";
    if ($("parent_phone")) $("parent_phone").value = p.parent_phone || "";
    if ($("school")) $("school").value = p.school || "";
    if (p.gender && $("gender")) $("gender").value = p.gender;
    const u = await Auth.user();
    if (u && $("email")) { $("email").value = u.email || ""; }
  }

  async function boot() {
    await SiteContent.load();
    if (window.UI) UI.renderAll();
    fillGrades();
    fillGovs();
    fillGender();

    document.querySelectorAll("[data-track]").forEach(function (b) {
      b.onclick = function (e) { e.preventDefault(); state.track = b.dataset.track; paintTrack(); };
    });
    document.querySelectorAll("[data-system]").forEach(function (b) {
      b.onclick = function (e) {
        e.preventDefault();
        state.system = b.dataset.system;
        state.spec = "";
        syncFields();
      };
    });
    if ($("grade")) $("grade").onchange = function () { syncFields(); };
    if ($("specialization")) $("specialization").onchange = function () { state.spec = val("specialization"); };
    syncFields();

    if (completeMode) {
      const u = window.SB ? await Auth.user() : null;
      if (!u) { location.replace("signup.html"); return; }
      document.body.classList.add("complete-mode");
      const em = $("emailField");
      if (em) em.style.display = "none";
      await prefill();
      busy(false, "su_save");
    } else {
      busy(false, "su_continue");
    }

    $("suGo").onclick = function (e) { e.preventDefault(); submitForm(); };
    const cg = $("suCodeGo");
    if (cg) cg.onclick = function (e) { e.preventDefault(); submitCode(); };
    const cb = $("suCodeBack");
    if (cb) cb.onclick = function (e) {
      e.preventDefault();
      state.step = "form";
      $("suCode").style.display = "none";
      $("suForm").style.display = "block";
      err("");
    };
    const ci = $("suCodeInput");
    if (ci) ci.onkeydown = function (e) { if (e.key === "Enter") { e.preventDefault(); submitCode(); } };
  }

  document.addEventListener("langchange", function () {
    fillGrades();
    fillGovs();
    fillGender();
    syncFields();
    if (!state.busy) {
      const b = $("suGo");
      if (b) b.textContent = I18N.t(completeMode ? "su_save" : "su_continue");
    }
  });

  document.addEventListener("DOMContentLoaded", boot);
})();
