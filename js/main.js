/* ==========================================================
   DREINOVA — interacción y animación (GSAP 3.13)
   ========================================================== */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  // Si GSAP no cargó (sin conexión), mostramos la página igual.
  if (!window.gsap) {
    $(".preloader")?.remove();
    document.body.classList.remove("is-loading");
    return;
  }

  gsap.registerPlugin(ScrollTrigger, SplitText, Flip);

  const COLORS = { ink: "#f2f0ec", red: "#e8153d", yellow: "#fdcd12", green: "#cdd90f", cyan: "#46c2f2" };
  const ORDER = ["red", "yellow", "green", "cyan"];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const PHOTOS = window.PHOTOS || [];
  const SERIES = window.SERIES || {};

  const orient = (p) => { const r = p.w / p.h; return r > 1.15 ? "landscape" : r < 0.87 ? "portrait" : "square"; };
  const pad2 = (n) => String(n).padStart(2, "0");

  /* -------------------------------------------------- render */
  const featured = PHOTOS.map((p, i) => ({ ...p, i })).filter((p) => p.featured);

  $(".work__track").innerHTML = featured.map((p, k) => `
    <article class="card card--${orient(p)}" data-cursor="Ver" data-idx="${p.i}" tabindex="0">
      <div class="card__frame"><img src="${p.thumb || p.src}" alt="${p.title}" width="${p.w}" height="${p.h}" loading="lazy"></div>
      <div class="card__meta">
        <div><h3 class="card__title">${p.title}</h3><p class="card__exif mono">${SERIES[p.serie]?.name ?? ""} · ${p.exif}</p></div>
        <span class="card__n mono">${pad2(k + 1)}</span>
      </div>
    </article>`).join("");

  $(".series__list").innerHTML = Object.entries(SERIES).map(([key, s]) => {
    const n = PHOTOS.filter((p) => p.serie === key).length;
    return `<li class="series__row">
      <a class="series__link" href="#galeria" data-serie="${key}" style="--c: var(--${s.color})">
        <i class="dot dot--${s.color}"></i>
        <span class="series__name">${s.name}</span>
        <span class="series__desc mono">${s.desc} · ${pad2(n)} fotos</span>
      </a></li>`;
  }).join("");

  $(".series__preview-inner").innerHTML = Object.keys(SERIES).map((key) => {
    const p = PHOTOS.find((x) => x.serie === key);
    return p ? `<img data-serie="${key}" src="${p.thumb || p.src}" alt="">` : "";
  }).join("");

  $(".filters").innerHTML = `<button class="filter is-active" data-filter="all" aria-pressed="true">Todo</button>` +
    Object.entries(SERIES).map(([key, s]) =>
      `<button class="filter" data-filter="${key}" aria-pressed="false" style="--c: var(--${s.color})">${s.name}</button>`).join("");

  $(".gallery__grid").innerHTML = PHOTOS.map((p, i) => `
    <button class="g-item g-item--${orient(p)}" data-serie="${p.serie}" data-idx="${i}" data-cursor="Ver"
            style="--c: var(--${SERIES[p.serie]?.color ?? "ink"})" aria-label="Ver ${p.title}">
      <img src="${p.thumb || p.src}" alt="${p.title}" loading="lazy">
      <span class="g-item__cap mono"><span>${p.title}</span><span>${SERIES[p.serie]?.name ?? ""}</span></span>
    </button>`).join("");

  $$(".year").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* -------------------------------------------------- scroll suave */
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ lerp: 0.1 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  const scrollToEl = (el) => {
    if (!el) return;
    lenis ? lenis.scrollTo(el, { duration: 1.6 }) : el.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  };
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const target = a.getAttribute("href") === "#" ? null : $(a.getAttribute("href"));
    if (!target) return;
    e.preventDefault();
    scrollToEl(target);
  });

  /* -------------------------------------------------- HUD por sección */
  const root = document.documentElement;
  const exifEl = $(".hud__exif-text");
  const frameN = $(".hud__frame-n");
  const sections = $$("[data-section]");
  $(".hud__frame-t").textContent = pad2(sections.length);

  let scrambleTween;
  function scramble(el, text) {
    const glyphs = "0123456789/·ƒ";
    const from = el.textContent;
    const len = Math.max(from.length, text.length);
    const o = { p: 0 };
    scrambleTween?.kill();
    scrambleTween = gsap.to(o, {
      p: 1, duration: reduce ? 0 : 0.7, ease: "none",
      onUpdate() {
        let out = "";
        for (let i = 0; i < len; i++) {
          const t = i / len;
          if (o.p >= t + 0.25 || o.p === 1) out += text[i] ?? "";
          else if (o.p > t) out += text[i] === " " ? " " : glyphs[(Math.random() * glyphs.length) | 0];
          else out += from[i] ?? "";
        }
        el.textContent = out;
      },
    });
  }
  function setSection(i) {
    const s = sections[i];
    root.style.setProperty("--accent", COLORS[s.dataset.color] || COLORS.ink);
    frameN.textContent = pad2(i + 1);
    if (exifEl.textContent !== s.dataset.exif) scramble(exifEl, s.dataset.exif);
  }

  /* -------------------------------------------------- cursor (punto de enfoque) */
  if (fine) {
    const cur = $(".cursor");
    const label = $(".cursor__label");
    gsap.set(cur, { opacity: 0 });
    const xTo = gsap.quickTo(cur, "x", { duration: reduce ? 0 : 0.28, ease: "power3" });
    const yTo = gsap.quickTo(cur, "y", { duration: reduce ? 0 : 0.28, ease: "power3" });
    let shown = false;
    window.addEventListener("pointermove", (e) => {
      if (!shown) { shown = true; gsap.set(cur, { x: e.clientX, y: e.clientY }); gsap.to(cur, { opacity: 1, duration: 0.3 }); }
      xTo(e.clientX); yTo(e.clientY);
    });
    document.addEventListener("pointerover", (e) => {
      const view = e.target.closest("[data-cursor]");
      const hover = !view && e.target.closest("a, button, [data-hover], .ltr");
      cur.classList.toggle("is-view", !!view);
      cur.classList.toggle("is-hover", !!hover);
      if (view) label.textContent = view.dataset.cursor;
    });
    document.addEventListener("pointerdown", () => {
      cur.classList.remove("is-focus"); void cur.offsetWidth; cur.classList.add("is-focus");
    });
    document.documentElement.addEventListener("pointerleave", () => gsap.to(cur, { opacity: 0, duration: 0.2 }));
    document.documentElement.addEventListener("pointerenter", () => gsap.to(cur, { opacity: 1, duration: 0.2 }));
  }

  /* -------------------------------------------------- HERO (timeline en pausa) */
  const letters = $$(".wordmark .ltr");
  const heroTl = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
  function buildHero() {
    if (reduce) return;
    const lead = SplitText.create(".hero__lead", { type: "lines,words", mask: "lines" });
    heroTl
      .fromTo(".hero__media", { clipPath: "inset(22% 30% 22% 30%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.8, ease: "expo.inOut" })
      .fromTo(".hero__media img", { scale: 1.5 }, { scale: 1.15, duration: 2.2, ease: "expo.inOut" }, 0)
      .from(".gl--v", { scaleY: 0, duration: 1.4, stagger: 0.1 }, 0.6)
      .from(".gl--h", { scaleX: 0, duration: 1.4, stagger: 0.1 }, 0.7)
      .from(".pt", { scale: 0, rotation: -180, duration: 1, stagger: 0.08, ease: "back.out(2)" }, 1.1)
      .from(letters, {
        y: 140, opacity: 0, duration: 1.3, stagger: 0.07,
        rotation: (i) => (i > 3 ? [-14, 10, -8, 12][i - 4] : 0),
      }, 0.9)
      .from(lead.words, { yPercent: 110, duration: 1, stagger: 0.03 }, 1.4)
      .from(".hero__tags li", { y: 16, opacity: 0, duration: 0.8, stagger: 0.06 }, 1.6)
      .from([".nav", ".hud", ".hero__scroll"], { opacity: 0, duration: 1, ease: "power2.out" }, 1.6);
  }

  // Letras saltan al pasar el mouse (como una cola que se mueve)
  if (fine && !reduce) {
    letters.forEach((l, i) => l.addEventListener("pointerenter", () => {
      if (gsap.isTweening(l)) return;
      gsap.timeline()
        .to(l, { y: -16, rotation: i > 3 ? (i % 2 ? 8 : -8) : 0, duration: 0.22, ease: "power2.out" })
        .to(l, { y: 0, rotation: 0, duration: 0.8, ease: "elastic.out(1.1, 0.35)" });
    }));
    // parallax del fondo con el mouse
    const mx = gsap.quickTo(".hero__media img", "xPercent", { duration: 1.2, ease: "power3" });
    const my = gsap.quickTo(".hero__media img", "yPercent", { duration: 1.2, ease: "power3" });
    $(".hero").addEventListener("pointermove", (e) => {
      mx((e.clientX / innerWidth - 0.5) * -3);
      my((e.clientY / innerHeight - 0.5) * -3);
    });
  }

  /* -------------------------------------------------- PRELOADER */
  function startSite() {
    document.body.classList.remove("is-loading");
    lenis?.start();
    heroTl.play();
  }

  function preloader() {
    const pre = $(".preloader");
    const iso = $(".preloader .iso");
    if (reduce || !iso) { pre.remove(); startSite(); return; }

    const count = $(".preloader__count");
    const c = { v: 0 };
    const lines = $$(".iso-grid line", iso);
    lines.forEach((ln) => {
      const L = Math.hypot(ln.x2.baseVal.value - ln.x1.baseVal.value, ln.y2.baseVal.value - ln.y1.baseVal.value);
      gsap.set(ln, { attr: { "stroke-dasharray": L, "stroke-dashoffset": L } });
    });

    gsap.timeline({ defaults: { ease: "expo.out" } })
      .from($(".iso-corners", iso), { scale: 1.7, opacity: 0, svgOrigin: "256 256", duration: 1.2 })
      .to(lines, { attr: { "stroke-dashoffset": 0 }, duration: 1, stagger: 0.08, ease: "power2.inOut" }, 0.2)
      .from($$(".iso-pt", iso), { scale: 0, rotation: 90, transformOrigin: "50% 50%", duration: 0.8, stagger: 0.12, ease: "back.out(2.2)" }, 0.6)
      .to(c, { v: 100, duration: 1.6, ease: "power2.inOut", onUpdate: () => (count.textContent = String(Math.round(c.v)).padStart(3, "0")) }, 0)
      .to($(".iso-corners", iso), { scale: 0.86, svgOrigin: "256 256", duration: 0.35, ease: "power2.in" }, 1.7) // "clic" de enfoque
      .to($(".iso-corners", iso), { scale: 1, svgOrigin: "256 256", duration: 0.5, ease: "back.out(3)" })
      .to(pre, { clipPath: "inset(0% 0% 100% 0%)", duration: 1.1, ease: "expo.inOut", onStart: startSite }, "+=0.1")
      .add(() => pre.remove());
  }

  /* -------------------------------------------------- SCROLL */
  // títulos: caracteres desde abajo
  if (!reduce) {
    $$(".h2.split").forEach((el) => {
      SplitText.create(el, {
        type: "lines,chars", mask: "lines", autoSplit: true,
        onSplit: (self) => gsap.from(self.chars, {
          yPercent: 110, duration: 1.1, stagger: 0.02, ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 85%" },
        }),
      });
    });

    $$(".reveal").forEach((el) => gsap.from(el, {
      y: 30, opacity: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%" },
    }));

    // manifiesto: palabras se encienden con el scroll
    SplitText.create(".manifesto__text", {
      type: "words", autoSplit: true,
      onSplit: (self) => gsap.fromTo(self.words, { opacity: 0.12 }, {
        opacity: 1, stagger: 0.1, ease: "none",
        scrollTrigger: { trigger: ".manifesto__text", start: "top 78%", end: "bottom 55%", scrub: true },
      }),
    });

    // hero se aleja al bajar
    gsap.timeline({ scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } })
      .to([".hero__content", ".hero__sub"], { yPercent: -30, opacity: 0, ease: "none" }, 0)
      .to(".hero__media", { yPercent: 25, ease: "none" }, 0)
      .to(".hero__grid", { opacity: 0, ease: "none" }, 0);

    // foto del estudio con parallax
    gsap.fromTo(".studio__photo img", { yPercent: -8 }, {
      yPercent: 0, ease: "none", scrollTrigger: { trigger: ".studio__photo", start: "top bottom", end: "bottom top", scrub: true },
    });
    gsap.from(".studio__photo", {
      clipPath: "inset(100% 0% 0% 0%)", duration: 1.4, ease: "expo.inOut",
      scrollTrigger: { trigger: ".studio__photo", start: "top 80%" },
    });

    // "Hablemos": letras con los 4 colores
    const chars = $$(".contact__title span");
    chars.forEach((s, i) => s.style.setProperty("--c", `var(--${ORDER[i % 4]})`));
    gsap.from(chars, {
      yPercent: 100, rotation: (i) => (i % 2 ? 8 : -8), opacity: 0, duration: 1.2, stagger: 0.05, ease: "expo.out",
      scrollTrigger: { trigger: ".contact__title", start: "top 85%" },
    });
  }

  // trabajo: horizontal en escritorio, vertical en móvil
  const mm = gsap.matchMedia();
  mm.add({ desk: "(min-width: 861px)", reduce: "(prefers-reduced-motion: reduce)" }, (ctx) => {
    const { desk, reduce: rm } = ctx.conditions;
    const pin = $(".work__pin");
    const movers = [$(".work__head"), $(".work__track")];
    if (desk && !rm) {
      const dist = () => pin.scrollWidth - innerWidth;
      const h = gsap.to(movers, {
        x: () => -dist(), ease: "none",
        scrollTrigger: { trigger: ".work", pin: true, scrub: 1, end: () => "+=" + dist(), invalidateOnRefresh: true },
      });
      $$(".card").forEach((card) => {
        gsap.fromTo($("img", card), { xPercent: -6 }, {
          xPercent: 6, ease: "none",
          scrollTrigger: { trigger: card, containerAnimation: h, start: "left right", end: "right left", scrub: true },
        });
        gsap.from(card, {
          y: 80, opacity: 0, duration: 1, ease: "expo.out",
          scrollTrigger: { trigger: card, containerAnimation: h, start: "left 92%" },
        });
      });
    } else if (!rm) {
      $$(".card").forEach((card) => gsap.from(card, {
        y: 50, opacity: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: card, start: "top 88%" },
      }));
    }
  });

  // galería: aparición en grupos
  if (!reduce) {
    gsap.set(".g-item", { opacity: 0, y: 60 });
    ScrollTrigger.batch(".g-item", {
      start: "top 92%", once: true,
      onEnter: (b) => gsap.to(b, { opacity: 1, y: 0, duration: 1, stagger: 0.08, ease: "expo.out", overwrite: true }),
    });
  }

  // contadores
  $$(".count").forEach((el) => {
    const to = +el.dataset.to;
    if (reduce) { el.textContent = to; return; }
    const o = { v: 0 };
    gsap.to(o, {
      v: to, duration: 2, ease: "power2.out", onUpdate: () => (el.textContent = Math.round(o.v)),
      scrollTrigger: { trigger: el, start: "top 90%" },
    });
  });

  // HUD: secciones (después del pin para que las posiciones sean correctas)
  sections.forEach((s, i) => ScrollTrigger.create({
    // si la sección está fijada (pin), medimos su contenedor para cubrir todo el recorrido
    trigger: s.parentElement.classList.contains("pin-spacer") ? s.parentElement : s,
    start: "top 50%", end: "bottom 50%",
    onToggle: (self) => self.isActive && setSection(i),
  }));
  gsap.to(".hud__progress span", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } });

  /* -------------------------------------------------- SERIES: vista previa que sigue al mouse */
  const preview = $(".series__preview");
  if (fine && !reduce) {
    const px = gsap.quickTo(preview, "x", { duration: 0.7, ease: "power3" });
    const py = gsap.quickTo(preview, "y", { duration: 0.7, ease: "power3" });
    const pr = gsap.quickTo(preview, "rotation", { duration: 0.9, ease: "power3" });
    let lastX = 0, z = 1;
    $(".series").addEventListener("pointermove", (e) => {
      px(e.clientX); py(e.clientY);
      pr(gsap.utils.clamp(-10, 10, (e.clientX - lastX) * 0.6));
      lastX = e.clientX;
    });
    $$(".series__link").forEach((link) => {
      link.addEventListener("pointerenter", () => {
        gsap.to(preview, { autoAlpha: 1, scale: 1, duration: 0.5, ease: "expo.out" });
        const img = $(`img[data-serie="${link.dataset.serie}"]`, preview);
        if (!img) return;
        img.style.zIndex = ++z;
        gsap.fromTo(img, { clipPath: "inset(100% 0% 0% 0%)", scale: 1.3 },
          { clipPath: "inset(0% 0% 0% 0%)", scale: 1, duration: 0.7, ease: "expo.out", overwrite: true });
      });
    });
    gsap.set(preview, { scale: 0.6 });
    $(".series__list").addEventListener("pointerleave", () =>
      gsap.to(preview, { autoAlpha: 0, scale: 0.6, duration: 0.4, ease: "power2.in" }));
  }
  // clic en una serie: ir a la galería filtrada
  $$(".series__link").forEach((link) => link.addEventListener("click", () => {
    setTimeout(() => applyFilter(link.dataset.serie), 250);
  }));

  /* -------------------------------------------------- GALERÍA: filtros con Flip */
  const items = $$(".g-item");
  let currentFilter = "all";
  function applyFilter(f) {
    if (f === currentFilter) return;
    currentFilter = f;
    $$(".filter").forEach((b) => {
      const on = b.dataset.filter === f;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on);
    });
    const state = Flip.getState(items);
    items.forEach((el) => (el.style.display = f === "all" || el.dataset.serie === f ? "" : "none"));
    if (reduce) { gsap.set(items, { opacity: 1, y: 0 }); ScrollTrigger.refresh(); return; }
    Flip.from(state, {
      duration: 0.8, ease: "expo.inOut", absolute: true, scale: true, nested: true,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.85 }, { opacity: 1, y: 0, scale: 1, duration: 0.7, delay: 0.2 }),
      onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.85, duration: 0.4 }),
      onComplete: () => ScrollTrigger.refresh(),
    });
  }
  $(".filters").addEventListener("click", (e) => {
    const b = e.target.closest(".filter");
    if (b) applyFilter(b.dataset.filter);
  });

  /* -------------------------------------------------- LIGHTBOX */
  const lb = $(".lightbox");
  const lbImg = $(".lightbox__fig img");
  const lbCap = $(".lightbox__cap");
  let lbList = [], lbPos = 0, lastFocus = null;

  function sizeImg(p) {
    const padX = Math.min(Math.max(16, innerWidth * 0.06), 110) * 2;
    const padY = Math.min(Math.max(56, innerWidth * 0.07), 90) * 2 + 40;
    const s = Math.min((innerWidth - padX) / p.w, (innerHeight - padY) / p.h, 1);
    lbImg.style.width = p.w * s + "px";
    lbImg.style.height = p.h * s + "px";
  }
  function fill() {
    const p = PHOTOS[lbList[lbPos]];
    lbImg.src = p.src; lbImg.alt = p.title;
    sizeImg(p);
    lbCap.innerHTML = `<span>${pad2(lbPos + 1)}/${pad2(lbList.length)}</span><span>${p.title}</span>` +
      `<span>${SERIES[p.serie]?.name ?? ""}</span><span>${p.exif}</span>`;
  }
  function openLB(idx, list, fromEl) {
    lbList = list; lbPos = Math.max(0, list.indexOf(idx)); lastFocus = document.activeElement;
    fill();
    lb.hidden = false;
    lenis?.stop(); document.body.style.overflow = "hidden";
    $(".lightbox__close").focus({ preventScroll: true });
    if (reduce) return;
    gsap.fromTo(lb, { backgroundColor: "rgba(6,6,6,0)" }, { backgroundColor: "rgba(6,6,6,.96)", duration: 0.6 });
    gsap.fromTo([".lightbox__close", ".lightbox__nav", lbCap], { opacity: 0 }, { opacity: 1, duration: 0.5, delay: 0.5 });
    const src = fromEl?.querySelector("img");
    if (src) {
      const a = src.getBoundingClientRect(), b = lbImg.getBoundingClientRect();
      gsap.fromTo(lbImg, {
        x: a.left + a.width / 2 - (b.left + b.width / 2), y: a.top + a.height / 2 - (b.top + b.height / 2),
        scale: Math.max(a.width / b.width, a.height / b.height), opacity: 1,
      }, { x: 0, y: 0, scale: 1, duration: 0.9, ease: "expo.inOut" });
    }
  }
  function closeLB() {
    const done = () => {
      lb.hidden = true; gsap.set(lbImg, { clearProps: "all" });
      lenis?.start(); document.body.style.overflow = "";
      lastFocus?.focus({ preventScroll: true });
    };
    if (reduce) return done();
    gsap.to(lbImg, { scale: 0.92, opacity: 0, duration: 0.35, ease: "power2.in" });
    gsap.to(lb, { backgroundColor: "rgba(6,6,6,0)", duration: 0.4, delay: 0.1, onComplete: done });
  }
  function step(dir) {
    if (lbList.length < 2) return;
    lbPos = (lbPos + dir + lbList.length) % lbList.length;
    if (reduce) return fill();
    gsap.to(lbImg, {
      x: -dir * 60, opacity: 0, duration: 0.25, ease: "power2.in",
      onComplete: () => { fill(); gsap.fromTo(lbImg, { x: dir * 60, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, ease: "expo.out" }); },
    });
  }
  $(".gallery__grid").addEventListener("click", (e) => {
    const it = e.target.closest(".g-item");
    if (!it) return;
    const list = items.filter((el) => el.style.display !== "none").map((el) => +el.dataset.idx);
    openLB(+it.dataset.idx, list, it);
  });
  $(".work__track").addEventListener("click", (e) => {
    const card = e.target.closest(".card");
    if (card) openLB(+card.dataset.idx, featured.map((p) => p.i), $(".card__frame", card));
  });
  $(".work__track").addEventListener("keydown", (e) => {
    const card = e.target.closest(".card");
    if (card && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openLB(+card.dataset.idx, featured.map((p) => p.i), $(".card__frame", card)); }
  });
  $(".lightbox__close").addEventListener("click", closeLB);
  $(".lightbox__nav--prev").addEventListener("click", () => step(-1));
  $(".lightbox__nav--next").addEventListener("click", () => step(1));
  lb.addEventListener("click", (e) => { if (e.target === lb) closeLB(); });
  document.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLB();
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
  });
  window.addEventListener("resize", () => { if (!lb.hidden) sizeImg(PHOTOS[lbList[lbPos]]); });

  /* -------------------------------------------------- botón magnético */
  if (fine && !reduce) {
    $$(".magnetic").forEach((el) => {
      const x = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3" });
      const y = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3" });
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        x((e.clientX - r.left - r.width / 2) * 0.25);
        y((e.clientY - r.top - r.height / 2) * 0.35);
      });
      el.addEventListener("pointerleave", () => { x(0); y(0); });
    });
  }

  /* -------------------------------------------------- inicio */
  setSection(0);
  window.addEventListener("load", () => ScrollTrigger.refresh());
  // SplitText del hero necesita las fuentes cargadas para medir bien
  (document.fonts?.ready ?? Promise.resolve()).then(() => { buildHero(); preloader(); });
})();
