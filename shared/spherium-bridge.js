/* ============================================================================
 * SPHERIUM · Universal Bridge to Relief Studio (shared/spherium-bridge.js)
 * Transfers viewport, country borders (countryName / countryRings), 64x64
 * data rasters, vector corridors, & color zones to ./relief/
 * ============================================================================ */
(function (global) {
  'use strict';

  const HANDOFF_KEY = 'spherium-relief-handoff';
  const VALID_MODES = new Set(['dem', 'data', 'vectors', 'color-zones', 'hybrid']);

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function safeNum(v, fallback) { const n = Number(v); return Number.isFinite(n) ? n : fallback; }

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
    const mod = global.SpheriumState ? global.SpheriumState.detectCurrentModule() : 'other';
    return mod === 'home' ? './relief/' : '../relief/';
  }

  function compactRings(rings) {
    if (!Array.isArray(rings) || !rings.length) return null;
    // Keep up to 24 largest polygon rings with rounded coordinates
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
    if (global.SpheriumState && typeof global.SpheriumState.navigateTo === 'function') {
      global.SpheriumState.navigateTo('home');
      return;
    }
    const mod = global.SpheriumState ? global.SpheriumState.detectCurrentModule() : 'other';
    global.location.href = mod === 'home' ? './index.html' : '../index.html';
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
    const origin = String(payload.origin || (S ? S.detectCurrentModule() : 'spherium'));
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

    const defaultMode = (origin === 'kora' && compactGrid && compactGrid.length >= 4)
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
      regionName: String(payload.regionName || payload.region || countryName || curView.regionName || (S ? S.formatCoords(lat, lon) : 'Ausschnitt')),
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
    if (S) params.set('lang', S.getLang());

    const hashStr = encodeBase64Url(lightSummary);
    global.location.href = `${getReliefStudioBaseUrl()}?${params.toString()}${hashStr ? '#payload=' + hashStr : ''}`;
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

  global.SpheriumBridge = { navigateHome, sendToRelief, receiveReliefHandoff, clearReliefHandoff };
})(window);
