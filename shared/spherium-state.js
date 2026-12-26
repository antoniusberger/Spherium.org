/* ============================================================================
 * SPHERIUM · Shared State, Viewport/Language Sync & Unified Shell HUD
 * (shared/spherium-state.js)
 * Subdomain Nomenclature:
 *   relief.spherium.org — Relief   | bios.spherium.org  — Duality
 *   rail.spherium.org   — Rail     | ocean.spherium.org — Ocean
 *   nexus.spherium.org  — Nexus    | kora.spherium.org  — Kora
 *   (later: hydro.spherium.org — Hydro)
 * ============================================================================ */
(function (global) {
  'use strict';

  const SCRIPT_SRC = (document.currentScript && document.currentScript.src) || '';
  const PORTAL_ROOT_URL = (function () {
    try {
      if (SCRIPT_SRC) return new URL('../', SCRIPT_SRC).toString();
    } catch (_) {}
    try {
      const p = global.location.pathname || '/';
      return new URL(p.replace(/[^/]*$/, ''), global.location.origin).toString();
    } catch (_) {}
    return './';
  })();

  const VIEWPORT_KEY = 'spherium-viewport';
  const MARS_VIEWPORT_KEY = 'spherium-viewport-mars';
  const LANG_KEY = 'spherium_lang';
  const LANG_KEY_LEGACY = 'spherium-lang';

  const MODULES = [
    { slug: 'bios',       domain: 'bios.spherium.org',     name: 'Duality',        short: 'Duality',    color: '#10B981', rgb: '16, 185, 129',  planet: 'earth', subDe: 'Biodiversität vs. Gelände',         subEn: 'Biodiversity vs. Terrain' },
    { slug: 'rail',       domain: 'rail.spherium.org',     name: 'Rail',           short: 'Rail',       color: '#C84B31', rgb: '200, 75, 49',   planet: 'earth', subDe: 'Globales Schienennetz',             subEn: 'Global Rail Network' },
    { slug: 'ocean',      domain: 'ocean.spherium.org',    name: 'Ocean',          short: 'Ocean',      color: '#06B6D4', rgb: '6, 182, 212',   planet: 'earth', subDe: 'Ozean-Belastungs-Atlas',            subEn: 'Ocean Pollution Atlas' },
    { slug: 'nexus',      domain: 'nexus.spherium.org',    name: 'Nexus',          short: 'Nexus',      color: '#E87A54', rgb: '232, 122, 84',  planet: 'earth', subDe: '400+ Arten & Kaskaden',             subEn: '400+ Species & Cascades' },
    { slug: 'relief',     domain: 'relief.spherium.org',   name: 'Relief',         short: 'Relief',     color: '#94A3B8', rgb: '148, 163, 184', planet: 'earth', subDe: '3D-Druck-Studio · STL / 3MF',       subEn: '3D Print Studio · STL / 3MF' },
    { slug: 'acoustic',   domain: 'acoustic.spherium.org', name: 'Acoustic Earth', short: 'Acoustic',   color: '#D4A359', rgb: '212, 163, 89',  planet: 'earth', subDe: '36 Klangstationen & 7 Audio-Familien', subEn: '36 Sound Stations & 7 Audio Families' },
    { slug: 'deeptime',   domain: 'deeptime.spherium.org', name: 'Deep Time',      short: 'Deep Time',  color: '#C86D51', rgb: '200, 109, 81',  planet: 'earth', subDe: '550 Mio. Jahre Plattentektonik',       subEn: '550 Myr Plate Tectonics' },
    { slug: 'skies',      domain: 'skies.spherium.org',    name: 'Silent Skies',   short: 'Skies',      color: '#E89B3C', rgb: '232, 155, 60',  planet: 'earth', subDe: 'Vogelzug-Observatorium & Flyways',     subEn: 'Bird Migration & Flyways' },
    { slug: 'fieldbooks', domain: 'feldbuch.spherium.org', name: 'Feldbücher',     short: 'Feldbücher', color: '#D4A373', rgb: '212, 163, 115', planet: 'earth', subDe: 'Namibia, Taiwan & Thailand Archiv', subEn: 'Namibia, Taiwan & Thailand Archive' },
    { slug: 'kora',       domain: 'kora.spherium.org',     name: 'Expedition Kora', short: 'Kora',      color: '#2DD4BF', rgb: '45, 212, 191',  planet: 'earth', subDe: 'Interaktive 3D-Ozean-Expedition & Meeresschutz', subEn: 'Interactive 3D Ocean Expedition & Conservation' }
  ];

  const UPCOMING_MODULES = [
    { slug: 'hydro', domain: 'hydro.spherium.org', name: 'Hydro', color: '#38BDF8', rgb: '56, 189, 248', subDe: 'Wasserkreislauf & Gezeiten', subEn: 'Water Cycle & Tides' }
  ];

  const LEGACY_SLUG_MAP = {
    duality: 'bios',
    trainworld: 'rail',
    lebensbaum: 'nexus',
    'geo-relief-studio': 'relief'
  };

  function normalizeSlug(slug) {
    return LEGACY_SLUG_MAP[slug] || slug;
  }

  const EARTH_PRESETS = [
    { id: 'indonesia',  de: 'Indonesien', en: 'Indonesia',  lat: -2.50,  lon: 118.00, zoom: 4.8, spanKm: 1850, isCountry: true },
    { id: 'alps',       de: 'Alpen',      en: 'Alps',       lat: 46.55,  lon: 9.85,   zoom: 5.8, spanKm: 420,  isCountry: false },
    { id: 'amazon',     de: 'Amazonas',   en: 'Amazon',     lat: -3.45,  lon: -62.20, zoom: 4.6, spanKm: 1650, isCountry: false },
    { id: 'madagascar', de: 'Madagaskar', en: 'Madagascar', lat: -19.00, lon: 46.70,  zoom: 5.2, spanKm: 1100, isCountry: true },
    { id: 'japan',      de: 'Japan',      en: 'Japan',      lat: 36.20,  lon: 138.25, zoom: 5.1, spanKm: 1150, isCountry: true }
  ];

  const MARS_PRESETS = [
    { id: 'olympus', de: 'Olympus Mons',     en: 'Olympus Mons',     lat: 18.65,  lon: -133.80, zoom: 5.2, spanKm: 920 },
    { id: 'valles',  de: 'Valles Marineris', en: 'Valles Marineris', lat: -13.90, lon: -59.20,  zoom: 4.5, spanKm: 1900 },
    { id: 'jezero',  de: 'Jezero',           en: 'Jezero',           lat: 18.38,  lon: 77.58,   zoom: 6.0, spanKm: 320 },
    { id: 'hellas',  de: 'Hellas Planitia',  en: 'Hellas Planitia',  lat: -42.40, lon: 70.50,   zoom: 4.4, spanKm: 2100 },
    { id: 'elysium', de: 'Elysium Mons',     en: 'Elysium Mons',     lat: 25.02,  lon: 147.21,  zoom: 5.2, spanKm: 960 }
  ];

  const DEFAULT_EARTH_VIEW = {
    lat: 46.55, lon: 10.50, zoom: 2.8, pitch: 0, bearing: 0, regionName: 'Alpen', countryName: '', planet: 'earth'
  };
  const DEFAULT_MARS_VIEW = {
    lat: -8.0, lon: -88.0, zoom: 2.8, pitch: 0, bearing: 0, regionName: 'Tharsis & Valles Marineris', countryName: '', planet: 'mars'
  };

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function normalizeLon(lon) {
    let x = ((lon + 180) % 360 + 360) % 360 - 180;
    return x === -180 ? 180 : x;
  }
  function safeNum(val, fallback) { const n = Number(val); return Number.isFinite(n) ? n : fallback; }

  function readStorageJson(key) {
    try { const raw = global.localStorage.getItem(key); return raw ? JSON.parse(raw) : null; } catch (_) { return null; }
  }
  function writeStorageJson(key, obj) {
    try { global.localStorage.setItem(key, JSON.stringify(obj)); } catch (_) {}
  }

  function detectCurrentModule() {
    const attr = document.documentElement.getAttribute('data-module') ||
                 (document.body && document.body.getAttribute('data-module'));
    if (attr) return normalizeSlug(attr);
    const p = (global.location && global.location.pathname || '').toLowerCase();
    for (const m of MODULES) {
      if (p.includes('/' + m.slug + '/') || p.endsWith('/' + m.slug)) return m.slug;
    }
    return 'home';
  }

  function isRootPage() { return detectCurrentModule() === 'home'; }
  function getModuleUrlPrefix(targetSlug) {
    const slug = normalizeSlug(targetSlug);
    const rel = slug === 'home' ? 'index.html' : slug + '/';
    try {
      return new URL(rel, PORTAL_ROOT_URL).toString();
    } catch (_) {
      return isRootPage() ? './' + rel : '../' + rel;
    }
  }

  function zoomToDistance(zoom, minDist, maxDist, defaultDist) {
    const z = clamp(safeNum(zoom, 2.8), 1.0, 12.0);
    const refDist = defaultDist || ((minDist + maxDist) * 0.5);
    const t = (z - 2.8) / 5.2;
    return clamp(refDist * Math.pow(0.55, t), minDist, maxDist);
  }
  function distanceToZoom(dist, minDist, maxDist, defaultDist) {
    const refDist = defaultDist || ((minDist + maxDist) * 0.5);
    const safeD = clamp(safeNum(dist, refDist), minDist * 0.5, maxDist * 1.5);
    return clamp(2.8 + (Math.log(safeD / refDist) / Math.log(0.55)) * 5.2, 1.0, 12.0);
  }
  function zoomToSpanKm(zoom) {
    return Math.round(clamp(6400 * Math.pow(0.54, clamp(safeNum(zoom, 2.8), 1.0, 12.0) - 1.5), 10, 4800));
  }
  function spanKmToZoom(spanKm) {
    return clamp(1.5 + Math.log(clamp(safeNum(spanKm, 1200), 10, 4800) / 6400) / Math.log(0.54), 1.2, 11.5);
  }
  function formatCoords(lat, lon) {
    return `${Math.abs(lat).toFixed(2)}° ${lat >= 0 ? 'N' : 'S'} · ${Math.abs(lon).toFixed(2)}° ${lon >= 0 ? 'E' : 'W'}`;
  }
  function formatAltFromZoom(zoom, planet) {
    const span = zoomToSpanKm(zoom);
    const altKm = Math.round(Math.max(40, span * (planet === 'mars' ? 1.15 : 1.55)));
    return altKm >= 1000 ? `${(altKm / 1000).toFixed(1)}k km` : `${altKm} km`;
  }

  /* === LANGUAGE SYNC === */
  function getLang() {
    try {
      const qLang = new URLSearchParams(global.location.search).get('lang');
      if (qLang === 'de' || qLang === 'en') {
        global.localStorage.setItem(LANG_KEY, qLang);
        global.localStorage.setItem(LANG_KEY_LEGACY, qLang);
        return qLang;
      }
      const stored = global.localStorage.getItem(LANG_KEY) || global.localStorage.getItem(LANG_KEY_LEGACY);
      if (stored === 'de' || stored === 'en') return stored;
    } catch (_) {}
    return 'de';
  }
  let _emittingLang = false;
  function setLang(lang, emit = true) {
    const safe = lang === 'en' ? 'en' : 'de';
    try {
      global.localStorage.setItem(LANG_KEY, safe);
      global.localStorage.setItem(LANG_KEY_LEGACY, safe);
      if (global.location && global.location.search && global.location.search.includes('lang=')) {
        const u = new URL(global.location.href);
        u.searchParams.set('lang', safe);
        global.history.replaceState(null, '', u.toString());
      }
    } catch (_) {}
    document.documentElement.lang = safe;
    if (emit && !_emittingLang) {
      _emittingLang = true;
      try {
        global.dispatchEvent(new CustomEvent('spherium:langchange', { detail: { lang: safe } }));
        global.dispatchEvent(new CustomEvent('spherium:lang', { detail: safe }));
      } finally {
        _emittingLang = false;
      }
    }
    return safe;
  }
  global.addEventListener('spherium:lang', (e) => {
    if (_emittingLang) return;
    const next = e && (typeof e.detail === 'string' ? e.detail : e.detail && e.detail.lang);
    if (next === 'de' || next === 'en') {
      document.documentElement.lang = next;
      try { global.localStorage.setItem(LANG_KEY, next); } catch (_) {}
      _emittingLang = true;
      try { global.dispatchEvent(new CustomEvent('spherium:langchange', { detail: { lang: next } })); }
      finally { _emittingLang = false; }
    }
  });

  /* === VIEWPORT & COUNTRY SYNC === */
  let latestView = null;
  let saveTimer = null;

  function parseViewFromUrl() {
    try {
      const params = new URLSearchParams(global.location.search);
      if (!params.has('lat') && !params.has('lon') && !params.has('country')) return null;
      return {
        lat: clamp(safeNum(params.get('lat'), 46.55), -85, 85),
        lon: normalizeLon(safeNum(params.get('lon'), 10.5)),
        zoom: clamp(safeNum(params.get('zoom'), 3.2), 1.0, 12.0),
        pitch: clamp(safeNum(params.get('pitch'), 0), 0, 85),
        bearing: safeNum(params.get('bearing'), 0),
        regionName: params.get('region') || params.get('country') || '',
        countryName: params.get('country') || '',
        planet: params.get('planet') || '',
        fromUrl: true
      };
    } catch (_) { return null; }
  }

  function getInitialView(opts) {
    const o = opts || {};
    const mod = normalizeSlug(o.module || detectCurrentModule());
    const isMars = o.planet === 'mars' || mod === 'mars';
    const urlView = parseViewFromUrl();

    if (urlView) {
      const resolved = {
        lat: urlView.lat, lon: urlView.lon, zoom: urlView.zoom,
        pitch: urlView.pitch, bearing: urlView.bearing,
        regionName: urlView.regionName || (isMars ? DEFAULT_MARS_VIEW.regionName : ''),
        countryName: urlView.countryName || '',
        planet: urlView.planet || (isMars ? 'mars' : 'earth'),
        fromUrl: true
      };
      latestView = { ...resolved };
      return resolved;
    }

    const stored = readStorageJson(isMars ? MARS_VIEWPORT_KEY : VIEWPORT_KEY);
    if (stored && Number.isFinite(Number(stored.lat)) && Number.isFinite(Number(stored.lon))) {
      const resolved = {
        lat: clamp(Number(stored.lat), -85, 85),
        lon: normalizeLon(Number(stored.lon)),
        zoom: clamp(safeNum(stored.zoom, 2.8), 1.0, 12.0),
        pitch: clamp(safeNum(stored.pitch, 0), 0, 85),
        bearing: safeNum(stored.bearing, 0),
        regionName: stored.regionName || '',
        countryName: stored.countryName || '',
        planet: isMars ? 'mars' : 'earth',
        fromUrl: false
      };
      latestView = { ...resolved };
      return resolved;
    }

    const def = isMars ? { ...DEFAULT_MARS_VIEW } : { ...DEFAULT_EARTH_VIEW };
    latestView = { ...def };
    return def;
  }

  function flushView(view) {
    if (!view) return;
    const mod = detectCurrentModule();
    const isMars = view.planet === 'mars' || mod === 'mars';
    const clean = {
      lat: Number(clamp(safeNum(view.lat, 0), -85, 85).toFixed(4)),
      lon: Number(normalizeLon(safeNum(view.lon, 0)).toFixed(4)),
      zoom: Number(clamp(safeNum(view.zoom, 2.8), 1.0, 12.0).toFixed(2)),
      pitch: Number(clamp(safeNum(view.pitch, 0), 0, 85).toFixed(1)),
      bearing: Number(safeNum(view.bearing, 0).toFixed(1)),
      regionName: view.regionName || '',
      countryName: view.countryName || '',
      planet: isMars ? 'mars' : 'earth',
      updatedAt: Date.now()
    };

    writeStorageJson(isMars ? MARS_VIEWPORT_KEY : VIEWPORT_KEY, clean);

    try {
      const url = new URL(global.location.href);
      url.searchParams.set('lat', clean.lat.toFixed(3));
      url.searchParams.set('lon', clean.lon.toFixed(3));
      url.searchParams.set('zoom', clean.zoom.toFixed(2));
      if (clean.regionName) url.searchParams.set('region', clean.regionName);
      if (clean.countryName) url.searchParams.set('country', clean.countryName);
      else url.searchParams.delete('country');
      global.history.replaceState(null, '', url.toString());
    } catch (_) {}
  }

  function saveView(view, immediate) {
    if (!view) return;
    const mod = detectCurrentModule();
    const isMars = view.planet === 'mars' || mod === 'mars';
    latestView = {
      lat: clamp(safeNum(view.lat, latestView ? latestView.lat : 0), -85, 85),
      lon: normalizeLon(safeNum(view.lon, latestView ? latestView.lon : 0)),
      zoom: clamp(safeNum(view.zoom, latestView ? latestView.zoom : 2.8), 1.0, 12.0),
      pitch: clamp(safeNum(view.pitch, 0), 0, 85),
      bearing: safeNum(view.bearing, 0),
      regionName: view.regionName !== undefined ? view.regionName : (latestView ? latestView.regionName : ''),
      countryName: view.countryName !== undefined ? view.countryName : (latestView ? latestView.countryName : ''),
      planet: isMars ? 'mars' : 'earth'
    };

    if (shellTelemetryUpdater) shellTelemetryUpdater(latestView);
    if (immediate) {
      if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
      flushView(latestView);
      return;
    }
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => { saveTimer = null; flushView(latestView); }, 180);
  }

  function getCurrentView() { return latestView ? { ...latestView } : getInitialView(); }

  function navigateTo(moduleSlug, extraParams) {
    const slug = normalizeSlug(moduleSlug);
    const currentMod = detectCurrentModule();
    if (latestView) flushView(latestView);

    const targetBase = getModuleUrlPrefix(slug);
    if (slug === 'home') {
      if (global.SpheriumBridge && typeof global.SpheriumBridge.requestReturnHome === 'function') {
        global.SpheriumBridge.requestReturnHome();
        return;
      }
      global.location.href = `${targetBase}?lang=${encodeURIComponent(getLang())}`;
      return;
    }
    if (slug === 'kora') {
      const koraUrl = `${targetBase}?lang=${encodeURIComponent(getLang())}`;
      try {
        if (global.self !== global.top) {
          global.top.location.href = koraUrl;
          return;
        }
      } catch (_) {}
      global.location.href = koraUrl;
      return;
    }

    const targetIsMars = slug === 'mars';
    const leavingMars = currentMod === 'mars' && !targetIsMars;

    let viewToSend = getCurrentView();
    if (leavingMars) {
      const savedEarth = readStorageJson(VIEWPORT_KEY);
      viewToSend = (savedEarth && Number.isFinite(Number(savedEarth.lat))) ? savedEarth : { ...DEFAULT_EARTH_VIEW };
    }

    const params = new URLSearchParams();
    params.set('lat', Number(viewToSend.lat).toFixed(3));
    params.set('lon', Number(viewToSend.lon).toFixed(3));
    params.set('zoom', Number(safeNum(viewToSend.zoom, 2.8)).toFixed(2));
    if (viewToSend.regionName && !targetIsMars) params.set('region', viewToSend.regionName);
    if (viewToSend.countryName && !targetIsMars) params.set('country', viewToSend.countryName);
    params.set('lang', getLang());

    if (extraParams && typeof extraParams === 'object') {
      for (const [k, v] of Object.entries(extraParams)) {
        if (v !== undefined && v !== null && v !== '') params.set(k, String(v));
      }
    }
    const nextUrl = `${targetBase}?${params.toString()}`;
    let embedded = false;
    try { embedded = global.self !== global.top; } catch (_) {}
    if (embedded) {
      try {
        global.parent.postMessage({ type: 'SPHERIUM_OPEN_MODULE', slug, url: nextUrl, from: currentMod }, '*');
        return;
      } catch (_) {}
    }
    global.location.href = nextUrl;
  }

  global.addEventListener('pagehide', () => { if (latestView) flushView(latestView); });

  /* ==========================================================================
   * UNIFIED MATTE-GLASS SHELL HUD (Single Global Search + Animated Top-Left Dropdown)
   * ========================================================================== */
  let shellTelemetryUpdater = null;
  let shellMetricEl = null;
  let shellMetricLblEl = null;
  let shellRootEl = null;

  const SHELL_I18N = {
    de: {
      searchPlaceholder: 'Land, Insel oder Ort suchen…',
      searchMarsPlaceholder: 'Mars-Region oder Krater suchen…',
      searchBtn: 'Suchen',
      sendToRelief: 'An Relief Studio senden',
      coordsLbl: 'KOORDINATEN',
      altLbl: 'HÖHE / ZOOM',
      searching: 'Suche…',
      noResults: 'Kein Ergebnis gefunden',
      backHome: 'Zur SPHERIUM Startseite',
      switchModuleHead: 'SUBDOMAINS & MODULE',
      upcomingHead: 'DEMNÄCHST'
    },
    en: {
      searchPlaceholder: 'Search country, island or place…',
      searchMarsPlaceholder: 'Search Mars region or crater…',
      searchBtn: 'Go',
      sendToRelief: 'Send to Relief Studio',
      coordsLbl: 'COORDINATES',
      altLbl: 'ALT / ZOOM',
      searching: 'Searching…',
      noResults: 'No results found',
      backHome: 'Back to SPHERIUM Portal',
      switchModuleHead: 'SUBDOMAINS & MODULES',
      upcomingHead: 'COMING SOON'
    }
  };

  function getShellDict() { return SHELL_I18N[getLang()] || SHELL_I18N.de; }

  function mountShell(config) {
    const cfg = config || {};
    const modSlug = normalizeSlug(cfg.module || detectCurrentModule());
    const modMeta = MODULES.find((m) => m.slug === modSlug) || MODULES[0];
    const isMars = modSlug === 'mars';
    const presets = isMars ? MARS_PRESETS : EARTH_PRESETS;

    document.documentElement.setAttribute('data-module', modSlug);
    if (document.body) document.body.setAttribute('data-module', modSlug);
    if (shellRootEl) shellRootEl.remove();

    const root = document.createElement('div');
    root.className = 'sph-hud-root';
    root.id = 'spheriumShellRoot';
    shellRootEl = root;

    const dict = getShellDict();
    const lang = getLang();

    // 1. TOP-LEFT BRAND PILL + ANIMATED SUBDOMAIN DROPDOWN
    if (cfg.showBrand !== false) {
      const brandWrap = document.createElement('div');
      brandWrap.className = 'sph-brand-wrap sph-interactive';

      const brandBtn = document.createElement('button');
      brandBtn.type = 'button';
      brandBtn.className = 'sph-glass sph-brand-pill';
      brandBtn.setAttribute('aria-haspopup', 'menu');
      brandBtn.setAttribute('aria-expanded', 'false');
      brandBtn.innerHTML =
        `<span class="sph-brand-dot"></span>` +
        `<span class="sph-brand-home">SPHERIUM</span>` +
        `<span class="sph-brand-sep">·</span>` +
        `<span class="sph-brand-module">${cfg.title || modMeta.name.toUpperCase()}</span>` +
        `<svg class="sph-brand-chevron" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 7.5L10 12.5L15 7.5"/></svg>`;

      const menu = document.createElement('div');
      menu.className = 'sph-glass sph-brand-menu';
      menu.setAttribute('role', 'menu');

      const menuHead = document.createElement('div');
      menuHead.className = 'sph-brand-menu-head';
      menuHead.dataset.sphI18n = 'switchModuleHead';
      menuHead.textContent = dict.switchModuleHead;
      menu.appendChild(menuHead);

      MODULES.forEach((m) => {
        const item = document.createElement('button');
        item.type = 'button';
        item.className = 'sph-brand-menu-item' + (m.slug === modSlug ? ' is-active' : '');
        item.setAttribute('role', 'menuitem');
        item.dataset.menuMod = m.slug;
        item.style.setProperty('--mod-color', m.color);
        item.style.setProperty('--mod-rgb', m.rgb);
        item.innerHTML =
          `<span class="sph-brand-menu-dot"></span>` +
          `<span class="sph-brand-menu-text">` +
            `<span class="sph-brand-menu-name">${m.name} <span class="sph-brand-menu-domain">${m.domain}</span></span>` +
            `<span class="sph-brand-menu-sub" data-mod-sub="${m.slug}">${lang === 'en' ? m.subEn : m.subDe}</span>` +
          `</span>` +
          (m.slug === modSlug ? `<span class="sph-brand-menu-check">●</span>` : '');
        item.addEventListener('click', () => {
          brandWrap.classList.remove('is-open');
          brandBtn.setAttribute('aria-expanded', 'false');
          if (m.slug !== modSlug) navigateTo(m.slug);
        });
        menu.appendChild(item);
      });

      // Upcoming subdomains section (Hydro & Kora)
      const upHead = document.createElement('div');
      upHead.className = 'sph-brand-menu-head';
      upHead.style.marginTop = '4px';
      upHead.dataset.sphI18n = 'upcomingHead';
      upHead.textContent = dict.upcomingHead;
      menu.appendChild(upHead);

      UPCOMING_MODULES.forEach((u) => {
        const row = document.createElement('div');
        row.className = 'sph-brand-menu-item is-disabled';
        row.style.setProperty('--mod-color', u.color);
        row.style.setProperty('--mod-rgb', u.rgb);
        row.innerHTML =
          `<span class="sph-brand-menu-dot"></span>` +
          `<span class="sph-brand-menu-text">` +
            `<span class="sph-brand-menu-name">${u.name} <span class="sph-brand-menu-domain">${u.domain}</span></span>` +
            `<span class="sph-brand-menu-sub" data-up-sub="${u.slug}">${lang === 'en' ? u.subEn : u.subDe}</span>` +
          `</span>`;
        menu.appendChild(row);
      });

      const sep = document.createElement('div');
      sep.className = 'sph-brand-menu-sep';
      menu.appendChild(sep);

      const homeBtn = document.createElement('button');
      homeBtn.type = 'button';
      homeBtn.className = 'sph-brand-menu-home';
      homeBtn.innerHTML = `<span data-sph-i18n="backHome">← ${dict.backHome}</span><span>⌂</span>`;
      homeBtn.addEventListener('click', () => {
        brandWrap.classList.remove('is-open');
        navigateTo('home');
      });
      menu.appendChild(homeBtn);

      const toggleMenu = (open) => {
        const next = open !== undefined ? open : !brandWrap.classList.contains('is-open');
        brandWrap.classList.toggle('is-open', next);
        brandBtn.setAttribute('aria-expanded', String(next));
      };
      brandBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleMenu(); });
      document.addEventListener('click', (e) => { if (!brandWrap.contains(e.target)) toggleMenu(false); });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') toggleMenu(false); });

      brandWrap.appendChild(brandBtn);
      brandWrap.appendChild(menu);
      root.appendChild(brandWrap);
    }

    // 2. TOP-CENTER SINGLE UNIFIED GLOBAL SEARCH + COMPACT PRESETS
    if (cfg.showSearch !== false) {
      const center = document.createElement('div');
      center.className = 'sph-center-stack';

      const searchRow = document.createElement('div');
      searchRow.className = 'sph-search-row';

      const placeholderTxt = (cfg.searchPlaceholder && typeof cfg.searchPlaceholder === 'object')
        ? (cfg.searchPlaceholder[lang] || cfg.searchPlaceholder.de || dict.searchPlaceholder)
        : (cfg.searchPlaceholder || (isMars ? dict.searchMarsPlaceholder : dict.searchPlaceholder));
      const searchWrap = document.createElement('div');
      searchWrap.className = 'sph-search-wrap sph-interactive';
      searchWrap.innerHTML =
        `<div class="sph-glass sph-search-pill">` +
          `<svg class="sph-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">` +
            `<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>` +
          `</svg>` +
          `<input type="text" class="sph-search-input" id="sphSearchInput" autocomplete="off" placeholder="${placeholderTxt}" />` +
          `<button type="button" class="sph-search-btn" id="sphSearchBtn">${dict.searchBtn}</button>` +
        `</div>` +
        `<div class="sph-glass sph-search-dropdown" id="sphSearchDropdown"></div>`;
      searchRow.appendChild(searchWrap);
      center.appendChild(searchRow);

      if (cfg.showPresets !== false) {
        const presetBar = document.createElement('div');
        presetBar.className = 'sph-glass sph-preset-row sph-interactive';
        presets.forEach((p) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'sph-preset-btn';
          b.dataset.presetId = p.id;
          b.textContent = lang === 'en' ? p.en : p.de;
          b.addEventListener('click', () => {
            presetBar.querySelectorAll('.sph-preset-btn').forEach((el) => el.classList.remove('is-active'));
            b.classList.add('is-active');
            const name = getLang() === 'en' ? p.en : p.de;
            const detail = {
              lat: p.lat, lon: p.lon, zoom: p.zoom, spanKm: p.spanKm,
              regionName: name,
              countryName: p.isCountry ? name : '',
              query: name,
              autoOpenInfo: true,
              planet: isMars ? 'mars' : 'earth'
            };
            saveView(detail, true);
            global.dispatchEvent(new CustomEvent('spherium:flyto', { detail }));
          });
          presetBar.appendChild(b);
        });
        center.appendChild(presetBar);
      }

      root.appendChild(center);

      const inputEl = searchWrap.querySelector('#sphSearchInput');
      const goBtn = searchWrap.querySelector('#sphSearchBtn');
      const ddEl = searchWrap.querySelector('#sphSearchDropdown');

      function closeDropdown() {
        ddEl.classList.remove('is-open');
        ddEl.innerHTML = '';
      }

      function selectFlyTarget(item, autoOpenInfo = true) {
        closeDropdown();
        inputEl.value = item.name;
        if (typeof item.onSelect === 'function') {
          item.onSelect();
          return;
        }
        const detail = {
          lat: item.lat, lon: item.lon,
          zoom: item.zoom || 5.2,
          spanKm: item.spanKm || zoomToSpanKm(item.zoom || 5.2),
          regionName: item.name,
          countryName: item.countryName || (item.isCountry ? item.name : ''),
          query: item.query || item.name,
          autoOpenInfo: Boolean(autoOpenInfo),
          planet: isMars ? 'mars' : 'earth'
        };
        saveView(detail, true);
        global.dispatchEvent(new CustomEvent('spherium:flyto', { detail }));
      }

      function renderHits(hits) {
        ddEl.innerHTML = '';
        if (!hits.length) {
          ddEl.classList.remove('is-open');
          return;
        }
        hits.slice(0, 7).forEach((hit) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'sph-search-item';
          const sub = hit.sub || (Number.isFinite(hit.lat) ? formatCoords(hit.lat, hit.lon) : '');
          btn.innerHTML = `<span>${hit.name}</span><span class="sph-search-item-sub">${sub}</span>`;
          btn.addEventListener('mousedown', (e) => { e.preventDefault(); selectFlyTarget(hit, true); });
          ddEl.appendChild(btn);
        });
        ddEl.classList.add('is-open');
      }

      function collectLocalHits(q) {
        const qLower = q.toLowerCase();
        const customHits = typeof cfg.customSearch === 'function' ? (cfg.customSearch(q) || []) : [];
        const extraLandmarks = Array.isArray(cfg.searchLandmarks) ? cfg.searchLandmarks : [];
        const presetPool = [
          ...presets.map((p) => ({
            name: getLang() === 'en' ? p.en : p.de,
            alt: p.de + ' ' + p.en,
            lat: p.lat, lon: p.lon, zoom: p.zoom, spanKm: p.spanKm,
            isCountry: Boolean(p.isCountry),
            countryName: p.isCountry ? (getLang() === 'en' ? p.en : p.de) : ''
          })),
          ...extraLandmarks
        ];
        const presetHits = presetPool.filter((it) =>
          (it.name && it.name.toLowerCase().includes(qLower)) ||
          (it.alt && it.alt.toLowerCase().includes(qLower))
        );
        return [...customHits, ...presetHits];
      }

      // Live autocomplete while typing for custom module items (species, stations, countries, trains)
      inputEl.addEventListener('input', () => {
        const q = inputEl.value.trim();
        if (!q) { closeDropdown(); return; }
        const local = collectLocalHits(q);
        if (local.length) renderHits(local);
        else closeDropdown();
      });

      async function runSearch(autoSelectFirst = false) {
        const q = inputEl.value.trim();
        if (!q) return;

        // Coordinate direct entry
        const coordMatch = q.match(/^\s*(-?\d+(?:\.\d+)?)\s*[,;\s]\s*(-?\d+(?:\.\d+)?)\s*$/);
        if (coordMatch) {
          selectFlyTarget({
            name: formatCoords(parseFloat(coordMatch[1]), parseFloat(coordMatch[2])),
            lat: clamp(parseFloat(coordMatch[1]), -85, 85),
            lon: normalizeLon(parseFloat(coordMatch[2])),
            zoom: 5.5, query: q
          }, true);
          return;
        }

        const localHits = collectLocalHits(q);
        if (localHits.length > 0 && (autoSelectFirst || localHits.length === 1)) {
          selectFlyTarget({ ...localHits[0], query: q }, true);
          return;
        }
        if (isMars) {
          if (localHits.length > 0) renderHits(localHits);
          else {
            ddEl.innerHTML = `<div class="sph-search-item"><span>${getShellDict().noResults}</span></div>`;
            ddEl.classList.add('is-open');
          }
          return;
        }

        ddEl.innerHTML = `<div class="sph-search-item"><span>${getShellDict().searching}</span></div>`;
        ddEl.classList.add('is-open');

        try {
          const url = `https://nominatim.openstreetmap.org/search?format=json&limit=5&accept-language=${getLang()}&q=${encodeURIComponent(q)}`;
          const res = await fetch(url, { headers: { Accept: 'application/json' } });
          const rows = res.ok ? await res.json() : [];
          const combined = [
            ...localHits.slice(0, 3),
            ...rows.map((r) => {
              const bb = r.boundingbox ? r.boundingbox.map(Number) : null;
              let spanKm = 450;
              if (bb && bb.length === 4) {
                const dLatKm = Math.abs(bb[1] - bb[0]) * 111.3;
                const dLonKm = Math.abs(bb[3] - bb[2]) * 111.3 * Math.max(0.2, Math.cos(Number(r.lat) * Math.PI / 180));
                spanKm = clamp(Math.max(dLatKm, dLonKm) * 1.15, 25, 3200);
              }
              const shortName = (r.display_name || q).split(',')[0].trim();
              const isCountry = r.addresstype === 'country' || r.type === 'country' || r.class === 'boundary';
              return {
                name: shortName,
                sub: (r.display_name || '').split(',').slice(1, 2).join('').trim() || formatCoords(Number(r.lat), Number(r.lon)),
                lat: Number(r.lat),
                lon: Number(r.lon),
                zoom: spanKmToZoom(spanKm),
                spanKm,
                isCountry,
                countryName: isCountry ? shortName : '',
                query: q
              };
            })
          ];
          if (combined.length === 0) {
            global.dispatchEvent(new CustomEvent('spherium:search-enter', { detail: { query: q } }));
            ddEl.innerHTML = `<div class="sph-search-item"><span>${getShellDict().noResults}</span></div>`;
            return;
          }
          if (autoSelectFirst) { selectFlyTarget(combined[0], true); return; }
          renderHits(combined);
        } catch (_) {
          if (localHits.length > 0) {
            if (autoSelectFirst) { selectFlyTarget({ ...localHits[0], query: q }, true); return; }
            renderHits(localHits);
          } else {
            global.dispatchEvent(new CustomEvent('spherium:search-enter', { detail: { query: q } }));
            ddEl.innerHTML = `<div class="sph-search-item"><span>${getShellDict().noResults}</span></div>`;
          }
        }
      }

      goBtn.addEventListener('click', () => runSearch(true));
      inputEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); runSearch(true); }
        else if (e.key === 'Escape') closeDropdown();
      });
      document.addEventListener('click', (e) => { if (!searchWrap.contains(e.target)) closeDropdown(); });
    }

    // 3. TOP-RIGHT: ZOOM PILL (+ / -) & LANGUAGE TOGGLE (DE / EN)
    if (cfg.showTopRight !== false) {
      const topRight = document.createElement('div');
      topRight.className = 'sph-top-right';

      if (cfg.showZoom !== false) {
        const zoomPill = document.createElement('div');
        zoomPill.className = 'sph-glass sph-zoom-pill sph-interactive';
        zoomPill.innerHTML =
          `<button type="button" class="sph-zoom-btn" id="sphZoomIn" title="Zoom +" aria-label="Zoom in">+</button>` +
          `<span class="sph-zoom-sep"></span>` +
          `<button type="button" class="sph-zoom-btn" id="sphZoomOut" title="Zoom −" aria-label="Zoom out">−</button>`;
        zoomPill.querySelector('#sphZoomIn').addEventListener('click', () => {
          global.dispatchEvent(new CustomEvent('spherium:zoom', { detail: { delta: 1 } }));
        });
        zoomPill.querySelector('#sphZoomOut').addEventListener('click', () => {
          global.dispatchEvent(new CustomEvent('spherium:zoom', { detail: { delta: -1 } }));
        });
        topRight.appendChild(zoomPill);
      }

      const langPill = document.createElement('div');
      langPill.className = 'sph-glass sph-lang-pill sph-interactive';
      langPill.innerHTML =
        `<button type="button" class="sph-lang-btn ${lang === 'de' ? 'is-active' : ''}" data-sph-lang="de">DE</button>` +
        `<button type="button" class="sph-lang-btn ${lang === 'en' ? 'is-active' : ''}" data-sph-lang="en">EN</button>`;
      langPill.querySelectorAll('.sph-lang-btn').forEach((btn) => {
        btn.addEventListener('click', () => setLang(btn.dataset.sphLang, true));
      });
      topRight.appendChild(langPill);
      root.appendChild(topRight);
    }

    // 4. BOTTOM-LEFT: MODULE SWITCHER DOCK (Desktop; mobile uses top-left dropdown cleanly)
    if (cfg.showDock !== false) {
      const dock = document.createElement('nav');
      dock.className = 'sph-glass sph-module-dock sph-interactive';
      dock.setAttribute('aria-label', 'SPHERIUM Module');

      MODULES.forEach((m) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sph-mod-btn' + (m.slug === modSlug ? ' is-active' : '');
        btn.dataset.targetModule = m.slug;
        btn.style.setProperty('--mod-color', m.color);
        btn.style.setProperty('--mod-rgb', m.rgb);
        btn.innerHTML = `<span class="sph-mod-dot"></span><span class="sph-mod-label">${m.name}</span>`;
        btn.addEventListener('click', () => { if (m.slug !== modSlug) navigateTo(m.slug); });
        dock.appendChild(btn);
      });
      root.appendChild(dock);
    }

    // 5. BOTTOM-RIGHT: RELIEF BRIDGE CTA + TELEMETRY CARD
    if (cfg.showBottomRight !== false) {
      const br = document.createElement('div');
      br.className = 'sph-bottom-right';

      if (cfg.showSendToRelief !== false && modSlug !== 'relief') {
        const sendBtn = document.createElement('button');
        sendBtn.type = 'button';
        sendBtn.className = 'sph-send-relief-btn sph-interactive';
        sendBtn.id = 'sphSendReliefBtn';
        sendBtn.innerHTML = `<span class="sph-send-text">${dict.sendToRelief}</span><span class="sph-send-icon" aria-hidden="true">↗</span>`;
        sendBtn.addEventListener('click', () => {
          if (typeof cfg.onSendToRelief === 'function') cfg.onSendToRelief();
          else global.dispatchEvent(new CustomEvent('spherium:send-relief'));
        });
        br.appendChild(sendBtn);
      }

      if (cfg.showTelemetry !== false) {
        const tel = document.createElement('div');
        tel.className = 'sph-glass sph-telemetry-card sph-interactive';
        const initV = getCurrentView();
        tel.innerHTML =
          `<div class="sph-tel-col"><span class="sph-tel-lbl" data-sph-tel="coords">${dict.coordsLbl}</span><span class="sph-tel-val" id="sphTelCoords">${formatCoords(initV.lat, initV.lon)}</span></div>` +
          `<span class="sph-tel-divider"></span>` +
          `<div class="sph-tel-col"><span class="sph-tel-lbl" data-sph-tel="alt">${dict.altLbl}</span><span class="sph-tel-val" id="sphTelAlt">Z${Number(initV.zoom).toFixed(1)} · ${formatAltFromZoom(initV.zoom, initV.planet)}</span></div>` +
          `<span class="sph-tel-divider"></span>` +
          `<div class="sph-tel-col"><span class="sph-tel-lbl" id="sphTelMetricLbl">${cfg.metricLabel || modMeta.short.toUpperCase()}</span><span class="sph-tel-val sph-tel-val--accent" id="sphTelMetricVal">${cfg.initialMetric || 'LIVE'}</span></div>`;
        br.appendChild(tel);

        const coordsEl = tel.querySelector('#sphTelCoords');
        const altEl = tel.querySelector('#sphTelAlt');
        shellMetricEl = tel.querySelector('#sphTelMetricVal');
        shellMetricLblEl = tel.querySelector('#sphTelMetricLbl');

        shellTelemetryUpdater = (v) => {
          if (!v) return;
          if (coordsEl) coordsEl.textContent = formatCoords(v.lat, v.lon);
          if (altEl) altEl.textContent = `Z${Number(v.zoom).toFixed(1)} · ${formatAltFromZoom(v.zoom, v.planet)}`;
        };
      }
      root.appendChild(br);
    }

    document.body.appendChild(root);

    function applyShellLang(newLang) {
      const d = SHELL_I18N[newLang] || SHELL_I18N.de;
      root.querySelectorAll('.sph-lang-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.sphLang === newLang));
      const inp = root.querySelector('#sphSearchInput');
      if (inp) {
        if (cfg.searchPlaceholder && typeof cfg.searchPlaceholder === 'object') {
          inp.placeholder = cfg.searchPlaceholder[newLang] || cfg.searchPlaceholder.de || d.searchPlaceholder;
        } else if (!cfg.searchPlaceholder) {
          inp.placeholder = isMars ? d.searchMarsPlaceholder : d.searchPlaceholder;
        }
      }
      const sb = root.querySelector('#sphSearchBtn');
      if (sb) sb.textContent = d.searchBtn;
      const sendTxt = root.querySelector('.sph-send-text');
      if (sendTxt) sendTxt.textContent = d.sendToRelief;
      const cLbl = root.querySelector('[data-sph-tel="coords"]');
      if (cLbl) cLbl.textContent = d.coordsLbl;
      const aLbl = root.querySelector('[data-sph-tel="alt"]');
      if (aLbl) aLbl.textContent = d.altLbl;
      const headEl = root.querySelector('[data-sph-i18n="switchModuleHead"]');
      if (headEl) headEl.textContent = d.switchModuleHead;
      const upEl = root.querySelector('[data-sph-i18n="upcomingHead"]');
      if (upEl) upEl.textContent = d.upcomingHead;
      const backEl = root.querySelector('[data-sph-i18n="backHome"]');
      if (backEl) backEl.textContent = `← ${d.backHome}`;
      root.querySelectorAll('[data-mod-sub]').forEach((el) => {
        const m = MODULES.find((x) => x.slug === el.dataset.modSub);
        if (m) el.textContent = newLang === 'en' ? m.subEn : m.subDe;
      });
      root.querySelectorAll('[data-up-sub]').forEach((el) => {
        const u = UPCOMING_MODULES.find((x) => x.slug === el.dataset.upSub);
        if (u) el.textContent = newLang === 'en' ? u.subEn : u.subDe;
      });
      root.querySelectorAll('.sph-preset-btn').forEach((b) => {
        const p = presets.find((x) => x.id === b.dataset.presetId);
        if (p) b.textContent = newLang === 'en' ? p.en : p.de;
      });
    }

    global.addEventListener('spherium:langchange', (e) => { if (e.detail && e.detail.lang) applyShellLang(e.detail.lang); });
    global.addEventListener('storage', (e) => {
      if (e.key === LANG_KEY && (e.newValue === 'de' || e.newValue === 'en')) {
        applyShellLang(e.newValue);
        global.dispatchEvent(new CustomEvent('spherium:langchange', { detail: { lang: e.newValue } }));
      }
    });

    return {
      root,
      setMetric(val, label) {
        if (shellMetricEl && val !== undefined) shellMetricEl.textContent = String(val);
        if (shellMetricLblEl && label !== undefined) shellMetricLblEl.textContent = String(label);
      },
      setSearchPlaceholder(txt) {
        const inp = root.querySelector('#sphSearchInput');
        if (inp) inp.placeholder = txt;
      }
    };
  }

  function updateMetric(val, label) {
    if (shellMetricEl && val !== undefined) shellMetricEl.textContent = String(val);
    if (shellMetricLblEl && label !== undefined) shellMetricLblEl.textContent = String(label);
  }

  global.SpheriumState = {
    PORTAL_ROOT_URL,
    MODULES, UPCOMING_MODULES, EARTH_PRESETS, MARS_PRESETS,
    getInitialView, getCurrentView, saveView, navigateTo,
    getLang, setLang, detectCurrentModule,
    zoomToDistance, distanceToZoom, zoomToSpanKm, spanKmToZoom, formatCoords
  };
  global.SpheriumShell = { mount: mountShell, updateMetric };
})(window);
