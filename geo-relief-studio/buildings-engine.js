/* ============================================================================
 * Geo-Relief Studio · buildings-engine.js
 * Overpass-API 2D-Gebäude-Loader (way/relation), deterministische Höhen-
 * Interpolation, Baugrund-Abflachung, Ear-Clipping-Triangulation &
 * wasserdichter 3D-Gebäude-Mesh-Builder (Z-Up in mm)
 * ============================================================================ */
(function (global) {
  'use strict';

  const MAX_BUILDING_EXTENT_KM = 15.0;
  const FOOT_EMBED_MM = 0.3;
  const MAX_BUILDINGS = 8000;
  const FETCH_TIMEOUT_MS = 18000;

  const OVERPASS_GROUPS = [
    [
      'https://overpass-api.de/api/interpreter',
      'https://overpass.private.coffee/api/interpreter'
    ],
    [
      'https://overpass.osm.jp/api/interpreter',
      'https://maps.mail.ru/osm/tools/overpass/api/interpreter'
    ]
  ];

  // =========================================================================
  // 1. DETERMINISTISCHE HÖHEN-INTERPOLATION AUS 2D-OSM-DATEN
  // =========================================================================
  function deterministicHash01(seed) {
    let x = (Number(seed) || 1) | 0;
    x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
    x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
    x = x ^ (x >>> 16);
    return (x >>> 0) / 4294967296;
  }

  function parseHeightMeters(raw) {
    if (raw === undefined || raw === null) return null;
    const str = String(raw).trim().toLowerCase().replace(',', '.');
    if (!str) return null;

    // Fuß / Zoll (z. B. "40 ft" oder "35'")
    const ftMatch = str.match(/^(\d+(?:\.\d+)?)\s*(?:ft|feet|')/);
    if (ftMatch) {
      const m = parseFloat(ftMatch[1]) * 0.3048;
      return Number.isFinite(m) && m > 0 ? Math.max(2.2, Math.min(600, m)) : null;
    }

    const mMatch = str.match(/^(\d+(?:\.\d+)?)\s*(?:m|meter|meters|metre|metres)?$/);
    if (mMatch) {
      const m = parseFloat(mMatch[1]);
      return Number.isFinite(m) && m > 0 ? Math.max(2.2, Math.min(600, m)) : null;
    }

    const fallback = parseFloat(str);
    if (Number.isFinite(fallback) && fallback > 0) {
      return Math.max(2.2, Math.min(600, fallback));
    }
    return null;
  }

  function estimateBuildingHeightM(tags, areaM2, seedId) {
    const t = tags || {};

    // 1. Direkte Höhenangabe in Metern
    const explicitH = parseHeightMeters(t.height || t['building:height']);
    if (explicitH !== null) return explicitH;

    // 2. Stockwerke * 3.3 m
    const rawLevels = t['building:levels'] || t.levels;
    if (rawLevels !== undefined && rawLevels !== null) {
      const levels = parseFloat(String(rawLevels).replace(',', '.'));
      if (Number.isFinite(levels) && levels > 0) {
        return Math.max(2.5, Math.min(600, levels * 3.3));
      }
    }

    // 3. Deterministische Interpolation aus Gebäudekategorie & Grundfläche
    const bType = String(t.building || 'yes').toLowerCase().trim();
    const area = Math.max(8, areaM2 || 60);
    // Normalisierter Flächenfaktor [0..1] logarithmisch zwischen 25 m² und 2500 m²
    const areaNorm = Math.max(0, Math.min(1, (Math.log10(area) - 1.4) / 2.0));

    let baseH;
    switch (bType) {
      case 'apartments':
        baseH = 11.5 + areaNorm * 9.5;
        break;
      case 'residential':
        baseH = 7.4 + areaNorm * 4.8;
        break;
      case 'house':
        baseH = 6.6 + areaNorm * 2.6;
        break;
      case 'detached':
        baseH = 6.2 + areaNorm * 2.4;
        break;
      case 'semidetached_house':
      case 'terrace':
        baseH = 7.0 + areaNorm * 2.4;
        break;
      case 'industrial':
      case 'warehouse':
        baseH = 8.2 + areaNorm * 5.8;
        break;
      case 'commercial':
        baseH = 10.5 + areaNorm * 8.0;
        break;
      case 'retail':
        baseH = 6.2 + areaNorm * 4.2;
        break;
      case 'office':
        baseH = 13.5 + areaNorm * 12.5;
        break;
      case 'church':
      case 'cathedral':
      case 'chapel':
        baseH = 16.0 + areaNorm * 10.0;
        break;
      case 'cabin':
      case 'hut':
      case 'bungalow':
        baseH = 4.0 + areaNorm * 1.6;
        break;
      case 'garage':
      case 'garages':
      case 'carport':
      case 'shed':
        baseH = 3.0 + areaNorm * 0.9;
        break;
      case 'school':
      case 'university':
      case 'hospital':
      case 'public':
      case 'civic':
      case 'hotel':
        baseH = 11.8 + areaNorm * 7.5;
        break;
      case 'barn':
      case 'farm_auxiliary':
      case 'greenhouse':
        baseH = 5.4 + areaNorm * 2.2;
        break;
      default:
        // Generische Gebäude ("yes" etc.) anhand der Grundfläche staffeln
        if (area < 45) baseH = 3.6 + (area / 45) * 1.4;
        else if (area < 180) baseH = 6.4 + ((area - 45) / 135) * 2.8;
        else if (area < 550) baseH = 9.4 + ((area - 180) / 370) * 4.2;
        else baseH = 13.6 + areaNorm * 6.5;
        break;
    }

    // Leichter deterministischer Seed-Jitter (±13 %), damit Nachbarhäuser natürlich variieren
    const jitter = (deterministicHash01(seedId) * 2 - 1) * 0.13;
    return Math.max(2.5, Math.min(250, baseH * (1 + jitter)));
  }

  // =========================================================================
  // 2. POLYGON-BEREINIGUNG & RELATION-RING-STITCHING
  // =========================================================================
  function cleanLonLatRing(rawCoords) {
    if (!rawCoords || rawCoords.length < 3) return null;
    const pts = [];
    for (let i = 0; i < rawCoords.length; i++) {
      const p = rawCoords[i];
      const lon = Array.isArray(p) ? p[0] : p.lon;
      const lat = Array.isArray(p) ? p[1] : p.lat;
      if (!Number.isFinite(lon) || !Number.isFinite(lat)) continue;
      if (pts.length > 0) {
        const prev = pts[pts.length - 1];
        if (Math.abs(lon - prev[0]) < 1e-7 && Math.abs(lat - prev[1]) < 1e-7) continue;
      }
      pts.push([lon, lat]);
    }
    if (pts.length >= 2) {
      const first = pts[0];
      const last = pts[pts.length - 1];
      if (Math.abs(first[0] - last[0]) < 1e-7 && Math.abs(first[1] - last[1]) < 1e-7) {
        pts.pop();
      }
    }
    return pts.length >= 3 ? pts : null;
  }

  function stitchRelationOuterRings(members) {
    if (!members || members.length === 0) return [];
    const segs = [];
    for (const m of members) {
      if (m.type !== 'way' || !m.geometry || m.geometry.length < 2) continue;
      if (m.role && m.role !== 'outer') continue;
      segs.push(m.geometry.map((pt) => [pt.lon, pt.lat]));
    }
    if (segs.length === 0) return [];

    const rings = [];
    const used = new Uint8Array(segs.length);
    const samePt = (a, b) => Math.abs(a[0] - b[0]) < 1e-6 && Math.abs(a[1] - b[1]) < 1e-6;

    for (let i = 0; i < segs.length; i++) {
      if (used[i]) continue;
      used[i] = 1;
      const chain = segs[i].slice();

      let progress = true;
      while (progress && !samePt(chain[0], chain[chain.length - 1])) {
        progress = false;
        const tail = chain[chain.length - 1];
        for (let j = 0; j < segs.length; j++) {
          if (used[j]) continue;
          const s = segs[j];
          if (samePt(tail, s[0])) {
            for (let k = 1; k < s.length; k++) chain.push(s[k]);
            used[j] = 1;
            progress = true;
            break;
          } else if (samePt(tail, s[s.length - 1])) {
            for (let k = s.length - 2; k >= 0; k--) chain.push(s[k]);
            used[j] = 1;
            progress = true;
            break;
          }
        }
      }

      const cleaned = cleanLonLatRing(chain);
      if (cleaned) rings.push(cleaned);
    }
    return rings;
  }

  function computeRingStatsMeters(ring) {
    let sumLon = 0, sumLat = 0;
    for (let i = 0; i < ring.length; i++) {
      sumLon += ring[i][0];
      sumLat += ring[i][1];
    }
    const cLon = sumLon / ring.length;
    const cLat = sumLat / ring.length;
    const mPerDegLat = 111320;
    const mPerDegLon = 111320 * Math.max(0.05, Math.cos(cLat * Math.PI / 180));

    let area2 = 0;
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i];
      const b = ring[(i + 1) % ring.length];
      const ax = (a[0] - cLon) * mPerDegLon;
      const ay = (a[1] - cLat) * mPerDegLat;
      const bx = (b[0] - cLon) * mPerDegLon;
      const by = (b[1] - cLat) * mPerDegLat;
      area2 += ax * by - bx * ay;
    }

    return {
      cLon,
      cLat,
      areaM2: Math.abs(area2) * 0.5
    };
  }

  // =========================================================================
  // 3. OVERPASS-API-LOADER MIT TIMEOUT & FALLBACK-ENDPOINTS
  // =========================================================================
  function getBuildingsCacheKey(bounds) {
    return [
      bounds.south.toFixed(4),
      bounds.west.toFixed(4),
      bounds.north.toFixed(4),
      bounds.east.toFixed(4)
    ].join(',');
  }

  async function fetchFromOverpassEndpoint(endpoint, query, timeoutMs) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          Accept: 'application/json'
        },
        body: 'data=' + encodeURIComponent(query),
        signal: controller.signal
      });
      if (!resp.ok) {
        throw new Error(`HTTP ${resp.status}`);
      }
      return await resp.json();
    } finally {
      clearTimeout(timer);
    }
  }

  async function fetchOsmBuildings(bounds, cache, onProgress) {
    const cacheKey = getBuildingsCacheKey(bounds);
    if (cache && cache.has(cacheKey)) {
      return { buildings: cache.get(cacheKey), cached: true, error: null };
    }

    const s = bounds.south.toFixed(6);
    const w = bounds.west.toFixed(6);
    const n = bounds.north.toFixed(6);
    const e = bounds.east.toFixed(6);

    // Bei größeren Flächen (> 4 km) nur way["building"] abfragen (5-10x schneller & weniger 429/Timeouts)
    const midLat = (bounds.north + bounds.south) * 0.5;
    const approxWKm = (bounds.east - bounds.west) * 111.32 * Math.max(0.1, Math.cos(midLat * Math.PI / 180));
    const approxHKm = (bounds.north - bounds.south) * 111.32;
    const includeRelations = Math.max(approxWKm, approxHKm) <= 4.0;

    const query =
      `[out:json][timeout:16];` +
      `(` +
      `way["building"](${s},${w},${n},${e});` +
      (includeRelations ? `relation["building"](${s},${w},${n},${e});` : '') +
      `);` +
      `out geom qt;`;

    let json = null;
    let lastErr = null;

    // Paralleles Racing von je 2 unabhängigen Overpass-Mirrors -> der schnellste gewinnt sofort!
    for (let gIdx = 0; gIdx < OVERPASS_GROUPS.length; gIdx++) {
      const group = OVERPASS_GROUPS[gIdx];
      if (typeof onProgress === 'function') {
        onProgress({ endpointIndex: gIdx, endpointCount: OVERPASS_GROUPS.length, endpoint: group[0] });
      }
      try {
        json = await Promise.any(
          group.map(async (ep) => {
            const res = await fetchFromOverpassEndpoint(ep, query, FETCH_TIMEOUT_MS);
            if (!res || !Array.isArray(res.elements)) throw new Error('Invalid Overpass payload');
            return res;
          })
        );
        if (json) break;
      } catch (err) {
        lastErr = err;
        json = null;
      }
    }

    if (!json || !Array.isArray(json.elements)) {
      return { buildings: null, cached: false, error: lastErr || new Error('Overpass unreachable') };
    }

    const buildings = [];
    for (const el of json.elements) {
      if (buildings.length >= MAX_BUILDINGS) break;
      const tags = el.tags || {};
      if (!tags.building || tags.building === 'no') continue;

      let rings = [];
      if (el.type === 'way' && el.geometry) {
        const cleaned = cleanLonLatRing(el.geometry);
        if (cleaned) rings.push(cleaned);
      } else if (el.type === 'relation' && el.members) {
        rings = stitchRelationOuterRings(el.members);
      }

      for (let rIdx = 0; rIdx < rings.length; rIdx++) {
        if (buildings.length >= MAX_BUILDINGS) break;
        const ring = rings[rIdx];
        const stats = computeRingStatsMeters(ring);
        if (stats.areaM2 < 4.0) continue;

        const seed = (el.id || 1) + rIdx * 9973;
        const heightM = estimateBuildingHeightM(tags, stats.areaM2, seed);

        buildings.push({
          id: el.id,
          ring,
          cLon: stats.cLon,
          cLat: stats.cLat,
          areaM2: stats.areaM2,
          heightM,
          type: String(tags.building || 'yes')
        });
      }
    }

    if (cache) cache.set(cacheKey, buildings);
    return { buildings, cached: false, error: null };
  }

  // =========================================================================
  // 4. OPTIONALES ABFLACHEN DES BAUGRUNDS IM HÖHENFELD
  // =========================================================================
  function flattenTerrainUnderBuildings(working, nx, ny, bounds, buildings, landMask) {
    if (!buildings || buildings.length === 0) return;

    const dLon = bounds.east - bounds.west;
    const dLat = bounds.north - bounds.south;
    if (dLon <= 0 || dLat <= 0) return;

    const maxC = nx - 1;
    const maxR = ny - 1;

    for (let bIdx = 0; bIdx < buildings.length; bIdx++) {
      const b = buildings[bIdx];
      const ring = b.ring;
      let minC = Infinity, maxC_b = -Infinity, minR = Infinity, maxR_b = -Infinity;

      for (let i = 0; i < ring.length; i++) {
        const cF = ((ring[i][0] - bounds.west) / dLon) * maxC;
        const rF = ((bounds.north - ring[i][1]) / dLat) * maxR;
        if (cF < minC) minC = cF;
        if (cF > maxC_b) maxC_b = cF;
        if (rF < minR) minR = rF;
        if (rF > maxR_b) maxR_b = rF;
      }

      const c0 = Math.max(0, Math.floor(minC));
      const c1 = Math.min(maxC, Math.ceil(maxC_b));
      const r0 = Math.max(0, Math.floor(minR));
      const r1 = Math.min(maxR, Math.ceil(maxR_b));

      if (c1 < c0 || r1 < r0) continue;

      let sumH = 0;
      let cnt = 0;
      for (let r = r0; r <= r1; r++) {
        const off = r * nx;
        for (let c = c0; c <= c1; c++) {
          const idx = off + c;
          if (landMask && landMask[idx] === 0) continue;
          sumH += working[idx];
          cnt++;
        }
      }

      if (cnt < 2) continue;
      const targetH = sumH / cnt;

      for (let r = r0; r <= r1; r++) {
        const off = r * nx;
        for (let c = c0; c <= c1; c++) {
          const idx = off + c;
          if (landMask && landMask[idx] === 0) continue;
          const insideCore = (c >= minC && c <= maxC_b && r >= minR && r <= maxR_b);
          const blend = insideCore ? 0.70 : 0.32;
          working[idx] = working[idx] * (1 - blend) + targetH * blend;
        }
      }
    }
  }

  // =========================================================================
  // 5. 2D EAR-CLIPPING TRIANGULATION (OHNE EXTERNE ABHÄNGIGKEITEN)
  // =========================================================================
  function signedArea2D(pts) {
    let a = 0;
    for (let i = 0, n = pts.length; i < n; i++) {
      const p = pts[i];
      const q = pts[(i + 1) % n];
      a += p[0] * q[1] - q[0] * p[1];
    }
    return a * 0.5;
  }

  function pointInTriangle2D(px, py, ax, ay, bx, by, cx, cy) {
    const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
    const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
    const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
    const hasNeg = (d1 < -1e-9) || (d2 < -1e-9) || (d3 < -1e-9);
    const hasPos = (d1 > 1e-9) || (d2 > 1e-9) || (d3 > 1e-9);
    return !(hasNeg && hasPos);
  }

  function triangulateCCWPolygon(pts) {
    const n = pts.length;
    if (n < 3) return [];
    if (n === 3) return [0, 1, 2];

    const indices = [];
    for (let i = 0; i < n; i++) indices.push(i);

    const tris = [];
    let guard = n * n + 16;

    while (indices.length > 3 && guard-- > 0) {
      let earFound = false;
      const m = indices.length;

      for (let i = 0; i < m; i++) {
        const iPrev = indices[(i - 1 + m) % m];
        const iCurr = indices[i];
        const iNext = indices[(i + 1) % m];

        const ax = pts[iPrev][0], ay = pts[iPrev][1];
        const bx = pts[iCurr][0], by = pts[iCurr][1];
        const cx = pts[iNext][0], cy = pts[iNext][1];

        // Konvexe Ecke (CCW) prüfen
        const cross = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
        if (cross <= 1e-9) continue;

        let containsOther = false;
        for (let j = 0; j < m; j++) {
          const idx = indices[j];
          if (idx === iPrev || idx === iCurr || idx === iNext) continue;
          if (pointInTriangle2D(pts[idx][0], pts[idx][1], ax, ay, bx, by, cx, cy)) {
            containsOther = true;
            break;
          }
        }

        if (!containsOther) {
          tris.push(iPrev, iCurr, iNext);
          indices.splice(i, 1);
          earFound = true;
          break;
        }
      }

      if (!earFound) {
        // Fallback bei leicht selbstschneidenden OSM-Geometrien: Fächer-Dreieck abspalten
        tris.push(indices[0], indices[1], indices[2]);
        indices.splice(1, 1);
      }
    }

    if (indices.length === 3) {
      tris.push(indices[0], indices[1], indices[2]);
    }
    return tris;
  }

  // =========================================================================
  // 6. WASSERDICHTES 3D-GEBÄUDE-MESH (Z-UP IN MM, BILINEARE GELÄNDEANBINDUNG)
  // =========================================================================
  function sampleZMmBilinear(md, colF, rowF) {
    const maxC = md.nx - 1;
    const maxR = md.ny - 1;
    const c = Math.max(0, Math.min(maxC, colF));
    const r = Math.max(0, Math.min(maxR, rowF));
    const c0 = Math.floor(c);
    const r0 = Math.floor(r);
    const c1 = Math.min(maxC, c0 + 1);
    const r1 = Math.min(maxR, r0 + 1);
    const fc = c - c0;
    const fr = r - r0;

    const z = md.zMm;
    const row0 = r0 * md.nx;
    const row1 = r1 * md.nx;
    const top = z[row0 + c0] + (z[row0 + c1] - z[row0 + c0]) * fc;
    const bot = z[row1 + c0] + (z[row1 + c1] - z[row1 + c0]) * fc;
    return top + (bot - top) * fr;
  }

  function buildBuildingGeometryData(md, bounds, buildings, zExag) {
    if (!md || !bounds || !buildings || buildings.length === 0) return null;

    const dLon = bounds.east - bounds.west;
    const dLat = bounds.north - bounds.south;
    if (dLon <= 0 || dLat <= 0) return null;

    const { nx, ny, cw, ch, cellActive, landVertMask, effectiveSeaCut, minRow, minCol, depthMm, dxMm, dyMm, metersPerMm } = md;
    const maxC = nx - 1;
    const maxR = ny - 1;

    const vertsArr = [];   // Z-up mm: [x, y, z, ...]
    const indicesArr = []; // Dreiecks-Indizes
    let placedCount = 0;
    let maxRoofZMm = md.maxTotalHeightMm;

    for (let bIdx = 0; bIdx < buildings.length; bIdx++) {
      const b = buildings[bIdx];
      const cColF = ((b.cLon - bounds.west) / dLon) * maxC;
      const cRowF = ((bounds.north - b.cLat) / dLat) * maxR;

      if (cColF < 0 || cColF > cw || cRowF < 0 || cRowF > ch) continue;

      const cellC = Math.min(cw - 1, Math.max(0, Math.floor(cColF)));
      const cellR = Math.min(ch - 1, Math.max(0, Math.floor(cRowF)));
      if (!cellActive[cellR * cw + cellC]) continue;

      if (effectiveSeaCut && landVertMask) {
        const nearestIdx = Math.round(cRowF) * nx + Math.round(cColF);
        if (landVertMask[nearestIdx] === 0) continue;
      }

      // 2D-Grundriss in Exporter-Millimeter (x, y) projizieren & Gelände-Z an Ecken sampeln
      const pts2d = [];
      let minFootZ = Infinity;
      let maxFootZ = -Infinity;
      let outOfBounds = false;

      for (let i = 0; i < b.ring.length; i++) {
        const colF = ((b.ring[i][0] - bounds.west) / dLon) * maxC;
        const rowF = ((bounds.north - b.ring[i][1]) / dLat) * maxR;
        if (colF < -0.5 || colF > cw + 0.5 || rowF < -0.5 || rowF > ch + 0.5) {
          outOfBounds = true;
          break;
        }
        const ex = (colF - minCol) * dxMm;
        const ey = depthMm - (rowF - minRow) * dyMm;

        if (pts2d.length > 0) {
          const prev = pts2d[pts2d.length - 1];
          if (Math.hypot(ex - prev[0], ey - prev[1]) < 0.02) continue;
        }
        pts2d.push([ex, ey]);

        const gz = sampleZMmBilinear(md, colF, rowF);
        if (gz < minFootZ) minFootZ = gz;
        if (gz > maxFootZ) maxFootZ = gz;
      }

      if (outOfBounds || pts2d.length < 3) continue;

      // Schließendes Duplikat entfernen
      if (Math.hypot(pts2d[0][0] - pts2d[pts2d.length - 1][0], pts2d[0][1] - pts2d[pts2d.length - 1][1]) < 0.02) {
        pts2d.pop();
      }
      if (pts2d.length < 3) continue;

      let area2d = signedArea2D(pts2d);
      if (Math.abs(area2d) < 0.0015) continue;

      // CCW-Winding für saubere Normalen sicherstellen
      if (area2d < 0) {
        pts2d.reverse();
      }

      const roofTris = triangulateCCWPolygon(pts2d);
      if (roofTris.length < 3) continue;

      const centroidZMm = sampleZMmBilinear(md, cColF, cRowF);
      // Leicht angehobene Mindesthöhe (0.45 mm), damit Gebäude auf 0.4-mm-Düsen gut druckbar bleiben
      const buildingHeightMm = Math.max(0.45, (b.heightM / metersPerMm) * zExag * 1.25);

      // 0.3 mm Fuß-Einbindung in den Sockel/Boden (mindestens Z = 0.05 mm über Bodenplatte)
      const botZ = Math.max(0.05, minFootZ - FOOT_EMBED_MM);
      const topZ = Math.max(maxFootZ + 0.35, centroidZMm + buildingHeightMm);
      if (topZ > maxRoofZMm) maxRoofZMm = topZ;

      const nPts = pts2d.length;
      const baseVertIdx = vertsArr.length / 3;

      // Top-Vertices [baseVertIdx .. baseVertIdx + nPts - 1]
      for (let i = 0; i < nPts; i++) {
        vertsArr.push(pts2d[i][0], pts2d[i][1], topZ);
      }
      // Bottom-Vertices [baseVertIdx + nPts .. baseVertIdx + 2*nPts - 1]
      for (let i = 0; i < nPts; i++) {
        vertsArr.push(pts2d[i][0], pts2d[i][1], botZ);
      }

      // Dach (+Z)
      for (let i = 0; i < roofTris.length; i += 3) {
        indicesArr.push(
          baseVertIdx + roofTris[i],
          baseVertIdx + roofTris[i + 1],
          baseVertIdx + roofTris[i + 2]
        );
      }

      // Boden (-Z, umgekehrtes Winding für wasserdichtes Manifold)
      for (let i = 0; i < roofTris.length; i += 3) {
        indicesArr.push(
          baseVertIdx + nPts + roofTris[i],
          baseVertIdx + nPts + roofTris[i + 2],
          baseVertIdx + nPts + roofTris[i + 1]
        );
      }

      // Fassaden-Seitenwände (nach außen gerichtet)
      for (let i = 0; i < nPts; i++) {
        const j = (i + 1) % nPts;
        const ti = baseVertIdx + i;
        const tj = baseVertIdx + j;
        const bi = baseVertIdx + nPts + i;
        const bj = baseVertIdx + nPts + j;
        indicesArr.push(bi, bj, tj);
        indicesArr.push(bi, tj, ti);
      }

      placedCount++;
    }

    if (placedCount === 0 || indicesArr.length === 0) return null;

    return {
      verts: new Float32Array(vertsArr),
      indices: new Uint32Array(indicesArr),
      buildingCount: placedCount,
      triCount: indicesArr.length / 3,
      maxRoofZMm
    };
  }

  global.GeoBuildings = {
    MAX_BUILDING_EXTENT_KM,
    FOOT_EMBED_MM,
    estimateBuildingHeightM,
    fetchOsmBuildings,
    flattenTerrainUnderBuildings,
    buildBuildingGeometryData
  };
})(window);
