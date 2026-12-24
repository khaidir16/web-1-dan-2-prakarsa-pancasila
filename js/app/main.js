/* Router hash dan delegasi event. Dimuat paling akhir. */
(function () {
  "use strict";
  const App = window.App;
  const app = document.getElementById("app");
  const nav = document.getElementById("main-nav");
  const navToggle = document.querySelector(".nav-toggle");

  App.pages.notfound = () => `<div class="page-head"><h1>Halaman tidak ditemukan</h1><p><a href="#/beranda">Kembali ke beranda</a></p></div>`;

  function parseRoute() {
    const raw = location.hash.replace(/^#\/?/, "");
    const [page, ...rest] = raw.split("/").filter(Boolean);
    return { page: page || "beranda", params: rest.map((p) => decodeURIComponent(p)) };
  }

  /**
   * Render ulang halaman aktif. Elemen yang sedang fokus dikembalikan fokusnya
   * (berdasarkan id) agar pengguna keyboard tidak kehilangan posisi.
   */
  App.render = function (opts) {
    const o = opts || {};
    const r = parseRoute();
    const page = App.pages[r.page] && r.page !== "notfound" ? App.pages[r.page] : App.pages.notfound;
    const activeId = document.activeElement && document.activeElement.id;
    const enter = Boolean(o.focus || o.enter);
    App.stopSpeaking();
    app.classList.remove("anim-enter");
    app.innerHTML = page(...r.params);
    if (enter && !reducedMotion()) {
      void app.offsetWidth;
      app.classList.add("anim-enter");
      Array.from(app.children).forEach((el, i) => el.style.setProperty("--i", Math.min(i, 8)));
    }
    if (o.swap && !reducedMotion()) {
      const el = app.querySelector(o.swap);
      if (el) el.classList.add("swap-in");
    }
    nav.querySelectorAll("a[data-nav]").forEach((a) => {
      const on = a.dataset.nav === r.page;
      a.classList.toggle("active", on);
      if (on) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    const titleEl = app.querySelector("h1");
    document.title = (titleEl ? titleEl.textContent.trim() + " · " : "") + "PRAKARSA Pancasila";
    updateChrome();
    if (enter) animateContent();
    let target = null;
    if (o.focusSel) target = app.querySelector(o.focusSel);
    else if (!o.focus && activeId) target = document.getElementById(activeId);
    if (target) target.focus({ preventScroll: !o.focusSel });
    else if (o.focus) app.focus({ preventScroll: true });
  };

  function reducedMotion() {
    return document.documentElement.classList.contains("reduce-motion") || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  App.reducedMotion = reducedMotion;

  /** Angka pada elemen [data-count] dihitung naik dari nol. */
  function countUp(el) {
    const target = Number(el.dataset.count);
    const digits = Number(el.dataset.digits || 0);
    if (!Number.isFinite(target)) return;
    const start = performance.now();
    const dur = 750;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = (target * eased).toFixed(digits);
      if (t < 1) requestAnimationFrame(tick);
      else el.textContent = target.toFixed(digits);
    };
    requestAnimationFrame(tick);
  }

  let observer = null;
  /** Elemen di bawah lipatan layar muncul saat digulir; angka dihitung saat terlihat. */
  function animateContent() {
    if (observer) observer.disconnect();
    if (reducedMotion() || !("IntersectionObserver" in window)) return;
    const reveal = app.querySelectorAll(".home-grid > *, .index-list > li, .case-list > li, .question, .rubric-item, .journey, .figures, .flow");
    reveal.forEach((el, i) => {
      el.classList.add("reveal");
      el.style.setProperty("--d", i % 6);
    });
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add("in");
          e.target.querySelectorAll("[data-count]").forEach(countUp);
          if (e.target.matches("[data-count]")) countUp(e.target);
          observer.unobserve(e.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px" }
    );
    app.querySelectorAll("[data-count]").forEach((el) => (el.textContent = (0).toFixed(Number(el.dataset.digits || 0))));
    reveal.forEach((el) => observer.observe(el));
    app.querySelectorAll("[data-count]").forEach((el) => {
      if (!el.closest(".reveal")) observer.observe(el);
    });
  }

  /** Penanda menu aktif yang meluncur di sidebar. */
  function moveIndicator() {
    let bar = nav.querySelector(".nav-indicator");
    if (!bar) {
      bar = document.createElement("span");
      bar.className = "nav-indicator";
      bar.setAttribute("aria-hidden", "true");
      nav.prepend(bar);
    }
    const active = nav.querySelector("a.active");
    if (!active || active.offsetParent === null) {
      bar.style.opacity = "0";
      return;
    }
    bar.style.opacity = "1";
    bar.style.transform = `translateY(${active.offsetTop}px)`;
    bar.style.height = active.offsetHeight + "px";
  }

  /** Penghitung progres di sidebar dan identitas pengguna. */
  function updateChrome() {
    const st = App.state;
    const D = App.D;
    const s = App.summary(st);
    const modul = App.modulCompleteness(st.modul);
    const students = Object.keys(App.dosen.students).length;
    const meta = {
      pbl: `${s.pblDone}/${s.pblTotal}`,
      pjbl: `${s.pjblDone}/6`,
      kuis: s.quizBest === null ? "" : String(s.quizBest),
      refleksi: `${s.refFilled}/${D.REFLECTION.length}`,
      modul: `${modul.done}/${modul.total}`,
      observasi: st.observasi.length ? String(st.observasi.length) : "",
      dosen: students ? String(students) : "",
    };
    document.querySelectorAll("[data-meta]").forEach((el) => (el.textContent = meta[el.dataset.meta] || ""));
    moveIndicator();
    const box = document.getElementById("sidebar-user");
    if (box) {
      const p = st.profile;
      box.innerHTML = p.nama
        ? `<span class="who">${App.esc(p.nama)}</span><span class="small">${App.esc(p.nim)}${p.kelas ? " · " + App.esc(p.kelas) : ""}</span>`
        : `<a href="#/pengaturan">Isi identitas</a>`;
    }
  }

  function closeNav() {
    nav.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  }

  window.addEventListener("hashchange", () => {
    closeNav();
    App.render({ focus: true });
    window.scrollTo(0, 0);
  });

  window.addEventListener("resize", moveIndicator);

  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-action]");
    if (!el) return;
    const name = el.dataset.action;
    if (name === "toggle-nav") {
      const open = nav.classList.toggle("open");
      el.setAttribute("aria-expanded", String(open));
      moveIndicator();
      return;
    }
    if (name === "speak") {
      const target = document.getElementById(el.dataset.target);
      if (target) App.speak(target.innerText, el);
      return;
    }
    const fn = App.actions[name];
    if (fn) fn(el, e);
  });

  document.addEventListener("submit", (e) => {
    const form = e.target.closest("form[data-handler]");
    if (!form) return;
    e.preventDefault();
    const fn = App.forms[form.dataset.handler];
    if (fn) fn(form, new FormData(form));
  });

  document.addEventListener("change", (e) => {
    const el = e.target.closest("[data-change]");
    if (!el) return;
    const fn = App.changes[el.dataset.change];
    if (fn) fn(el, e);
  });

  document.addEventListener("input", (e) => {
    const el = e.target;
    if (!el.matches || !el.matches("[data-draft]")) return;
    const form = el.closest("form[data-form]");
    if (form && el.name) App.setDraft(form.dataset.form, el.name, el.value);
    if (App.onDraftInput) App.onDraftInput(el);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("open")) {
      closeNav();
      navToggle.focus();
    }
  });

  App.applySettings();
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    App.installPrompt = e;
    if (parseRoute().page === "pengaturan") App.render();
  });
  if (!location.hash) history.replaceState(null, "", "#/beranda");
  App.render({ enter: true });
})();
