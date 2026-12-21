/* TEDxCalle 60 Youth — page behaviour. No cookies, no tracking. Only the language choice is remembered (localStorage). */
(function () {
  "use strict";
  var C = window.SITE_CONFIG || {};
  var root = document.documentElement;

  var TITLES = {
    es: "TEDxCalle 60 Youth · Mérida · 29 de mayo de 2027",
    en: "TEDxCalle 60 Youth · Mérida · May 29, 2027"
  };

  function now() { return window.__TEDX_NOW__ ? new Date(window.__TEDX_NOW__) : new Date(); }

  /* ---- links and text from config.js ---- */
  function fillConfig() {
    var lang = root.lang === "en" ? "en" : "es";
    document.querySelectorAll("[data-href]").forEach(function (a) {
      var v = C[a.getAttribute("data-href")];
      if (v) a.setAttribute("href", v);
    });
    document.querySelectorAll("[data-href-" + lang + "]").forEach(function (a) {
      var v = C[a.getAttribute("data-href-" + lang)];
      if (v) a.setAttribute("href", v);
    });
    document.querySelectorAll("[data-email]").forEach(function (a) {
      if (!C.EMAIL) return;
      a.textContent = C.EMAIL;
      a.setAttribute("href", "mailto:" + C.EMAIL);
    });
    document.querySelectorAll("[data-pdf-" + lang + "]").forEach(function (a) {
      a.setAttribute("href", a.getAttribute("data-pdf-" + lang));
    });
    document.querySelectorAll("[data-keep-lang]").forEach(function (a) {
      var base = a.getAttribute("href").split("?")[0];
      a.setAttribute("href", lang === "en" ? base + "?lang=en" : base);
    });
    document.querySelectorAll("img[data-alt-" + lang + "]").forEach(function (img) {
      img.setAttribute("alt", img.getAttribute("data-alt-" + lang));
    });
  }

  /* ---- Apply buttons (.js-apply): community until CALL_OPENS, then the form in the page's language ---- */
  function callState() {
    var t = now().getTime();
    var opens = Date.parse(C.CALL_OPENS || ""), closes = Date.parse(C.CALL_CLOSES || "");
    if (!isNaN(closes) && t >= closes) return "closed";
    if (!!C.APPLY_URL && !isNaN(opens) && t >= opens) return "open";
    return "before";
  }
  function applyHref() {
    if (callState() !== "open") return C.COMMUNITY_URL || "#comunidad";
    var lang = root.lang === "en" ? "en" : "es";
    return C[lang === "en" ? "APPLY_URL_EN" : "APPLY_URL_ES"] || C.APPLY_URL;
  }
  function mainButton() {
    var st = callState(), href = applyHref();
    document.querySelectorAll(".js-apply, .js-call-line").forEach(function (el) {
      el.querySelector(".cta-before").hidden = st !== "before";
      el.querySelector(".cta-after").hidden = st !== "open";
      el.querySelector(".cta-closed").hidden = st !== "closed";
      if (el.classList.contains("js-apply")) el.setAttribute("href", href);
    });
    var bar = document.getElementById("apply-bar");
    if (bar) bar.classList.toggle("is-closed", st === "closed");
  }
  function applyClicks() {
    /* re-pick the link at the moment of the click, so the language shown right now always wins */
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest(".js-apply");
      if (a) a.setAttribute("href", applyHref());
    }, true);
  }

  /* ---- phones: Apply bar fixed at the bottom, shown once the hero button has scrolled away,
         hidden while another Apply button or the contact section is on screen ---- */
  function applyBar() {
    var bar = document.getElementById("apply-bar");
    if (!bar || !("IntersectionObserver" in window)) return;
    var seen = new Map();
    var watch = Array.prototype.slice.call(document.querySelectorAll(".js-apply:not(.apply-bar .js-apply), #contacto"));
    var hero = document.getElementById("main-cta");
    var heroGone = false;
    function update() {
      var other = false;
      seen.forEach(function (v) { if (v) other = true; });
      var on = heroGone && !other;
      bar.classList.toggle("is-on", on);
      bar.setAttribute("aria-hidden", String(!on));
      bar.querySelector("a").tabIndex = on ? 0 : -1;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.target === hero) heroGone = !en.isIntersecting && en.boundingClientRect.top < 0;
        seen.set(en.target, en.isIntersecting);
      });
      update();
    });
    watch.forEach(function (el) { io.observe(el); });
    update();
  }

  /* ---- sponsors: link to the sponsors page only when there is at least one ---- */
  function sponsorsLink() {
    var has = Array.isArray(C.SPONSORS) && C.SPONSORS.length > 0;
    document.querySelectorAll(".menu__sponsors").forEach(function (li) { li.hidden = !has; });
  }

  /* ---- language ---- */
  function setLang(lang, remember) {
    root.lang = lang;
    document.title = TITLES[lang] || TITLES.es;
    document.querySelectorAll("[data-set-lang]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-set-lang") === lang));
    });
    if (remember) {
      try { localStorage.setItem("tedx-lang", lang); } catch (e) {}
      try {
        var u = new URL(location.href);
        if (lang === "en") u.searchParams.set("lang", "en"); else u.searchParams.delete("lang");
        history.replaceState(null, "", u.pathname + u.search + u.hash);
      } catch (e) {}
    }
    fillConfig();
    mainButton();
  }

  /* ---- mobile menu ---- */
  function menu() {
    var toggle = document.querySelector(".menu-toggle");
    var nav = document.getElementById("menu");
    if (!toggle || !nav) return;
    function close() { nav.classList.remove("is-open"); toggle.setAttribute("aria-expanded", "false"); }
    toggle.addEventListener("click", function () {
      var open = !nav.classList.contains("is-open");
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
    });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") { close(); } });
  }

  /* ---- gentle reveal on scroll (skipped for people who prefer less motion) ---- */
  function reveal() {
    var items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.documentElement.classList.add("motion");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  }

  // --- Laptop screen: map a flat 1600x1000 screen onto the rendered display (perspective) ---
  var QUAD = [[3.735, 13.574], [70.839, 5.969], [74.004, 58.894], [7.291, 69.322]]; // % of laptop image: TL, TR, BR, BL
  function solve(A, b) { // Gaussian elimination, 8x8
    var n = b.length, i, j, k;
    for (i = 0; i < n; i++) {
      var max = i; for (k = i + 1; k < n; k++) if (Math.abs(A[k][i]) > Math.abs(A[max][i])) max = k;
      var t = A[i]; A[i] = A[max]; A[max] = t; var tb = b[i]; b[i] = b[max]; b[max] = tb;
      for (k = i + 1; k < n; k++) { var f = A[k][i] / A[i][i]; b[k] -= f * b[i]; for (j = i; j < n; j++) A[k][j] -= f * A[i][j]; }
    }
    var x = new Array(n);
    for (i = n - 1; i >= 0; i--) { var s = b[i]; for (j = i + 1; j < n; j++) s -= A[i][j] * x[j]; x[i] = s / A[i][i]; }
    return x;
  }
  function mapScreen() {
    var lap = document.getElementById("laptop"), scr = document.getElementById("screen");
    if (!lap || !scr) return;
    var W = lap.clientWidth, H = lap.querySelector(".laptop__img").clientHeight;
    if (!W || !H) return;
    var sw = 1600, sh = 1000, src = [[0, 0], [sw, 0], [sw, sh], [0, sh]];
    var dst = QUAD.map(function (p) { return [p[0] / 100 * W, p[1] / 100 * H]; });
    var A = [], b = [];
    for (var i = 0; i < 4; i++) {
      var x = src[i][0], y = src[i][1], u = dst[i][0], v = dst[i][1];
      A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
      A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
    }
    var h = solve(A, b);
    var m = [h[0], h[3], 0, h[6], h[1], h[4], 0, h[7], 0, 0, 1, 0, h[2], h[5], 0, 1];
    scr.style.transform = "matrix3d(" + m.join(",") + ")";
    scr.classList.add("is-mapped");
    return dst;
  }

  // --- Cover: brand particles intro on the screen, stage objects fall into it, then the play button ---
  function welcome() {
    var stage = document.getElementById("stage");
    var btn = document.getElementById("play-welcome");
    var v = document.getElementById("welcome-video");
    var intro = document.getElementById("brand-intro");
    var lap = document.getElementById("laptop");
    if (!stage || !btn || !v || !lap) return;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var dst = mapScreen();
    window.addEventListener("resize", mapScreen);
    var img = lap.querySelector(".laptop__img");
    if (img && !img.complete) img.addEventListener("load", mapScreen);

    var hasVideo = C.WELCOME_VIDEO !== false;
    if (!hasVideo) { btn.hidden = true; btn.remove(); v.removeAttribute("src"); while (v.firstChild) v.removeChild(v.firstChild); v.remove(); stage.classList.add("no-video"); }
    function ready() { stage.classList.add("is-ready"); }
    function playIntro() {
      stage.classList.remove("is-ready");
      if (reduce || !intro) { ready(); return; }
      try { intro.currentTime = 0; } catch (e) {}
      var p = intro.play(); if (p && p.catch) p.catch(function () { ready(); });
      dropIn();
      setTimeout(ready, 7700);
    }
    // v12: one object at a time appears above the screen, is pulled into it, then the next one comes.
    // Nothing is shown before its turn and nothing comes back afterwards.
    function dropIn() {
      var fans = Array.prototype.slice.call(lap.querySelectorAll(".fan"));
      if (!lap.animate || !fans.length) return;
      var q = mapScreen() || [];
      var cx = 0, cy = 0; q.forEach(function (p) { cx += p[0] / 4; cy += p[1] / 4; });
      var step = 1150, start = 250;
      fans.forEach(function (f, i) {
        f.style.opacity = "0";
        var w = f.offsetWidth, h = f.offsetHeight;
        var ax = cx - w / 2 + (i % 2 ? 1 : -1) * w * 0.08, ay = cy - h * 1.2;   // waiting spot: just above the screen's centre
        var rot = (i % 2 ? 7 : -7);
        f.animate([
          { transform: "translate(" + ax + "px," + (ay - 40) + "px) scale(.7) rotate(" + (rot * 2) + "deg)", opacity: 0, offset: 0 },
          { transform: "translate(" + ax + "px," + ay + "px) scale(1) rotate(" + rot + "deg)", opacity: 1, offset: 0.32, easing: "cubic-bezier(.3,0,.2,1)" },
          { transform: "translate(" + ax + "px," + (ay - 6) + "px) scale(1.02) rotate(" + rot + "deg)", opacity: 1, offset: 0.5, easing: "cubic-bezier(.55,0,.85,.35)" },
          { transform: "translate(" + (cx - w / 2) + "px," + (cy - h / 2) + "px) scale(.04) rotate(0deg)", opacity: 0, offset: 1 }
        ], { duration: step + 150, delay: start + i * step, easing: "linear", fill: "none" });
      });
    }

    btn.addEventListener("click", function () {
      v.hidden = false;
      stage.classList.add("is-playing");
      if (intro) intro.pause();
      var p = v.play(); if (p && p.catch) p.catch(function () {});
      v.focus();
    });
    v.addEventListener("ended", function () {
      v.hidden = true;
      stage.classList.remove("is-playing");
      if (v.webkitExitFullscreen && document.webkitFullscreenElement) document.webkitExitFullscreen();
      ready();
      btn.focus();
    });
    window.addEventListener("pageshow", function (e) { if (e.persisted) { v.pause(); v.hidden = true; stage.classList.remove("is-playing"); playIntro(); } });
    playIntro();
  }

  function parallax() {
    var els = document.querySelectorAll(".parallax"), reach = document.querySelectorAll(".reach"), flow = document.querySelectorAll(".flow"),
        zoom = document.querySelectorAll(".zoom"), pan = document.querySelectorAll(".pan"), ics = document.querySelectorAll(".gets__ic svg");
    if (!(els.length + reach.length + flow.length + zoom.length + pan.length) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var ticking = false;
    function update() {
      ticking = false;
      var vh = window.innerHeight;
      els.forEach(function (el) {
        var r = el.parentNode.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var p = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2); // -1..1
        el.style.transform = "translateY(" + (-11.5 + p * 11.5).toFixed(2) + "%)";
      });
      flow.forEach(function (el) {
        var r = el.parentNode.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var p = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2); // 1 entering .. -1 leaving
        el.style.transform = "scale(" + (1.22 - 0.06 * Math.abs(p)).toFixed(3) + ") translate(" + (p * 5).toFixed(2) + "%," + (p * 7).toFixed(2) + "%) rotate(" + (p * -4).toFixed(2) + "deg)";
      });
      zoom.forEach(function (el) {            // child protection: the picture slowly opens up as you read
        var r = el.parentNode.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var p = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2);
        var q = (p + 1) / 2;                    // 1 entering .. 0 leaving
        el.style.transform = "scale(" + (1.04 + 0.2 * q).toFixed(3) + ") translateY(" + (q * 4).toFixed(2) + "%)";
      });
      pan.forEach(function (el) {             // parents photo: slow sideways drift
        var r = el.parentNode.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var p = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2);
        el.style.transform = "scale(1.14) translateX(" + (p * 4.5).toFixed(2) + "%)";
      });
      ics.forEach(function (el, i) {          // speaker icons sway gently with the scroll
        var r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var p = (r.top - vh / 2) / (vh / 2);
        el.style.transform = "translateY(" + (p * 3).toFixed(2) + "px) rotate(" + (p * (i % 2 ? -8 : 8)).toFixed(2) + "deg)";
      });
      reach.forEach(function (el) {
        var r = el.parentNode.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var p = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2);
        p = Math.max(0, Math.min(1, p * 1.4));
        var fw = el.parentNode.parentNode.clientWidth, iw = el.offsetWidth || 1;
        var tip = (0.72 - 0.32 * p) * fw;          // fingertips glide from 40% to 72% of the frame
        el.style.transform = "translateX(" + (tip - 0.572 * iw).toFixed(1) + "px)";
      });
    }
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  // v13: pager dots under the swipeable card row (phones/tablets), following the card in view
  function dots() {
    var row = document.querySelector(".explore__row"), box = document.querySelector(".explore__dots");
    if (!row || !box) return;
    var items = row.querySelectorAll("li"), btns = [];
    for (var i = 0; i < items.length; i++) {
      var b = document.createElement("button");
      b.type = "button"; b.tabIndex = -1;
      (function (n) { b.addEventListener("click", function () { row.scrollTo({ left: items[n].offsetLeft - items[0].offsetLeft, behavior: "smooth" }); }); })(i);
      box.appendChild(b); btns.push(b);
    }
    var raf = 0;
    function update() {
      raf = 0;
      var step = items.length > 1 ? items[1].offsetLeft - items[0].offsetLeft : 1;
      var max = row.scrollWidth - row.clientWidth;
      var idx = row.scrollLeft >= max - 4 ? items.length - 1 : Math.round(row.scrollLeft / step);
      idx = Math.max(0, Math.min(items.length - 1, idx));
      btns.forEach(function (b, j) { b.classList.toggle("is-on", j === idx); });
    }
    row.addEventListener("scroll", function () { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  function init() {
    dots();
    sponsorsLink();
    reveal();
    welcome();
    parallax();
    document.querySelectorAll("[data-set-lang]").forEach(function (b) {
      b.addEventListener("click", function () { setLang(b.getAttribute("data-set-lang"), true); });
    });
    menu();
    applyClicks();
    setLang(root.lang === "en" ? "en" : "es", false);
    applyBar();
    if (typeof window.renderSponsors === "function") window.renderSponsors(C.SPONSORS || []);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
