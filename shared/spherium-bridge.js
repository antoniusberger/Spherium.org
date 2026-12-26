/* ============================================================================
 * SPHERIUM.ORG · Unified State Bridge, Topbar, Index Drawer & Relief Handoff
 * (shared/spherium-bridge.js)
 *
 * 1) Full backwards compatibility with existing SpheriumBridge Relief API:
 *    navigateHome, sendToRelief, receiveReliefHandoff, clearReliefHandoff
 * 2) Unified SpheriumCore API:
 *    - Spherium Index catalog (SPH-01..SPH-10 planetary instruments,
 *      FB-01..FB-03 Feldbücher archive quick-links)
 *    - Language sync (`localStorage: spherium_lang`, mirrored to `spherium-lang`)
 *    - Coordinate Anchor ("Mein Punkt auf der Erde" -> `localStorage: spherium_anchor`)
 *    - Presentation / Ambient Mode (`P` hotkey)
 *    - Hover/Selection Prefetching (`<link rel="prefetch">`)
 *    - Seamless Shell iframe handshake (`SPHERIUM_READY` / `SPHERIUM_RETURN_HOME`)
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

  const HANDOFF_KEY = 'spherium-relief-handoff';
  const LANG_KEY_NEW = 'spherium_lang';
  const LANG_KEY_LEGACY = 'spherium-lang';
  const ANCHOR_KEY = 'spherium_anchor';
  const VALID_MODES = new Set(['dem', 'data', 'vectors', 'color-zones', 'hybrid']);

  /* ==========================================================================
   * 1. SPHERIUM INDEX CATALOG (strictly existing modules + standalone links)
   * ========================================================================== */
  const INSTRUMENTS = [
    {
      code: 'SPH-01',
      slug: 'home',
      badge: 'MASTER GLOBE',
      name: 'Master Globe',
      nameDe: 'Master-Globus',
      nameEn: 'Master Globe',
      pathFromRoot: './index.html',
      pathFromSub: '../index.html',
      domain: 'spherium.org',
      accent: '#E8E3DA',
      subDe: 'Synchronisierter Echtzeit-Globus & Schicht-Morphing',
      subEn: 'Synchronized real-time globe & layer morphing',
      kind: 'instrument'
    },
    {
      code: 'SPH-02',
      slug: 'bios',
      badge: 'DUALITY',
      name: 'Duality',
      nameDe: 'Duality · Biodiversität',
      nameEn: 'Duality · Biodiversity',
      pathFromRoot: './bios/',
      pathFromSub: '../bios/',
      domain: 'bios.spherium.org',
      accent: '#10B981',
      subDe: 'Artenreichtum & Endemismus im Kontrast zum physischen Relief',
      subEn: 'Species richness & endemism contrasted with physical relief',
      kind: 'instrument'
    },
    {
      code: 'SPH-03',
      slug: 'rail',
      badge: 'EURO-RAIL',
      name: 'Rail',
      nameDe: 'Euro-Rail Relief',
      nameEn: 'Euro-Rail Relief',
      pathFromRoot: './rail/',
      pathFromSub: '../rail/',
      domain: 'rail.spherium.org',
      accent: '#C84B31',
      subDe: 'Globales Schienennetz, A*-Routing & 3D-Vektor-Prägung',
      subEn: 'Global rail network, A* routing & 3D vector embossing',
      kind: 'instrument'
    },
    {
      code: 'SPH-04',
      slug: 'ocean',
      badge: 'OCEAN ATLAS',
      name: 'Ocean',
      nameDe: 'Ocean Pollution Atlas',
      nameEn: 'Ocean Pollution Atlas',
      pathFromRoot: './ocean/',
      pathFromSub: '../ocean/',
      domain: 'ocean.spherium.org',
      accent: '#06B6D4',
      subDe: 'Plastikwirbel, Meeresströmungen, Belastungszonen & Szenarien',
      subEn: 'Plastic gyres, ocean currents, pollution zones & scenarios',
      kind: 'instrument'
    },
    {
      code: 'SPH-05',
      slug: 'nexus',
      badge: 'BIOSPHÄRE OS',
      name: 'Nexus',
      nameDe: 'Biosphäre OS · Nexus',
      nameEn: 'Biosphere OS · Nexus',
      pathFromRoot: './nexus/',
      pathFromSub: '../nexus/',
      domain: 'nexus.spherium.org',
      accent: '#E87A54',
      subDe: '600 Arten, 60 Habitate, Kaskaden & interaktiver Lebensbaum',
      subEn: '600 species, 60 habitats, cascades & interactive tree of life',
      kind: 'instrument'
    },
    {
      code: 'SPH-06',
      slug: 'relief',
      badge: 'RELIEF STUDIO',
      name: 'Relief',
      nameDe: 'Geo-Relief Studio',
      nameEn: 'Geo-Relief Studio',
      pathFromRoot: './relief/',
      pathFromSub: '../relief/',
      domain: 'relief.spherium.org',
      accent: '#94A3B8',
      subDe: '3D-Druck-Studio · STL / 3MF mit Ländergrenzen & Datenrastern',
      subEn: '3D print studio · STL / 3MF with borders & data rasters',
      kind: 'instrument'
    },
    {
      code: 'SPH-07',
      slug: 'acoustic',
      badge: 'ACOUSTIC EARTH',
      name: 'Acoustic Earth',
      nameDe: 'Acoustic Earth',
      nameEn: 'Acoustic Earth',
      pathFromRoot: './acoustic/',
      pathFromSub: '../acoustic/',
      domain: 'acoustic.spherium.org',
      accent: '#D4A359',
      subDe: '36 Klangstationen in 7 Familien, 7-DSP-Synthese & Spektrogramm',
      subEn: '36 sound stations in 7 families, 7-DSP synthesis & spectrogram',
      kind: 'instrument'
    },
    {
      code: 'SPH-08',
      slug: 'deeptime',
      badge: 'DEEP TIME',
      name: 'Deep Time',
      nameDe: 'Deep Time · Plattentektonik',
      nameEn: 'Deep Time · Plate Tectonics',
      pathFromRoot: './deeptime/',
      pathFromSub: '../deeptime/',
      domain: 'deeptime.spherium.org',
      accent: '#C86D51',
      subDe: '550 Mio. Jahre Kontinentaldrift, GPlates & Paläoklima',
      subEn: '550 Myr continental drift, GPlates & paleoclimate',
      kind: 'instrument'
    },
    {
      code: 'SPH-09',
      slug: 'skies',
      badge: 'SILENT SKIES',
      name: 'Silent Skies',
      nameDe: 'Silent Skies · Lichtkarte',
      nameEn: 'Silent Skies · Light Atlas',
      pathFromRoot: './skies/',
      pathFromSub: '../skies/',
      domain: 'skies.spherium.org',
      accent: '#E89B3C',
      subDe: 'Globales Vogelzug-Observatorium: 9 Zugvogel-Arten & Flyways',
      subEn: 'Global bird migration observatory: 9 species & flyways',
      kind: 'instrument'
    },
    {
      code: 'SPH-10',
      slug: 'fieldbooks',
      badge: 'FELDBÜCHER',
      name: 'Feldbücher',
      nameDe: 'Feldbücher · Atlas',
      nameEn: 'Field Guides · Atlas',
      pathFromRoot: './fieldbooks/',
      pathFromSub: '../fieldbooks/',
      domain: 'feldbuch.spherium.org',
      accent: '#D4A373',
      subDe: 'Namibia, Taiwan & Thailand — 460 Arten, 26 Regionen & Leser',
      subEn: 'Namibia, Taiwan & Thailand — 460 species, 26 regions & reader',
      kind: 'instrument'
    }
  ];

  /* Standalone experiences: Expedition Kora 3D conservation game */
  const EXTERNAL_EXPERIENCES = [
    {
      code: 'EXP-01',
      slug: 'kora',
      nameDe: 'Expedition Kora',
      nameEn: 'Expedition Kora',
      pathFromRoot: './kora/',
      pathFromSub: '../kora/',
      previewFromRoot: './kora/preview.jpg',
      accent: '#2DD4BF',
      subDe: 'Interaktive 3D-Ozean-Expedition · Riffe retten, Müll bergen & Arten erforschen',
      subEn: 'Interactive 3D ocean expedition · Restore reefs, clear waste & study marine life',
      tagDe: '3D-SPIEL',
      tagEn: '3D GAME',
      kind: 'link'
    }
  ];

  const FIELD_GUIDES = [
    {
      code: 'FB-01',
      slug: 'feldbuch-namibia',
      nameDe: 'Feldbuch Namibia',
      nameEn: 'Field Guide Namibia',
      pathFromRoot: './Feldbuch/dist/namibia_feldbuch_komplett.html',
      pathFromSub: '../Feldbuch/dist/namibia_feldbuch_komplett.html',
      accent: '#D4A373',
      subDe: 'Säugetiere, Küstenfauna, Vögel, Reptilien, Flora & Geographie',
      subEn: 'Mammals, coastal fauna, birds, reptiles, flora & geography',
      tagDe: 'FELDBUCH',
      tagEn: 'GUIDE',
      kind: 'link'
    },
    {
      code: 'FB-02',
      slug: 'feldbuch-taiwan',
      nameDe: 'Feldbuch Taiwan',
      nameEn: 'Field Guide Taiwan',
      pathFromRoot: './Feldbuch/taiwan-feldbuch/dist/taiwan_feldbuch_komplett.html',
      pathFromSub: '../Feldbuch/taiwan-feldbuch/dist/taiwan_feldbuch_komplett.html',
      accent: '#34D399',
      subDe: 'Endemische Bergwälder, Küstenökologie & Artenprofile',
      subEn: 'Endemic mountain forests, coastal ecology & species profiles',
      tagDe: 'FELDBUCH',
      tagEn: 'GUIDE',
      kind: 'link'
    },
    {
      code: 'FB-03',
      slug: 'feldbuch-thailand',
      nameDe: 'Feldbuch Thailand',
      nameEn: 'Field Guide Thailand',
      pathFromRoot: './Feldbuch/thailand-feldbuch/dist/thailand_feldbuch_komplett.html',
      pathFromSub: '../Feldbuch/thailand-feldbuch/dist/thailand_feldbuch_komplett.html',
      accent: '#38BDF8',
      subDe: 'Tropische Riffe, Mangroven, Regenwald & Meeresbiologie',
      subEn: 'Tropical reefs, mangroves, rainforest & marine biology',
      tagDe: 'FELDBUCH',
      tagEn: 'GUIDE',
      kind: 'link'
    }
  ];

  const I18N = {
    de: {
      indexBtn: 'Index',
      indexAria: 'Index öffnen',
      indexKicker: 'SPHERIUM.ORG · KATALOG',
      indexTitle: 'Planetarische Instrumente',
      secInstruments: 'INSTRUMENTE',
      secExpedition: 'EIGENSTÄNDIGE EXPEDITION',
      secGuides: 'FELDBÜCHER',
      activeTag: 'AKTIV',
      openTag: 'ÖFFNEN',
      anchorEmpty: 'Kein Punkt',
      anchorTitle: 'Mein Punkt auf der Erde (gespeicherter Anker)',
      anchorClear: 'Anker entfernen',
      ambientTitle: 'Präsentations-/Ambient-Modus (P)',
      sources: 'Quellen',
      imprint: 'Impressum',
      privacy: 'Datenschutz'
    },
    en: {
      indexBtn: 'Index',
      indexAria: 'Open Index',
      indexKicker: 'SPHERIUM.ORG · DIRECTORY',
      indexTitle: 'Planetary Instruments',
      secInstruments: 'INSTRUMENTS',
      secExpedition: 'STANDALONE EXPEDITION',
      secGuides: 'FIELD GUIDES',
      activeTag: 'ACTIVE',
      openTag: 'OPEN',
      anchorEmpty: 'No Anchor',
      anchorTitle: 'My Point on Earth (saved coordinate anchor)',
      anchorClear: 'Clear anchor',
      ambientTitle: 'Presentation / Ambient Mode (P)',
      sources: 'Sources',
      imprint: 'Imprint',
      privacy: 'Privacy'
    }
  };

  /* ==========================================================================
   * 2. HELPERS, MODULE DETECTION & URL RESOLUTION
   * ========================================================================== */
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function safeNum(v, fallback) { const n = Number(v); return Number.isFinite(n) ? n : fallback; }

  function detectModule() {
    const attr = document.documentElement.getAttribute('data-module') ||
                 (document.body && document.body.getAttribute('data-module'));
    if (attr) {
      const a = attr.toLowerCase();
      if (a === 'duality') return 'bios';
      if (a === 'trainworld') return 'rail';
      if (a === 'lebensbaum') return 'nexus';
      if (a === 'geo-relief-studio') return 'relief';
      return a;
    }
    const p = (global.location && global.location.pathname || '').toLowerCase();
    for (const m of INSTRUMENTS) {
      if (m.slug !== 'home' && (p.includes('/' + m.slug + '/') || p.endsWith('/' + m.slug))) return m.slug;
    }
    return 'home';
  }

  function isRootLevel() {
    const mod = detectModule();
    return mod === 'home' || mod === 'legal' || mod === 'sources';
  }

  function isEmbeddedInShell() {
    try { return global.self !== global.top; } catch (_) { return false; }
  }

  function resolveEntryPath(entry) {
    if (!entry) return PORTAL_ROOT_URL;
    const raw = entry.pathFromRoot || entry.pathFromSub || './';
    const clean = String(raw).replace(/^(\.\.\/|\.\/)+/, '');
    try {
      return new URL(clean, PORTAL_ROOT_URL).toString();
    } catch (_) {
      return isRootLevel() ? entry.pathFromRoot : entry.pathFromSub;
    }
  }

  function formatCoordShort(lat, lon) {
    const ns = lat >= 0 ? 'N' : 'S';
    const ew = lon >= 0 ? 'E' : 'W';
    return `${Math.abs(lat).toFixed(1)}°${ns} ${Math.abs(lon).toFixed(1)}°${ew}`;
  }

  /* ==========================================================================
   * 3. LANGUAGE SYNC (localStorage: spherium_lang + legacy spherium-lang)
   * ========================================================================== */
  function getLang() {
    try {
      const q = new URLSearchParams(global.location.search).get('lang');
      if (q === 'de' || q === 'en') {
        global.localStorage.setItem(LANG_KEY_NEW, q);
        global.localStorage.setItem(LANG_KEY_LEGACY, q);
        return q;
      }
      const stored = global.localStorage.getItem(LANG_KEY_NEW) || global.localStorage.getItem(LANG_KEY_LEGACY);
      if (stored === 'de' || stored === 'en') return stored;
    } catch (_) {}
    return 'de';
  }

  let _syncingLang = false;
  function setLang(lang, emit) {
    const safe = lang === 'en' ? 'en' : 'de';
    try {
      global.localStorage.setItem(LANG_KEY_NEW, safe);
      global.localStorage.setItem(LANG_KEY_LEGACY, safe);
      if (global.location && global.location.search && global.location.search.includes('lang=')) {
        const u = new URL(global.location.href);
        u.searchParams.set('lang', safe);
        global.history.replaceState(null, '', u.toString());
      }
    } catch (_) {}
    document.documentElement.lang = safe;
    if (emit !== false && !_syncingLang) {
      _syncingLang = true;
      try {
        if (global.SpheriumState && typeof global.SpheriumState.setLang === 'function') {
          global.SpheriumState.setLang(safe, true);
        } else {
          global.dispatchEvent(new CustomEvent('spherium:langchange', { detail: { lang: safe } }));
          global.dispatchEvent(new CustomEvent('spherium:lang', { detail: safe }));
        }
      } finally {
        _syncingLang = false;
      }
    }
    refreshTopbarUI();
    return safe;
  }

  /* ==========================================================================
   * 4. COORDINATE ANCHOR ("Mein Punkt auf der Erde" -> spherium_anchor)
   * ========================================================================== */
  function getAnchor() {
    try {
      const params = new URLSearchParams(global.location.search);
      if (params.has('anchor_lat') && params.has('anchor_lon')) {
        const aLat = clamp(safeNum(params.get('anchor_lat'), NaN), -85, 85);
        const aLon = clamp(safeNum(params.get('anchor_lon'), NaN), -180, 180);
        if (Number.isFinite(aLat) && Number.isFinite(aLon)) {
          const fromUrl = { lat: aLat, lon: aLon, label: params.get('anchor_label') || '' };
          global.localStorage.setItem(ANCHOR_KEY, JSON.stringify(fromUrl));
          return fromUrl;
        }
      }
      const raw = global.localStorage.getItem(ANCHOR_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && Number.isFinite(Number(parsed.lat)) && Number.isFinite(Number(parsed.lon))) {
        return { lat: Number(parsed.lat), lon: Number(parsed.lon), label: String(parsed.label || '') };
      }
    } catch (_) {}
    return null;
  }

  function setAnchor(anchor) {
    if (!anchor || !Number.isFinite(Number(anchor.lat)) || !Number.isFinite(Number(anchor.lon))) return null;
    const clean = {
      lat: Math.round(clamp(Number(anchor.lat), -85, 85) * 10000) / 10000,
      lon: Math.round(clamp(Number(anchor.lon), -180, 180) * 10000) / 10000,
      label: String(anchor.label || '')
    };
    try { global.localStorage.setItem(ANCHOR_KEY, JSON.stringify(clean)); } catch (_) {}
    global.dispatchEvent(new CustomEvent('spherium:anchorchange', { detail: clean }));
    refreshTopbarUI();
    return clean;
  }

  function clearAnchor() {
    try { global.localStorage.removeItem(ANCHOR_KEY); } catch (_) {}
    global.dispatchEvent(new CustomEvent('spherium:anchorchange', { detail: null }));
    refreshTopbarUI();
  }

  /* ==========================================================================
   * 5. URL BUILDER & PREFETCHING (passes lat, lon, zoom, lang, anchor)
   * ========================================================================== */
  function buildModuleUrl(slug, opts) {
    const entry = INSTRUMENTS.find((m) => m.slug === slug);
    if (!entry) return new URL('index.html', PORTAL_ROOT_URL).toString();
    const base = resolveEntryPath(entry);
    if (slug === 'home') {
      const p = new URLSearchParams();
      p.set('lang', getLang());
      return `${base}?${p.toString()}`;
    }
    const o = opts || {};
    const curView = (global.SpheriumState && typeof global.SpheriumState.getCurrentView === 'function')
      ? global.SpheriumState.getCurrentView()
      : { lat: 46.55, lon: 10.5, zoom: 2.8 };
    const anchor = getAnchor();
    const lat = safeNum(o.lat, anchor ? anchor.lat : curView.lat);
    const lon = safeNum(o.lon, anchor ? anchor.lon : curView.lon);
    const zoom = clamp(safeNum(o.zoom, curView.zoom || 3.2), 1.0, 12.0);
    const params = new URLSearchParams();
    params.set('lat', lat.toFixed(4));
    params.set('lon', lon.toFixed(4));
    params.set('zoom', zoom.toFixed(2));
    params.set('lang', o.lang || getLang());
    if (anchor) {
      params.set('anchor_lat', anchor.lat.toFixed(4));
      params.set('anchor_lon', anchor.lon.toFixed(4));
      if (anchor.label) params.set('anchor_label', anchor.label);
    }
    return `${base}?${params.toString()}`;
  }

  const prefetchedUrls = new Set();
  const PREFETCH_EXTRA = {
    relief: ['styles.css?v=20261212b'],
    rail: ['css/style.css'],
    ocean: [],
    bios: [],
    nexus: [],
    acoustic: [],
    deeptime: [],
    skies: [],
    fieldbooks: []
  };
  function injectPrefetch(href, asType) {
    if (prefetchedUrls.has(href)) return;
    prefetchedUrls.add(href);
    try {
      const link = document.createElement('link');
      link.rel = 'prefetch';
      if (asType) link.as = asType;
      link.href = href;
      document.head.appendChild(link);
    } catch (_) {}
  }
  function prefetchModule(slug) {
    const entry = INSTRUMENTS.find((m) => m.slug === slug);
    if (!entry || entry.slug === 'home') return;
    const href = resolveEntryPath(entry);
    injectPrefetch(href, 'document');
    const extras = PREFETCH_EXTRA[slug] || [];
    for (const rel of extras) {
      injectPrefetch(href + rel, rel.endsWith('.css') ? 'style' : 'script');
    }
  }

  /* ==========================================================================
   * 6. SEAMLESS SHELL HANDSHAKE (iframe <-> Master Globe)
   * ========================================================================== */
  let _readySignaled = false;
  function signalReady(meta) {
    if (_readySignaled) return;
    _readySignaled = true;
    const detail = Object.assign({ type: 'SPHERIUM_READY', module: detectModule() }, meta || {});
    try {
      if (isEmbeddedInShell()) global.parent.postMessage(detail, '*');
    } catch (_) {}
    global.dispatchEvent(new CustomEvent('spherium:ready', { detail }));
  }

  function requestReturnHome() {
    if (isEmbeddedInShell()) {
      try {
        global.parent.postMessage({ type: 'SPHERIUM_RETURN_HOME', from: detectModule() }, '*');
        return;
      } catch (_) {}
    }
    global.location.href = buildModuleUrl('home');
  }

  function openInstrument(slug, opts) {
    if (slug === 'home') { requestReturnHome(); return; }
    if (isEmbeddedInShell()) {
      try {
        global.parent.postMessage({
          type: 'SPHERIUM_OPEN_MODULE',
          slug,
          url: buildModuleUrl(slug, opts),
          from: detectModule()
        }, '*');
        return;
      } catch (_) {}
    }
    // On Master Globe (Phase 2/3), allow shell handler to intercept for zoom-camouflage
    const ev = new CustomEvent('spherium:launch-module', {
      cancelable: true,
      detail: { slug, url: buildModuleUrl(slug, opts) }
    });
    global.dispatchEvent(ev);
    if (!ev.defaultPrevented) {
      global.location.href = buildModuleUrl(slug, opts);
    }
  }

  /* ==========================================================================
   * 7. AMBIENT / PRESENTATION MODE (Hotkey P)
   * ========================================================================== */
  let _ambient = false;
  function setAmbient(on) {
    _ambient = Boolean(on);
    if (document.body) document.body.classList.toggle('sph-ambient', _ambient);
    const btn = document.getElementById('sphCoreAmbientBtn');
    if (btn) {
      btn.classList.toggle('is-active', _ambient);
      btn.setAttribute('aria-pressed', String(_ambient));
    }
    global.dispatchEvent(new CustomEvent('spherium:ambient', { detail: { ambient: _ambient } }));
  }
  function toggleAmbient() { setAmbient(!_ambient); }

  /* ==========================================================================
   * 8. UNIFIED FLOATING TOP BAR & SPHERIUM INDEX DRAWER
   * ========================================================================== */
  let _barEl = null;
  let _drawerEl = null;
  let _backdropEl = null;
  let _drawerOpen = false;

  function setDrawerOpen(open) {
    _drawerOpen = Boolean(open);
    if (_drawerEl) {
      _drawerEl.classList.toggle('is-open', _drawerOpen);
      _drawerEl.setAttribute('aria-hidden', String(!_drawerOpen));
    }
    if (_backdropEl) _backdropEl.classList.toggle('is-open', _drawerOpen);
    const trig = document.getElementById('sphCoreIndexBtn');
    if (trig) trig.setAttribute('aria-expanded', String(_drawerOpen));
  }

  function renderDrawerContent() {
    if (!_drawerEl) return;
    const lang = getLang();
    const d = I18N[lang] || I18N.de;
    const currentMod = detectModule();

    const rowsInstruments = INSTRUMENTS.map((m) => {
      const isCur = m.slug === currentMod;
      const href = buildModuleUrl(m.slug);
      return (
        `<a class="sph-index-row ${isCur ? 'is-current' : ''}" href="${href}" data-sph-nav="${m.slug}" style="--row-accent:${m.accent}">` +
          `<div class="sph-index-row-main">` +
            `<span class="sph-index-code"><span class="sph-index-dot"></span>${m.code}</span>` +
            `<span class="sph-index-info">` +
              `<span class="sph-index-name">${lang === 'en' ? m.nameEn : m.nameDe}</span>` +
              `<span class="sph-index-sub">${lang === 'en' ? m.subEn : m.subDe}</span>` +
            `</span>` +
          `</div>` +
          `<span class="sph-index-tag">${isCur ? d.activeTag : d.openTag}</span>` +
        `</a>`
      );
    }).join('');

    /* Expedition Kora / standalone experiences (omitted when empty) */
    const expSection = EXTERNAL_EXPERIENCES.length
      ? `<div class="sph-index-section">` +
          `<div class="sph-index-sec-head"><span>${d.secExpedition}</span><span>${EXTERNAL_EXPERIENCES.length}</span></div>` +
          EXTERNAL_EXPERIENCES.map((m) => {
            const hrefBase = resolveEntryPath(m);
            const href = `${hrefBase}${hrefBase.includes('?') ? '&' : '?'}lang=${encodeURIComponent(lang)}`;
            const previewUrl = m.previewFromRoot
              ? (() => {
                  try { return new URL(String(m.previewFromRoot).replace(/^(\.\.\/|\.\/)+/, ''), PORTAL_ROOT_URL).toString(); }
                  catch (_) { return m.previewFromRoot; }
                })()
              : '';
            if (previewUrl) {
              return (
                `<a class="sph-index-row sph-index-row--featured" href="${href}" data-sph-standalone="true" style="--row-accent:${m.accent}">` +
                  `<div class="sph-index-thumb-wrap">` +
                    `<img class="sph-index-thumb" src="${previewUrl}" alt="${lang === 'en' ? m.nameEn : m.nameDe}" loading="lazy" />` +
                    `<span class="sph-index-thumb-badge">${m.code} · ${lang === 'en' ? m.tagEn : m.tagDe} ↗</span>` +
                  `</div>` +
                  `<div class="sph-index-featured-body">` +
                    `<span class="sph-index-name"><span class="sph-index-dot"></span>${lang === 'en' ? m.nameEn : m.nameDe}</span>` +
                    `<span class="sph-index-sub">${lang === 'en' ? m.subEn : m.subDe}</span>` +
                  `</div>` +
                `</a>`
              );
            }
            return (
              `<a class="sph-index-row" href="${href}" data-sph-standalone="true" style="--row-accent:${m.accent}">` +
                `<div class="sph-index-row-main">` +
                  `<span class="sph-index-code"><span class="sph-index-dot"></span>${m.code}</span>` +
                  `<span class="sph-index-info">` +
                    `<span class="sph-index-name">${lang === 'en' ? m.nameEn : m.nameDe}</span>` +
                    `<span class="sph-index-sub">${lang === 'en' ? m.subEn : m.subDe}</span>` +
                  `</span>` +
                `</div>` +
                `<span class="sph-index-tag">${lang === 'en' ? m.tagEn : m.tagDe} ↗</span>` +
              `</a>`
            );
          }).join('') +
        `</div>`
      : '';

    /* Feldbücher: direct archive quick-links */
    const rowsGuides = FIELD_GUIDES.map((g) => (
      `<a class="sph-index-row" href="${resolveEntryPath(g)}" data-sph-standalone="true" style="--row-accent:${g.accent}">` +
        `<div class="sph-index-row-main">` +
          `<span class="sph-index-code"><span class="sph-index-dot"></span>${g.code}</span>` +
          `<span class="sph-index-info">` +
            `<span class="sph-index-name">${lang === 'en' ? g.nameEn : g.nameDe}</span>` +
            `<span class="sph-index-sub">${lang === 'en' ? g.subEn : g.subDe}</span>` +
          `</span>` +
        `</div>` +
        `<span class="sph-index-tag">${lang === 'en' ? g.tagEn : g.tagDe} ↗</span>` +
      `</a>`
    )).join('');

    const rootPfx = PORTAL_ROOT_URL;
    const extTarget = isEmbeddedInShell() ? ' target="_top"' : '';
    _drawerEl.innerHTML =
      `<div class="sph-index-head">` +
        `<div class="sph-index-title-group">` +
          `<span class="sph-index-kicker">${d.indexKicker}</span>` +
          `<h2 class="sph-index-title">${d.indexTitle}</h2>` +
        `</div>` +
        `<button type="button" class="sph-index-close" id="sphIndexCloseBtn" aria-label="Close">×</button>` +
      `</div>` +
      `<div class="sph-index-body">` +
        `<div class="sph-index-section">` +
          `<div class="sph-index-sec-head"><span>${d.secInstruments}</span><span>01–10</span></div>` +
          rowsInstruments +
        `</div>` +
        expSection +
        `<div class="sph-index-section">` +
          `<div class="sph-index-sec-head"><span>${d.secGuides}</span><span>01–03</span></div>` +
          rowsGuides +
        `</div>` +
      `</div>` +
      `<div class="sph-index-foot">` +
        `<span>SPHERIUM.ORG</span>` +
        `<div class="sph-index-foot-links">` +
          `<a href="${rootPfx}quellen.html"${extTarget}>${d.sources}</a>` +
          `<a href="${rootPfx}impressum.html"${extTarget}>${d.imprint}</a>` +
          `<a href="${rootPfx}datenschutz.html"${extTarget}>${d.privacy}</a>` +
        `</div>` +
      `</div>`;

    const closeBtn = _drawerEl.querySelector('#sphIndexCloseBtn');
    if (closeBtn) closeBtn.addEventListener('click', () => setDrawerOpen(false));

    _drawerEl.querySelectorAll('a[data-sph-nav]').forEach((a) => {
      const slug = a.getAttribute('data-sph-nav');
      a.addEventListener('mouseenter', () => prefetchModule(slug));
      a.addEventListener('focus', () => prefetchModule(slug));
      a.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        setDrawerOpen(false);
        if (slug === currentMod) return;
        openInstrument(slug);
      });
    });

    // Standalone links (Kora & Feldbücher) break out of iframe cleanly if currently in Seamless Shell
    _drawerEl.querySelectorAll('a[data-sph-standalone]').forEach((a) => {
      if (isEmbeddedInShell()) a.setAttribute('target', '_top');
    });
  }

  function refreshTopbarUI() {
    if (!_barEl) return;
    const lang = getLang();
    const d = I18N[lang] || I18N.de;

    _barEl.querySelectorAll('.sph-core-lang-btn').forEach((btn) => {
      const active = btn.getAttribute('data-lang') === lang;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    const idxLbl = _barEl.querySelector('#sphCoreIndexLbl');
    if (idxLbl) idxLbl.textContent = d.indexBtn;
    const badgeBtn = _barEl.querySelector('#sphCoreBadgeBtn');
    if (badgeBtn) badgeBtn.setAttribute('aria-label', d.indexAria);
    const brandLink = _barEl.querySelector('#sphCoreBrandLink');
    if (brandLink) brandLink.href = buildModuleUrl('home');

    const ambBtn = _barEl.querySelector('#sphCoreAmbientBtn');
    if (ambBtn) ambBtn.title = d.ambientTitle;

    const anchorPill = _barEl.querySelector('#sphCoreAnchorPill');
    if (anchorPill) {
      const anchor = getAnchor();
      anchorPill.classList.toggle('has-anchor', Boolean(anchor));
      anchorPill.title = d.anchorTitle;
      const txt = anchorPill.querySelector('.sph-anchor-text');
      const clr = anchorPill.querySelector('.sph-anchor-clear');
      if (txt) {
        txt.textContent = anchor
          ? (anchor.label ? `${anchor.label} · ${formatCoordShort(anchor.lat, anchor.lon)}` : formatCoordShort(anchor.lat, anchor.lon))
          : d.anchorEmpty;
      }
      if (clr) {
        clr.style.display = anchor ? 'inline-flex' : 'none';
        clr.setAttribute('aria-label', d.anchorClear);
      }
    }

    renderDrawerContent();
  }

  function mountTopbar() {
    if (_barEl || !document.body) return;
    const mod = detectModule();
    // Never inject into Expedition Kora or Feldbuch
    if (mod === 'kora' || mod.startsWith('feldbuch')) return;

    const meta = INSTRUMENTS.find((m) => m.slug === mod) || {
      code: 'SPH-00',
      slug: mod,
      badge: mod.toUpperCase(),
      accent: '#E8E3DA'
    };
    const isHome = mod === 'home';
    const lang = getLang();
    const d = I18N[lang] || I18N.de;
    document.documentElement.lang = lang;
    document.body.classList.add('sph-has-core-bar');

    const bar = document.createElement('header');
    bar.className = 'sph-core-bar';
    bar.id = 'sphCoreTopbar';
    bar.setAttribute('aria-label', 'Spherium Navigation');

    const brandLabel = isHome ? 'SPHERIUM.ORG' : '← SPHERIUM.ORG';
    const homeHref = buildModuleUrl('home');

    bar.innerHTML =
      `<div class="sph-core-left">` +
        `<div class="sph-pill sph-core-brand">` +
          `<a class="sph-core-brand-link" id="sphCoreBrandLink" href="${homeHref}">` +
            `<svg class="sph-core-reticle" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">` +
              `<circle cx="10" cy="10" r="7.5"/><line x1="10" y1="1.5" x2="10" y2="4.5"/><line x1="10" y1="15.5" x2="10" y2="18.5"/><line x1="1.5" y1="10" x2="4.5" y2="10"/><line x1="15.5" y1="10" x2="18.5" y2="10"/>` +
            `</svg>` +
            `<span>${brandLabel}</span>` +
          `</a>` +
          `<span class="sph-core-sep" aria-hidden="true"></span>` +
          `<button type="button" class="sph-core-badge" id="sphCoreBadgeBtn" aria-label="Index öffnen"><span class="sph-core-badge-dot"></span>${meta.code} · ${meta.badge}</button>` +
        `</div>` +
      `</div>` +
      `<div class="sph-core-right">` +
        `<div class="sph-pill sph-anchor-pill" id="sphCoreAnchorPill" role="button" tabindex="0">` +
          `<span class="sph-anchor-dot" aria-hidden="true"></span>` +
          `<span class="sph-anchor-text">${d.anchorEmpty}</span>` +
          `<button type="button" class="sph-anchor-clear" title="${d.anchorClear}" aria-label="${d.anchorClear}">×</button>` +
        `</div>` +
        `<div class="sph-pill sph-core-lang" role="group" aria-label="Language">` +
          `<button type="button" class="sph-core-lang-btn ${lang === 'de' ? 'is-active' : ''}" data-lang="de" aria-pressed="${lang === 'de'}">DE</button>` +
          `<button type="button" class="sph-core-lang-btn ${lang === 'en' ? 'is-active' : ''}" data-lang="en" aria-pressed="${lang === 'en'}">EN</button>` +
        `</div>` +
        `<button type="button" class="sph-pill sph-core-ambient-btn" id="sphCoreAmbientBtn" title="${d.ambientTitle}" aria-pressed="false">P</button>` +
        `<button type="button" class="sph-pill sph-core-index-btn" id="sphCoreIndexBtn" aria-expanded="false" aria-controls="sphIndexDrawer">` +
          `<span class="sph-core-index-lines" aria-hidden="true"><span></span><span></span><span></span></span>` +
          `<span id="sphCoreIndexLbl">${d.indexBtn}</span>` +
        `</button>` +
      `</div>`;

    const backdrop = document.createElement('div');
    backdrop.className = 'sph-index-backdrop';
    backdrop.id = 'sphIndexBackdrop';

    const drawer = document.createElement('aside');
    drawer.className = 'sph-index-drawer';
    drawer.id = 'sphIndexDrawer';
    drawer.setAttribute('aria-hidden', 'true');
    drawer.setAttribute('aria-label', 'Spherium Index');

    document.body.appendChild(bar);
    document.body.appendChild(backdrop);
    document.body.appendChild(drawer);
    _barEl = bar;
    _backdropEl = backdrop;
    _drawerEl = drawer;

    // Event bindings
    const brandLink = bar.querySelector('#sphCoreBrandLink');
    if (brandLink) {
      brandLink.addEventListener('click', (e) => {
        if (isHome) return;
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        requestReturnHome();
      });
    }

    bar.querySelectorAll('.sph-core-lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => setLang(btn.getAttribute('data-lang'), true));
    });

    const ambBtn = bar.querySelector('#sphCoreAmbientBtn');
    if (ambBtn) ambBtn.addEventListener('click', () => toggleAmbient());

    const idxBtn = bar.querySelector('#sphCoreIndexBtn');
    if (idxBtn) idxBtn.addEventListener('click', () => setDrawerOpen(!_drawerOpen));
    const badgeBtn = bar.querySelector('#sphCoreBadgeBtn');
    if (badgeBtn) badgeBtn.addEventListener('click', () => setDrawerOpen(!_drawerOpen));
    backdrop.addEventListener('click', () => setDrawerOpen(false));

    const anchorPill = bar.querySelector('#sphCoreAnchorPill');
    if (anchorPill) {
      const clr = anchorPill.querySelector('.sph-anchor-clear');
      if (clr) {
        clr.addEventListener('click', (e) => {
          e.stopPropagation();
          clearAnchor();
        });
      }
      anchorPill.addEventListener('click', () => {
        const a = getAnchor();
        if (a) {
          global.dispatchEvent(new CustomEvent('spherium:flyto', {
            detail: { lat: a.lat, lon: a.lon, zoom: 4.6, regionName: a.label || formatCoordShort(a.lat, a.lon), planet: 'earth' }
          }));
        } else {
          const v = (global.SpheriumState && typeof global.SpheriumState.getCurrentView === 'function')
            ? global.SpheriumState.getCurrentView()
            : { lat: 46.55, lon: 9.85, regionName: '' };
          setAnchor({ lat: v.lat, lon: v.lon, label: v.regionName || '' });
        }
      });
    }

    // Global keyboard shortcuts: P (Ambient) & Escape (close drawer)
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && _drawerOpen) {
        setDrawerOpen(false);
        return;
      }
      const tgt = e.target;
      if (tgt && (tgt.tagName === 'INPUT' || tgt.tagName === 'TEXTAREA' || tgt.tagName === 'SELECT' || tgt.isContentEditable)) return;
      if (!e.metaKey && !e.ctrlKey && !e.altKey && (e.key === 'p' || e.key === 'P')) {
        e.preventDefault();
        toggleAmbient();
      }
    });

    // Listen to external lang/storage changes
    global.addEventListener('spherium:langchange', () => refreshTopbarUI());
    global.addEventListener('storage', (e) => {
      if (e.key === LANG_KEY_NEW || e.key === LANG_KEY_LEGACY) {
        refreshTopbarUI();
        if (e.newValue === 'de' || e.newValue === 'en') {
          global.dispatchEvent(new CustomEvent('spherium:langchange', { detail: { lang: e.newValue } }));
        }
      }
      if (e.key === ANCHOR_KEY) refreshTopbarUI();
    });

    refreshTopbarUI();

    // Auto-signal SPHERIUM_READY in embedded module once WebGL canvas has real dimensions & rendered
    if (isEmbeddedInShell() && mod !== 'home') {
      let pollCount = 0;
      const pollReady = () => {
        if (_readySignaled) return;
        const canvases = document.querySelectorAll('canvas');
        let sized = false;
        for (const c of canvases) {
          if (c.width >= 320 && c.height >= 200) { sized = true; break; }
        }
        if (sized) {
          requestAnimationFrame(() => requestAnimationFrame(() => signalReady({ auto: true })));
          return;
        }
        pollCount++;
        if (pollCount < 24) {
          setTimeout(pollReady, 110);
        } else {
          signalReady({ auto: true, timeout: true });
        }
      };
      if (document.readyState === 'complete') {
        setTimeout(pollReady, 120);
      } else {
        global.addEventListener('load', () => setTimeout(pollReady, 120), { once: true });
        setTimeout(pollReady, 450);
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountTopbar, { once: true });
  } else {
    mountTopbar();
  }

  /* ==========================================================================
   * 9. EXISTING RELIEF STUDIO 3D-PRINT BRIDGE (100% backwards-compatible!)
   * ========================================================================== */
  function encodeBase64Url(obj) {
    try {
      const bytes = new TextEncoder().encode(JSON.stringify(obj));
      let bin = '';
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
    } catch (_) { return ''; }
  }

  function decodeBase64Url(str) {
    try {
      let b64 = str.replace(/-/g, '+').replace(/_/g, '/');
      while (b64.length % 4) b64 += '=';
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return JSON.parse(new TextDecoder().decode(bytes));
    } catch (_) { return null; }
  }

  function normalizeReliefMode(mode) {
    if (!mode) return 'dem';
    if (mode === 'hybrid') return 'data';
    return VALID_MODES.has(mode) ? mode : 'dem';
  }

  function getReliefStudioBaseUrl() {
    try {
      return new URL('relief/', PORTAL_ROOT_URL).toString();
    } catch (_) {
      return isRootLevel() ? './relief/' : '../relief/';
    }
  }

  function compactRings(rings) {
    if (!Array.isArray(rings) || !rings.length) return null;
    const sorted = rings
      .filter((r) => Array.isArray(r) && r.length >= 3)
      .slice()
      .sort((a, b) => b.length - a.length)
      .slice(0, 24);
    return sorted.map((ring) => {
      const step = ring.length > 260 ? Math.ceil(ring.length / 260) : 1;
      const out = [];
      for (let i = 0; i < ring.length; i += step) {
        out.push([
          Math.round(safeNum(ring[i][0], 0) * 10000) / 10000,
          Math.round(safeNum(ring[i][1], 0) * 10000) / 10000
        ]);
      }
      return out;
    });
  }

  function navigateHome() {
    requestReturnHome();
  }

  function sendToRelief(payload) {
    if (!payload) return;
    const S = global.SpheriumState;
    const curView = S ? S.getCurrentView() : { lat: 46.55, lon: 10.5, zoom: 4.5, countryName: '' };

    const lat = clamp(safeNum(payload.lat, curView.lat), -85, 85);
    const lon = safeNum(payload.lon, curView.lon);
    const zoom = clamp(safeNum(payload.zoom, curView.zoom || 4.8), 1.0, 12.0);
    const spanKm = clamp(safeNum(payload.spanKm, S ? S.zoomToSpanKm(zoom) : 650), 4, 4500);

    const handoffId = 'h_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
    const origin = String(payload.origin || detectModule());
    const planet = payload.planet === 'mars' ? 'mars' : 'earth';
    const countryName = origin === 'kora' ? '' : String(payload.countryName || (planet === 'earth' ? (curView.countryName || '') : ''));
    const countryIso = String(payload.countryIso || '');
    const cRings = compactRings(payload.countryRings);

    const rawGrid = (payload.gridData && payload.gridData.length)
      ? payload.gridData
      : (payload.grid64x64 && payload.grid64x64.length ? payload.grid64x64 : null);

    let compactGrid = null;
    if (rawGrid && rawGrid.length) {
      compactGrid = Array.from(rawGrid, (v) => Math.round(clamp(safeNum(v, 0), 0, 1) * 1000) / 1000);
    }

    const defaultMode = ((origin === 'kora' || origin === 'deeptime' || origin === 'skies') && compactGrid && compactGrid.length >= 4)
      ? 'data'
      : (payload.reliefMode || payload.heightMode || 'dem');
    const reliefMode = normalizeReliefMode(payload.reliefMode || defaultMode);

    let compactZones = null;
    if (payload.colorZones && payload.colorZones.length) {
      compactZones = Array.from(payload.colorZones, (v) => Math.max(0, Math.min(7, Math.round(safeNum(v, 0)))));
    }

    let compactVectors = null;
    if (Array.isArray(payload.vectors) && payload.vectors.length) {
      compactVectors = payload.vectors.slice(0, 650).map((seg) => ({
        cls: safeNum(seg.cls, 0),
        weight: safeNum(seg.weight, 1),
        pts: Array.isArray(seg.pts)
          ? seg.pts.map((pt) => [
              Math.round(safeNum(pt[0], 0) * 10000) / 10000,
              Math.round(safeNum(pt[1], 0) * 10000) / 10000
            ])
          : []
      })).filter((s) => s.pts.length >= 2);
    }

    const defaultTitle = origin === 'kora' ? 'Kora' : (payload.origin || 'SPHERIUM');
    const meta = Object.assign({}, payload.meta || {});
    if (payload.biomeId) meta.biomeId = payload.biomeId;
    if (Array.isArray(payload.markers) && payload.markers.length) meta.markers = payload.markers.slice(0, 60);

    const fullPacket = {
      handoffId,
      version: 2,
      timestamp: Date.now(),
      origin,
      moduleTitle: String(payload.moduleTitle || defaultTitle),
      accentColor: String(payload.accentColor || (origin === 'kora' ? '#2DD4BF' : '#5EEAD4')),
      regionName: String(payload.regionName || payload.region || countryName || curView.regionName || formatCoordShort(lat, lon)),
      countryName,
      countryIso,
      countryRings: cRings,
      lat, lon, zoom, spanKm, planet, reliefMode,
      gridWidth: safeNum(payload.gridWidth, compactGrid ? Math.round(Math.sqrt(compactGrid.length)) : 64),
      gridHeight: safeNum(payload.gridHeight, compactGrid ? Math.round(Math.sqrt(compactGrid.length)) : 64),
      gridData: compactGrid,
      colorZones: compactZones,
      colorPalette: Array.isArray(payload.colorPalette) ? payload.colorPalette : null,
      vectors: compactVectors,
      meta
    };

    try {
      global.localStorage.setItem(HANDOFF_KEY, JSON.stringify(fullPacket));
    } catch (_) {
      try {
        fullPacket.vectors = compactVectors ? compactVectors.slice(0, 220) : null;
        global.localStorage.setItem(HANDOFF_KEY, JSON.stringify(fullPacket));
      } catch (_) {}
    }

    const lightSummary = {
      handoffId,
      origin: fullPacket.origin,
      moduleTitle: fullPacket.moduleTitle,
      accentColor: fullPacket.accentColor,
      regionName: fullPacket.regionName,
      countryName,
      countryIso,
      lat: Number(lat.toFixed(4)),
      lon: Number(lon.toFixed(4)),
      spanKm: Math.round(spanKm),
      reliefMode,
      planet
    };

    const params = new URLSearchParams();
    params.set('lat', lat.toFixed(4));
    params.set('lon', lon.toFixed(4));
    params.set('zoom', zoom.toFixed(2));
    params.set('handoff', handoffId);
    params.set('from', fullPacket.origin);
    if (countryName) params.set('country', countryName);
    if (planet === 'mars') params.set('planet', 'mars');
    params.set('lang', getLang());

    const hashStr = encodeBase64Url(lightSummary);
    const targetUrl = `${getReliefStudioBaseUrl()}?${params.toString()}${hashStr ? '#payload=' + hashStr : ''}`;
    if (isEmbeddedInShell()) {
      try {
        global.parent.postMessage({ type: 'SPHERIUM_OPEN_MODULE', slug: 'relief', url: targetUrl, from: origin }, '*');
        return;
      } catch (_) {}
    }
    global.location.href = targetUrl;
  }

  function receiveReliefHandoff() {
    let urlHandoffId = null;
    let urlCountry = '';
    let hashPacket = null;

    try {
      const params = new URLSearchParams(global.location.search);
      urlHandoffId = params.get('handoff');
      urlCountry = params.get('country') || '';
      const hash = global.location.hash || '';
      const m = hash.match(/payload=([A-Za-z0-9_-]+)/);
      if (m && m[1]) {
        hashPacket = decodeBase64Url(m[1]);
        if (!urlHandoffId && hashPacket && hashPacket.handoffId) urlHandoffId = hashPacket.handoffId;
      }
    } catch (_) {}

    if (!urlHandoffId && !hashPacket) return null;

    let stored = null;
    try {
      const raw = global.localStorage.getItem(HANDOFF_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && (!urlHandoffId || parsed.handoffId === urlHandoffId)) stored = parsed;
      }
    } catch (_) {}

    const base = stored || hashPacket;
    if (!base) return null;

    return {
      handoffId: base.handoffId || urlHandoffId || 'handoff',
      origin: String(base.origin || 'spherium'),
      moduleTitle: String(base.moduleTitle || base.origin || 'SPHERIUM'),
      accentColor: String(base.accentColor || '#5EEAD4'),
      regionName: String(base.regionName || base.countryName || urlCountry || 'Ausschnitt'),
      countryName: String(base.countryName || urlCountry || ''),
      countryIso: String(base.countryIso || ''),
      countryRings: Array.isArray(base.countryRings) ? base.countryRings : null,
      lat: clamp(safeNum(base.lat, 46.55), -85, 85),
      lon: safeNum(base.lon, 10.5),
      zoom: clamp(safeNum(base.zoom, 4.8), 1.0, 12.0),
      spanKm: clamp(safeNum(base.spanKm, 650), 12, 4500),
      planet: base.planet === 'mars' ? 'mars' : 'earth',
      reliefMode: normalizeReliefMode(base.reliefMode),
      gridWidth: safeNum(base.gridWidth, 64),
      gridHeight: safeNum(base.gridHeight, 64),
      gridData: Array.isArray(base.gridData) ? base.gridData : null,
      colorZones: Array.isArray(base.colorZones) ? base.colorZones : null,
      colorPalette: Array.isArray(base.colorPalette) ? base.colorPalette : null,
      vectors: Array.isArray(base.vectors) ? base.vectors : null,
      meta: base.meta || {}
    };
  }

  function clearReliefHandoff() {
    try { global.localStorage.removeItem(HANDOFF_KEY); } catch (_) {}
    try {
      const url = new URL(global.location.href);
      url.searchParams.delete('handoff');
      url.searchParams.delete('from');
      url.searchParams.delete('planet');
      url.searchParams.delete('country');
      if (url.hash && url.hash.includes('payload=')) url.hash = '';
      global.history.replaceState(null, '', url.toString());
    } catch (_) {}
  }

  /* ==========================================================================
   * 10. PUBLIC EXPORTS
   * ========================================================================== */
  global.SpheriumBridge = {
    // Existing Relief Studio Bridge API
    navigateHome,
    sendToRelief,
    receiveReliefHandoff,
    clearReliefHandoff,
    // New Unified Spherium Core Bridge API
    PORTAL_ROOT_URL,
    INSTRUMENTS,
    EXTERNAL_EXPERIENCES,
    FIELD_GUIDES,
    detectModule,
    getLang,
    setLang,
    getAnchor,
    setAnchor,
    clearAnchor,
    buildModuleUrl,
    prefetchModule,
    openInstrument,
    requestReturnHome,
    signalReady,
    setAmbient,
    toggleAmbient,
    setDrawerOpen,
    mountTopbar
  };
  global.SpheriumCore = global.SpheriumBridge;
})(window);
