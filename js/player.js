// Checkpoint engine. It only talks to the provider interface, so it does not care if the video is YouTube or Bunny.
// Course, lessons and questions come from the catalog (Supabase), with js/data.js as fallback.
const qs = new URLSearchParams(location.search);
const wantedId = qs.get("id") || "c1";
const forced = qs.get("provider");            // ?provider=mock for offline tests
if (qs.get("speed")) window.MOCK_SPEED = +qs.get("speed");
let course = null, cur = null, prov = null, solved = new Set(), active = false, timer = null, lesson = null;
let lastDone = {}, activeIdx = -1, endQueue = [], finishing = false;

function L(v) { return window.I18N ? I18N.pick(v) : v; }

function timedQuestions(l) {
  return (l.checkpoints || []).map(function (c, i) { return { c: c, i: i }; })
    .filter(function (o) { return o.c.at != null && !isNaN(o.c.at) && o.c.at > 0; });
}
function endQuestions(l) {
  return (l.checkpoints || []).map(function (c, i) { return { c: c, i: i }; })
    .filter(function (o) { return o.c.at == null || isNaN(o.c.at) || o.c.at <= 0; });
}

function drawLessons(done) {
  const el = document.getElementById("lessons");
  if (!el) return;
  el.innerHTML = "";
  (course.lessons || []).forEach(function (l, i) {
    const d = document.createElement("div");
    d.className = "lesson" + (lesson && lesson.id === l.id ? " on" : "") + (done[l.id] ? " done" : "");
    const ic = document.createElement("div");
    ic.className = "ic";
    ic.textContent = done[l.id] ? "✓" : String(i + 1);
    const box = document.createElement("div");
    const t = document.createElement("div");
    t.textContent = L(l.title);
    const m = document.createElement("div");
    m.className = "meta";
    const n = (l.checkpoints || []).length;
    m.textContent = n ? I18N.t("n_questions", { n: n }) : I18N.t("no_questions");
    box.appendChild(t);
    box.appendChild(m);
    d.appendChild(ic);
    d.appendChild(box);
    d.onclick = function () { open(l); };
    el.appendChild(d);
  });
}

function drawCourseTitle() {
  if (!course) return;
  document.title = L(course.title);
  const ct = document.getElementById("ctitle");
  if (ct) ct.textContent = L(course.title);
  const lt = document.getElementById("ltitle");
  if (lt) lt.textContent = lesson ? L(lesson.title) : "";
}

async function refresh() {
  const s = await Store.summary();
  lastDone = s.done || {};
  const pts = document.getElementById("pts");
  if (pts) pts.textContent = s.points;
  drawLessons(lastDone);
}

async function open(l) {
  clearInterval(timer);
  lesson = l;
  solved = new Set();
  active = false;
  activeIdx = -1;
  endQueue = [];
  finishing = false;
  const P = document.getElementById("player");
  Array.prototype.slice.call(P.children).forEach(function (c) { if (c.id !== "quiz") c.remove(); });
  P.classList.remove("player-locked");
  const quizEl = document.getElementById("quiz");
  if (quizEl) quizEl.classList.remove("show");
  drawCourseTitle();
  const bar = document.getElementById("bar");
  if (bar) {
    bar.querySelectorAll("u").forEach(function (u) { u.remove(); });
    const dur = Number(l.duration) || 0;
    if (dur > 0) {
      timedQuestions(l).forEach(function (o) {
        const u = document.createElement("u");
        u.style.insetInlineStart = (o.c.at / dur * 100) + "%";
        bar.appendChild(u);
      });
    }
  }
  prov = Providers[forced || l.provider]();
  await prov.mount(P, l.video_ref, {
    duration: l.duration,
    onReady: function () { if (forced === "mock" && qs.get("autoplay")) prov.play(); },
    onEnded: onVideoEnded
  });
  timer = setInterval(tick, 300);
  refresh();
}

function onVideoEnded() {
  // Questions without a timestamp are asked at the end, in order, then the lesson closes.
  endQueue = endQuestions(lesson).filter(function (o) { return !solved.has(o.i); }).map(function (o) { return o.i; });
  if (endQueue.length) {
    finishing = true;
    askNextEnd();
    return;
  }
  Store.markDone(lesson.id).then(refresh);
}

function askNextEnd() {
  if (!endQueue.length) {
    finishing = false;
    Store.markDone(lesson.id).then(refresh);
    return;
  }
  const i = endQueue.shift();
  active = true;
  ask(i);
}

function tick() {
  if (!lesson || !prov || finishing) return;
  const t = prov.getTime();
  const dur = Number(lesson.duration) || 0;
  const fill = document.getElementById("fill");
  if (fill && dur > 0) fill.style.width = Math.min(100, t / dur * 100) + "%";
  const dbg = document.getElementById("dbg");
  if (dbg) dbg.textContent = I18N.t("provider", { p: forced || lesson.provider, t: Math.floor(t) });
  if (active) return;
  const list = timedQuestions(lesson);
  const hit = list.find(function (o) { return !solved.has(o.i) && t >= o.c.at; });
  if (hit) { active = true; prov.pause(); prov.seek(hit.c.at); ask(hit.i); }
}

function ask(i) {
  const c = lesson.checkpoints[i];
  activeIdx = i;
  const qn = document.getElementById("qn");
  const qq = document.getElementById("qq");
  const fb = document.getElementById("fb");
  const qo = document.getElementById("qo");
  const total = lesson.checkpoints.length;
  qn.textContent = I18N.t("q_of", { i: i + 1, n: total });
  qq.textContent = L(c.q);
  fb.textContent = "";
  fb.style.color = "";
  qo.innerHTML = "";
  const why = c.why ? L(c.why) : "";
  c.opts.forEach(function (o, k) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "opt";
    b.textContent = L(o);
    b.onclick = async function () {
      const ok = k === c.correct;
      Store.logAttempt(lesson.id, i, ok);
      if (ok) {
        b.classList.add("ok");
        fb.style.color = "var(--ok)";
        fb.textContent = I18N.t("correct");
        if (why) {
          const w = document.createElement("div");
          w.className = "why";
          w.textContent = I18N.t("explain") + ": " + why;
          fb.appendChild(w);
        }
        solved.add(i);
        refresh();
        setTimeout(function () {
          document.getElementById("quiz").classList.remove("show");
          active = false;
          if (finishing) { askNextEnd(); return; }
          if (prov && prov.play) prov.play();
        }, why ? 2200 : 900);
      } else {
        b.classList.add("bad");
        fb.style.color = "var(--bad)";
        fb.textContent = I18N.t("try_again");
      }
    };
    qo.appendChild(b);
  });
  document.getElementById("quiz").classList.add("show");
}

document.addEventListener("langchange", function () {
  if (gateState) { renderGate(gateState); return; }
  drawCourseTitle();
  drawLessons(lastDone);
  if (active && activeIdx >= 0 && lesson) ask(activeIdx);
});

let gateState = null;

// A course opens only when it is on the student's account. If the check itself
// fails we let the lesson play as a preview rather than lock a paying student out.
async function accessState() {
  if (!window.Pay) return "open";
  const s = await Pay.enrollmentState(course.id);
  if (s === "guest") return "guest";
  if (s === true) return "open";
  if (s === null) return "preview";
  return "locked";
}

function renderGate(state) {
  gateState = state;
  const P = document.getElementById("player");
  if (!P) return;
  Array.prototype.slice.call(P.children).forEach(function (c) { if (c.id !== "quiz") c.remove(); });
  P.classList.add("player-locked");
  const box = document.createElement("div");
  box.className = "gate";
  const h = document.createElement("h3");
  h.textContent = I18N.t("pay_locked_title");
  const p = document.createElement("p");
  p.textContent = I18N.t("pay_locked_body");
  const row = document.createElement("div");
  row.className = "lw-row";
  if (state === "guest") {
    const a = document.createElement("a");
    a.className = "btn";
    a.href = "login.html";
    a.textContent = I18N.t("nav_login");
    row.appendChild(a);
  } else {
    const a = document.createElement("a");
    a.className = "btn";
    a.href = "pay.html?id=" + encodeURIComponent(course.id);
    a.textContent = I18N.t("pay_subscribe") + (window.Pay ? " · " + Pay.money(Pay.price(course)) : "");
    row.appendChild(a);
  }
  const b = document.createElement("a");
  b.className = "btn ghost";
  b.href = "account.html";
  b.textContent = I18N.t("my_account");
  row.appendChild(b);
  box.appendChild(h);
  box.appendChild(p);
  box.appendChild(row);
  P.appendChild(box);
  const list = document.getElementById("lessons");
  if (list) list.innerHTML = "";
  const lt = document.getElementById("ltitle");
  if (lt) lt.textContent = "";
}

function previewNote() {
  const col = document.querySelector(".player-col");
  if (!col || document.getElementById("previewNote")) return;
  const n = document.createElement("div");
  n.id = "previewNote";
  n.className = "test-note";
  n.textContent = I18N.t("pay_preview_note");
  col.insertBefore(n, col.querySelector(".player"));
}

async function boot() {
  // The catalog needs the same moment as the page copy: both come from Supabase.
  if (window.Catalog) { try { await Catalog.ready; } catch (e) { console.warn(e); } }
  const list = window.COURSES || [];
  course = list.find(function (c) { return c.id === wantedId; }) || list[0];
  if (!course) return;
  if (window.SiteContent) await SiteContent.load();
  if (window.UI) UI.renderAll();
  drawCourseTitle();
  const state = await accessState();
  if (state === "guest" || state === "locked") { renderGate(state); return; }
  if (state === "preview") previewNote();
  if (!(course.lessons || []).length) {
    const lt = document.getElementById("ltitle");
    if (lt) lt.textContent = I18N.t("empty_courses");
    refresh();
    return;
  }
  open(course.lessons[0]);
}

document.addEventListener("DOMContentLoaded", boot);
