// Landing page: hero, promo banners (ads), course cards, why, steps, closing band.
// Every text and image comes from window.CONTENT, so the dashboard can change it.
(function () {
  const C = function () { return window.CONTENT; };
  // grade = { level, system, track } | null, subject = subject id | null
  let filter = { grade: null, subject: null };
  let openGroup = null; // system id whose dropdown is open
  let openGrade = null; // grade id whose track list is expanded

  // Small inline icons (no emoji: they must look the same on every phone).
  const ICONS = {
    video: '<rect x="3" y="5" width="12" height="14" rx="2"/><path d="m15 10 6-3v10l-6-3z"/>',
    chart: '<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>',
    books: '<path d="M4 4h5v16H4z"/><path d="M9 4h5v16H9z"/><path d="m15 6 4-1.5 3 14-4 1.5z"/>',
    target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',
    brain: '<path d="M10 4a3 3 0 0 0-3 3 3 3 0 0 0-1 5.8V15a3 3 0 0 0 4 2.8V4z"/><path d="M14 4a3 3 0 0 1 3 3 3 3 0 0 1 1 5.8V15a3 3 0 0 1-4 2.8V4z"/>',
    device: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
    star: '<path d="m12 3 2.7 6 6.3.7-4.7 4.3 1.3 6.2L12 17l-5.6 3.2 1.3-6.2L3 9.7 9.3 9z"/>',
    check: '<path d="m4 12 5 5L20 6"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>'
  };

  function iconEl(name, cls) {
    const s = document.createElement("span");
    s.className = cls || "ic-svg";
    s.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || ICONS.star) + "</svg>";
    return s;
  }

  function arrow() { return I18N.lang === "ar" ? "←" : "→"; }

  function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }
  function txt(node, s) { node.textContent = s == null ? "" : String(s); return node; }
  function div(cls) { const d = document.createElement("div"); if (cls) d.className = cls; return d; }

  function renderHero() {
    const box = document.getElementById("heroCopy");
    if (!box) return;
    const H = C().hero || {};
    clear(box);

    if (H.badge) {
      const b = div("badge");
      txt(b, I18N.pick(H.badge));
      box.appendChild(b);
    }
    const h1 = document.createElement("h1");
    txt(h1, I18N.pick(H.title));
    box.appendChild(h1);

    const p = document.createElement("p");
    p.className = "hero-text";
    txt(p, I18N.pick(H.text));
    box.appendChild(p);

    const row = div("hero-cta");
    const a1 = document.createElement("a");
    a1.className = "btn";
    a1.href = "#courses";
    txt(a1, I18N.pick(H.primary));
    const a2 = document.createElement("a");
    a2.className = "btn ghost-light";
    a2.href = "#how";
    txt(a2, I18N.pick(H.secondary));
    row.appendChild(a1);
    row.appendChild(a2);
    box.appendChild(row);

    const hero = document.getElementById("hero");
    if (hero && H.image) {
      const abs = new URL(H.image, location.href).href;
      hero.style.setProperty("--hero-img", 'url("' + abs + '")');
    }
  }

  function renderBanners() {
    const track = document.getElementById("bannerTrack");
    if (!track) return;
    clear(track);
    (C().banners || []).forEach(function (b) {
      const card = document.createElement("article");
      card.className = "banner tone-" + (b.tone || "teal");
      if (b.image) card.style.backgroundImage = 'linear-gradient(0deg, rgba(6,32,30,.72), rgba(6,32,30,.28)), url("' + b.image + '")';
      if (b.url) {
        card.addEventListener("click", function () {
          if (b.url.charAt(0) === "#") location.hash = b.url;
          else location.href = b.url;
        });
        card.tabIndex = 0;
        card.setAttribute("role", "link");
      }
      const icon = iconEl(b.icon, "banner-icon");
      const t = document.createElement("h3");
      txt(t, I18N.pick(b.title));
      const p = document.createElement("p");
      txt(p, I18N.pick(b.text));
      const cta = div("banner-cta");
      txt(cta, I18N.pick(b.cta) + " " + arrow());
      card.appendChild(icon);
      card.appendChild(t);
      card.appendChild(p);
      card.appendChild(cta);
      track.appendChild(card);
    });
  }

  function coursesData() {
    const items = (C().courses || {}).items;
    if (Array.isArray(items) && items.length) return items;
    return (window.COURSES || []).map(function (c) {
      const sub = (window.SUBJECTS || []).find(function (s) { return s.id === c.subject; }) || {};
      return {
        id: c.id, grade: c.grade, system: c.system || null, track: c.track || null,
        subject: c.subject, title: c.title, teacher: c.teacher,
        image: sub.image || "", lessons: (c.lessons || []).length,
        hasQuestions: (c.lessons || []).some(function (l) { return (l.checkpoints || []).length; }),
        url: "course.html?id=" + c.id
      };
    });
  }

  function chipRow(host, items, current, onPick) {
    clear(host);
    items.forEach(function (item) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chip" + (item.id === current ? " on" : "");
      txt(b, I18N.pick(item.name));
      b.onclick = function () { onPick(item.id); };
      host.appendChild(b);
    });
  }

  // ---------- grade picker: first secondary + a dropdown per system ----------
  function defaultGrade() {
    const f = window.Grades.first();
    return f ? { level: f.level, system: null, track: null } : null;
  }

  function pickGrade(sel) {
    filter.grade = sel;
    openGroup = null;
    openGrade = null;
    renderCourses();
  }

  function buildGradePanel(sys, sel) {
    const panel = div("gp-panel");
    panel.setAttribute("role", "group");
    panel.setAttribute("aria-label", I18N.pick(sys.name));

    (sys.grades || []).forEach(function (g, i) {
      const item = div("gp-item");
      item.style.setProperty("--i", String(i));
      const expanded = openGrade === g.id;

      const row = document.createElement("button");
      row.type = "button";
      row.className = "gp-row" + (expanded ? " open" : "");
      row.setAttribute("aria-expanded", expanded ? "true" : "false");
      txt(row, I18N.pick(g.name));
      row.appendChild(iconEl("chevron", "gp-caret"));

      const sub = div("gp-sub" + (expanded ? " open" : ""));
      (sys.tracks || []).forEach(function (t) {
        const leaf = document.createElement("button");
        leaf.type = "button";
        const on = !!(sel && sel.system === sys.id && sel.level === g.level && sel.track === t.id);
        leaf.className = "gp-leaf" + (on ? " on" : "");
        txt(leaf, I18N.pick(t.name));
        leaf.onclick = function (e) {
          e.stopPropagation();
          pickGrade({ level: g.level, system: sys.id, track: t.id });
        };
        sub.appendChild(leaf);
      });

      row.onclick = function (e) {
        e.stopPropagation();
        const open = !item.classList.contains("open");
        item.classList.toggle("open", open);
        row.classList.toggle("open", open);
        row.setAttribute("aria-expanded", open ? "true" : "false");
        sub.classList.toggle("open", open);
        openGrade = open ? g.id : null;
      };

      item.appendChild(row);
      item.appendChild(sub);
      panel.appendChild(item);
    });

    return panel;
  }

  function renderGradePicker(host) {
    clear(host);
    const sel = filter.grade;

    const f = window.Grades.first();
    if (f) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chip" + (sel && sel.level === f.level ? " on" : "");
      txt(b, I18N.pick(f.name));
      b.onclick = function () { pickGrade({ level: f.level, system: null, track: null }); };
      host.appendChild(b);
    }

    window.Grades.systems().forEach(function (sys) {
      const wrap = div("gp");
      const active = !!(sel && sel.system === sys.id);

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip gp-btn" + (active ? " on" : "");
      btn.setAttribute("aria-haspopup", "true");
      btn.setAttribute("aria-expanded", openGroup === sys.id ? "true" : "false");
      txt(btn, active ? I18N.pick(window.Grades.label(sel)) : I18N.pick(sys.name));
      btn.appendChild(iconEl("chevron", "gp-caret"));
      btn.onclick = function (e) {
        e.stopPropagation();
        if (openGroup === sys.id) {
          openGroup = null;
          openGrade = null;
        } else {
          openGroup = sys.id;
          openGrade = active ? gradeIdFor(sys, sel.level) : null;
        }
        renderCourses();
      };
      wrap.appendChild(btn);

      if (openGroup === sys.id) wrap.appendChild(buildGradePanel(sys, sel));
      host.appendChild(wrap);
    });
  }

  function gradeIdFor(sys, level) {
    const list = sys.grades || [];
    for (let i = 0; i < list.length; i++) if (list[i].level === level) return list[i].id;
    return null;
  }

  function matchesGrade(c, sel) {
    if (!sel) return true;
    if (c.grade !== sel.level) return false;
    if (sel.system && c.system && c.system !== sel.system) return false;
    if (sel.track && c.track && c.track !== sel.track) return false;
    return true;
  }

  function renderCourses() {
    const host = document.getElementById("coursesWrap");
    if (!host) return;
    const CD = C().courses || {};
    clear(host);

    if (!filter.grade && !filter.subject) filter.grade = defaultGrade();

    const head = div("sec-head");
    const h2 = document.createElement("h2");
    txt(h2, I18N.pick(CD.title));
    head.appendChild(h2);
    if (CD.subtitle) {
      const p = document.createElement("p");
      p.className = "sec-sub";
      txt(p, I18N.pick(CD.subtitle));
      head.appendChild(p);
    }
    host.appendChild(head);

    const picker = div("picker");
    const gLabel = document.createElement("h4");
    txt(gLabel, I18N.t("pick_grade"));
    const grades = div("chips");
    grades.id = "gradeChips";
    renderGradePicker(grades);
    picker.appendChild(gLabel);
    picker.appendChild(grades);

    if (filter.subject) {
      const subj = (window.SUBJECTS || []).find(function (s) { return s.id === filter.subject; });
      if (subj) {
        const parts = [I18N.pick(subj.name)];
        const gl = filter.grade ? I18N.pick(window.Grades.label(filter.grade)) : I18N.t("all_grades");
        parts.push(gl);
        const note = div("view-note");
        const span = document.createElement("span");
        txt(span, I18N.t("view_note", { s: parts.join(" · ") }));
        const reset = document.createElement("button");
        reset.type = "button";
        reset.className = "view-reset";
        txt(reset, I18N.t("view_reset"));
        reset.onclick = function () {
          filter.subject = null;
          filter.grade = null;
          openGroup = null;
          openGrade = null;
          renderCourses();
        };
        note.appendChild(span);
        note.appendChild(reset);
        picker.appendChild(note);
      }
    }

    const sLabel = document.createElement("h4");
    txt(sLabel, I18N.t("pick_subject"));
    const subjects = div("chips");
    const subjectsList = [{ id: null, name: { ar: "كل المواد", en: "All subjects" } }].concat(window.SUBJECTS || []);
    chipRow(subjects, subjectsList, filter.subject, function (id) { filter.subject = id; renderCourses(); });
    picker.appendChild(sLabel);
    picker.appendChild(subjects);
    host.appendChild(picker);

    const all = coursesData();
    const list = all.filter(function (c) {
      return matchesGrade(c, filter.grade) && (filter.subject === null || c.subject === filter.subject);
    });

    if (!list.length) {
      const p = document.createElement("p");
      p.className = "empty";
      txt(p, I18N.t("empty_courses"));
      host.appendChild(p);
      return;
    }

    const grid = div("grid");
    list.forEach(function (c) {
      const a = document.createElement("a");
      a.className = "card";
      a.href = c.url || ("course.html?id=" + c.id);

      const thumb = div("thumb");
      if (c.image) thumb.style.backgroundImage = 'url("' + c.image + '")';
      const badge = div("thumb-badge");
      const subj = (window.SUBJECTS || []).find(function (s) { return s.id === c.subject; });
      txt(badge, subj ? I18N.pick(subj.name) : "");
      thumb.appendChild(badge);

      const body = div("body");
      const gradeLabel = I18N.pick(window.Grades.label({ level: c.grade, system: c.system, track: c.track }));
      if (gradeLabel) {
        const g = document.createElement("span");
        g.className = "card-grade";
        txt(g, gradeLabel);
        body.appendChild(g);
      }
      const h4 = document.createElement("h4");
      txt(h4, I18N.pick(c.title));
      const meta = div("meta");
      const lessons = c.lessons == null ? 0 : c.lessons;
      const count = lessons === 1 ? I18N.t("lesson_one") : lessons + " " + I18N.t("lessons");
      txt(meta, I18N.pick(c.teacher) + (lessons ? " · " + count : " · " + I18N.t("soon")));
      body.appendChild(h4);
      body.appendChild(meta);
      if (c.hasQuestions) {
        const tag = document.createElement("span");
        tag.className = "tag";
        txt(tag, I18N.t("questions_badge"));
        body.appendChild(tag);
      }
      const go = div("card-go");
      txt(go, I18N.t("open_lesson") + " " + arrow());
      body.appendChild(go);

      a.appendChild(thumb);
      a.appendChild(body);
      grid.appendChild(a);
    });
    host.appendChild(grid);
  }

  // ---------- subjects strip: counts come from the course list ----------
  function subjectCounts() {
    const all = coursesData();
    const out = {};
    (window.SUBJECTS || []).forEach(function (s) {
      const list = all.filter(function (c) { return c.subject === s.id; });
      const teachers = {};
      list.forEach(function (c) {
        const t = I18N.pick(c.teacher);
        if (t) teachers[t] = true;
      });
      out[s.id] = { courses: list.length, teachers: Object.keys(teachers).length };
    });
    return out;
  }

  function countText(n, key) {
    return I18N.t(n === 1 ? key + "_one" : key, { n: n });
  }

  function renderSubjects() {
    const host = document.getElementById("subjectsWrap");
    if (!host) return;
    const S = C().subjects || {};
    clear(host);

    const head = div("sec-head");
    const h2 = document.createElement("h2");
    txt(h2, I18N.pick(S.title));
    head.appendChild(h2);
    if (S.subtitle) {
      const p = document.createElement("p");
      p.className = "sec-sub";
      txt(p, I18N.pick(S.subtitle));
      head.appendChild(p);
    }
    host.appendChild(head);

    const counted = subjectCounts();
    const over = S.counts || {};
    const grid = div("subj-grid");
    (window.SUBJECTS || []).forEach(function (s) {
      const base = counted[s.id] || { courses: 0, teachers: 0 };
      const o = over[s.id] || {};
      const nCourses = o.courses == null ? base.courses : o.courses;
      const nTeachers = o.teachers == null ? base.teachers : o.teachers;

      const card = document.createElement("a");
      card.className = "subj-card";
      card.href = "#courses";
      card.onclick = function (e) {
        e.preventDefault();
        filter.subject = s.id;
        filter.grade = null;
        openGroup = null;
        openGrade = null;
        renderCourses();
        const sec = document.getElementById("courses");
        if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
      };
      const img = div("subj-img");
      if (s.image) img.style.backgroundImage = 'url("' + s.image + '")';
      const h = document.createElement("h4");
      txt(h, I18N.pick(s.name));
      const meta = div("subj-meta");
      const c1 = document.createElement("span");
      c1.innerHTML = "<b>" + nCourses + "</b> " + countText(nCourses, "subj_courses").replace(/^\d+\s*/, "");
      const c2 = document.createElement("span");
      c2.innerHTML = "<b>" + nTeachers + "</b> " + countText(nTeachers, "subj_teachers").replace(/^\d+\s*/, "");
      meta.appendChild(c1);
      meta.appendChild(c2);

      card.appendChild(img);
      card.appendChild(h);
      card.appendChild(meta);
      grid.appendChild(card);
    });
    host.appendChild(grid);
  }

  function renderWhy() {
    const host = document.getElementById("whyWrap");
    if (!host) return;
    const W = C().why || {};
    clear(host);
    const h2 = document.createElement("h2");
    txt(h2, I18N.pick(W.title));
    host.appendChild(h2);
    const grid = div("why-grid");
    (W.items || []).forEach(function (it) {
      const card = div("why-card");
      const ic = iconEl(it.icon, "why-icon");
      const h = document.createElement("h4");
      txt(h, I18N.pick(it.title));
      const p = document.createElement("p");
      txt(p, I18N.pick(it.text));
      card.appendChild(ic);
      card.appendChild(h);
      card.appendChild(p);
      grid.appendChild(card);
    });
    host.appendChild(grid);
  }

  function renderSteps() {
    const host = document.getElementById("howWrap");
    if (!host) return;
    const S = C().steps || {};
    clear(host);
    const h2 = document.createElement("h2");
    txt(h2, I18N.pick(S.title));
    host.appendChild(h2);
    const grid = div("steps");
    (S.items || []).forEach(function (s, i) {
      const step = div("step");
      const n = div("n");
      txt(n, String(i + 1));
      const h = document.createElement("h4");
      txt(h, I18N.pick(s.title));
      const p = document.createElement("p");
      txt(p, I18N.pick(s.text));
      step.appendChild(n);
      step.appendChild(h);
      step.appendChild(p);
      grid.appendChild(step);
    });
    host.appendChild(grid);
  }

  function renderCta() {
    const host = document.getElementById("ctaWrap");
    if (!host) return;
    const X = C().cta || {};
    clear(host);
    const h2 = document.createElement("h2");
    txt(h2, I18N.pick(X.title));
    const p = document.createElement("p");
    txt(p, I18N.pick(X.text));
    const a = document.createElement("a");
    a.className = "btn alt";
    a.href = "signup.html";
    txt(a, I18N.pick(X.button));
    host.appendChild(h2);
    host.appendChild(p);
    host.appendChild(a);
  }

  function renderTitle() {
    const brand = I18N.pick(C().brand);
    const tag = I18N.pick((C().hero || {}).badge);
    document.title = brand + (tag ? " · " + tag : "");
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", I18N.pick((C().hero || {}).text));
  }

  function renderAll() {
    renderTitle();
    renderHero();
    renderBanners();
    renderCourses();
    renderSubjects();
    renderWhy();
    renderSteps();
    renderCta();
  }

  document.addEventListener("langchange", renderAll);

  // Clicking anywhere outside an open grade dropdown closes it.
  document.addEventListener("click", function (e) {
    if (!openGroup) return;
    if (e.target && e.target.closest && e.target.closest(".gp")) return;
    openGroup = null;
    openGrade = null;
    renderCourses();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape" || !openGroup) return;
    openGroup = null;
    openGrade = null;
    renderCourses();
  });

  async function boot() {
    if (window.Catalog) { try { await Catalog.ready; } catch (e) { console.warn(e); } }
    await SiteContent.load();
    renderAll();
    if (window.UI) UI.renderAll();
  }

  document.addEventListener("DOMContentLoaded", boot);
  window.Site = { render: renderAll };
})();
