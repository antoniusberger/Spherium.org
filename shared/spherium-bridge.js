/* ============================================================================
 * SPHERIUM · Universal Bridge to Geo-Relief Studio (shared/spherium-bridge.js)
 * Transfers viewport, data rasters (64x64), vector corridors, & color zones
 * via localStorage (same-origin) + compact URL query/hash fallback.
 * ============================================================================ */
(function (global) {
  'use strict';

  const HANDOFF_KEY = 'spherium-relief-handoff';
  const VALID_MODES = new Set(['dem', 'data', 'vectors', 'color-zones', 'hybrid']);

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function safeNum(v, fallback) {
    const n = Number(v);
    return Number.isFinite(n) ? n : fallback;
  }

  function encodeBase64Url(obj) {
    try {
      const json = JSON.stringify(obj);
      const bytes = new TextEncoder().encode(json);
      let bin = '';
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
    } catch (_) {
      return '';
    }
  }

  function decodeBase64Url(str) {
    try {
      let b64 = str.replace(/-/g, '+').replace(/_/g, '/');
      while (b64.length % 4) b64 += '=';
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return JSON.parse(new TextDecoder().decode(bytes));
    } catch (_) {
      return null;
    }
  }

  function normalizeReliefMode(mode) {
    if (!mode) return 'dem';
    if (mode === 'hybrid') return 'data';
    return VALID_MODES.has(mode) ? mode : 'dem';
  }

  function getReliefStudioBaseUrl() {
    const mod = global.SpheriumState ? global.SpheriumState.detectCurrentModule() : 'other';
    return mod === 'home' ? './geo-relief-studio/' : '../geo-relief-studio/';
  }

  /**
   * Packages the active globe viewport & data interpretation and opens Geo-Relief Studio.
   * payload = {
   *   origin, moduleTitle, accentColor, regionName,
   *   lat, lon, spanKm, zoom, reliefMode, planet,
   *   gridData, gridWidth, gridHeight,
   *   vectors, colorZones, colorPalette, meta
   * }
   */
  function sendToRelief(payload) {
    if (!payload) return;
    const S = global.SpheriumState;
    const curView = S ? S.getCurrentView() : { lat: 46.55, lon: 10.5, zoom: 4.5 };

    const lat = clamp(safeNum(payload.lat, curView.lat), -85, 85);
    const lon = safeNum(payload.lon, curView.lon);
    const zoom = clamp(safeNum(payload.zoom, curView.zoom || 4.8), 1.0, 12.0);
    const spanKm = clamp(
      safeNum(payload.spanKm, S ? S.zoomToSpanKm(zoom) : 650),
      12,
      4500
    );

    const handoffId = 'h_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
    const reliefMode = normalizeReliefMode(payload.reliefMode);
    const planet = payload.planet === 'mars' ? 'mars' : 'earth';

    // Compress gridData floats to 3 decimals to keep localStorage payload lean
    let compactGrid = null;
    if (payload.gridData && payload.gridData.length) {
      compactGrid = Array.from(payload.gridData, (v) => Math.round(clamp(safeNum(v, 0), 0, 1) * 1000) / 1000);
    }

    let compactZones = null;
    if (payload.colorZones && payload.colorZones.length) {
      compactZones = Array.from(payload.colorZones, (v) => Math.max(0, Math.min(7, Math.round(safeNum(v, 0)))));
    }

    // Cap vectors cleanly so localStorage never overflows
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

    const fullPacket = {
      handoffId,
      version: 1,
      timestamp: Date.now(),
      origin: String(payload.origin || (S ? S.detectCurrentModule() : 'spherium')),
      moduleTitle: String(payload.moduleTitle || payload.origin || 'SPHERIUM'),
      accentColor: String(payload.accentColor || '#5EEAD4'),
      regionName: String(payload.regionName || curView.regionName || (S ? S.formatCoords(lat, lon) : 'Ausschnitt')),
      lat,
      lon,
      zoom,
      spanKm,
      planet,
      reliefMode,
      gridWidth: safeNum(payload.gridWidth, compactGrid ? Math.round(Math.sqrt(compactGrid.length)) : 64),
      gridHeight: safeNum(payload.gridHeight, compactGrid ? Math.round(Math.sqrt(compactGrid.length)) : 64),
      gridData: compactGrid,
      colorZones: compactZones,
      colorPalette: Array.isArray(payload.colorPalette) ? payload.colorPalette : null,
      vectors: compactVectors,
      meta: payload.meta || {}
    };

    try {
      global.localStorage.setItem(HANDOFF_KEY, JSON.stringify(fullPacket));
    } catch (err) {
      // Fallback: strip vectors slightly if quota exceeded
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
    if (planet === 'mars') params.set('planet', 'mars');
    if (S) params.set('lang', S.getLang());

    const hashStr = encodeBase64Url(lightSummary);
    const targetUrl = `${getReliefStudioBaseUrl()}?${params.toString()}${hashStr ? '#payload=' + hashStr : ''}`;
    global.location.href = targetUrl;
  }

  /**
   * Reads and validates an incoming handoff packet in Geo-Relief Studio.
   */
  function receiveReliefHandoff() {
    let urlHandoffId = null;
    let hashPacket = null;

    try {
      const params = new URLSearchParams(global.location.search);
      urlHandoffId = params.get('handoff');
      const hash = global.location.hash || '';
      const m = hash.match(/payload=([A-Za-z0-9_-]+)/);
      if (m && m[1]) {
        hashPacket = decodeBase64Url(m[1]);
        if (!urlHandoffId && hashPacket && hashPacket.handoffId) {
          urlHandoffId = hashPacket.handoffId;
        }
      }
    } catch (_) {}

    if (!urlHandoffId && !hashPacket) return null;

    let stored = null;
    try {
      const raw = global.localStorage.getItem(HANDOFF_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && (!urlHandoffId || parsed.handoffId === urlHandoffId)) {
          stored = parsed;
        }
      }
    } catch (_) {}

    const base = stored || hashPacket;
    if (!base) return null;

    return {
      handoffId: base.handoffId || urlHandoffId || 'handoff',
      origin: String(base.origin || 'spherium'),
      moduleTitle: String(base.moduleTitle || base.origin || 'SPHERIUM'),
      accentColor: String(base.accentColor || '#5EEAD4'),
      regionName: String(base.regionName || 'Ausschnitt'),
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
    try {
      global.localStorage.removeItem(HANDOFF_KEY);
    } catch (_) {}
    try {
      const url = new URL(global.location.href);
      url.searchParams.delete('handoff');
      url.searchParams.delete('from');
      url.searchParams.delete('planet');
      if (url.hash && url.hash.includes('payload=')) url.hash = '';
      global.history.replaceState(null, '', url.toString());
    } catch (_) {}
  }

  global.SpheriumBridge = {
    sendToRelief,
    receiveReliefHandoff,
    clearReliefHandoff
  };
})(window);
