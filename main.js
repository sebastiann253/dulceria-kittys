(function () {
  "use strict";

  var WA_LINK = "https://wa.me/message/5A3K3IYCTAWPH1";

  function safe(fn, name) {
    try { fn(); } catch (e) { console.warn("[init] " + name + " falló:", e); }
  }

  function initNav() {
    var nav = document.getElementById("nav");
    if (!nav) return;
    var onScroll = function () { nav.classList.toggle("solid", window.scrollY > 30); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function initReveal() {
    var els = [].slice.call(document.querySelectorAll(".reveal"));
    if (!("IntersectionObserver" in window)) { els.forEach(function (el) { el.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          var el = e.target;
          var siblings = [].slice.call(el.parentNode.children).filter(function (c) { return c.classList.contains("reveal"); });
          el.style.transitionDelay = Math.min(siblings.indexOf(el), 5) * 80 + "ms";
          el.classList.add("in");
          io.unobserve(el);
        }
      });
    }, { threshold: 0.05, rootMargin: "0px 0px -40px 0px" });
    els.forEach(function (el) { io.observe(el); });
    // Red de seguridad: nada queda oculto
    setTimeout(function () { els.forEach(function (el) { el.classList.add("in"); }); }, 6000);
  }

  function initCount() {
    var nums = document.querySelectorAll("[data-count]");
    nums.forEach(function (el) {
      var target = parseInt(el.getAttribute("data-count"), 10);
      var started = false;
      var run = function () {
        if (started) return; started = true;
        var t0 = performance.now(), dur = 1600;
        (function step(t) {
          var p = Math.min((t - t0) / dur, 1);
          var eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(target * eased).toLocaleString("es-CL");
          if (p < 1) requestAnimationFrame(step);
        })(t0);
      };
      if ("IntersectionObserver" in window) {
        var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { run(); io.disconnect(); } }, { threshold: 0.05 });
        io.observe(el);
      } else { run(); }
    });
  }

  function initParallax() {
    var stack = document.querySelector(".hero-stack");
    if (!stack || window.matchMedia("(hover: none)").matches) return;
    var items = stack.querySelectorAll("[data-depth]");
    var hero = document.querySelector(".hero");
    hero.addEventListener("mousemove", function (e) {
      var r = hero.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      items.forEach(function (it) {
        var d = parseFloat(it.getAttribute("data-depth"));
        it.style.transform = "translate(" + (-x * d) + "px," + (-y * d) + "px)";
      });
    });
    hero.addEventListener("mouseleave", function () {
      items.forEach(function (it) { it.style.transform = ""; });
    });
  }

  function initTilt() {
    if (window.matchMedia("(hover: none)").matches) return;
    document.querySelectorAll(".card").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = "perspective(900px) rotateX(" + (-y * 7) + "deg) rotateY(" + (x * 7) + "deg) translateY(-6px)";
      });
      card.addEventListener("pointerleave", function () { card.style.transform = ""; });
    });
  }

  function initMagnetic() {
    if (window.matchMedia("(hover: none)").matches) return;
    document.querySelectorAll(".magnetic").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2;
        var y = e.clientY - r.top - r.height / 2;
        el.style.transform = "translate(" + x * 0.18 + "px," + y * 0.25 + "px)";
      });
      el.addEventListener("pointerleave", function () { el.style.transform = ""; });
    });
  }

  function initForm() {
    var form = document.getElementById("quoteForm");
    var note = document.getElementById("formNote");
    if (!form) return;
    var fecha = form.querySelector('[name="fecha"]');
    if (fecha) fecha.min = new Date().toISOString().slice(0, 10);

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var d = new FormData(form);
      var missing = ["tematica", "fecha", "nombre"].filter(function (k) { return !String(d.get(k) || "").trim(); });
      if (missing.length) { note.textContent = "Completa la temática, la fecha y tu nombre 💕"; return; }
      var f = String(d.get("fecha")).split("-").reverse().join("-");
      var msg = "¡Hola Dulcería Kittys! Soy " + d.get("nombre") + ".\n" +
        "Quiero cotizar: " + d.get("tipo") + "\n" +
        "Temática: " + d.get("tematica") + "\n" +
        "Fecha del evento: " + f + "\n" +
        "Personas: " + d.get("porciones");
      var done = function () {
        note.textContent = "¡Listo! Copiamos tu pedido: pégalo en el chat que se abre 💬";
        window.open(WA_LINK, "_blank", "noopener");
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(msg).then(done, done);
      } else { done(); }
    });
  }

  function boot() {
    document.documentElement.classList.remove("no-js");
    safe(initNav, "nav");
    safe(initReveal, "reveal");
    safe(initCount, "count");
    safe(initParallax, "parallax");
    safe(initTilt, "tilt");
    safe(initMagnetic, "magnetic");
    safe(initForm, "form");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
