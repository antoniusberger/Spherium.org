(() => {
  /* === 0. AUTOMATISCHES LEISTUNGS-TIERING === */
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isCoarse = window.matchMedia("(pointer: coarse)").matches;
  const lowHardware =
    (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) ||
    (navigator.deviceMemory && navigator.deviceMemory <= 2);

  const PERF_TIER = reducedMotion || isCoarse || lowHardware ? "low" : "high";
  document.documentElement.dataset.perf = PERF_TIER;
  const DPR_CAP = PERF_TIER === "low" ? 1.25 : Math.min(window.devicePixelRatio || 1, 1.75);

  /* === 1. I18N (Synchronisiert mit SpheriumState) === */
  const LANG_KEY = "spherium-lang";
  const I18N = {
    de: {
      pageTitle: "SPHERIUM — Die Erde als System erkunden",
      heroKicker: "SPHERIUM.ORG · PLANETARES ATLAS- & 3D-DRUCK-PORTAL",
      filterAll: "Alle Module",
      filterBio: "Ozeane & Leben",
      filterGeo: "Topografie & Planeten",
      heroTitle: "Die Erde als System erkunden.",
      heroSubtitle: "Synchronisierte 3D-Globen für Biodiversität, Schienennetze, Ozeane, Biosphären und Mars — direkt verbunden mit dem Geo-Relief Studio für STL- & 3MF-Druck.",
      mobileHint: "Tipp: Für die volle 3D-Ansicht am besten am Desktop oder Tablet öffnen.",
      tagRelief: "ZENTRALER 3D-DRUCK-HUB · STL / 3MF",
      descRelief: "Empfängt Ausschnitte, Datenraster, Vektoren & Farbzonen aus allen Globen und erzeugt wasserdichte STL- & Multi-Color-3MF-Modelle.",
      tagDuality: "BIODIVERSITÄT · RELIEF-DUALITÄT",
      descDuality: "Artenreichtum und Endemismus im direkten Kontrast zum physischen Relief der Erde — mit GBIF-Telemetrie und Daten-Relief-Export.",
      tagRail: "SCHIENENNETZ · 3D-GLOBUS",
      descRail: "Globales Schienennetz, A*-Routing, Fahrzeugflotte und Vektor-Prägung direkt auf 3D-Relief.",
      tagOcean: "OZEANE · BELASTUNGS-ATLAS",
      descOcean: "Plastikwirbel, Strömungen, Szenario-Regler und Küstenzonen als interaktiver Ozean-Globus.",
      tagBio: "ARTENNETZ · LEBENSBAUM",
      descBio: "400+ Arten, Nahrungsnetze, ökologische Kaskaden und interaktiver phylogenetischer Lebensbaum.",
      tagMars: "PLANETEN · MOLA & PALÄO-OZEAN",
      descMars: "MOLA-Topografie von Olympus Mons bis Hellas Planitia, interaktiver Paläo-Ozean-Meeresspiegel und direkter Mars-3D-Druck.",
      tagPixel: "IN ENTWICKLUNG · COMING SOON",
      descPixel: "Interaktive Pixel-Simulation befindet sich in Entwicklung und wird in einer kommenden Version freigeschaltet.",
      openBtn: "Öffnen →",
      soonBtn: "Demnächst",
      footerNote: "Offene Daten, Kartografie & planetare Ökologie",
      sources: "Quellen",
      imprint: "Impressum",
      privacy: "Datenschutz"
    },
    en: {
      pageTitle: "SPHERIUM — Explore Earth as a System",
      heroKicker: "SPHERIUM.ORG · PLANETARY ATLAS & 3D PRINT PORTAL",
      filterAll: "All Modules",
      filterBio: "Oceans & Life",
      filterGeo: "Topography & Planets",
      heroTitle: "Explore Earth as a System.",
      heroSubtitle: "Synchronized 3D globes for biodiversity, global rail networks, oceans, biospheres, and Mars — bridged directly to Geo-Relief Studio for STL & 3MF printing.",
      mobileHint: "Tip: Open on desktop or tablet for the full 3D experience.",
      tagRelief: "CENTRAL 3D PRINT HUB · STL / 3MF",
      descRelief: "Receives viewports, data grids, vectors & color zones from every globe and exports watertight STL & multi-color 3MF models.",
      tagDuality: "BIODIVERSITY · RELIEF DUALITY",
      descDuality: "Species richness and endemism contrasted against physical terrain — with live GBIF telemetry and data-relief handoff.",
      tagRail: "RAIL NETWORK · 3D GLOBE",
      descRail: "Global rail network, A* fastest-train routing, rolling stock fleet, and raised 3D vector embossing.",
      tagOcean: "OCEANS · POLLUTION ATLAS",
      descOcean: "Ocean gyres, marine plastics, scenario levers, and coastal stress zones on an interactive globe.",
      tagBio: "SPECIES WEB · TREE OF LIFE",
      descBio: "400+ species, food webs, ecological cascades, and an interactive phylogenetic tree of life.",
      tagMars: "PLANETARY · MOLA & PALEO-OCEAN",
      descMars: "MOLA topography from Olympus Mons to Hellas Planitia, live Noachian paleo-ocean slider, and Mars 3D printing.",
      tagPixel: "IN DEVELOPMENT · COMING SOON",
      descPixel: "Interactive pixel simulation is currently in development and will unlock in an upcoming release.",
      openBtn: "Open →",
      soonBtn: "Coming Soon",
      footerNote: "Open Data, Cartography & Planetary Ecology",
      sources: "Sources",
      imprint: "Imprint",
      privacy: "Privacy"
    }
  };

  let currentLang = window.SpheriumState ? window.SpheriumState.getLang() : "de";

  function setLanguage(lang, persist = true) {
    const safeLang = I18N[lang] ? lang : "de";
    const dict = I18N[safeLang];
    currentLang = safeLang;
    document.documentElement.lang = safeLang;
    document.title = dict.pageTitle;

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.dataset.i18n;
      if (dict[key]) el.textContent = dict[key];
    });

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      const active = btn.dataset.lang === safeLang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    if (persist) {
      if (window.SpheriumState) {
        window.SpheriumState.setLang(safeLang, true);
      } else {
        try { localStorage.setItem(LANG_KEY, safeLang); } catch {}
      }
    }
  }

  setLanguage(currentLang, false);

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => setLanguage(btn.dataset.lang, true));
  });

  window.addEventListener("storage", (e) => {
    if (e.key === LANG_KEY && (e.newValue === "de" || e.newValue === "en")) {
      setLanguage(e.newValue, false);
    }
  });

  /* === 1b. SEAMLESS MODULE NAVIGATION VIA SpheriumState === */
  document.querySelectorAll("a[data-module-link]").forEach((link) => {
    link.addEventListener("click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const slug = link.dataset.moduleLink;
      if (slug && window.SpheriumState) {
        e.preventDefault();
        window.SpheriumState.navigateTo(slug);
      }
    });
  });

  /* === 2. FILTER PILLS & MODULZÄHLER === */
  const grid = document.getElementById("moduleGrid");
  const activeCards = Array.from(document.querySelectorAll(".card[data-module-link]"));
  const allCards = Array.from(document.querySelectorAll(".card"));
  const filterPills = Array.from(document.querySelectorAll(".filter-pill"));

  function updateFilterCounts() {
    document.querySelectorAll("[data-count-for]").forEach((badge) => {
      const cat = badge.dataset.countFor;
      const count = cat === "all"
        ? activeCards.length
        : activeCards.filter((c) => c.dataset.category === cat).length;
      badge.textContent = String(count);
    });
  }
  updateFilterCounts();

  function setFilter(filter) {
    const safeFilter = filter || "all";
    if (grid) grid.dataset.activeFilter = safeFilter;
    filterPills.forEach((p) => {
      const active = p.dataset.filter === safeFilter;
      p.classList.toggle("is-active", active);
      p.setAttribute("aria-pressed", String(active));
    });
    allCards.forEach((card) => {
      const cat = card.dataset.category;
      const visible = safeFilter === "all" || cat === safeFilter;
      card.classList.toggle("is-hidden", !visible);
    });
  }

  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => setFilter(pill.dataset.filter));
  });

  /* === 3. POINTER FX (High-Tier Desktop only) === */
  let pausePointerFx = () => {};

  if (PERF_TIER === "high") {
    const root = document.documentElement;
    const cursorFx = document.getElementById("cursor-fx");
    const coordsEl = document.getElementById("cursor-coords");
    const fxCanvas = document.getElementById("fx-canvas");
    const fxCtx = fxCanvas ? fxCanvas.getContext("2d") : null;

    if (cursorFx && coordsEl && fxCanvas && fxCtx) {
      let targetX = -200, targetY = -200, curX = -200, curY = -200;
      let cursorRaf = null, fxRaf = null, lockedCoord = null;
      const ripples = [];

      function resizeFx() {
        fxCanvas.width = Math.floor(window.innerWidth * DPR_CAP);
        fxCanvas.height = Math.floor(window.innerHeight * DPR_CAP);
        fxCtx.setTransform(DPR_CAP, 0, 0, DPR_CAP, 0, 0);
      }
      window.addEventListener("resize", resizeFx);
      resizeFx();

      function formatGeo(x, y) {
        const lon = (x / window.innerWidth) * 360 - 180;
        const lat = 82 - (y / window.innerHeight) * 164;
        return `${Math.abs(lat).toFixed(2)}° ${lat >= 0 ? "N" : "S"} · ${Math.abs(lon).toFixed(2)}° ${lon >= 0 ? "E" : "W"}`;
      }

      function tickCursor() {
        if (document.hidden) { cursorRaf = null; return; }
        curX += (targetX - curX) * 0.2;
        curY += (targetY - curY) * 0.2;
        cursorFx.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0)`;
        cursorRaf = Math.hypot(targetX - curX, targetY - curY) > 0.25 ? requestAnimationFrame(tickCursor) : null;
      }

      function tickFx() {
        if (document.hidden) { fxRaf = null; return; }
        fxCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        for (let i = ripples.length - 1; i >= 0; i--) {
          const r = ripples[i];
          r.radius += 2.6;
          r.alpha *= 0.94;
          if (r.alpha < 0.02) { ripples.splice(i, 1); continue; }
          fxCtx.strokeStyle = `rgba(94, 234, 212, ${r.alpha.toFixed(3)})`;
          fxCtx.lineWidth = 1.2;
          fxCtx.beginPath();
          fxCtx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
          fxCtx.stroke();
        }
        fxRaf = ripples.length > 0 ? requestAnimationFrame(tickFx) : null;
      }

      pausePointerFx = () => {
        if (cursorRaf) { cancelAnimationFrame(cursorRaf); cursorRaf = null; }
        if (fxRaf) { cancelAnimationFrame(fxRaf); fxRaf = null; }
      };

      window.addEventListener("mousemove", (e) => {
        targetX = e.clientX;
        targetY = e.clientY;
        root.style.setProperty("--mx", `${targetX}px`);
        root.style.setProperty("--my", `${targetY}px`);
        if (!cursorFx.classList.contains("is-visible")) {
          curX = targetX; curY = targetY;
          cursorFx.classList.add("is-visible");
        }
        if (!cursorRaf) cursorRaf = requestAnimationFrame(tickCursor);
        coordsEl.textContent = lockedCoord || formatGeo(targetX, targetY);
      });

      document.addEventListener("mouseleave", () => {
        cursorFx.classList.remove("is-visible");
        root.style.setProperty("--mx", "-999px");
        root.style.setProperty("--my", "-999px");
      });

      window.addEventListener("click", (e) => {
        if (e.target.closest("a, button")) return;
        ripples.push({ x: e.clientX, y: e.clientY, radius: 6, alpha: 0.55 });
        if (!fxRaf && !document.hidden) fxRaf = requestAnimationFrame(tickFx);
      });

      activeCards.forEach((card) => {
        card.addEventListener("mouseenter", () => {
          lockedCoord = card.dataset.coord || null;
          cursorFx.classList.add("is-interactive");
          if (lockedCoord) coordsEl.textContent = lockedCoord;
        });
        card.addEventListener("mouseleave", () => {
          lockedCoord = null;
          cursorFx.classList.remove("is-interactive");
        });
        card.addEventListener("mousemove", (e) => {
          const r = card.getBoundingClientRect();
          card.style.setProperty("--cx", `${(e.clientX - r.left).toFixed(0)}px`);
          card.style.setProperty("--cy", `${(e.clientY - r.top).toFixed(0)}px`);
        });
      });
    }
  }

  /* === 4. CANVAS HELPER (IntersectionObserver + DPR-Cap + Idle-Stop + Tab-Pause) === */
  const allControllers = [];
  const io = typeof IntersectionObserver !== "undefined"
    ? new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const ctrl = entry.target._sphCtrl;
          if (!ctrl) return;
          ctrl.inView = entry.isIntersecting;
          if (!entry.isIntersecting) ctrl.stop();
        });
      }, { threshold: 0.05 })
    : null;

  function setupCanvas(canvas, drawFn) {
    if (!canvas) return null;
    const ctx = canvas.getContext("2d");
    const card = canvas.closest(".card");
    if (!ctx || !card) return null;

    const state = { w: 0, h: 0, hover: false, time: 0, mx: 0.5, my: 0.5, raf: null };

    function resize() {
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) return;
      state.w = rect.width;
      state.h = rect.height;
      canvas.width = Math.max(1, Math.floor(rect.width * DPR_CAP));
      canvas.height = Math.max(1, Math.floor(rect.height * DPR_CAP));
      ctx.setTransform(DPR_CAP, 0, 0, DPR_CAP, 0, 0);
      drawFn(ctx, state);
    }

    function loop() {
      if (document.hidden || !state.hover || !ctrl.inView) {
        state.raf = null;
        return;
      }
      state.time += 0.022;
      drawFn(ctx, state);
      state.raf = requestAnimationFrame(loop);
    }

    const ctrl = {
      inView: true,
      start() {
        if (reducedMotion || document.hidden || !ctrl.inView) return;
        state.hover = true;
        if (!state.raf) state.raf = requestAnimationFrame(loop);
      },
      stop() {
        state.hover = false;
        if (state.raf) { cancelAnimationFrame(state.raf); state.raf = null; }
        if (state.w > 0 && state.h > 0) drawFn(ctx, state);
      }
    };

    card._sphCtrl = ctrl;
    if (io) io.observe(card);

    card.addEventListener("mouseenter", ctrl.start);
    card.addEventListener("mouseleave", ctrl.stop);
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      state.mx = (e.clientX - r.left) / r.width;
      state.my = (e.clientY - r.top) / r.height;
    });

    new ResizeObserver(resize).observe(canvas);
    resize();
    allControllers.push(ctrl);
    return ctrl;
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      allControllers.forEach((c) => c.stop());
      pausePointerFx();
    }
  });

  /* === 5. DUALITY PREVIEW (Clay Relief vs. Emerald Biodiversity Globe) === */
  setupCanvas(document.getElementById("canvas-duality"), (ctx, s) => {
    const { w, h, time, mx, hover } = s;
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2 + 2;
    const R = Math.min(w, h) * 0.42;

    const halo = ctx.createRadialGradient(cx, cy, R * 0.65, cx, cy, R * 1.25);
    halo.addColorStop(0, "rgba(16, 185, 129, 0.24)");
    halo.addColorStop(1, "rgba(8, 17, 21, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.25, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.clip();

    const sphereGrad = ctx.createRadialGradient(cx - R * 0.28, cy - R * 0.25, R * 0.08, cx, cy, R);
    sphereGrad.addColorStop(0, "#1E2F36");
    sphereGrad.addColorStop(0.68, "#0F1D23");
    sphereGrad.addColorStop(1, "#071014");
    ctx.fillStyle = sphereGrad;
    ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

    const rot = time * 0.42 + (hover ? (mx - 0.5) * 0.6 : 0);
    // Porcelain landmasses
    ctx.fillStyle = "rgba(234, 228, 215, 0.24)";
    ctx.beginPath();
    ctx.ellipse(cx - R * 0.24 + Math.sin(rot) * R * 0.14, cy + R * 0.08, R * 0.26, R * 0.36, 0.2, 0, Math.PI * 2);
    ctx.ellipse(cx + R * 0.28 + Math.sin(rot) * R * 0.14, cy - R * 0.12, R * 0.30, R * 0.24, -0.15, 0, Math.PI * 2);
    ctx.fill();

    // Glowing biodiversity & endemism hotspots
    const spots = [
      { x: -0.26, y: 0.10, r: 0.34, col: "rgba(16, 185, 129, 0.85)" },
      { x: 0.34, y: 0.14, r: 0.30, col: "rgba(52, 211, 153, 0.80)" },
      { x: 0.18, y: 0.34, r: 0.22, col: "rgba(232, 93, 74, 0.85)" }
    ];
    spots.forEach((sp, i) => {
      const px = cx + (sp.x + Math.sin(rot + i) * 0.12) * R;
      const py = cy + sp.y * R;
      const rad = R * sp.r * (1 + (hover ? Math.sin(time * 2.4 + i) * 0.12 : 0));
      const g = ctx.createRadialGradient(px, py, 2, px, py, rad);
      g.addColorStop(0, sp.col);
      g.addColorStop(1, "rgba(16, 185, 129, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();

    ctx.strokeStyle = "rgba(16, 185, 129, 0.42)";
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();
  });

  /* === 6. PROJECT KORA PREVIEW (Ocean Gyres & Pollution Globe) === */
  const oceanHotspots = [
    { a: -0.65, y: -0.22, r: 0.40, phase: 0.0 },
    { a: 0.30, y: -0.28, r: 0.30, phase: 1.4 },
    { a: 0.82, y: 0.08, r: 0.34, phase: 2.3 },
    { a: -0.30, y: 0.42, r: 0.35, phase: 3.7 }
  ];

  setupCanvas(document.getElementById("canvas-ocean"), (ctx, s) => {
    const { w, h, time, mx, my, hover } = s;
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2 + 2;
    const R = Math.min(w, h) * 0.42;

    const halo = ctx.createRadialGradient(cx, cy, R * 0.72, cx, cy, R * 1.24);
    halo.addColorStop(0, "rgba(6, 182, 212, 0.26)");
    halo.addColorStop(1, "rgba(8, 17, 21, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.24, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.clip();

    const sphereGrad = ctx.createRadialGradient(cx - R * 0.28, cy - R * 0.28, R * 0.1, cx, cy, R);
    sphereGrad.addColorStop(0, "#154A5E");
    sphereGrad.addColorStop(0.65, "#0B2938");
    sphereGrad.addColorStop(1, "#06151E");
    ctx.fillStyle = sphereGrad;
    ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

    const rot = time * 0.45 + (hover ? (mx - 0.5) * 0.55 : 0);
    const tiltY = hover ? (my - 0.5) * 12 : 0;

    oceanHotspots.forEach((hp) => {
      const ang = hp.a + rot;
      const hx = cx + Math.sin(ang) * R * 0.72;
      const hy = cy + hp.y * R + tiltY * 0.6;
      const hr = R * hp.r * (1 + (hover ? Math.sin(time * 2.4 + hp.phase) * 0.14 : 0));
      const g = ctx.createRadialGradient(hx, hy, 2, hx, hy, hr);
      g.addColorStop(0, "rgba(232, 106, 88, 0.90)");
      g.addColorStop(0.48, "rgba(230, 173, 71, 0.55)");
      g.addColorStop(1, "rgba(6, 182, 212, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(hx, hy, hr, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();

    ctx.strokeStyle = "rgba(6, 182, 212, 0.38)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();
  });

  /* === 7. LEBENSBAUM PREVIEW (Species Network Globe) === */
  const nodeCount = PERF_TIER === "low" ? 14 : 22;
  const bioNodes = Array.from({ length: nodeCount }, (_, i) => ({
    phi: Math.acos(1 - (2 * (i + 0.5)) / nodeCount),
    theta: Math.PI * (1 + Math.sqrt(5)) * i,
    warm: i % 4 === 0
  }));

  setupCanvas(document.getElementById("canvas-biosphere"), (ctx, s) => {
    const { w, h, time, mx, my, hover } = s;
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2 + 2;
    const R = Math.min(w, h) * 0.42;

    const glow = ctx.createRadialGradient(cx, cy, R * 0.55, cx, cy, R * 1.22);
    glow.addColorStop(0, "rgba(232, 122, 84, 0.20)");
    glow.addColorStop(1, "rgba(8, 17, 21, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.22, 0, Math.PI * 2);
    ctx.fill();

    const core = ctx.createRadialGradient(cx + R * 0.16, cy - R * 0.16, R * 0.08, cx, cy, R);
    core.addColorStop(0, "#24342C");
    core.addColorStop(0.7, "#0E1C17");
    core.addColorStop(1, "#07100C");
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fill();

    const rotY = time * 0.52 + (hover ? (mx - 0.5) * 0.7 : 0);
    const rotX = hover ? (my - 0.5) * 0.45 : 0.15;

    const projected = bioNodes.map((n) => {
      const x0 = Math.sin(n.phi) * Math.cos(n.theta + rotY);
      const y0 = Math.cos(n.phi);
      const z0 = Math.sin(n.phi) * Math.sin(n.theta + rotY);
      const y1 = y0 * Math.cos(rotX) - z0 * Math.sin(rotX);
      const z1 = y0 * Math.sin(rotX) + z0 * Math.cos(rotX);
      return { x: cx + x0 * R * 0.92, y: cy + y1 * R * 0.92, z: z1, warm: n.warm };
    });

    for (let i = 0; i < projected.length; i++) {
      for (let j = i + 1; j < projected.length; j++) {
        if ((i + j) % 5 !== 0) continue;
        const a = projected[i], b = projected[j];
        const depth = (a.z + b.z) * 0.5;
        if (depth < -0.3) continue;
        const mxArc = (a.x + b.x) / 2 + ((a.x + b.x) / 2 - cx) * 0.16;
        const myArc = (a.y + b.y) / 2 + ((a.y + b.y) / 2 - cy) * 0.16;
        ctx.strokeStyle = a.warm
          ? `rgba(232, 122, 84, ${0.18 + Math.max(0, depth) * 0.34})`
          : `rgba(184, 233, 70, ${0.14 + Math.max(0, depth) * 0.28})`;
        ctx.lineWidth = hover ? 1.15 : 0.85;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo(mxArc, myArc, b.x, b.y);
        ctx.stroke();
      }
    }

    projected.forEach((p) => {
      if (p.z < -0.25) return;
      const alpha = 0.42 + Math.max(0, p.z) * 0.58;
      ctx.fillStyle = p.warm ? `rgba(232, 122, 84, ${alpha})` : `rgba(184, 233, 70, ${alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.warm ? 4.0 : 3.0, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.strokeStyle = "rgba(232, 122, 84, 0.38)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();
  });

  /* === 8. MARS PREVIEW (MOLA Terracotta Globe + Olympus Mons & Valles Marineris) === */
  setupCanvas(document.getElementById("canvas-mars"), (ctx, s) => {
    const { w, h, time, mx, hover } = s;
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2 + 2;
    const R = Math.min(w, h) * 0.42;

    const halo = ctx.createRadialGradient(cx, cy, R * 0.68, cx, cy, R * 1.25);
    halo.addColorStop(0, "rgba(217, 119, 6, 0.28)");
    halo.addColorStop(1, "rgba(8, 17, 21, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.25, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.clip();

    const marsGrad = ctx.createRadialGradient(cx - R * 0.28, cy - R * 0.26, R * 0.08, cx, cy, R);
    marsGrad.addColorStop(0, "#E08742");
    marsGrad.addColorStop(0.58, "#A64B24");
    marsGrad.addColorStop(1, "#43190D");
    ctx.fillStyle = marsGrad;
    ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

    const rot = Math.sin(time * 0.5 + (hover ? (mx - 0.5) * 1.2 : 0)) * R * 0.16;
    // Polar ice cap
    ctx.fillStyle = "rgba(248, 244, 236, 0.72)";
    ctx.beginPath();
    ctx.ellipse(cx, cy - R * 0.90, R * 0.34, R * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Valles Marineris scar
    ctx.strokeStyle = "rgba(58, 18, 9, 0.65)";
    ctx.lineWidth = 4.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx - R * 0.24 + rot, cy + R * 0.06);
    ctx.quadraticCurveTo(cx + R * 0.04 + rot, cy + R * 0.12, cx + R * 0.34 + rot, cy + R * 0.05);
    ctx.stroke();

    // Olympus Mons highlight
    const ox = cx - R * 0.36 + rot, oy = cy - R * 0.20;
    const og = ctx.createRadialGradient(ox, oy, 1, ox, oy, R * 0.22);
    og.addColorStop(0, "rgba(255, 226, 184, 0.85)");
    og.addColorStop(1, "rgba(217, 119, 6, 0)");
    ctx.fillStyle = og;
    ctx.beginPath();
    ctx.arc(ox, oy, R * 0.22, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    ctx.strokeStyle = "rgba(217, 119, 6, 0.45)";
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();
  });

  /* === 9. GEO-RELIEF STUDIO (3D Tilt + Dynamic Sun) === */
  if (PERF_TIER === "high") {
    const reliefCard = document.querySelector('[data-card="relief"]');
    const reliefTilt = document.getElementById("relief-tilt");
    const reliefLight = document.getElementById("relief-light");
    if (reliefCard && reliefTilt && reliefLight) {
      reliefCard.addEventListener("mousemove", (e) => {
        const r = reliefCard.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        reliefTilt.style.transform = `rotateX(${((0.5 - y) * 12).toFixed(2)}deg) rotateY(${((x - 0.5) * 16).toFixed(2)}deg) scale(1.03)`;
        reliefLight.style.background = `radial-gradient(circle at ${(x * 100).toFixed(0)}% ${(y * 100).toFixed(0)}%, rgba(255, 249, 235, 0.32), transparent 52%)`;
      });
      reliefCard.addEventListener("mouseleave", () => {
        reliefTilt.style.transform = "rotateX(0deg) rotateY(0deg) scale(1)";
      });
    }
  }

  /* === 10. TRAINWORLD PREVIEW === */
  const corridors = [
    { color: "#C84B31", pts: [[0.14, 0.44], [0.32, 0.46], [0.46, 0.40], [0.60, 0.34], [0.78, 0.38]] },
    { color: "#C84B31", pts: [[0.44, 0.22], [0.47, 0.41], [0.50, 0.58], [0.54, 0.76], [0.60, 0.88]] },
    { color: "#224E78", pts: [[0.32, 0.46], [0.36, 0.64], [0.28, 0.80], [0.16, 0.84]] },
    { color: "#1A664B", pts: [[0.50, 0.58], [0.62, 0.56], [0.76, 0.64]] }
  ];

  setupCanvas(document.getElementById("canvas-rail"), (ctx, s) => {
    const { w, h, time, hover } = s;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#E4DFD4";
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "#F4F1EA";
    ctx.strokeStyle = "#C7C0B3";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(w * 0.08, h * 0.86);
    ctx.lineTo(w * 0.14, h * 0.58);
    ctx.lineTo(w * 0.26, h * 0.34);
    ctx.lineTo(w * 0.46, h * 0.14);
    ctx.lineTo(w * 0.84, h * 0.18);
    ctx.lineTo(w * 0.90, h * 0.72);
    ctx.lineTo(w * 0.62, h * 0.90);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    corridors.forEach((c, idx) => {
      ctx.strokeStyle = c.color;
      ctx.lineWidth = idx < 2 ? 2.4 : 1.7;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      c.pts.forEach(([px, py], i) => {
        if (i === 0) ctx.moveTo(px * w, py * h);
        else ctx.lineTo(px * w, py * h);
      });
      ctx.stroke();

      if (hover) {
        const prog = ((time * 0.45 + idx * 0.27) % 1) * (c.pts.length - 1);
        const seg = Math.min(c.pts.length - 2, Math.floor(prog));
        const t = prog - seg;
        const rx = (c.pts[seg][0] + (c.pts[seg + 1][0] - c.pts[seg][0]) * t) * w;
        const ry = (c.pts[seg][1] + (c.pts[seg + 1][1] - c.pts[seg][1]) * t) * h;
        ctx.fillStyle = "#FFFDF8";
        ctx.strokeStyle = c.color;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(rx, ry, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    });
  });
})();
