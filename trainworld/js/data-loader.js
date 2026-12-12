/**
 * SPHERIUM / Euro-Rail Relief — Resilient Binary Decoder (TWRL v1 & TWGR v1)
 * Decodes Int16-delta-quantized railway tracks (with per-track metadata for clicking)
 * and routing graph with fetch timeouts & fallbacks.
 */
window.TrainWorld = window.TrainWorld || {};

(function (TW) {
  const EARTH_R = 6371.0088;

  function haversineKm(lon1, lat1, lon2, lat2) {
    const r1 = lat1 * Math.PI / 180;
    const r2 = lat2 * Math.PI / 180;
    const dLat = r2 - r1;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat * 0.5) ** 2 + Math.cos(r1) * Math.cos(r2) * Math.sin(dLon * 0.5) ** 2;
    return 2 * EARTH_R * Math.asin(Math.min(1, Math.sqrt(a)));
  }

  async function fetchWithTimeout(url, timeoutMs = 15000) {
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
    try {
      const res = await fetch(url, ctrl ? { signal: ctrl.signal } : undefined);
      if (!res.ok) throw new Error(`HTTP ${res.status} (${url})`);
      return res;
    } catch (err) {
      if (err && err.name === 'AbortError') {
        throw new Error(`Timeout (${url})`);
      }
      throw err;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  TW.loadAllData = async function (onProgress) {
    onProgress && onProgress(15, 'Lade Länderdaten & Bahnhöfe…');
    const metaRes = await fetchWithTimeout('data/world_meta.json', 15000);
    const meta = await metaRes.json();

    onProgress && onProgress(42, 'Lade komprimiertes Schienennetz (TWRL)…');
    const railRes = await fetchWithTimeout('data/world_rail.bin', 20000);
    const railBuf = await railRes.arrayBuffer();
    const tracks = decodeTracks(railBuf);

    onProgress && onProgress(72, 'Lade Routing-Graph (TWGR)…');
    let graph = { nodeCount: 0, edgeCount: 0, nodeLon: new Float32Array(0), nodeLat: new Float32Array(0), adj: [] };
    try {
      const graphRes = await fetchWithTimeout('data/world_graph.bin', 20000);
      const graphBuf = await graphRes.arrayBuffer();
      graph = decodeGraph(graphBuf);
    } catch (err) {
      console.warn('Routing-Graph Fallback:', err);
    }

    onProgress && onProgress(90, 'Erzeuge 2K-Höhenrelief & 3D-Gleisbänder…');
    return { meta, tracks, graph };
  };

  function decodeTracks(buffer) {
    const dv = new DataView(buffer);
    const magic = String.fromCharCode(dv.getUint8(0), dv.getUint8(1), dv.getUint8(2), dv.getUint8(3));
    if (magic !== 'TWRL') throw new Error('Invalid TWRL: ' + magic);

    const version = dv.getUint16(4, true);
    const trackCount = dv.getUint32(6, true);
    const totalPoints = dv.getUint32(10, true);
    const scale = dv.getFloat32(14, true);
    const invScale = 1.0 / scale;

    const byClass = [[], [], [], []];
    const trackList = [];
    let offset = 18;
    let id = 0;

    while (offset < buffer.byteLength) {
      const cls = dv.getUint8(offset);
      const ptCount = dv.getUint16(offset + 1, true);
      let qlon = dv.getInt32(offset + 3, true);
      let qlat = dv.getInt32(offset + 7, true);
      offset += 11;

      const cIdx = cls < 4 ? cls : 1;
      const bucket = byClass[cIdx];
      let prevLon = qlon * invScale;
      let prevLat = qlat * invScale;

      const pts = [[prevLon, prevLat]];
      let minLon = prevLon, maxLon = prevLon;
      let minLat = prevLat, maxLat = prevLat;
      let lenKm = 0;

      for (let i = 1; i < ptCount; i++) {
        const dlon = dv.getInt16(offset, true);
        const dlat = dv.getInt16(offset + 2, true);
        offset += 4;
        qlon += dlon;
        qlat += dlat;
        const lon = qlon * invScale;
        const lat = qlat * invScale;

        if (Math.abs(lon - prevLon) < 120) {
          bucket.push(prevLon, prevLat, lon, lat);
          lenKm += haversineKm(prevLon, prevLat, lon, lat);
        }
        pts.push([lon, lat]);
        if (lon < minLon) minLon = lon;
        if (lon > maxLon) maxLon = lon;
        if (lat < minLat) minLat = lat;
        if (lat > maxLat) maxLat = lat;

        prevLon = lon;
        prevLat = lat;
      }

      trackList.push({
        id: id++,
        cls: cIdx,
        pts,
        lenKm,
        bbox: [minLon, minLat, maxLon, maxLat]
      });
    }

    return { version, trackCount, totalPoints, byClass, trackList };
  }

  function decodeGraph(buffer) {
    const dv = new DataView(buffer);
    const magic = String.fromCharCode(dv.getUint8(0), dv.getUint8(1), dv.getUint8(2), dv.getUint8(3));
    if (magic !== 'TWGR') throw new Error('Invalid TWGR: ' + magic);

    const nodeCount = dv.getUint32(4, true);
    const edgeCount = dv.getUint32(8, true);
    const scale = dv.getFloat32(12, true);
    const invScale = 1.0 / scale;

    const nodeLon = new Float32Array(nodeCount);
    const nodeLat = new Float32Array(nodeCount);
    let offset = 16;

    for (let i = 0; i < nodeCount; i++) {
      nodeLon[i] = dv.getInt32(offset, true) * invScale;
      nodeLat[i] = dv.getInt32(offset + 4, true) * invScale;
      offset += 8;
    }

    const adj = new Array(nodeCount);
    for (let i = 0; i < nodeCount; i++) adj[i] = [];

    for (let i = 0; i < edgeCount; i++) {
      const u = dv.getUint32(offset, true);
      const v = dv.getUint32(offset + 4, true);
      const distKm = dv.getUint16(offset + 8, true) * 0.1;
      const flags = dv.getUint8(offset + 10);
      offset += 11;

      const cls = flags & 0x3;
      const est = (flags >> 2) & 0x1;
      adj[u].push({ to: v, dist: distKm, cls, est });
      adj[v].push({ to: u, dist: distKm, cls, est });
    }

    return { nodeCount, edgeCount, nodeLon, nodeLat, adj };
  }
})(window.TrainWorld);
