// Sign-up page: collects the student's full data, then sends the email code and creates the account.
// Also used with ?complete=1 by a logged-in student whose profile is still empty.
(function () {
  const $ = function (id) { return document.getElementById(id); };
  const qs = new URLSearchParams(location.search);
  const completeMode = qs.get("complete") === "1";
  const state = { step: "form", busy: false, email: "", code: "", track: "general" };

  function val(id) { const el = $(id); return el ? String(el.value || "").trim() : ""; }
  function err(msg) { const e = $("suErr"); if (e) e.textContent = msg || ""; }

  function fillSelects() {
    const g = $("grade");
    if (g) {
      g.innerHTML = "";
      (window.GRADES || []).forEach(function (x, i) {
        const o = document.createElement("option");
        o.value = String(i + 1);
        o.textContent = I18N.pick(x);
        g.appendChild(o);
      });
    }
    const gov = $("governorate");
    if (gov) {
      gov.innerHTML = "";
      (window.GOVERNORATES || []).forEach(function (x) {
        const o = document.createElement("option");
        o.value = x.id;
        o.textContent = I18N.pick(x.name);
        gov.appendChild(o);
      });
    }
    const gen = $("gender");
    if (gen) {
      const keep = gen.value;
      gen.innerHTML = "";
      [[ "", I18N.t("f_optional") ], [ "male", I18N.t("f_gender_m") ], [ "female", I18N.t("f_gender_f") ]].forEach(function (pair) {
        const o = document.createElement("option");
        o.value = pair[0];
        o.textContent = pair[1];
        gen.appendChild(o);
      });
      gen.value = keep || "";
    }
  }

  function paintTrack() {
    document.querySelectorAll("[data-track]").forEach(function (b) {
      b.classList.toggle("on", b.dataset.track === state.track);
    });
  }

  function wireTrack() {
    document.querySelectorAll("[data-track]").forEach(function (b) {
      b.onclick = function (e) { e.preventDefault(); state.track = b.dataset.track; paintTrack(); };
    });
  }

  function collect() {
    return {
      full_name: val("full_name"),
      grade: val("grade") ? parseInt(val("grade"), 10) : null,
      track: state.track,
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
    if (!d.governorate) return I18N.t("err_gov");
    if (!Profile.normalizePhone(d.phone)) return I18N.t("err_phone");
    if (!Profile.normalizePhone(d.parent_phone)) return I18N.t("err_phone_parent");
    if (withEmail) {
      const em = val("email");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) return I18N.t("err_email");
    }
    return "";
  }

  function busy(on, labelKey) {
    state.busy = on;
    const b = $("suGo");
    if (b) { b.disabled = on; b.textContent = on ? "…" : I18N.t(labelKey); }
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
      $("suDone").style.display = "block";
      $("suForm").style.display = "none";
      setTimeout(function () { location.href = "index.html"; }, 1200);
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
    $("suCode").style.display = "none";
    $("suDone").style.display = "block";
    setTimeout(function () { location.href = "index.html"; }, 1400);
  }

  async function prefill() {
    const p = await Profile.get();
    if (!p) return;
    if ($("full_name")) $("full_name").value = p.full_name || "";
    if (p.grade != null && $("grade")) $("grade").value = String(p.grade);
    if (p.governorate && $("governorate")) $("governorate").value = p.governorate;
    if ($("phone")) $("phone").value = p.phone || "";
    if ($("parent_phone")) $("parent_phone").value = p.parent_phone || "";
    if ($("school")) $("school").value = p.school || "";
    if (p.gender && $("gender")) $("gender").value = p.gender;
    if (p.track) { state.track = p.track; paintTrack(); }
    const u = await Auth.user();
    if (u && $("email")) { $("email").value = u.email || ""; }
  }

  async function boot() {
    await SiteContent.load();
    if (window.UI) UI.renderAll();
    fillSelects();
    wireTrack();
    paintTrack();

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
    fillSelects();
    paintTrack();
    if (!state.busy) {
      const b = $("suGo");
      if (b) b.textContent = I18N.t(completeMode ? "su_save" : "su_continue");
    }
  });

  document.addEventListener("DOMContentLoaded", boot);
})();
