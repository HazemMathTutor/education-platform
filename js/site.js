// Landing page: hero, promo banners (ads), course cards, why, steps, closing band.
// Every text and image comes from window.CONTENT, so the dashboard can change it.
(function () {
  const C = function () { return window.CONTENT; };
  let filter = { grade: null, subject: null };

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
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'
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

    if (H.stats && H.stats.length) {
      const stats = div("stats");
      H.stats.forEach(function (s) {
        const item = div("stat");
        const v = div("stat-v");
        txt(v, I18N.pick(s.value));
        const l = div("stat-l");
        txt(l, I18N.pick(s.label));
        item.appendChild(v);
        item.appendChild(l);
        stats.appendChild(item);
      });
      box.appendChild(stats);
    }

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
        card.addEventListener("click", function () { location.hash = b.url.replace(/^.*#/, "#"); });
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
        id: c.id, grade: c.grade, subject: c.subject,
        title: c.title, teacher: c.teacher,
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

  function renderCourses() {
    const host = document.getElementById("coursesWrap");
    if (!host) return;
    const CD = C().courses || {};
    clear(host);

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
    const gradesList = [{ id: null, name: { ar: "كل الصفوف", en: "All grades" } }].concat(
      (window.GRADES || []).map(function (g, i) { return { id: i + 1, name: g }; })
    );
    chipRow(grades, gradesList, filter.grade, function (id) { filter.grade = id; renderCourses(); });
    picker.appendChild(gLabel);
    picker.appendChild(grades);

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
      return (filter.grade === null || c.grade === filter.grade) && (filter.subject === null || c.subject === filter.subject);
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
    a.href = "#login";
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
    renderWhy();
    renderSteps();
    renderCta();
  }

  document.addEventListener("langchange", renderAll);

  async function boot() {
    await SiteContent.load();
    renderAll();
    if (window.UI) UI.renderAll();
  }

  document.addEventListener("DOMContentLoaded", boot);
  window.Site = { render: renderAll };
})();
