/* ============================================================================
 * Geo-Relief Studio · terrain-engine.js
 * Web-Mercator-Mathematik, AWS Terrarium Decoder, GeoJSON-Polygon-Masking,
 * 2D-Distanztransformation (Insel-Smart-Sockel) & Clay-Farbalgorithmus
 * ============================================================================ */
(function (global) {
  'use strict';

  const EARTH_RADIUS_KM = 6371.0088;
  const DEG2RAD = Math.PI / 180;
  const RAD2DEG = 180 / Math.PI;
  const MAX_LAT = 85.05112878;

  const ASPECT_RATIOS = {
    free: null,
    '3:2': 3 / 2,
    '4:3': 4 / 3,
    '5:4': 5 / 4,
    '1:1': 1
  };

  // Kuratierte Paletten (gleichzeitig benannte <basematerials> für den .3MF-Export)
  const MATERIAL_PALETTES = {
    pla: [
      { name: 'Matte_PLA_White', hex: '#F8F7F4' }
    ],
    clay: [
      { name: 'Clay_Deep_Ocean',     hex: '#5D809C' }, // 0: Tiefes Meer
      { name: 'Clay_Coast_Water',    hex: '#7BA0B8' }, // 1: Flachwasser / Küstenpuffer
      { name: 'Clay_Coastal_Sand',   hex: '#D2C8B4' }, // 2: Küstenlinie / Sand
      { name: 'Clay_Lowland_Sage',   hex: '#94A685' }, // 3: Tiefland-Salbei
      { name: 'Clay_Valley_Moss',    hex: '#7A8E6F' }, // 4: Wald / Moos
      { name: 'Clay_Terracotta',     hex: '#B79776' }, // 5: Steilhänge (warmer Ton)
      { name: 'Clay_Warm_Ochre',     hex: '#C4AE8E' }, // 6: Mittelgebirge-Ocker
      { name: 'Clay_Slate_Rock',     hex: '#8B857C' }, // 7: Schiefer / Felswand
      { name: 'Clay_Alpine_Granite', hex: '#ACA8A0' }, // 8: Alpingranit
      { name: 'Clay_High_Stone',     hex: '#C9C6BE' }, // 9: Hochgebirgskalk
      { name: 'Clay_Peak_Snow',      hex: '#F3F1EC' }, // 10: Gipfelschnee
      { name: 'Clay_Plinth_Side',    hex: '#E4E0D8' }, // 11: Sockelrand
      { name: 'Clay_Buildings',      hex: '#EFECE5' }  // 12: 3D-Gebäude (Architektur-Ton)
    ],
    nordic: [
      { name: 'Nordic_Fjord_Blue',   hex: '#546A7B' },
      { name: 'Nordic_Ice_Coast',    hex: '#768B9B' },
      { name: 'Nordic_Shore_Sand',   hex: '#CCC6B9' },
      { name: 'Nordic_Tundra',       hex: '#A7AB9B' },
      { name: 'Nordic_Pine',         hex: '#858E7F' },
      { name: 'Nordic_Earth',        hex: '#A99C8B' },
      { name: 'Nordic_Limestone',    hex: '#BEB8AD' },
      { name: 'Nordic_Basalt',       hex: '#77797C' },
      { name: 'Nordic_Granite',      hex: '#9FA1A3' },
      { name: 'Nordic_Frost',        hex: '#D5D6D4' },
      { name: 'Nordic_Glacier',      hex: '#F5F6F5' },
      { name: 'Nordic_Plinth',       hex: '#DFDDD7' },
      { name: 'Nordic_Buildings',    hex: '#E9EAE8' }
    ]
  };

  // Kompakte 5-Slot-Paletten für Multi-Color-Slicer (weniger Filamentwechsel)
  const MATERIAL_PALETTES_5SLOT = {
    pla: [
      { name: 'Matte_PLA_White', hex: '#F8F7F4' }
    ],
    clay: [
      { name: 'Slot1_Water',          hex: '#678CA8' }, // 0: Wasser
      { name: 'Slot2_Coast_Sand',     hex: '#D4C9B3' }, // 1: Küste / Sand / Sockel
      { name: 'Slot3_Vegetation_Clay',hex: '#8FA07E' }, // 2: Vegetation / Ton
      { name: 'Slot4_Rock',           hex: '#99938B' }, // 3: Fels
      { name: 'Slot5_Snow_Buildings', hex: '#F1EFE9' }  // 4: Schnee / Gebäude
    ],
    nordic: [
      { name: 'Slot1_Water',          hex: '#5C7486' },
      { name: 'Slot2_Coast_Sand',     hex: '#CEC8BC' },
      { name: 'Slot3_Vegetation_Clay',hex: '#929B8B' },
      { name: 'Slot4_Rock',           hex: '#888A8E' },
      { name: 'Slot5_Snow_Buildings', hex: '#F2F3F1' }
    ]
  };

  function hexToRgb01(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }

  const PALETTE_RGB = {};
  for (const [key, list] of Object.entries(MATERIAL_PALETTES)) {
    PALETTE_RGB[key] = list.map((m) => hexToRgb01(m.hex));
  }

  const PALETTE_RGB_5SLOT = {};
  for (const [key, list] of Object.entries(MATERIAL_PALETTES_5SLOT)) {
    PALETTE_RGB_5SLOT[key] = list.map((m) => hexToRgb01(m.hex));
  }

  function getActivePalette(shadeMode, filamentMode, includeBuildings = false) {
    if (shadeMode === 'pla') return MATERIAL_PALETTES.pla;
    if (filamentMode === 'slots5') {
      return MATERIAL_PALETTES_5SLOT[shadeMode] || MATERIAL_PALETTES_5SLOT.clay;
    }
    const base = MATERIAL_PALETTES[shadeMode] || MATERIAL_PALETTES.clay;
    return includeBuildings ? base : base.slice(0, 12);
  }

  function getPlinthMatIdx(shadeMode, filamentMode) {
    if (shadeMode === 'pla') return 0;
    return filamentMode === 'slots5' ? 1 : 11;
  }

  function getBuildingMatIdx(shadeMode, filamentMode) {
    if (shadeMode === 'pla') return 0;
    return filamentMode === 'slots5' ? 4 : 12;
  }

  // =========================================================================
  // 1. WEB-MERCATOR & GEOGRAFIE-MATHEMATIK
  // =========================================================================
  function clampLat(lat) {
    return Math.max(-MAX_LAT, Math.min(MAX_LAT, lat));
  }

  function lonToNormX(lon) {
    return (lon + 180) / 360;
  }

  function latToNormY(lat) {
    const rad = clampLat(lat) * DEG2RAD;
    return (1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2;
  }

  function computeGeoMetrics(bounds) {
    const midLat = (bounds.north + bounds.south) * 0.5;
    const cosLat = Math.max(0.05, Math.cos(midLat * DEG2RAD));
    const dLat = Math.max(0.0005, bounds.north - bounds.south);
    const dLon = Math.max(0.0005, bounds.east - bounds.west);

    const heightKm = dLat * DEG2RAD * EARTH_RADIUS_KM;
    const widthKm = dLon * DEG2RAD * EARTH_RADIUS_KM * cosLat;
    const aspect = widthKm / heightKm;

    return {
      midLat,
      midLon: (bounds.west + bounds.east) * 0.5,
      cosLat,
      widthKm,
      heightKm,
      aspect
    };
  }

  function buildBoundsFromCenter(lat, lon, widthKm, aspectVal) {
    const clampedLat = clampLat(lat);
    const cosLat = Math.max(0.08, Math.cos(clampedLat * DEG2RAD));
    const heightKm = widthKm / (aspectVal || 1.5);

    const dLat = (heightKm / EARTH_RADIUS_KM) * RAD2DEG;
    const dLon = (widthKm / (EARTH_RADIUS_KM * cosLat)) * RAD2DEG;

    return {
      north: clampLat(clampedLat + dLat * 0.5),
      south: clampLat(clampedLat - dLat * 0.5),
      west: Math.max(-179.9, lon - dLon * 0.5),
      east: Math.min(179.9, lon + dLon * 0.5)
    };
  }

  function computeOptimalTileGrid(bounds) {
    // Höchstes Zoomlevel zwischen Z2 und Z14 mit maximal 16 Kacheln (funktioniert auch für Grönland, Kanada, Russland & Antarktis)
    let chosen = null;
    for (let z = 14; z >= 2; z--) {
      const n = 1 << z;
      const txMin = Math.max(0, Math.min(n - 1, Math.floor(lonToNormX(bounds.west) * n)));
      const txMax = Math.max(0, Math.min(n - 1, Math.floor(lonToNormX(bounds.east) * n)));
      const tyMin = Math.max(0, Math.min(n - 1, Math.floor(latToNormY(bounds.north) * n)));
      const tyMax = Math.max(0, Math.min(n - 1, Math.floor(latToNormY(bounds.south) * n)));
      const cols = txMax - txMin + 1;
      const rows = tyMax - tyMin + 1;
      const count = cols * rows;
      chosen = { z, txMin, txMax, tyMin, tyMax, cols, rows, count };
      if (count <= 16) return chosen;
    }
    return chosen;
  }

  // =========================================================================
  // 2. GEOJSON-LÄNDERGRENZEN & POLYGON-RASTERISIERUNG
  // =========================================================================
  function extractCleanPolygons(geojson) {
    if (!geojson) return null;
    let rawPolys = [];
    if (geojson.type === 'Polygon') {
      rawPolys = [geojson.coordinates];
    } else if (geojson.type === 'MultiPolygon') {
      rawPolys = geojson.coordinates;
    } else if (geojson.type === 'Feature') {
      return extractCleanPolygons(geojson.geometry);
    } else {
      return null;
    }

    if (rawPolys.length === 0) return null;

    const polyStats = rawPolys.map((poly) => {
      const outer = poly[0] || [];
      let minLon = Infinity, maxLon = -Infinity, minLat = Infinity, maxLat = -Infinity;
      let area = 0;
      for (let i = 0; i < outer.length; i++) {
        const [lon, lat] = outer[i];
        if (lon < minLon) minLon = lon;
        if (lon > maxLon) maxLon = lon;
        if (lat < minLat) minLat = lat;
        if (lat > maxLat) maxLat = lat;
        const next = outer[(i + 1) % outer.length];
        area += lon * next[1] - next[0] * lat;
      }
      return {
        poly,
        area: Math.abs(area) * 0.5,
        cLon: (minLon + maxLon) * 0.5,
        cLat: (minLat + maxLat) * 0.5,
        minLon, maxLon, minLat, maxLat
      };
    });

    polyStats.sort((a, b) => b.area - a.area);
    const totalArea = polyStats.reduce((sum, p) => sum + p.area, 0) || 1;
    const main = polyStats[0];

    // Winzige, extrem weit entfernte Übersee-Ausreißer herausfiltern
    const filtered = polyStats.filter((p) => {
      const distDeg = Math.hypot(
        (p.cLon - main.cLon) * Math.cos(main.cLat * DEG2RAD),
        p.cLat - main.cLat
      );
      if (p.area / totalArea >= 0.015) return true;
      return distDeg <= 11.5;
    });

    const kept = filtered.length > 0 ? filtered : [main];

    let north = -90, south = 90, west = 180, east = -180;
    for (const k of kept) {
      if (k.maxLat > north) north = k.maxLat;
      if (k.minLat < south) south = k.minLat;
      if (k.minLon < west) west = k.minLon;
      if (k.maxLon > east) east = k.maxLon;
    }

    // 5 % Randpuffer für Küsten-Puffer und saubere Kanten
    const padLat = Math.max(0.02, (north - south) * 0.05);
    const padLon = Math.max(0.02, (east - west) * 0.05);

    return {
      polygons: kept.map((k) => k.poly),
      bounds: {
        north: clampLat(north + padLat),
        south: clampLat(south - padLat),
        west: Math.max(-179.8, west - padLon),
        east: Math.min(179.8, east + padLon)
      }
    };
  }

  function rasterizePolygonMask(polygons, bounds, w, h) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#FFFFFF';

    const dLon = bounds.east - bounds.west;
    const dLat = bounds.north - bounds.south;

    ctx.beginPath();
    for (const poly of polygons) {
      for (const ring of poly) {
        if (ring.length < 3) continue;
        for (let i = 0; i < ring.length; i++) {
          const px = ((ring[i][0] - bounds.west) / dLon) * w;
          const py = ((bounds.north - ring[i][1]) / dLat) * h;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
      }
    }
    ctx.fill('evenodd');

    const data = ctx.getImageData(0, 0, w, h).data;
    const mask = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) {
      mask[i] = data[i * 4 + 3] > 100 ? 1 : 0;
    }
    return mask;
  }

  // =========================================================================
  // 3. AWS TERRARIUM KACHEL-LOADER & DECODER
  // =========================================================================
  function loadSingleTerrariumTile(z, x, y, tileCache) {
    const key = `${z}/${x}/${y}`;
    if (tileCache && tileCache.has(key)) {
      return Promise.resolve({ img: tileCache.get(key), ok: true });
    }
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'Anonymous';
      img.onload = () => {
        if (tileCache) tileCache.set(key, img);
        resolve({ img, ok: true });
      };
      img.onerror = () => resolve({ img: null, ok: false });
      img.src = `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`;
    });
  }

  async function fetchTerrariumElevation(bounds, tileCache, onProgress) {
    const grid = computeOptimalTileGrid(bounds);
    const tileTasks = [];
    for (let ty = grid.tyMin; ty <= grid.tyMax; ty++) {
      for (let tx = grid.txMin; tx <= grid.txMax; tx++) {
        tileTasks.push({ tx, ty });
      }
    }

    let completed = 0;
    let failedCount = 0;

    const results = await Promise.all(
      tileTasks.map(async (tk) => {
        const res = await loadSingleTerrariumTile(grid.z, tk.tx, tk.ty, tileCache);
        completed++;
        if (!res.ok) failedCount++;
        if (typeof onProgress === 'function') {
          onProgress({ completed, total: tileTasks.length, zoom: grid.z, stage: 'fetch' });
        }
        return { ...tk, ...res };
      })
    );

    if (failedCount === tileTasks.length) {
      return { source: null, failedCount, totalCount: tileTasks.length, grid };
    }

    const stitchedW = grid.cols * 256;
    const stitchedH = grid.rows * 256;
    if (typeof onProgress === 'function') {
      onProgress({
        completed: tileTasks.length,
        total: tileTasks.length,
        zoom: grid.z,
        stage: 'decode',
        stitchedW,
        stitchedH
      });
    }

    const offCanvas = document.createElement('canvas');
    offCanvas.width = stitchedW;
    offCanvas.height = stitchedH;
    const ctx = offCanvas.getContext('2d', { willReadFrequently: true });

    // Neutraler 0m-Fallback in Terrarium-Codierung: R=128, G=0, B=0 -> 128*256 - 32768 = 0
    ctx.fillStyle = 'rgb(128, 0, 0)';
    ctx.fillRect(0, 0, stitchedW, stitchedH);

    for (const r of results) {
      if (r.ok && r.img) {
        ctx.drawImage(r.img, (r.tx - grid.txMin) * 256, (r.ty - grid.tyMin) * 256);
      }
    }

    const rgba = ctx.getImageData(0, 0, stitchedW, stitchedH).data;
    const pixelCount = stitchedW * stitchedH;
    const elevFloat = new Float32Array(pixelCount);

    // Exakte Terrarium-Formel: Höhe (m) = (R * 256 + G + B / 256) - 32768
    for (let i = 0, p = 0; i < pixelCount; i++, p += 4) {
      elevFloat[i] = (rgba[p] * 256 + rgba[p + 1] + rgba[p + 2] / 256) - 32768;
    }

    return {
      source: {
        data: elevFloat,
        width: stitchedW,
        height: stitchedH,
        zoom: grid.z,
        txMin: grid.txMin,
        tyMin: grid.tyMin,
        bounds: { ...bounds }
      },
      failedCount,
      totalCount: tileTasks.length,
      grid
    };
  }

  // =========================================================================
  // 4. 2D-DISTANZTRANSFORMATION (EDT), KOMPONENTEN & GLÄTTUNG
  // =========================================================================
  function edt1d(f, n, d, v, z) {
    let k = 0;
    v[0] = 0;
    z[0] = -Infinity;
    z[1] = Infinity;
    for (let q = 1; q < n; q++) {
      let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * (q - v[k]));
      while (s <= z[k]) {
        k--;
        s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * (q - v[k]));
      }
      k++;
      v[k] = q;
      z[k] = s;
      z[k + 1] = Infinity;
    }
    k = 0;
    for (let q = 0; q < n; q++) {
      while (z[k + 1] < q) k++;
      const dx = q - v[k];
      d[q] = dx * dx + f[v[k]];
    }
  }

  function computeDistanceToLandGrid(binaryLand, w, h) {
    const INF = 1e11;
    const grid = new Float64Array(w * h);
    for (let i = 0; i < w * h; i++) {
      grid[i] = binaryLand[i] ? 0 : INF;
    }

    const maxDim = Math.max(w, h);
    const f = new Float64Array(maxDim);
    const d = new Float64Array(maxDim);
    const v = new Int32Array(maxDim);
    const z = new Float64Array(maxDim + 1);

    for (let x = 0; x < w; x++) {
      for (let y = 0; y < h; y++) f[y] = grid[y * w + x];
      edt1d(f, h, d, v, z);
      for (let y = 0; y < h; y++) grid[y * w + x] = d[y];
    }

    for (let y = 0; y < h; y++) {
      const off = y * w;
      for (let x = 0; x < w; x++) f[x] = grid[off + x];
      edt1d(f, w, d, v, z);
      for (let x = 0; x < w; x++) grid[off + x] = Math.sqrt(d[x]);
    }

    return grid;
  }

  function analyzeAndFilterComponents(cellActive, cw, ch, removeSpecks) {
    const labels = new Int32Array(cw * ch);
    const sizes = [];
    const queue = new Int32Array(cw * ch);
    let currentLabel = 0;

    for (let i = 0; i < cw * ch; i++) {
      if (!cellActive[i] || labels[i] !== 0) continue;
      currentLabel++;
      let head = 0, tail = 0;
      queue[tail++] = i;
      labels[i] = currentLabel;

      while (head < tail) {
        const idx = queue[head++];
        const r = (idx / cw) | 0;
        const c = idx - r * cw;

        if (c > 0 && cellActive[idx - 1] && labels[idx - 1] === 0) {
          labels[idx - 1] = currentLabel; queue[tail++] = idx - 1;
        }
        if (c + 1 < cw && cellActive[idx + 1] && labels[idx + 1] === 0) {
          labels[idx + 1] = currentLabel; queue[tail++] = idx + 1;
        }
        if (r > 0 && cellActive[idx - cw] && labels[idx - cw] === 0) {
          labels[idx - cw] = currentLabel; queue[tail++] = idx - cw;
        }
        if (r + 1 < ch && cellActive[idx + cw] && labels[idx + cw] === 0) {
          labels[idx + cw] = currentLabel; queue[tail++] = idx + cw;
        }
      }
      sizes.push(tail);
    }

    if (currentLabel === 0) return 0;

    if (removeSpecks && currentLabel > 1) {
      let maxSize = 0;
      let totalActive = 0;
      for (const s of sizes) {
        if (s > maxSize) maxSize = s;
        totalActive += s;
      }
      const minKeep = Math.max(8, Math.min(35, Math.floor(totalActive * 0.0045)));
      let keptCount = 0;
      const keepLabel = new Uint8Array(currentLabel + 1);
      for (let l = 1; l <= currentLabel; l++) {
        if (sizes[l - 1] >= minKeep || sizes[l - 1] === maxSize) {
          keepLabel[l] = 1;
          keptCount++;
        }
      }
      for (let i = 0; i < cw * ch; i++) {
        if (labels[i] > 0 && !keepLabel[labels[i]]) {
          cellActive[i] = 0;
        }
      }
      return keptCount;
    }

    return currentLabel;
  }

  function fixManifoldPinches(cellActive, cw, ch) {
    for (let pass = 0; pass < 4; pass++) {
      let changed = false;
      for (let r = 0; r < ch - 1; r++) {
        const r0 = r * cw;
        const r1 = (r + 1) * cw;
        for (let c = 0; c < cw - 1; c++) {
          const a = cellActive[r0 + c];
          const b = cellActive[r0 + c + 1];
          const d = cellActive[r1 + c];
          const e = cellActive[r1 + c + 1];
          if (a === 1 && e === 1 && b === 0 && d === 0) {
            cellActive[r0 + c + 1] = 1;
            changed = true;
          } else if (b === 1 && d === 1 && a === 0 && e === 0) {
            cellActive[r0 + c] = 1;
            changed = true;
          }
        }
      }
      if (!changed) break;
    }
  }

  function sampleBilinear(src, lx, ly) {
    const maxX = src.width - 1;
    const maxY = src.height - 1;
    const x = Math.max(0, Math.min(maxX, lx));
    const y = Math.max(0, Math.min(maxY, ly));
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const x1 = Math.min(maxX, x0 + 1);
    const y1 = Math.min(maxY, y0 + 1);
    const fx = x - x0;
    const fy = y - y0;
    const row0 = y0 * src.width;
    const row1 = y1 * src.width;
    const d = src.data;
    const top = d[row0 + x0] + (d[row0 + x1] - d[row0 + x0]) * fx;
    const bot = d[row1 + x0] + (d[row1 + x1] - d[row1 + x0]) * fx;
    return top + (bot - top) * fy;
  }

  function applyGaussianSmoothing(grid, nx, ny, passes, landMask) {
    if (passes <= 0) return grid;
    let current = grid;
    let next = new Float32Array(grid.length);

    for (let p = 0; p < passes; p++) {
      for (let row = 0; row < ny; row++) {
        const rUp = Math.max(0, row - 1);
        const rDn = Math.min(ny - 1, row + 1);
        const rowOff = row * nx;
        for (let col = 0; col < nx; col++) {
          const idx = rowOff + col;
          if (landMask && landMask[idx] === 0) {
            next[idx] = current[idx];
            continue;
          }
          const cLt = Math.max(0, col - 1);
          const cRt = Math.min(nx - 1, col + 1);
          const i00 = rUp * nx + cLt, i01 = rUp * nx + col, i02 = rUp * nx + cRt;
          const i10 = rowOff + cLt,   i11 = idx,            i12 = rowOff + cRt;
          const i20 = rDn * nx + cLt, i21 = rDn * nx + col, i22 = rDn * nx + cRt;

          if (landMask) {
            let sum = 0, wSum = 0;
            const nbrs = [
              [i00, 1], [i01, 2], [i02, 1],
              [i10, 2], [i11, 4], [i12, 2],
              [i20, 1], [i21, 2], [i22, 1]
            ];
            for (let k = 0; k < 9; k++) {
              const ni = nbrs[k][0];
              if (landMask[ni] === 1) {
                sum += current[ni] * nbrs[k][1];
                wSum += nbrs[k][1];
              }
            }
            next[idx] = wSum > 0 ? sum / wSum : current[idx];
          } else {
            next[idx] = (
              current[i00] + 2 * current[i01] + current[i02] +
              2 * current[i10] + 4 * current[i11] + 2 * current[i12] +
              current[i20] + 2 * current[i21] + current[i22]
            ) * 0.0625;
          }
        }
      }
      const tmp = current;
      current = next;
      next = tmp;
    }
    return current;
  }

  // =========================================================================
  // 5. ORGANISCHER CLAY-FARBALGORITHMUS (HÖHE + HANGNEIGUNG + KÜSTENABSTAND)
  // =========================================================================
  function lerpRgb(a, b, f) {
    const t = Math.max(0, Math.min(1, f));
    return [
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t,
      a[2] + (b[2] - a[2]) * t
    ];
  }

  function computeClayColor(mode, relNorm, isWater, distCells, slopeVal, filamentMode) {
    if (mode === 'pla') {
      return { rgb: PALETTE_RGB.pla[0], matIdx: 0 };
    }

    // 5 Slicer-Slots (Wasser, Küste/Sand, Vegetation/Ton, Fels, Schnee/Gebäude)
    if (filamentMode === 'slots5') {
      const pal5 = PALETTE_RGB_5SLOT[mode] || PALETTE_RGB_5SLOT.clay;
      if (isWater) {
        return { rgb: pal5[0], matIdx: 0 };
      }
      const h = Math.max(0, Math.min(1, relNorm));
      const steep = Math.max(0, Math.min(1, slopeVal * 2.2));

      if (h < 0.05) {
        return { rgb: pal5[1], matIdx: 1 };
      }
      if (h < 0.48) {
        if (steep > 0.45) return { rgb: pal5[3], matIdx: 3 };
        return { rgb: pal5[2], matIdx: 2 };
      }
      if (h < 0.86) {
        return { rgb: pal5[3], matIdx: 3 };
      }
      if (steep > 0.65) {
        return { rgb: pal5[3], matIdx: 3 };
      }
      return { rgb: pal5[4], matIdx: 4 };
    }

    const pal = PALETTE_RGB[mode] || PALETTE_RGB.clay;

    if (isWater) {
      const coastBlend = Math.exp(-distCells * 0.35);
      return {
        rgb: lerpRgb(pal[0], pal[1], coastBlend),
        matIdx: coastBlend > 0.42 ? 1 : 0
      };
    }

    const h = Math.max(0, Math.min(1, relNorm));
    const steep = Math.max(0, Math.min(1, slopeVal * 2.2));
    let baseRgb, matIdx;

    if (h < 0.045) {
      const f = h / 0.045;
      baseRgb = lerpRgb(pal[2], pal[3], f);
      matIdx = f < 0.45 ? 2 : 3;
    } else if (h < 0.24) {
      const f = (h - 0.045) / 0.195;
      baseRgb = lerpRgb(pal[3], pal[4], f);
      matIdx = f < 0.5 ? 3 : 4;
    } else if (h < 0.50) {
      const f = (h - 0.24) / 0.26;
      baseRgb = lerpRgb(pal[4], pal[6], f);
      matIdx = f < 0.45 ? 4 : 6;
    } else if (h < 0.74) {
      const f = (h - 0.50) / 0.24;
      baseRgb = lerpRgb(pal[7], pal[8], f);
      matIdx = f < 0.5 ? 7 : 8;
    } else if (h < 0.89) {
      const f = (h - 0.74) / 0.15;
      baseRgb = lerpRgb(pal[8], pal[9], f);
      matIdx = 9;
    } else {
      const f = (h - 0.89) / 0.11;
      baseRgb = lerpRgb(pal[9], pal[10], f);
      matIdx = f > 0.35 ? 10 : 9;
    }

    // Hangneigungs-Durchbruch: steile Flanken zeigen warmen Terrakotta-Ton / Fels
    if (steep > 0.25) {
      const rockMix = (steep - 0.25) / 0.75;
      if (h < 0.55) {
        baseRgb = lerpRgb(baseRgb, pal[5], rockMix * 0.78);
        if (rockMix > 0.48) matIdx = 5;
      } else if (h < 0.86) {
        baseRgb = lerpRgb(baseRgb, pal[7], rockMix * 0.72);
        if (rockMix > 0.45) matIdx = 7;
      } else {
        baseRgb = lerpRgb(baseRgb, pal[8], rockMix * 0.65);
        if (rockMix > 0.55) matIdx = 8;
      }
    }

    return { rgb: baseRgb, matIdx };
  }

  // =========================================================================
  // 5b. RAND-GLÄTTUNG (ELIMINIERT TREPPENBILDUNG AN LÄNDER- & KÜSTENGRENZEN)
  // =========================================================================
  function smoothBoundaryXY(xMm, yMm, nx, ny, cw, ch, cellActive, vertActive, passes, dxMm, dyMm) {
    if (passes <= 0) return;

    const totalV = nx * ny;
    const isBoundary = new Uint8Array(totalV);
    const bNbrs = new Array(totalV);

    const addEdge = (u, v) => {
      isBoundary[u] = 1;
      isBoundary[v] = 1;
      if (!bNbrs[u]) bNbrs[u] = [];
      if (!bNbrs[v]) bNbrs[v] = [];
      bNbrs[u].push(v);
      bNbrs[v].push(u);
    };

    for (let r = 0; r < ch; r++) {
      const cr = r * cw;
      const r0 = r * nx;
      const r1 = (r + 1) * nx;
      for (let c = 0; c < cw; c++) {
        if (!cellActive[cr + c]) continue;
        const i00 = r0 + c;
        const i10 = i00 + 1;
        const i01 = r1 + c;
        const i11 = i01 + 1;

        if (r === 0 || !cellActive[cr - cw + c]) addEdge(i00, i10);
        if (r === ch - 1 || !cellActive[cr + cw + c]) addEdge(i11, i01);
        if (c === 0 || !cellActive[cr + c - 1]) addEdge(i01, i00);
        if (c === cw - 1 || !cellActive[cr + c + 1]) addEdge(i10, i11);
      }
    }

    const origX = new Float32Array(xMm);
    const origY = new Float32Array(yMm);
    const nextX = new Float32Array(xMm);
    const nextY = new Float32Array(yMm);
    const maxShift = Math.min(dxMm, dyMm) * 0.82;

    for (let p = 0; p < passes; p++) {
      // 1. Rand-Vertices entlang der Kontur glätten (1D-Laplacian)
      for (let i = 0; i < totalV; i++) {
        if (!isBoundary[i]) continue;
        const nbrs = bNbrs[i];
        if (!nbrs || nbrs.length !== 2) continue;

        const mx = 0.5 * (xMm[nbrs[0]] + xMm[nbrs[1]]);
        const my = 0.5 * (yMm[nbrs[0]] + yMm[nbrs[1]]);
        let tx = xMm[i] * 0.52 + mx * 0.48;
        let ty = yMm[i] * 0.52 + my * 0.48;

        const ddx = tx - origX[i];
        const ddy = ty - origY[i];
        const dLen = Math.hypot(ddx, ddy);
        if (dLen > maxShift) {
          tx = origX[i] + (ddx / dLen) * maxShift;
          ty = origY[i] + (ddy / dLen) * maxShift;
        }
        nextX[i] = tx;
        nextY[i] = ty;
      }

      // 2. Direkte innere Nachbarn sanft entspannen, damit keine Dreiecke klappen
      for (let r = 1; r < ny - 1; r++) {
        const off = r * nx;
        for (let c = 1; c < nx - 1; c++) {
          const i = off + c;
          if (!vertActive[i] || isBoundary[i]) continue;
          const nL = i - 1, nR = i + 1, nU = i - nx, nD = i + nx;
          if (isBoundary[nL] || isBoundary[nR] || isBoundary[nU] || isBoundary[nD]) {
            const avgX = 0.25 * (nextX[nL] + nextX[nR] + nextX[nU] + nextX[nD]);
            const avgY = 0.25 * (nextY[nL] + nextY[nR] + nextY[nU] + nextY[nD]);
            nextX[i] = xMm[i] * 0.72 + avgX * 0.28;
            nextY[i] = yMm[i] * 0.72 + avgY * 0.28;
          }
        }
      }

      xMm.set(nextX);
      yMm.set(nextY);
    }
  }

  function deterministicJitter(seed) {
    let x = (seed | 0) * 374761393;
    x = (x ^ (x >>> 13)) * 1274126177;
    x = x ^ (x >>> 16);
    return ((x >>> 0) / 4294967296) * 2 - 1;
  }

  // 1-Entry-Cache für Roh-Höhenfeld, Kontur-Maske & 2D-EDT (beschleunigt Live-Slider um Faktor 5-10x)
  let baseFieldCache = null;

  // =========================================================================
  // 6. HAUPT-PIPELINE: HÖHENFELD -> DRUCKFERTIGES RELIEF-DATENMODELL
  // =========================================================================
  function computeProcessedHeightfield(src, opts) {
    if (!src) return null;

    const geo = computeGeoMetrics(src.bounds);
    const meshStyle = opts.meshStyle || 'standard'; // 'standard' | 'lowpoly' | 'terraced' | 'voxel'
    let maxRes = opts.resolution;
    if (meshStyle === 'lowpoly') maxRes = Math.min(maxRes, 64);
    else if (meshStyle === 'voxel') maxRes = Math.min(maxRes, 58);

    let nx, ny;
    if (geo.aspect >= 1) {
      nx = maxRes;
      ny = Math.max(24, Math.round(maxRes / geo.aspect));
    } else {
      ny = maxRes;
      nx = Math.max(24, Math.round(maxRes * geo.aspect));
    }

    const cw = nx - 1;
    const ch = ny - 1;
    const footprintShape = opts.footprintShape || 'auto';
    const threshold = opts.seaThreshold;

    let rawMeters, shapeVertMask, landVertMask, distToLandCells;
    const cacheHit = baseFieldCache &&
      baseFieldCache.src === src &&
      baseFieldCache.nx === nx &&
      baseFieldCache.ny === ny &&
      baseFieldCache.selectionMode === opts.selectionMode &&
      baseFieldCache.footprintShape === footprintShape &&
      baseFieldCache.activePolygonRings === opts.activePolygonRings &&
      baseFieldCache.threshold === threshold;

    if (cacheHit) {
      rawMeters = baseFieldCache.rawMeters;
      shapeVertMask = baseFieldCache.shapeVertMask;
      landVertMask = baseFieldCache.landVertMask;
      distToLandCells = baseFieldCache.distToLandCells;
    } else {
      const { north, south, west, east } = src.bounds;
      const rowLocalY = new Float32Array(ny);
      const colLocalX = new Float32Array(nx);

      if (src.isDirectBounds) {
        for (let r = 0; r < ny; r++) rowLocalY[r] = (r / Math.max(1, ny - 1)) * (src.height - 1);
        for (let c = 0; c < nx; c++) colLocalX[c] = (c / Math.max(1, nx - 1)) * (src.width - 1);
      } else {
        const worldPx = (1 << src.zoom) * 256;
        const offsetPxX = src.txMin * 256;
        const offsetPxY = src.tyMin * 256;
        for (let r = 0; r < ny; r++) {
          const lat = north - (r / (ny - 1)) * (north - south);
          rowLocalY[r] = latToNormY(lat) * worldPx - offsetPxY - 0.5;
        }
        for (let c = 0; c < nx; c++) {
          const lon = west + (c / (nx - 1)) * (east - west);
          colLocalX[c] = lonToNormX(lon) * worldPx - offsetPxX - 0.5;
        }
      }

      rawMeters = new Float32Array(nx * ny);
      for (let r = 0; r < ny; r++) {
        const ly = rowLocalY[r];
        const rowOff = r * nx;
        for (let c = 0; c < nx; c++) {
          rawMeters[rowOff + c] = sampleBilinear(src, colLocalX[c], ly);
        }
      }

      shapeVertMask = null;
      if (footprintShape === 'circle' || (footprintShape === 'auto' && opts.selectionMode === 'circle')) {
        shapeVertMask = new Uint8Array(nx * ny);
        const cx = (nx - 1) * 0.5;
        const cy = (ny - 1) * 0.5;
        const rx = Math.max(1, (nx - 1) * 0.49);
        const ry = Math.max(1, (ny - 1) * 0.49);
        for (let r = 0; r < ny; r++) {
          const dy = (r - cy) / ry;
          const off = r * nx;
          for (let c = 0; c < nx; c++) {
            const dx = (c - cx) / rx;
            shapeVertMask[off + c] = (dx * dx + dy * dy <= 1.0) ? 1 : 0;
          }
        }
      } else if (footprintShape !== 'rect' && opts.selectionMode !== 'rect' && opts.selectionMode !== 'circle' && opts.activePolygonRings) {
        shapeVertMask = rasterizePolygonMask(opts.activePolygonRings, src.bounds, nx, ny);
      }

      landVertMask = new Uint8Array(nx * ny);
      let anyLand = false;
      for (let i = 0; i < nx * ny; i++) {
        const inShape = shapeVertMask ? shapeVertMask[i] === 1 : true;
        if (inShape && rawMeters[i] > threshold) {
          landVertMask[i] = 1;
          anyLand = true;
        }
      }

      distToLandCells = anyLand
        ? computeDistanceToLandGrid(landVertMask, nx, ny)
        : new Float64Array(nx * ny).fill(999);

      baseFieldCache = {
        src, nx, ny,
        selectionMode: opts.selectionMode,
        footprintShape,
        activePolygonRings: opts.activePolygonRings,
        threshold,
        rawMeters, shapeVertMask, landVertMask, distToLandCells
      };
    }

    const stepKm = geo.widthKm / Math.max(1, cw);
    const bufferCells = opts.coastBufferKm / Math.max(0.0001, stepKm);

    // 4. Aktive Zellen bestimmen
    const cellActive = new Uint8Array(cw * ch);
    for (let r = 0; r < ch; r++) {
      const r0 = r * nx;
      const r1 = (r + 1) * nx;
      const cr = r * cw;
      for (let c = 0; c < cw; c++) {
        const i00 = r0 + c, i10 = i00 + 1, i01 = r1 + c, i11 = i01 + 1;

        if (opts.smartIsland) {
          const minD = Math.min(
            distToLandCells[i00], distToLandCells[i10],
            distToLandCells[i01], distToLandCells[i11]
          );
          const avgD = 0.25 * (
            distToLandCells[i00] + distToLandCells[i10] +
            distToLandCells[i01] + distToLandCells[i11]
          );
          cellActive[cr + c] = (minD === 0 || avgD <= bufferCells) ? 1 : 0;
        } else if (shapeVertMask) {
          const cnt = shapeVertMask[i00] + shapeVertMask[i10] + shapeVertMask[i01] + shapeVertMask[i11];
          cellActive[cr + c] = cnt >= 2 ? 1 : 0;
        } else {
          cellActive[cr + c] = 1;
        }
      }
    }

    const partCount = analyzeAndFilterComponents(
      cellActive, cw, ch, opts.smartIsland && opts.filterSpecs
    );

    if (partCount > 0) {
      fixManifoldPinches(cellActive, cw, ch);
    }

    const vertActive = new Uint8Array(nx * ny);
    let activeCellCount = 0;
    let minRow = ch, maxRow = 0, minCol = cw, maxCol = 0;

    for (let r = 0; r < ch; r++) {
      const cr = r * cw;
      const r0 = r * nx;
      const r1 = (r + 1) * nx;
      for (let c = 0; c < cw; c++) {
        if (!cellActive[cr + c]) continue;
        activeCellCount++;
        if (r < minRow) minRow = r;
        if (r > maxRow) maxRow = r;
        if (c < minCol) minCol = c;
        if (c > maxCol) maxCol = c;
        vertActive[r0 + c] = 1;
        vertActive[r0 + c + 1] = 1;
        vertActive[r1 + c] = 1;
        vertActive[r1 + c + 1] = 1;
      }
    }

    if (activeCellCount === 0) return null;

    // 5. Meeresspiegel-Cut & Gauß-Glättung
    const effectiveSeaCut = opts.seaCut || opts.smartIsland;
    let working = new Float32Array(nx * ny);
    const smoothMask = effectiveSeaCut ? landVertMask : null;

    if (effectiveSeaCut) {
      for (let i = 0; i < nx * ny; i++) {
        working[i] = landVertMask[i] ? rawMeters[i] : threshold;
      }
    } else {
      working.set(rawMeters);
    }

    const effectiveSmooth = opts.dioramaChunky > 0
      ? Math.max(opts.smoothing, Math.round(1 + opts.dioramaChunky * 3))
      : opts.smoothing;
    working = applyGaussianSmoothing(working, nx, ny, effectiveSmooth, smoothMask);

    // Optionales leichtes Abflachen des direkten Baugrunds unter 3D-Gebäuden
    if (opts.buildings && opts.buildings.length > 0 && opts.flattenBuildingPads && global.GeoBuildings) {
      global.GeoBuildings.flattenTerrainUnderBuildings(
        working, nx, ny, src.bounds, opts.buildings, smoothMask
      );
    }

    // Lokales Smoothstep-Terrain-Flattening unter platzierten Diorama-Assets (Tiere / Hütten)
    if (opts.dioramaPads && opts.dioramaPads.length > 0) {
      for (let p = 0; p < opts.dioramaPads.length; p++) {
        const pad = opts.dioramaPads[p];
        const rCells = Math.max(1.5, pad.radiusCells || 2.5);
        const c0 = Math.max(0, Math.floor(pad.colF - rCells - 1));
        const c1 = Math.min(nx - 1, Math.ceil(pad.colF + rCells + 1));
        const r0 = Math.max(0, Math.floor(pad.rowF - rCells - 1));
        const r1 = Math.min(ny - 1, Math.ceil(pad.rowF + rCells + 1));
        const cCenter = Math.max(0, Math.min(nx - 1, Math.round(pad.colF)));
        const rCenter = Math.max(0, Math.min(ny - 1, Math.round(pad.rowF)));
        const targetH = working[rCenter * nx + cCenter];
        for (let r = r0; r <= r1; r++) {
          const off = r * nx;
          for (let c = c0; c <= c1; c++) {
            const idx = off + c;
            if (smoothMask && smoothMask[idx] === 0) continue;
            const d = Math.hypot(c - pad.colF, r - pad.rowF) / rCells;
            if (d >= 1.0) continue;
            const t = d * d * (3 - 2 * d); // smoothstep
            const blend = (1 - t) * 0.88;
            working[idx] = working[idx] * (1 - blend) + targetH * blend;
          }
        }
      }
    }

    let rawMax = -Infinity;
    let minProc = Infinity;
    let maxProc = -Infinity;

    for (let i = 0; i < nx * ny; i++) {
      if (!vertActive[i]) continue;
      if (rawMeters[i] > rawMax) rawMax = rawMeters[i];
      if (working[i] < minProc) minProc = working[i];
      if (working[i] > maxProc) maxProc = working[i];
    }

    const baseRefM = minProc;
    const spanM = Math.max(0, maxProc - baseRefM);

    // 6. Physische Druckmaße in mm (exakt auf die aktive Kontur-Breite skaliert)
    const activeColsSpan = Math.max(1, (maxCol + 1) - minCol);
    const activeRowsSpan = Math.max(1, (maxRow + 1) - minRow);
    const activeWidthKm = (activeColsSpan / cw) * geo.widthKm;
    const activeHeightKm = (activeRowsSpan / ch) * geo.heightKm;
    const activeAspect = activeWidthKm / Math.max(0.0001, activeHeightKm);

    const widthMm = opts.modelWidthMm;
    const depthMm = widthMm / activeAspect;
    const dxMm = widthMm / activeColsSpan;
    const dyMm = depthMm / activeRowsSpan;
    const metersPerMm = (activeWidthKm * 1000) / widthMm;
    const scaleDenom = Math.round(metersPerMm * 1000);

    // 0.0 mm Sockel-Logik: Bei aktivem Insel-Puffer 0.8 mm Verbindungssteg, sonst 0.25 mm Slicer-Minimum
    const hasBridge = opts.smartIsland && opts.coastBufferKm > 0;
    const isBasinWater = opts.waterStyle === 'basin';
    const waterBridgeMm = (hasBridge && opts.baseThicknessMm < 0.8)
      ? 0.8
      : Math.max(0.25, opts.baseThicknessMm);
    const floorBaseMm = opts.baseThicknessMm > 0
      ? opts.baseThicknessMm
      : (hasBridge ? waterBridgeMm : 0.25);
    const effectiveWaterMm = isBasinWater
      ? Math.max(0.65, floorBaseMm - 1.6)
      : waterBridgeMm;

    const zMm = new Float32Array(nx * ny);
    const xMm = new Float32Array(nx * ny);
    const yMm = new Float32Array(nx * ny);
    const normGray = new Uint8Array(nx * ny);
    let maxTotalHeightMm = floorBaseMm;
    const invSpan = spanM > 0.001 ? 1 / spanM : 0;

    for (let r = 0; r < ny; r++) {
      const yVal = depthMm - (r - minRow) * dyMm;
      const rowOff = r * nx;
      for (let c = 0; c < nx; c++) {
        const i = rowOff + c;
        xMm[i] = (c - minCol) * dxMm;
        yMm[i] = yVal;

        const relM = Math.max(0, working[i] - baseRefM);
        const isWater = effectiveSeaCut && landVertMask[i] === 0;
        let hMm = isWater
          ? effectiveWaterMm
          : Math.max(0.25, floorBaseMm + (relM / metersPerMm) * opts.zExag);

        zMm[i] = hMm;
        if (vertActive[i] && hMm > maxTotalHeightMm) maxTotalHeightMm = hMm;
        normGray[i] = vertActive[i] ? Math.max(0, Math.min(255, Math.round(relM * invSpan * 255))) : 0;
      }
    }

    // 6b. Optionales Rand-Abflachen (Edge Falloff per 2D-EDT: sanftes Auslaufen hoher Berge an der Grenze)
    const edgeFalloffPct = Math.max(0, Math.min(100, Number(opts.edgeFalloff) || 0));
    if (edgeFalloffPct > 0) {
      const borderSeed = new Uint8Array(nx * ny);
      for (let r = 0; r < ny; r++) {
        const off = r * nx;
        for (let c = 0; c < nx; c++) {
          const i = off + c;
          if (!vertActive[i] || r === 0 || r === ny - 1 || c === 0 || c === nx - 1) {
            borderSeed[i] = 1;
          } else {
            const all4 = cellActive[(r - 1) * cw + (c - 1)] &&
                         cellActive[(r - 1) * cw + c] &&
                         cellActive[r * cw + (c - 1)] &&
                         cellActive[r * cw + c];
            if (!all4) borderSeed[i] = 1;
          }
        }
      }

      const distToBorder = computeDistanceToLandGrid(borderSeed, nx, ny);
      const minActiveSpan = Math.max(4, Math.min(activeColsSpan, activeRowsSpan));
      const falloffCells = Math.max(2.0, (edgeFalloffPct / 100) * minActiveSpan * 0.28);

      maxTotalHeightMm = floorBaseMm;
      for (let i = 0; i < nx * ny; i++) {
        if (!vertActive[i]) continue;
        const isWater = effectiveSeaCut && landVertMask[i] === 0;
        if (!isWater) {
          const t = Math.max(0, Math.min(1, distToBorder[i] / falloffCells));
          const smooth = t * t * (3 - 2 * t); // Kubisches Smoothstep: 0 am Rand, 1 im Inneren
          zMm[i] = floorBaseMm + (zMm[i] - floorBaseMm) * smooth;
        }
        if (zMm[i] > maxTotalHeightMm) maxTotalHeightMm = zMm[i];
      }
    }

    // 6c. Höhenlinien -> Reisfeld-Terrassen + 3D-Stil-Transformationen
    const contourStepM = Number(opts.contourIntervalM) || 0;
    const reliefSpanMm = Math.max(0.5, maxTotalHeightMm - floorBaseMm);
    const chunkyAmount = Math.max(0, Math.min(1, Number(opts.dioramaChunky) || 0));

    if (contourStepM > 0) {
      // Aktive Höhenlinien stufen das Relief exakt wie Reisfelder / Höhenschichten ab
      maxTotalHeightMm = floorBaseMm;
      for (let i = 0; i < nx * ny; i++) {
        const isWater = effectiveSeaCut && landVertMask[i] === 0;
        if (!isWater) {
          const relM = Math.max(0, working[i] - baseRefM);
          const steppedM = Math.floor(relM / contourStepM) * contourStepM;
          zMm[i] = Math.max(0.25, floorBaseMm + (steppedM / metersPerMm) * opts.zExag);
        }
        if (vertActive[i] && zMm[i] > maxTotalHeightMm) maxTotalHeightMm = zMm[i];
      }
    } else if (meshStyle === 'terraced' || meshStyle === 'voxel') {
      const steps = meshStyle === 'voxel'
        ? Math.max(6, Math.round(reliefSpanMm / Math.max(0.9, dxMm)))
        : 14;
      const stepMm = reliefSpanMm / steps;
      maxTotalHeightMm = floorBaseMm;
      for (let i = 0; i < nx * ny; i++) {
        const isWater = effectiveSeaCut && landVertMask[i] === 0;
        if (!isWater) {
          const above = Math.max(0, zMm[i] - floorBaseMm);
          zMm[i] = floorBaseMm + Math.round(above / stepMm) * stepMm;
        }
        if (vertActive[i] && zMm[i] > maxTotalHeightMm) maxTotalHeightMm = zMm[i];
      }
    } else if (chunkyAmount > 0.08) {
      // Sanfte organische Höhen-Terrassierung für den Chunky-Miniatur-Look
      const steps = Math.max(7, Math.round(18 - chunkyAmount * 8));
      const stepMm = reliefSpanMm / steps;
      const mixFactor = chunkyAmount * 0.58;
      maxTotalHeightMm = floorBaseMm;
      for (let i = 0; i < nx * ny; i++) {
        const isWater = effectiveSeaCut && landVertMask[i] === 0;
        if (!isWater) {
          const above = Math.max(0, zMm[i] - floorBaseMm);
          const q = Math.round(above / stepMm) * stepMm;
          zMm[i] = floorBaseMm + above * (1 - mixFactor) + q * mixFactor;
        }
        if (vertActive[i] && zMm[i] > maxTotalHeightMm) maxTotalHeightMm = zMm[i];
      }
    }

    // 6c. Rand-Glättung (Treppenbildung an Ländergrenzen, Kreisen & Küsten entfernen)
    const isCustomContour = opts.smartIsland || footprintShape === 'circle' || opts.selectionMode === 'circle' || (footprintShape !== 'rect' && opts.selectionMode !== 'rect' && opts.activePolygonRings);
    const borderSmoothPasses = Number(opts.borderSmoothing) || 0;
    if (isCustomContour && borderSmoothPasses > 0) {
      smoothBoundaryXY(xMm, yMm, nx, ny, cw, ch, cellActive, vertActive, borderSmoothPasses, dxMm, dyMm);
    }

    // 6d. Low-Poly organischer Vertex-Jitter (nur innere Vertices, Rand bleibt sauber)
    if (meshStyle === 'lowpoly') {
      const jx = dxMm * 0.25;
      const jy = dyMm * 0.25;
      for (let r = 1; r < ny - 1; r++) {
        const off = r * nx;
        for (let c = 1; c < nx - 1; c++) {
          const i = off + c;
          if (!vertActive[i]) continue;
          const all4 = cellActive[(r - 1) * cw + (c - 1)] && cellActive[(r - 1) * cw + c] &&
                       cellActive[r * cw + (c - 1)] && cellActive[r * cw + c];
          if (!all4) continue;
          xMm[i] += deterministicJitter(i * 2 + 17) * jx;
          yMm[i] += deterministicJitter(i * 2 + 53) * jy;
        }
      }
    }

    // 6e. Optionale sphärische Erdkrümmung (runder Globus-Ausschnitt, Boden flach bei Z = 0)
    if (opts.earthCurvature) {
      const realRadiusMm = (EARTH_RADIUS_KM * 1000) / Math.max(0.001, metersPerMm);
      const maxDimMm = Math.max(widthMm, depthMm);
      // Echte Erdkrümmung bei Kontinenten; sanfte Kuppel-Deckelung bei kleineren Ausschnitten
      const capRadiusMm = Math.max(maxDimMm * 0.72, Math.min(realRadiusMm, maxDimMm * 2.15));
      const cx = widthMm * 0.5;
      const cy = depthMm * 0.5;

      let maxDrop = 0;
      const drops = new Float32Array(nx * ny);
      for (let i = 0; i < nx * ny; i++) {
        if (!vertActive[i]) continue;
        const rDist = Math.hypot(xMm[i] - cx, yMm[i] - cy);
        const clampedR = Math.min(rDist, capRadiusMm * 0.96);
        const drop = capRadiusMm - Math.sqrt(Math.max(0, capRadiusMm * capRadiusMm - clampedR * clampedR));
        drops[i] = drop;
        if (drop > maxDrop) maxDrop = drop;
      }

      maxTotalHeightMm = floorBaseMm;
      for (let i = 0; i < nx * ny; i++) {
        if (!vertActive[i]) continue;
        zMm[i] = zMm[i] + (maxDrop - drops[i]);
        if (zMm[i] > maxTotalHeightMm) maxTotalHeightMm = zMm[i];
      }
    }

    // 7. Hangneigung & Clay-Farben pro Vertex berechnen
    const vertColors = new Float32Array(nx * ny * 3);
    const vertMatIdx = new Uint8Array(nx * ny);
    const filamentMode = opts.filamentMode || 'detail12';
    let customPalette = null;
    let customPlinthMatIdx = null;
    let customBuildingMatIdx = null;

    // 7a. SPHERIUM 4-Modi 3D-Interpretation (dem | data | vectors | color-zones)
    const reliefMode = opts.reliefMode || 'dem';
    const handoff = opts.handoff || null;

    function sampleHandoffGrid(arr, gw, gh, u, v) {
      if (!arr || !arr.length || gw < 2 || gh < 2) return 0;
      const fx = Math.max(0, Math.min(1, u)) * (gw - 1);
      const fy = Math.max(0, Math.min(1, v)) * (gh - 1);
      const x0 = Math.floor(fx), y0 = Math.floor(fy);
      const x1 = Math.min(gw - 1, x0 + 1), y1 = Math.min(gh - 1, y0 + 1);
      const tx = fx - x0, ty = fy - y0;
      const a = arr[y0 * gw + x0] || 0;
      const b = arr[y0 * gw + x1] || 0;
      const c = arr[y1 * gw + x0] || 0;
      const d = arr[y1 * gw + x1] || 0;
      return (a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty;
    }

    function sampleHandoffZone(zones, gw, gh, u, v) {
      if (!zones || !zones.length || gw < 1 || gh < 1) return 0;
      const x = Math.max(0, Math.min(gw - 1, Math.round(Math.max(0, Math.min(1, u)) * (gw - 1))));
      const y = Math.max(0, Math.min(gh - 1, Math.round(Math.max(0, Math.min(1, v)) * (gh - 1))));
      return zones[y * gw + x] || 0;
    }

    // Mode 2: Daten-Relief (Z-Achse aus übergebenem gridData mit automatischer Kontrast-Streckung)
    if (reliefMode === 'data' && handoff && Array.isArray(handoff.gridData) && handoff.gridData.length >= 4) {
      const gw = handoff.gridWidth || Math.round(Math.sqrt(handoff.gridData.length));
      const gh = handoff.gridHeight || Math.round(handoff.gridData.length / gw);
      const dataPeakMm = Math.max(8, Math.min(36, 15.0 * Math.max(0.65, (opts.zExag || 2.0) * 0.55)));
      const sampled = new Float32Array(nx * ny);
      let minV = Infinity, maxV = -Infinity;
      for (let r = 0; r < ny; r++) {
        const v = ny > 1 ? r / (ny - 1) : 0;
        for (let c = 0; c < nx; c++) {
          const i = r * nx + c;
          const u = nx > 1 ? c / (nx - 1) : 0;
          const val = sampleHandoffGrid(handoff.gridData, gw, gh, u, v);
          sampled[i] = val;
          if (vertActive[i]) {
            if (val < minV) minV = val;
            if (val > maxV) maxV = val;
          }
        }
      }
      const vSpan = maxV - minV > 0.04 ? (maxV - minV) : 1.0;
      maxTotalHeightMm = floorBaseMm;
      for (let i = 0; i < nx * ny; i++) {
        const stretched = Math.max(0, Math.min(1, (sampled[i] - (vSpan < 1 ? minV : 0)) / vSpan));
        const demHint = (handoff.planet !== 'mars') ? (normGray[i] / 255) * 0.22 : 0;
        const combined = Math.max(0, Math.min(1, stretched * 0.84 + demHint));
        zMm[i] = floorBaseMm + combined * dataPeakMm;
        normGray[i] = Math.round(combined * 255);
        if (vertActive[i] && zMm[i] > maxTotalHeightMm) maxTotalHeightMm = zMm[i];
      }
    }

    // Mode 3: Vektor-Prägung (+0.4 mm bis +1.2 mm erhabene 3D-Rippen auf dem Relief)
    let vectorMask = null;
    if (reliefMode === 'vectors') {
      vectorMask = new Float32Array(nx * ny);
      const ridgeMm = Math.max(0.4, Math.min(1.2, Number(opts.vectorRidgeMm) || 0.85));
      const vectors = handoff && Array.isArray(handoff.vectors) ? handoff.vectors : null;
      const b = src.bounds;
      const lonSpan = Math.max(1e-6, b.east - b.west);
      const latSpan = Math.max(1e-6, b.north - b.south);

      if (vectors && vectors.length > 0) {
        const halfWidthCells = Math.max(1.1, nx / 130);
        for (let s = 0; s < vectors.length; s++) {
          const seg = vectors[s];
          const pts = seg && seg.pts;
          if (!pts || pts.length < 2) continue;
          const wBoost = Math.max(0.75, Math.min(1.35, Number(seg.weight) || 1.0));
          for (let p = 0; p < pts.length - 1; p++) {
            const x0 = ((pts[p][0] - b.west) / lonSpan) * (nx - 1);
            const y0 = ((b.north - pts[p][1]) / latSpan) * (ny - 1);
            const x1 = ((pts[p + 1][0] - b.west) / lonSpan) * (nx - 1);
            const y1 = ((b.north - pts[p + 1][1]) / latSpan) * (ny - 1);
            const minC = Math.max(0, Math.floor(Math.min(x0, x1) - halfWidthCells - 1));
            const maxC = Math.min(nx - 1, Math.ceil(Math.max(x0, x1) + halfWidthCells + 1));
            const minR = Math.max(0, Math.floor(Math.min(y0, y1) - halfWidthCells - 1));
            const maxR = Math.min(ny - 1, Math.ceil(Math.max(y0, y1) + halfWidthCells + 1));
            if (maxC < 0 || minC >= nx || maxR < 0 || minR >= ny) continue;
            const dx = x1 - x0;
            const dy = y1 - y0;
            const lenSq = dx * dx + dy * dy;
            for (let r = minR; r <= maxR; r++) {
              const off = r * nx;
              for (let c = minC; c <= maxC; c++) {
                const t = lenSq > 1e-6 ? Math.max(0, Math.min(1, ((c - x0) * dx + (r - y0) * dy) / lenSq)) : 0;
                const px = x0 + t * dx;
                const py = y0 + t * dy;
                const dist = Math.hypot(c - px, r - py);
                if (dist < halfWidthCells) {
                  const u = 1 - dist / halfWidthCells;
                  const profile = u * u * (3 - 2 * u) * wBoost;
                  if (profile > vectorMask[off + c]) vectorMask[off + c] = Math.min(1.35, profile);
                }
              }
            }
          }
        }
      } else {
        // Fallback: subtle topographic ridge lines if no external vectors loaded
        for (let i = 0; i < nx * ny; i++) {
          const g = normGray[i] / 255;
          const band = Math.abs(((g * 6) % 1) - 0.5);
          if (band < 0.045 && landVertMask[i]) vectorMask[i] = 0.8;
        }
      }

      for (let i = 0; i < nx * ny; i++) {
        if (vectorMask[i] > 0.02) {
          zMm[i] += Math.min(1.2, vectorMask[i] * ridgeMm);
          if (vertActive[i] && zMm[i] > maxTotalHeightMm) maxTotalHeightMm = zMm[i];
        }
      }
    }

    // Standard Clay / PLA / Nordic shading pass
    for (let r = 0; r < ny; r++) {
      const rUp = Math.max(0, r - 1);
      const rDn = Math.min(ny - 1, r + 1);
      for (let c = 0; c < nx; c++) {
        const i = r * nx + c;
        const cLt = Math.max(0, c - 1);
        const cRt = Math.min(nx - 1, c + 1);

        const dzdx = (zMm[r * nx + cRt] - zMm[r * nx + cLt]) / (2 * dxMm);
        const dzdy = (zMm[rDn * nx + c] - zMm[rUp * nx + c]) / (2 * dyMm);
        const slope = Math.hypot(dzdx, dzdy);
        const isWater = effectiveSeaCut && landVertMask[i] === 0;

        const cRes = computeClayColor(
          opts.shadeMode,
          normGray[i] / 255,
          isWater,
          distToLandCells[i],
          slope,
          filamentMode
        );
        vertColors[i * 3] = cRes.rgb[0];
        vertColors[i * 3 + 1] = cRes.rgb[1];
        vertColors[i * 3 + 2] = cRes.rgb[2];
        vertMatIdx[i] = cRes.matIdx;
      }
    }

    // Apply dedicated Multi-Color Material Palettes for Data / Vector / Color-Zones modes
    if (reliefMode === 'vectors' && vectorMask) {
      const basePal = getActivePalette(opts.shadeMode, filamentMode, true).slice();
      const accentHex = (handoff && handoff.accentColor) || '#C84B31';
      const ridgeMatIdx = basePal.length;
      basePal.push({ name: 'Spherium_Vector_Ridge', hex: accentHex });
      const ridgeRgb = hexToRgb01(accentHex);
      for (let i = 0; i < nx * ny; i++) {
        if (vectorMask[i] > 0.24) {
          vertColors[i * 3] = ridgeRgb[0];
          vertColors[i * 3 + 1] = ridgeRgb[1];
          vertColors[i * 3 + 2] = ridgeRgb[2];
          vertMatIdx[i] = ridgeMatIdx;
        }
      }
      customPalette = basePal;
      customPlinthMatIdx = getPlinthMatIdx(opts.shadeMode, filamentMode);
      customBuildingMatIdx = getBuildingMatIdx(opts.shadeMode, filamentMode);
    } else if ((reliefMode === 'color-zones' || reliefMode === 'data') && opts.shadeMode !== 'pla') {
      const defaultZonePal = reliefMode === 'data'
        ? [
            { name: 'Data_Low', hex: '#1B3A4B' },
            { name: 'Data_MidLow', hex: '#2D6A4F' },
            { name: 'Data_Medium', hex: '#10B981' },
            { name: 'Data_High', hex: '#F59E0B' },
            { name: 'Data_Peak', hex: '#E85D4A' }
          ]
        : [
            { name: 'Zone_0_Clean', hex: '#134E6F' },
            { name: 'Zone_1_Low', hex: '#06B6D4' },
            { name: 'Zone_2_Moderate', hex: '#E6AD47' },
            { name: 'Zone_3_High', hex: '#E86A58' },
            { name: 'Zone_4_Critical', hex: '#C83E37' }
          ];
      const palCore = (handoff && Array.isArray(handoff.colorPalette) && handoff.colorPalette.length >= 2)
        ? handoff.colorPalette.map((p, idx) => ({ name: p.name || ('Zone_' + idx), hex: p.hex || '#10B981' }))
        : defaultZonePal;
      const plinthIdx = palCore.length;
      const buildingIdx = palCore.length + 1;
      customPalette = [
        ...palCore,
        { name: 'Spherium_Plinth_Base', hex: '#E4E0D8' },
        { name: 'Spherium_Buildings', hex: '#EFECE5' }
      ];
      customPlinthMatIdx = plinthIdx;
      customBuildingMatIdx = buildingIdx;

      const palRgbs = palCore.map((p) => hexToRgb01(p.hex));
      const hasZones = handoff && Array.isArray(handoff.colorZones) && handoff.colorZones.length >= 4;
      const hasGrid = handoff && Array.isArray(handoff.gridData) && handoff.gridData.length >= 4;
      const gw = (handoff && handoff.gridWidth) || 64;
      const gh = (handoff && handoff.gridHeight) || 64;

      for (let r = 0; r < ny; r++) {
        const v = ny > 1 ? r / (ny - 1) : 0;
        for (let c = 0; c < nx; c++) {
          const i = r * nx + c;
          const u = nx > 1 ? c / (nx - 1) : 0;
          let zIdx;
          if (reliefMode === 'color-zones' && hasZones) {
            zIdx = sampleHandoffZone(handoff.colorZones, gw, gh, u, v);
          } else if (hasGrid) {
            const val = sampleHandoffGrid(handoff.gridData, gw, gh, u, v);
            zIdx = Math.floor(Math.max(0, Math.min(0.999, val)) * palRgbs.length);
          } else {
            zIdx = Math.floor(Math.max(0, Math.min(0.999, normGray[i] / 255)) * palRgbs.length);
          }
          zIdx = Math.max(0, Math.min(palRgbs.length - 1, zIdx));
          const rgb = palRgbs[zIdx];
          vertColors[i * 3] = rgb[0];
          vertColors[i * 3 + 1] = rgb[1];
          vertColors[i * 3 + 2] = rgb[2];
          vertMatIdx[i] = zIdx;
        }
      }
    }

    // 8. Freie Kontur-Kanten für Seitenwände & exakte Dreiecksanzahl zählen
    let wallEdges = 0;
    for (let r = 0; r < ch; r++) {
      const cr = r * cw;
      for (let c = 0; c < cw; c++) {
        if (!cellActive[cr + c]) continue;
        if (r === 0 || !cellActive[cr - cw + c]) wallEdges++;
        if (r === ch - 1 || !cellActive[cr + cw + c]) wallEdges++;
        if (c === 0 || !cellActive[cr + c - 1]) wallEdges++;
        if (c === cw - 1 || !cellActive[cr + c + 1]) wallEdges++;
      }
    }

    const md = {
      nx, ny, cw, ch,
      cellActive, vertActive, landVertMask, effectiveSeaCut,
      activeCellCount, wallEdges,
      minRow, maxRow, minCol, maxCol,
      working, xMm, yMm, zMm, normGray, vertColors, vertMatIdx,
      widthMm, depthMm, dxMm, dyMm, metersPerMm,
      bounds: { ...src.bounds },
      filamentMode,
      reliefMode,
      customPalette,
      customPlinthMatIdx,
      customBuildingMatIdx,
      meshStyle,
      flatShaded: meshStyle !== 'standard' || contourStepM > 0 || chunkyAmount >= 0.45,
      earthCurvature: !!opts.earthCurvature,
      footprintShape,
      waterStyle: opts.waterStyle || 'flat',
      floorBaseMm,
      waterLevelMm: effectiveWaterMm,
      distToLandCells,
      maxTotalHeightMm,
      peakM: rawMax,
      spanM,
      scaleDenom,
      partCount,
      triangleCount: activeCellCount * 4 + wallEdges * 2,
      buildingsMesh: null,
      buildingCount: 0
    };

    // 9. Optionales 3D-Gebäude-Mesh (bilineare Geländeanbindung + 0.3 mm Fuß-Einbindung)
    if (opts.buildings && opts.buildings.length > 0 && global.GeoBuildings) {
      const bMesh = global.GeoBuildings.buildBuildingGeometryData(
        md, src.bounds, opts.buildings, opts.zExag
      );
      if (bMesh) {
        md.buildingsMesh = bMesh;
        md.buildingCount = bMesh.buildingCount;
        md.maxTotalHeightMm = Math.max(md.maxTotalHeightMm, bMesh.maxRoofZMm);
        md.triangleCount += bMesh.triCount;
      }
    }

    return md;
  }

  function sampleGridBilinear(arr, nx, ny, colF, rowF) {
    const maxC = nx - 1;
    const maxR = ny - 1;
    const c = Math.max(0, Math.min(maxC, colF));
    const r = Math.max(0, Math.min(maxR, rowF));
    const c0 = Math.floor(c);
    const r0 = Math.floor(r);
    const c1 = Math.min(maxC, c0 + 1);
    const r1 = Math.min(maxR, r0 + 1);
    const fc = c - c0;
    const fr = r - r0;
    const row0 = r0 * nx;
    const row1 = r1 * nx;
    const top = arr[row0 + c0] + (arr[row0 + c1] - arr[row0 + c0]) * fc;
    const bot = arr[row1 + c0] + (arr[row1 + c1] - arr[row1 + c0]) * fc;
    return top + (bot - top) * fr;
  }

  function sampleSlopeDeg(md, colF, rowF) {
    const c = Math.max(1, Math.min(md.nx - 2, Math.round(colF)));
    const r = Math.max(1, Math.min(md.ny - 2, Math.round(rowF)));
    const dzdx = (md.zMm[r * md.nx + c + 1] - md.zMm[r * md.nx + c - 1]) / (2 * md.dxMm);
    const dzdy = (md.zMm[(r + 1) * md.nx + c] - md.zMm[(r - 1) * md.nx + c]) / (2 * md.dyMm);
    return Math.atan(Math.hypot(dzdx, dzdy)) * RAD2DEG;
  }

  global.GeoTerrain = {
    EARTH_RADIUS_KM,
    DEG2RAD,
    RAD2DEG,
    MAX_LAT,
    ASPECT_RATIOS,
    MATERIAL_PALETTES,
    MATERIAL_PALETTES_5SLOT,
    getActivePalette,
    getPlinthMatIdx,
    getBuildingMatIdx,
    clampLat,
    lonToNormX,
    latToNormY,
    computeGeoMetrics,
    buildBoundsFromCenter,
    computeOptimalTileGrid,
    extractCleanPolygons,
    fetchTerrariumElevation,
    computeProcessedHeightfield,
    sampleGridBilinear,
    sampleSlopeDeg
  };
})(window);