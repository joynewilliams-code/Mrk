/* =========================================================
   Maria Kuzina — Hero cinématographique  |  animation GSAP
   Rapide et légère : uniquement transform et opacity.
   Le portrait n'est jamais animé : seule la caméra avance
   très lentement.
   ========================================================= */
(function () {
  "use strict";

  var DESIGN_WIDTH = 1920;
  var DESIGN_HEIGHT = 1071.8;

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var plate = document.getElementById("plate");
  var stage = document.getElementById("stage");
  var running = [];

  /* ---------- Adapter la scène 16:9 à l'écran ---------- */
  function fit() {
    var w = stage.clientWidth || window.innerWidth;
    var h = stage.clientHeight || window.innerHeight;
    plate.style.setProperty("--s", Math.min(w / DESIGN_WIDTH, h / DESIGN_HEIGHT));
  }

  /* ---------- Ajuster chaque texte à une largeur précise ---------- */
  function fitTexts() {
    var items = document.querySelectorAll("[data-fit]");
    for (var i = 0; i < items.length; i++) {
      var el = items[i];
      el.style.fontSize = "";
      var current = parseFloat(getComputedStyle(el).fontSize);
      var width = el.offsetWidth;
      var target = parseFloat(el.getAttribute("data-fit")) * DESIGN_WIDTH / 100;
      if (width > 0) el.style.fontSize = (current * target / width) + "px";
    }
  }

  /* ---------- Séquence d'animation (environ 4 secondes) ---------- */
  function play() {
    running.forEach(function (anim) { anim.kill(); });
    running = [];

    gsap.set(
      ["#bg-img", "#logo", "#divider", "#nav a", "#menu", "#el-left", "#el-right",
       "#eyebrow", "#word-1", "#word-2", "#broker-inner", ".tag-line", "#cta", ".award",
       "#whatsapp", ".glow"],
      { clearProps: "all" }
    );

    if (reduceMotion) { plate.classList.add("ready"); return; }

    var tl = gsap.timeline({ defaults: { ease: "power2.out" } });

    // 01 — Ouverture : l'image est visible tout de suite, la caméra avance très lentement
    tl.fromTo("#bg-img", { scale: 1.0, xPercent: 0 }, { scale: 1.04, xPercent: -0.8, duration: 12, ease: "sine.inOut" }, 0);

    // 02 — Marque et navigation
    tl.from("#logo", { opacity: 0, y: 14, duration: 0.7 }, 0.25);
    tl.from("#divider", { scaleY: 0, opacity: 0, duration: 0.5, ease: "power3.inOut" }, 0.4);
    tl.from("#nav a", { opacity: 0, y: -8, duration: 0.5, stagger: 0.09 }, 0.45);
    tl.from("#menu", { opacity: 0, duration: 0.5, ease: "none" }, 0.7);

    // 03 — Introduction : lignes et texte, avec masque
    tl.from("#el-left", { scaleX: 0, duration: 0.7, ease: "power3.inOut" }, 0.8);
    tl.from("#el-right", { scaleX: 0, duration: 0.7, ease: "power3.inOut" }, 0.8);
    tl.from("#eyebrow", { clipPath: "inset(0 50% 0 50%)", opacity: 0, duration: 0.7, ease: "power3.inOut" }, 0.9);

    // 04 — Titre : entrée mot par mot derrière un masque
    tl.from(["#word-1", "#word-2"], { yPercent: 110, duration: 0.8, stagger: 0.13, ease: "power3.out" }, 1.15);

    // 05 — Signature professionnelle
    tl.from("#broker-inner", { yPercent: 110, duration: 0.7, ease: "power3.out" }, 1.75);

    // 06 — Phrase de marque
    tl.from(".tag-line", { opacity: 0, y: 12, duration: 0.7, stagger: 0.12 }, 2.05);

    // 07 — Bouton
    tl.from("#cta", { opacity: 0, y: 10, duration: 0.6 }, 2.5);
    tl.from("#cta svg", { x: -10, opacity: 0, duration: 0.5 }, 2.85);

    // 08 — Badges, l'un après l'autre
    tl.from(".award", { opacity: 0, y: 24, duration: 0.6, stagger: 0.1 }, 2.8);

    // WhatsApp, puis lumières douces
    tl.from("#whatsapp", { opacity: 0, scale: 0.5, duration: 0.6, ease: "back.out(1.6)" }, 3.5);
    tl.to(".glow", { opacity: 1, duration: 1.6, stagger: 0.3, ease: "sine.inOut" }, 1.2);

    running.push(
      tl,
      gsap.to("#glow-lamp",   { opacity: 0.6, duration: 3.2, repeat: -1, yoyo: true, ease: "sine.inOut", delay: 3 }),
      gsap.to("#glow-candle", { opacity: 0.55, duration: 2.6, repeat: -1, yoyo: true, ease: "sine.inOut", delay: 3 })
    );

    // Les états de départ sont appliqués : on peut afficher la scène
    plate.classList.add("ready");
  }

  /* ---------- Démarrage ---------- */
  var started = false;
  function start() {
    if (started) return;
    started = true;
    fit();
    fitTexts();
    if (window.gsap) { play(); } else { plate.classList.add("ready"); }
  }

  fit();
  window.addEventListener("resize", fit);
  window.addEventListener("orientationchange", fit);
  window.addEventListener("load", fit);
  if (window.visualViewport) window.visualViewport.addEventListener("resize", fit);
  if (window.ResizeObserver) new ResizeObserver(fit).observe(stage);

  document.getElementById("replay").addEventListener("click", function () { fitTexts(); play(); });
  document.addEventListener("keydown", function (e) {
    if ((e.key === "r" || e.key === "R") && window.gsap) { fitTexts(); play(); }
  });

  // On démarre vite : dès que les polices sont prêtes, ou après 0,9 s au plus tard.
  // Quand les polices arrivent, les textes sont réajustés sans relancer l'animation.
  setTimeout(start, 900);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { if (started) { fitTexts(); } start(); });
  } else {
    window.addEventListener("load", start);
  }
})();
