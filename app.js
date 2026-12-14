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

  /* === 1. START-ORTE & I18N (Live-Synchronisiert mit SpheriumState) === */
  const LANG_KEY = "spherium-lang";
  const START_LOCATIONS = {
    alps:       { id: "alps",       de: "Alpen",      en: "Alps",       lat: 46.55,  lon: 9.85,   zoom: 5.8, isCountry: false },
    indonesia:  { id: "indonesia",  de: "Indonesien", en: "Indonesia",  lat: -2.50,  lon: 118.00, zoom: 4.8, isCountry: true },
    madagascar: { id: "madagascar", de: "Madagaskar", en: "Madagascar", lat: -19.00, lon: 46.70,  zoom: 5.2, isCountry: true },
    japan:      { id: "japan",      de: "Japan",      en: "Japan",      lat: 36.20,  lon: 138.25, zoom: 5.1, isCountry: true },
    amazon:     { id: "amazon",     de: "Amazonas",   en: "Amazon",     lat: -3.45,  lon: -62.20, zoom: 4.6, isCountry: false }
  };

  const I18N = {
    de: {
      pageTitle: "SPHERIUM — Die Erde als System erkunden",
      heroKicker: "SPHERIUM.ORG · SYNCHRONISIERTES GLOBUS- & 3D-DRUCK-SYSTEM",
      filterAll: "Alle",
      filterBio: "Leben",
      filterGeo: "Relief",
      heroTitle: "Die Erde als System erkunden.",
      heroSubtitle: "Wähle einen Start-Ort, wechsle nahtlos zwischen wissenschaftlichen Globus-Linsen und exportiere jeden Ausschnitt direkt als 3D-Druck-Relief.",
      startLocLabel: "START-ORT",
      locReset: "↺ Reset",
      step1: "Ort wählen",
      step2: "Globus-Linse wechseln",
      step3: "Als 3D-Relief exportieren",
      descRelief: "3D-Druck-Studio · STL / 3MF — Ländergrenzen, Datenraster, Vektoren & Farbzonen direkt drucken.",
      descDuality: "Biodiversität vs. Gelände — Artenreichtum und Endemismus im Kontrast zum physischen Relief.",
      descRail: "Globales Schienennetz — A*-Routing, Länder-Fokus und 3D-Vektor-Prägung für den 3D-Druck.",
      descOcean: "Ozean-Belastungs-Atlas — Plastikwirbel, Strömungen, Schutz-Szenarien und Küstenzonen.",
      descBio: "400+ Arten & Kaskaden — Nahrungsnetze, Schlüsselarten und interaktiver Lebensbaum.",
      descKora: "Expedition & Ozean-Simulation — 3D-Forschungsschiff, U-Boot, Riffe retten & Inselwelten drucken.",
      descHydro: "Wasserkreislauf & Gezeiten",
      openBtn: "Öffnen →",
      playBtn: "Spielen →",
      badge3DGame: "3D-EXPEDITION",
      soonBtn: "Demnächst",
      footerNote: "Offene Daten, Kartografie & planetare Ökologie",
      sources: "Quellen",
      imprint: "Impressum",
      privacy: "Datenschutz",
      globalDefault: "Global"
    },
    en: {
      pageTitle: "SPHERIUM — Explore Earth as a System",
      heroKicker: "SPHERIUM.ORG · SYNCHRONIZED GLOBE & 3D PRINT SYSTEM",
      filterAll: "All",
      filterBio: "Life",
      filterGeo: "Relief",
      heroTitle: "Explore Earth as a System.",
      heroSubtitle: "Pick a starting location, switch seamlessly across scientific globe lenses, and export any viewport directly as a 3D-printable relief.",
      startLocLabel: "START POINT",
      locReset: "↺ Reset",
      step1: "Choose location",
      step2: "Switch globe lens",
      step3: "Export as 3D relief",
      descRelief: "3D Print Studio · STL / 3MF — Print country borders, data grids, vectors & color zones.",
      descDuality: "Biodiversity vs. Terrain — Species richness and endemism contrasted against physical relief.",
      descRail: "Global Rail Network — A* routing, country focus, and raised 3D vector embossing.",
      descOcean: "Ocean Pollution Atlas — Plastic gyres, currents, mitigation scenarios, and coastal zones.",
      descBio: "400+ Species & Cascades — Food webs, keystone species, and an interactive tree of life.",
      descKora: "Expedition & Ocean Simulation — 3D research vessel, submarine, coral rescue & printable islands.",
      descHydro: "Water Cycle & Tides",
      openBtn: "Open →",
      playBtn: "Play →",
      badge3DGame: "3D EXPEDITION",
      soonBtn: "Coming Soon",
      footerNote: "Open Data, Cartography & Planetary Ecology",
      sources: "Sources",
      imprint: "Imprint",
      privacy: "Privacy",
      globalDefault: "Global"
    }
  };

  let currentLang = window.SpheriumState ? window.SpheriumState.getLang() : "de";
  let selectedLocId = null;
  let focusTarget = { lat: 24, lon: 15, active: false };

  const headerPill = document.getElementById("headerCoordsPill");
  const headerCoordsVal = document.getElementById("headerCoordsVal");
  const headerRegionVal = document.getElementById("headerRegionVal");
  const locBtns = Array.from(document.querySelectorAll(".loc-pill"));
  const locResetBtn = document.getElementById("locResetBtn");

  function fmtCoords(lat, lon) {
    return `${Math.abs(lat).toFixed(2)}° ${lat >= 0 ? "N" : "S"} · ${Math.abs(lon).toFixed(2)}° ${lon >= 0 ? "E" : "W"}`;
  }

  function pulseHeaderCoords(lat, lon, regionLabel) {
    if (headerCoordsVal) headerCoordsVal.textContent = fmtCoords(lat, lon);
    if (headerRegionVal) headerRegionVal.textContent = regionLabel;
    if (headerPill) {
      headerPill.classList.remove("is-pulse");
      void headerPill.offsetWidth;
      headerPill.classList.add("is-pulse");
      setTimeout(() => headerPill.classList.remove("is-pulse"), 420);
    }
  }

  function applyStartLocation(locId, persist = true) {
    selectedLocId = locId && START_LOCATIONS[locId] ? locId : null;
    locBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.loc === selectedLocId));

    if (selectedLocId) {
      const loc = START_LOCATIONS[selectedLocId];
      const name = currentLang === "en" ? loc.en : loc.de;
      focusTarget = { lat: loc.lat, lon: loc.lon, active: true };
      pulseHeaderCoords(loc.lat, loc.lon, name);
      if (persist && window.SpheriumState) {
        window.SpheriumState.saveView({
          lat: loc.lat,
          lon: loc.lon,
          zoom: loc.zoom,
          regionName: name,
          countryName: loc.isCountry ? name : "",
          planet: "earth"
        }, true);
      }
    } else {
      const def = { lat: 46.55, lon: 10.50, zoom: 2.8, regionName: currentLang === "en" ? "Alps / Global" : "Alpen / Global", countryName: "" };
      focusTarget = { lat: 24, lon: 15, active: false };
      pulseHeaderCoords(def.lat, def.lon, I18N[currentLang].globalDefault);
      if (persist && window.SpheriumState) {
        window.SpheriumState.saveView({ ...def, planet: "earth" }, true);
      }
    }
  }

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
    locBtns.forEach((b) => {
      const loc = START_LOCATIONS[b.dataset.loc];
      if (loc) b.textContent = safeLang === "en" ? loc.en : loc.de;
    });
    if (selectedLocId && START_LOCATIONS[selectedLocId]) {
      const loc = START_LOCATIONS[selectedLocId];
      if (headerRegionVal) headerRegionVal.textContent = safeLang === "en" ? loc.en : loc.de;
    } else if (headerRegionVal) {
      headerRegionVal.textContent = dict.globalDefault;
    }

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      const active = btn.dataset.lang === safeLang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    if (persist) {
      if (window.SpheriumState) window.SpheriumState.setLang(safeLang, true);
      else { try { localStorage.setItem(LANG_KEY, safeLang); } catch {} }
    }
  }

  // Restore saved Earth view if present
  const savedInit = window.SpheriumState ? window.SpheriumState.getInitialView({ module: "home" }) : null;
  setLanguage(currentLang, false);
  if (savedInit && Number.isFinite(savedInit.lat)) {
    const matched = Object.values(START_LOCATIONS).find(
      (l) => Math.abs(l.lat - savedInit.lat) < 1.5 && Math.abs(l.lon - savedInit.lon) < 2.5
    );
    if (matched) {
      applyStartLocation(matched.id, false);
    } else {
      pulseHeaderCoords(savedInit.lat, savedInit.lon, savedInit.regionName || I18N[currentLang].globalDefault);
      focusTarget = { lat: savedInit.lat, lon: savedInit.lon, active: false };
    }
  } else {
    applyStartLocation("alps", false);
  }

  locBtns.forEach((b) => {
    b.addEventListener("click", () => applyStartLocation(b.dataset.loc, true));
  });
  if (locResetBtn) {
    locResetBtn.addEventListener("click", () => applyStartLocation(null, true));
  }

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => setLanguage(btn.dataset.lang, true));
  });

  window.addEventListener("storage", (e) => {
    if (e.key === LANG_KEY && (e.newValue === "de" || e.newValue === "en")) setLanguage(e.newValue, false);
  });

  /* === 1b. SEAMLESS MODULE NAVIGATION === */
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

  /* === 2. FILTER PILLS === */
  const grid = document.getElementById("moduleGrid");
  const activeCards = Array.from(document.querySelectorAll(".card[data-module-link]"));
  const allCards = Array.from(document.querySelectorAll(".card"));
  const filterPills = Array.from(document.querySelectorAll(".filter-pill"));

  document.querySelectorAll("[data-count-for]").forEach((badge) => {
    const cat = badge.dataset.countFor;
    badge.textContent = String(cat === "all" ? activeCards.length : activeCards.filter((c) => c.dataset.category === cat).length);
  });

  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const f = pill.dataset.filter || "all";
      if (grid) grid.dataset.activeFilter = f;
      filterPills.forEach((p) => {
        const active = p.dataset.filter === f;
        p.classList.toggle("is-active", active);
        p.setAttribute("aria-pressed", String(active));
      });
      allCards.forEach((card) => {
        const cat = card.dataset.category;
        card.classList.toggle("is-hidden", !(f === "all" || cat === f));
      });
    });
  });

  /* === 3. POINTER FX === */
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
        targetX = e.clientX; targetY = e.clientY;
        root.style.setProperty("--mx", `${targetX}px`);
        root.style.setProperty("--my", `${targetY}px`);
        if (!cursorFx.classList.contains("is-visible")) {
          curX = targetX; curY = targetY; cursorFx.classList.add("is-visible");
        }
        if (!cursorRaf) cursorRaf = requestAnimationFrame(tickCursor);
        const lon = (targetX / window.innerWidth) * 360 - 180;
        const lat = 82 - (targetY / window.innerHeight) * 164;
        coordsEl.textContent = lockedCoord || fmtCoords(lat, lon);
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

  /* === 4. REAL 3D ORTHOGRAPHIC RELIEF GLOBE ENGINE FOR ALL 6 MODULE CARDS === */
  // Loads the real 2K Earth relief maps once and renders live, continuously rotating,
  // mouse-reactive globes in identical scale & visual language across all 6 cards!
  const MAP_W = 256;
  const MAP_H = 128;
  const earthElev = new Float32Array(MAP_W * MAP_H);
  const earthLand = new Uint8Array(MAP_W * MAP_H);
  const marsElev = new Float32Array(MAP_W * MAP_H);
  let earthReady = false;

  // Precompute crisp procedural Mars MOLA map for Mars preview globe
  function buildMarsPreviewMap() {
    for (let y = 0; y < MAP_H; y++) {
      const lat = 90 - (y / (MAP_H - 1)) * 180;
      for (let x = 0; x < MAP_W; x++) {
        const lon = (x / (MAP_W - 1)) * 360 - 180;
        const dich = 8 + 16 * Math.sin((lon + 35) * Math.PI / 180);
        let e = lat < dich ? 0.55 : 0.24;
        const dOly = Math.hypot(lat - 18.6, (lon + 133.8) * 0.9);
        if (dOly < 18) e += 0.55 * Math.exp(-(dOly * dOly) / 48);
        const dTh = Math.hypot(lat + 2, (lon + 108) * 0.9);
        if (dTh < 35) e += 0.25 * Math.exp(-(dTh * dTh) / 420);
        const dHel = Math.hypot(lat + 42.4, (lon - 70.5) * 0.74);
        if (dHel < 28) e -= 0.42 * Math.exp(-(dHel * dHel) / 140);
        if (lat > -22 && lat < 0 && lon > -98 && lon < -30) {
          const sp = Math.abs(lat - (-11 - (lon + 70) * 0.1));
          e -= 0.38 * Math.exp(-(sp * sp) / 6);
        }
        e += Math.sin(lon * 0.25) * Math.cos(lat * 0.25) * 0.06;
        marsElev[y * MAP_W + x] = Math.max(0, Math.min(1, e));
      }
    }
  }
  buildMarsPreviewMap();

  function loadImg(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  Promise.all([
    loadImg("./rail/assets/earth-topology.png"),
    loadImg("./rail/assets/earth-water.png")
  ]).then(([topo, water]) => {
    const c = document.createElement("canvas");
    c.width = MAP_W; c.height = MAP_H;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(topo, 0, 0, MAP_W, MAP_H);
    const td = ctx.getImageData(0, 0, MAP_W, MAP_H).data;
    ctx.clearRect(0, 0, MAP_W, MAP_H);
    ctx.drawImage(water, 0, 0, MAP_W, MAP_H);
    const wd = ctx.getImageData(0, 0, MAP_W, MAP_H).data;
    for (let i = 0; i < MAP_W * MAP_H; i++) {
      const isWater = wd[i * 4] > 110;
      earthLand[i] = isWater ? 0 : 1;
      earthElev[i] = isWater ? 0 : td[i * 4] / 255;
    }
    earthReady = true;
    bakeThemeTextures();
  }).catch(() => {
    // Fallback synthetic continents if offline without assets
    for (let y = 0; y < MAP_H; y++) {
      const lat = 90 - (y / (MAP_H - 1)) * 180;
      for (let x = 0; x < MAP_W; x++) {
        const lon = (x / (MAP_W - 1)) * 360 - 180;
        const v = Math.sin(lon * 0.06) * Math.cos(lat * 0.07) + Math.cos((lon - 40) * 0.09) * 0.5;
        earthLand[y * MAP_W + x] = v > 0.18 ? 1 : 0;
        earthElev[y * MAP_W + x] = v > 0.18 ? Math.min(1, (v - 0.18) * 1.4) : 0;
      }
    }
    earthReady = true;
    bakeThemeTextures();
  });

  // Pre-baked equirectangular theme RGBA buffers (fast pixel orthographic projection!)
  const THEMES = {
    duality:    { rim: "rgba(16, 185, 129, 0.42)",  halo: "rgba(16, 185, 129, 0.22)",  accent: "#10B981", isMars: false },
    trainworld: { rim: "rgba(200, 75, 49, 0.44)",   halo: "rgba(200, 75, 49, 0.22)",   accent: "#C84B31", isMars: false },
    ocean:      { rim: "rgba(6, 182, 212, 0.48)",   halo: "rgba(6, 182, 212, 0.25)",   accent: "#06B6D4", isMars: false },
    lebensbaum: { rim: "rgba(232, 122, 84, 0.44)",  halo: "rgba(232, 122, 84, 0.22)",  accent: "#E87A54", isMars: false },
    "kora-game":{ rim: "rgba(45, 212, 191, 0.50)",  halo: "rgba(45, 212, 191, 0.28)",  accent: "#2DD4BF", isMars: false },
    relief:     { rim: "rgba(243, 239, 230, 0.40)", halo: "rgba(243, 239, 230, 0.18)", accent: "#F3EFE6", isMars: false }
  };

  const bakedMaps = {};
  function bakeThemeTextures() {
    Object.keys(THEMES).forEach((key) => {
      const buf = new Uint8ClampedArray(MAP_W * MAP_H * 4);
      const isMars = THEMES[key].isMars;

      for (let y = 0; y < MAP_H; y++) {
        const lat = 90 - (y / (MAP_H - 1)) * 180;
        const ym = Math.max(0, y - 1), yp = Math.min(MAP_H - 1, y + 1);
        for (let x = 0; x < MAP_W; x++) {
          const lon = (x / (MAP_W - 1)) * 360 - 180;
          const xm = (x - 1 + MAP_W) % MAP_W, xp = (x + 1) % MAP_W;
          const i = y * MAP_W + x;
          const elevArr = isMars ? marsElev : earthElev;
          const e = elevArr[i];
          const land = isMars ? 1 : earthLand[i];

          // Directional NW->SE hillshade
          const dx = (elevArr[y * MAP_W + xp] - elevArr[y * MAP_W + xm]) * 3.8;
          const dy = (elevArr[yp * MAP_W + x] - elevArr[ym * MAP_W + x]) * 3.8;
          const shade = Math.max(0.62, Math.min(1.28, 1.0 - dx * 0.72 - dy * 0.65));

          let r, g, b;
          if (key === "mars") {
            const ice = Math.abs(lat) > 80 ? 1 : 0;
            r = ice ? 242 : (118 + e * 124) * shade;
            g = ice ? 236 : (52 + e * 76) * shade;
            b = ice ? 228 : (32 + e * 46) * shade;
          } else if (key === "duality") {
            if (!land) { r = 13; g = 29; b = 38; }
            else {
              const trop = Math.exp(-(lat * lat) / 480);
              const bio = Math.min(1, trop * 0.72 + e * 0.45);
              r = (212 * (1 - bio * 0.68) + 16 * bio * 0.68) * shade;
              g = (206 * (1 - bio * 0.22) + 196 * bio * 0.22) * shade;
              b = (194 * (1 - bio * 0.48) + 132 * bio * 0.48) * shade;
              if (bio > 0.72) { r += 42; g -= 20; b -= 20; }
            }
          } else if (key === "trainworld") {
            if (!land) { r = 21; g = 33; b = 44; }
            else { r = (232 - e * 44) * shade; g = (224 - e * 46) * shade; b = (208 - e * 48) * shade; }
          } else if (key === "ocean") {
            if (!land) {
              // Deep turquoise bathymetry + smooth gyre hotspots
              const gyre1 = Math.exp(-((lat - 30) ** 2 / 190 + ((lon + 145) ** 2) / 520));
              const gyre2 = Math.exp(-((lat - 31) ** 2 / 180 + ((lon + 45) ** 2) / 480));
              const gyre3 = Math.exp(-((lat + 2) ** 2 / 180 + ((lon - 118) ** 2) / 420));
              const gyre4 = Math.exp(-((lat + 26) ** 2 / 210 + ((lon - 80) ** 2) / 500));
              const hot = Math.min(1, gyre1 + gyre2 + gyre3 + gyre4);
              r = 11 + hot * 222;
              g = 56 + hot * 74;
              b = 82 - hot * 14;
            } else {
              r = (194 - e * 32) * shade; g = (188 - e * 34) * shade; b = (174 - e * 36) * shade;
            }
          } else if (key === "kora-game") {
            // Expedition Kora miniature ocean world: turquoise lagoon shelves, polar ice, warm Mediterranean mesas & tropical reefs
            const absLat = Math.abs(lat);
            if (!land) {
              const polar = Math.max(0, Math.min(1, (absLat - 64) / 14));
              const trop = Math.exp(-(lat * lat) / 680);
              const shelf = Math.sin(lon * 0.14 + lat * 0.12) * 0.5 + 0.5;
              r = 12 + trop * 18 + shelf * 8 + polar * 170;
              g = 78 + trop * 68 + shelf * 18 + polar * 135;
              b = 96 + trop * 52 + shelf * 16 + polar * 130;
            } else if (absLat > 62) {
              r = (218 + e * 24) * shade; g = (232 + e * 18) * shade; b = (238 + e * 14) * shade;
            } else if (absLat > 26) {
              // Warm Elba / Mediterranean sandstone & olive hills
              r = (214 - e * 26) * shade; g = (184 - e * 24) * shade; b = (128 - e * 22) * shade;
            } else {
              // Lush coral-emerald tropical archipelago
              r = (66 + e * 52) * shade; g = (162 - e * 18) * shade; b = (118 - e * 24) * shade;
            }
          } else if (key === "lebensbaum") {
            if (!land) { r = 9; g = 21; b = 17; }
            else { r = (28 + e * 32) * shade; g = (64 + e * 52) * shade; b = (48 + e * 34) * shade; }
          } else { // relief (Geo-Relief Studio sculpted porcelain clay)
            if (!land) { r = 28; g = 43; b = 56; }
            else {
              r = (236 - e * 24) * shade;
              g = (226 - e * 38) * shade;
              b = (206 - e * 54) * shade;
            }
          }

          const p = i * 4;
          buf[p] = Math.max(0, Math.min(255, r));
          buf[p + 1] = Math.max(0, Math.min(255, g));
          buf[p + 2] = Math.max(0, Math.min(255, b));
          buf[p + 3] = 255;
        }
      }
      bakedMaps[key] = buf;
    });
  }
  bakeThemeTextures();

  // Geo overlays (great-circle arcs & nodes) for specific globe themes
  const RAIL_ARCS = [
    [[2.3, 48.8], [13.4, 52.5], [37.6, 55.7]],
    [[8.5, 47.4], [12.5, 41.9]],
    [[139.7, 35.7], [135.5, 34.7], [130.4, 33.6]],
    [[-74.0, 40.7], [-87.6, 41.8], [-122.4, 37.7]],
    [[116.4, 39.9], [121.5, 31.2], [114.1, 22.3]],
    [[106.8, -6.2], [112.7, -7.2]]
  ];
  const BIO_ARCS = [
    [[-62, -3], [18, 0]],
    [[47, -19], [118, -2]],
    [[118, -2], [138, 36]],
    [[-122, 37], [-62, -3]],
    [[10, 47], [47, -19]],
    [[138, 36], [150, -22]]
  ];

  function projectOrtho(lonDeg, latDeg, centerLon, centerLat, cx, cy, R) {
    const phi = latDeg * Math.PI / 180;
    const phi0 = centerLat * Math.PI / 180;
    const dLam = (lonDeg - centerLon) * Math.PI / 180;
    const cosC = Math.sin(phi0) * Math.sin(phi) + Math.cos(phi0) * Math.cos(phi) * Math.cos(dLam);
    if (cosC < 0) return null;
    const x = cx + R * Math.cos(phi) * Math.sin(dLam);
    const y = cy - R * (Math.cos(phi0) * Math.sin(phi) - Math.sin(phi0) * Math.cos(phi) * Math.cos(dLam));
    return { x, y, z: cosC };
  }

  // Per-canvas offscreen sphere buffer for ultra-fast smooth pixel rendering (~96px radius)
  const globeControllers = [];
  const io = typeof IntersectionObserver !== "undefined"
    ? new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const ctrl = entry.target._globeCtrl;
          if (!ctrl) return;
          ctrl.inView = entry.isIntersecting;
          if (entry.isIntersecting && !document.hidden) ctrl.wake();
        });
      }, { threshold: 0.05 })
    : null;

  document.querySelectorAll("canvas[data-globe-theme]").forEach((canvas, idx) => {
    const themeKey = canvas.dataset.globeTheme;
    const theme = THEMES[themeKey] || THEMES.relief;
    const ctx = canvas.getContext("2d");
    const card = canvas.closest(".card");
    if (!ctx || !card) return;

    const BUF = PERF_TIER === "low" ? 132 : 168;
    const off = document.createElement("canvas");
    off.width = BUF; off.height = BUF;
    const offCtx = off.getContext("2d");
    const offImg = offCtx.createImageData(BUF, BUF);

    const st = {
      w: 0, h: 0, hover: false, mx: 0.5, my: 0.5,
      lon: theme.isMars ? -95 : (10 + idx * 14),
      lat: theme.isMars ? -6 : 24,
      spinOffset: idx * 0.8,
      time: idx * 1.1,
      inView: true,
      raf: null
    };

    function resize() {
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) return;
      st.w = rect.width; st.h = rect.height;
      canvas.width = Math.max(1, Math.floor(rect.width * DPR_CAP));
      canvas.height = Math.max(1, Math.floor(rect.height * DPR_CAP));
      ctx.setTransform(DPR_CAP, 0, 0, DPR_CAP, 0, 0);
      renderFrame();
    }

    function renderSphereBuffer(centerLon, centerLat, lx, ly) {
      const src = bakedMaps[themeKey];
      if (!src) return;
      const dst = offImg.data;
      const half = BUF * 0.5;
      const invR = 1 / (half - 1.5);
      const phi0 = centerLat * Math.PI / 180;
      const sinP0 = Math.sin(phi0), cosP0 = Math.cos(phi0);
      const lam0 = centerLon * Math.PI / 180;
      const lz = 0.72;
      const lLen = Math.hypot(lx, ly, lz);
      const nlx = lx / lLen, nly = ly / lLen, nlz = lz / lLen;

      for (let py = 0; py < BUF; py++) {
        const ny = (half - py) * invR;
        const ny2 = ny * ny;
        const rowOff = py * BUF;
        for (let px = 0; px < BUF; px++) {
          const nx = (px - half) * invR;
          const r2 = nx * nx + ny2;
          const p = (rowOff + px) * 4;
          if (r2 > 1.0) {
            dst[p + 3] = 0;
            continue;
          }
          const nz = Math.sqrt(1.0 - r2);
          // Orthographic inverse to lat/lon
          const sinLat = ny * cosP0 + nz * sinP0;
          const lat = Math.asin(Math.max(-1, Math.min(1, sinLat)));
          const lon = lam0 + Math.atan2(nx, nz * cosP0 - ny * sinP0);

          let u = (lon / (Math.PI * 2) + 0.5) % 1;
          if (u < 0) u += 1;
          const v = 0.5 - lat / Math.PI;
          const tx = Math.min(MAP_W - 1, Math.max(0, (u * (MAP_W - 1)) | 0));
          const ty = Math.min(MAP_H - 1, Math.max(0, (v * (MAP_H - 1)) | 0));
          const si = (ty * MAP_W + tx) * 4;

          // Smooth Lambert + subtle atmospheric Fresnel rim
          const diff = Math.max(0.18, nx * nlx + ny * nly + nz * nlz);
          const lit = 0.36 + diff * 0.76;
          const rim = Math.pow(1 - nz, 2.4) * 0.28;

          // Anti-aliased outer edge
          const edgeAlpha = r2 > 0.96 ? Math.max(0, (1.0 - r2) / 0.04) : 1.0;

          dst[p]     = Math.min(255, src[si] * lit + rim * 165);
          dst[p + 1] = Math.min(255, src[si + 1] * lit + rim * 200);
          dst[p + 2] = Math.min(255, src[si + 2] * lit + rim * 220);
          dst[p + 3] = (edgeAlpha * 255) | 0;
        }
      }
      offCtx.putImageData(offImg, 0, 0);
    }

    function renderFrame() {
      const { w, h } = st;
      if (w < 10 || h < 10) return;
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.5;
      // IDENTICAL globe size across ALL 6 cards
      const R = Math.min(w, h) * 0.43;

      // Ambient radial halo matching module accent
      const halo = ctx.createRadialGradient(cx, cy, R * 0.72, cx, cy, R * 1.26);
      halo.addColorStop(0, theme.halo);
      halo.addColorStop(1, "rgba(8, 17, 21, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.26, 0, Math.PI * 2);
      ctx.fill();

      // Dynamic mouse-responsive light & tilt
      const mxOff = st.hover ? (st.mx - 0.5) : 0;
      const myOff = st.hover ? (st.my - 0.5) : 0;
      const lx = -0.45 + mxOff * 0.7;
      const ly = 0.42 - myOff * 0.6;

      renderSphereBuffer(st.lon + mxOff * 38, Math.max(-68, Math.min(68, st.lat - myOff * 28)), lx, ly);
      ctx.drawImage(off, cx - R, cy - R, R * 2, R * 2);

      const viewLon = st.lon + mxOff * 38;
      const viewLat = Math.max(-68, Math.min(68, st.lat - myOff * 28));

      // Module-specific live vector/pulse overlays on top of the 3D relief sphere
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R - 0.5, 0, Math.PI * 2);
      ctx.clip();

      if (themeKey === "trainworld") {
        ctx.lineCap = "round";
        RAIL_ARCS.forEach((line, li) => {
          ctx.strokeStyle = li % 2 === 0 ? "rgba(200, 75, 49, 0.92)" : "rgba(59, 123, 184, 0.85)";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          let started = false;
          for (let k = 0; k < line.length; k++) {
            const pt = projectOrtho(line[k][0], line[k][1], viewLon, viewLat, cx, cy, R);
            if (!pt) { started = false; continue; }
            if (!started) { ctx.moveTo(pt.x, pt.y); started = true; }
            else ctx.lineTo(pt.x, pt.y);
          }
          ctx.stroke();
        });
      } else if (themeKey === "lebensbaum") {
        BIO_ARCS.forEach((arc, ai) => {
          const p0 = projectOrtho(arc[0][0], arc[0][1], viewLon, viewLat, cx, cy, R);
          const p1 = projectOrtho(arc[1][0], arc[1][1], viewLon, viewLat, cx, cy, R);
          if (!p0 || !p1) return;
          const mxA = (p0.x + p1.x) * 0.5 + ((p0.x + p1.x) * 0.5 - cx) * 0.22;
          const myA = (p0.y + p1.y) * 0.5 + ((p0.y + p1.y) * 0.5 - cy) * 0.22;
          ctx.strokeStyle = ai % 2 === 0 ? "rgba(232, 122, 84, 0.72)" : "rgba(184, 233, 70, 0.65)";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.quadraticCurveTo(mxA, myA, p1.x, p1.y);
          ctx.stroke();
          ctx.fillStyle = ai % 2 === 0 ? "#E87A54" : "#B8E946";
          ctx.beginPath();
          ctx.arc(p0.x, p0.y, 2.4, 0, Math.PI * 2);
          ctx.arc(p1.x, p1.y, 2.4, 0, Math.PI * 2);
          ctx.fill();
        });
      } else if (themeKey === "ocean") {
        // Subtle animated ocean current flow rings
        const gyres = [[-145, 30], [-45, 31], [118, -2], [80, -26]];
        gyres.forEach(([glon, glat], gi) => {
          const p = projectOrtho(glon, glat, viewLon, viewLat, cx, cy, R);
          if (!p) return;
          const rad = 10 + ((st.time * 8 + gi * 5) % 14);
          ctx.strokeStyle = `rgba(6, 182, 212, ${(0.55 * (1 - (rad - 10) / 14)).toFixed(2)})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
          ctx.stroke();
        });
      } else if (themeKey === "kora-game") {
        // Expedition Kora animated route across Arctic -> Mediterranean -> Tropical Reefs + vessel sonar ping
        const route = [[15, 68], [10, 42], [15, 26], [46, -12], [118, -4], [138, 22]];
        ctx.strokeStyle = "rgba(45, 212, 191, 0.78)";
        ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        let started = false;
        for (let k = 0; k < route.length; k++) {
          const pt = projectOrtho(route[k][0], route[k][1], viewLon, viewLat, cx, cy, R);
          if (!pt) { started = false; continue; }
          if (!started) { ctx.moveTo(pt.x, pt.y); started = true; }
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.stroke();
        ctx.setLineDash([]);

        // Glowing biome buoys + animated expedition vessel marker
        const buoys = [[15, 68, "#9FD3E6"], [15, 26, "#E0B84A"], [118, -4, "#2DD4BF"], [-62, 14, "#3FB3AE"]];
        buoys.forEach(([blon, blat, bcol], bi) => {
          const bp = projectOrtho(blon, blat, viewLon, viewLat, cx, cy, R);
          if (!bp) return;
          const ping = 3.5 + ((st.time * 6 + bi * 3.5) % 10);
          ctx.strokeStyle = bcol;
          ctx.globalAlpha = Math.max(0, 0.65 * (1 - (ping - 3.5) / 10));
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.arc(bp.x, bp.y, ping, 0, Math.PI * 2);
          ctx.stroke();
          ctx.globalAlpha = 1;
          ctx.fillStyle = bcol;
          ctx.beginPath();
          ctx.arc(bp.x, bp.y, 2.5, 0, Math.PI * 2);
          ctx.fill();
        });
      } else if (themeKey === "relief") {
        // Precision crop-frame reticle on the selected Start-Ort
        const p = projectOrtho(focusTarget.lon, focusTarget.lat, viewLon, viewLat, cx, cy, R);
        if (p) {
          ctx.strokeStyle = "rgba(243, 239, 230, 0.86)";
          ctx.lineWidth = 1.3;
          ctx.strokeRect(p.x - 13, p.y - 9, 26, 18);
        }
      }

      // Live Start-Ort pulsing marker on all Earth globes when a Start-Ort is active
      if (!theme.isMars && focusTarget.active) {
        const fp = projectOrtho(focusTarget.lon, focusTarget.lat, viewLon, viewLat, cx, cy, R);
        if (fp) {
          const pulse = 4 + (Math.sin(st.time * 3.2) * 0.5 + 0.5) * 6;
          ctx.strokeStyle = theme.accent;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(fp.x, fp.y, pulse, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = "#FFFFFF";
          ctx.beginPath();
          ctx.arc(fp.x, fp.y, 2.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();

      // Subtle architectural rim ring
      ctx.strokeStyle = theme.rim;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();
    }

    let lastTs = 0;
    function tick(ts) {
      if (document.hidden || !st.inView) { st.raf = null; return; }
      const dt = lastTs ? Math.min(0.05, (ts - lastTs) * 0.001) : 0.016;
      lastTs = ts;
      st.time += dt;

      if (!theme.isMars && focusTarget.active) {
        // Smoothly orient globe toward selected Start-Ort + gentle breathing oscillation
        const targetLon = focusTarget.lon + Math.sin(st.time * 0.55 + st.spinOffset) * 7.5;
        let dLon = targetLon - st.lon;
        if (dLon > 180) dLon -= 360;
        if (dLon < -180) dLon += 360;
        st.lon += dLon * Math.min(1, dt * 3.4);
        st.lat += (focusTarget.lat - st.lat) * Math.min(1, dt * 3.4);
      } else {
        // Continuous calm globe rotation
        const speed = st.hover ? 18.0 : 9.5;
        st.lon = ((st.lon + dt * speed + 180) % 360 + 360) % 360 - 180;
        const baseLat = theme.isMars ? -6 : 22;
        st.lat += (baseLat - st.lat) * Math.min(1, dt * 2.0);
      }

      renderFrame();
      if (!reducedMotion) {
        st.raf = requestAnimationFrame(tick);
      } else {
        st.raf = null;
      }
    }

    const ctrl = {
      inView: true,
      wake() {
        if (document.hidden) return;
        if (reducedMotion) { renderFrame(); return; }
        if (!st.raf) { lastTs = 0; st.raf = requestAnimationFrame(tick); }
      },
      stop() {
        if (st.raf) { cancelAnimationFrame(st.raf); st.raf = null; }
      }
    };

    card._globeCtrl = ctrl;
    if (io) io.observe(card);

    card.addEventListener("mouseenter", () => { st.hover = true; ctrl.wake(); });
    card.addEventListener("mouseleave", () => { st.hover = false; st.mx = 0.5; st.my = 0.5; });
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      st.mx = (e.clientX - r.left) / r.width;
      st.my = (e.clientY - r.top) / r.height;
    });

    new ResizeObserver(resize).observe(canvas);
    resize();
    ctrl.wake();
    globeControllers.push(ctrl);
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      globeControllers.forEach((c) => c.stop());
      pausePointerFx();
    } else {
      globeControllers.forEach((c) => { if (c.inView) c.wake(); });
    }
  });
})();
