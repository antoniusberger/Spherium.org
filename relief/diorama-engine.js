/* ============================================================================
 * Geo-Relief Studio · diorama-engine.js
 * Geografische Biom- & Baumgrenzen-Logik, Bühnen-Komposition („Schauseite“),
 * Hero-First, Poisson-Disk-Vignetten, Lichtstimmungen & animierte Ziel-Modus-
 * Transition + Direkt-Manipulation im 3D-Viewport
 * ============================================================================ */
(function (global) {
  'use strict';

  // =========================================================================
  // 1. KURATIERTE STUDIO-LICHTSTIMMUNGEN (4 PRESETS)
  // =========================================================================
  const LIGHTING_PRESETS = {
    atelier: {
      nameDe: 'Atelier-Ton',
      nameEn: 'Atelier Clay',
      sunAz: 315,
      sunEl: 34,
      sunColor: 0xFFFDF8,
      sunIntensity: 1.52,
      hemiSky: 0xFAFBFD,
      hemiGround: 0xD8D3C6,
      hemiIntensity: 0.80,
      rimColor: 0xDCE8F7,
      rimIntensity: 0.30,
      bgGradient: 'radial-gradient(circle at 50% 44%, #F4F2EC 0%, #E7E3D9 64%, #DBD6C9 100%)',
      waterColor: 0x5B86A6
    },
    golden: {
      nameDe: 'Goldene Stunde',
      nameEn: 'Golden Hour',
      sunAz: 262,
      sunEl: 19,
      sunColor: 0xFFD9A6,
      sunIntensity: 1.85,
      hemiSky: 0xFFE9CC,
      hemiGround: 0xB89E84,
      hemiIntensity: 0.72,
      rimColor: 0xF5B97A,
      rimIntensity: 0.42,
      bgGradient: 'radial-gradient(circle at 50% 42%, #F6EFE4 0%, #E8DAC7 65%, #D9C6AE 100%)',
      waterColor: 0x4E738C
    },
    morning: {
      nameDe: 'Morgennebel',
      nameEn: 'Morning Mist',
      sunAz: 68,
      sunEl: 25,
      sunColor: 0xF2F7FF,
      sunIntensity: 1.28,
      hemiSky: 0xE6EFF7,
      hemiGround: 0xC9CFD4,
      hemiIntensity: 0.94,
      rimColor: 0xC5DCF2,
      rimIntensity: 0.36,
      bgGradient: 'radial-gradient(circle at 50% 44%, #EFF3F6 0%, #DFE6EC 65%, #CFD8E0 100%)',
      waterColor: 0x6A91AA
    },
    nordic: {
      nameDe: 'Nordisch',
      nameEn: 'Nordic Crisp',
      sunAz: 332,
      sunEl: 28,
      sunColor: 0xF7FAFF,
      sunIntensity: 1.48,
      hemiSky: 0xEBF1F6,
      hemiGround: 0xC5C8CC,
      hemiIntensity: 0.84,
      rimColor: 0xBFD4E8,
      rimIntensity: 0.38,
      bgGradient: 'radial-gradient(circle at 50% 44%, #F2F3F4 0%, #E3E5E7 65%, #D4D7DA 100%)',
      waterColor: 0x4E6A7D
    }
  };

  // =========================================================================
  // 2. DETERMINISTISCHER PRNG (MULBERRY32)
  // =========================================================================
  function createRng(seed) {
    let s = (Number(seed) || 1337) >>> 0;
    return function next() {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // =========================================================================
  // 3. GEOGRAFISCHE BIOM- & BAUMGRENZEN-BERECHNUNG (REIN LOKAL)
  // =========================================================================
  function computeTreelineM(absLat) {
    if (absLat >= 68) return 0;
    if (absLat <= 18) return 3800;
    const t = (absLat - 18) / 50;
    return Math.max(0, Math.round(3800 * (1 - Math.pow(t, 1.28))));
  }

  function classifyBiome(bounds, md, overrideBiome, placeName = '') {
    const midLat = bounds ? (bounds.north + bounds.south) * 0.5 : 47;
    const midLon = bounds ? (bounds.west + bounds.east) * 0.5 : 11;
    const absLat = Math.abs(midLat);
    const treelineM = computeTreelineM(absLat);
    const nameLower = String(placeName || '').toLowerCase();

    // Wasseranteil der aktiven Vertices bestimmen
    let activeCount = 0;
    let waterCount = 0;
    for (let i = 0; i < md.nx * md.ny; i++) {
      if (!md.vertActive[i]) continue;
      activeCount++;
      if (md.effectiveSeaCut && md.landVertMask && md.landVertMask[i] === 0) {
        waterCount++;
      }
    }
    const waterRatio = activeCount > 0 ? waterCount / activeCount : 0;

    // Geografische Region (Kontinent / Subregion) für länderspezifische Tier- & Pflanzenwelt
    let region = 'temperate';
    const inSubSaharanAfrica = (midLat <= 16 && midLat >= -35 && midLon >= -18 && midLon <= 52);
    const inMenaDesert = (midLat > 14 && midLat <= 37 && midLon >= -17 && midLon <= 62);
    const inAustralia = (midLat <= -10 && midLat >= -45 && midLon >= 112 && midLon <= 156);
    const inEastAsia = (midLat >= 18 && midLat <= 50 && midLon >= 96 && midLon <= 148);
    const inSouthAmerica = (midLat <= 13 && midLat >= -56 && midLon >= -82 && midLon <= -34);
    const inAmericasDesert = (midLat >= 18 && midLat <= 37 && midLon >= -120 && midLon <= -98);
    const inAntarctic = (midLat <= -52) || nameLower.includes('antarct');

    let biome = overrideBiome && overrideBiome !== 'auto' ? overrideBiome : null;
    if (!biome) {
      if (inAntarctic) {
        biome = 'arctic';
        region = 'antarctic';
      } else if (midLat >= 62) {
        biome = 'arctic';
        region = 'arctic';
      } else if (inAustralia) {
        biome = 'desert';
        region = 'oceania';
      } else if (inSubSaharanAfrica) {
        biome = 'savanna';
        region = 'africa_savanna';
      } else if (inMenaDesert && waterRatio < 0.15) {
        biome = 'desert';
        region = 'desert_mena';
      } else if (inAmericasDesert && waterRatio < 0.12) {
        biome = 'desert';
        region = 'desert_americas';
      } else if (inEastAsia) {
        biome = waterRatio >= 0.24 ? 'coastal' : 'temperate';
        region = 'east_asia';
      } else if (inSouthAmerica) {
        biome = md.peakM >= 2200 ? 'alpine' : 'tropical';
        region = 'south_america';
      } else if (absLat <= 23 && waterRatio >= 0.10) {
        biome = 'tropical';
        region = 'tropical';
      } else if (md.peakM >= 1850 && absLat >= 30) {
        biome = 'alpine';
        region = 'alpine';
      } else if (waterRatio >= 0.22) {
        biome = 'coastal';
        region = 'coastal';
      } else {
        biome = 'temperate';
        region = 'temperate';
      }
    } else {
      region = biome === 'desert'
        ? (midLon < -30 ? 'desert_americas' : (inAustralia ? 'oceania' : 'desert_mena'))
        : (biome === 'savanna' ? 'africa_savanna' : biome);
    }

    const labelsDe = {
      arctic: region === 'antarctic' ? 'Antarktis & Südpolar' : 'Arktis & Tundra',
      alpine: region === 'south_america' ? 'Anden & Hochgebirge' : 'Alpin & Hochgebirge',
      temperate: region === 'east_asia' ? 'Ostasien & Bergwald' : 'Gemäßigter Wald',
      coastal: region === 'east_asia' ? 'Ostasien & Küste' : 'Küste & Fjord',
      tropical: 'Tropen & Insel',
      savanna: 'Afrikanische Savanne',
      desert: region === 'oceania' ? 'Australien & Outback' : (region === 'desert_americas' ? 'Wüste (Amerika)' : 'Wüste & Oase')
    };
    const labelsEn = {
      arctic: region === 'antarctic' ? 'Antarctic & Polar' : 'Arctic & Tundra',
      alpine: region === 'south_america' ? 'Andes Mountains' : 'Alpine Peaks',
      temperate: region === 'east_asia' ? 'East Asia Forest' : 'Temperate Forest',
      coastal: region === 'east_asia' ? 'East Asia Coast' : 'Coast & Fjord',
      tropical: 'Tropical Island',
      savanna: 'African Savanna',
      desert: region === 'oceania' ? 'Australian Outback' : 'Arid & Desert'
    };

    return {
      id: biome,
      region,
      labelDe: labelsDe[biome] || biome,
      labelEn: labelsEn[biome] || biome,
      midLat,
      midLon,
      absLat,
      treelineM,
      waterRatio
    };
  }

  // =========================================================================
  // 4. KOORDINATEN-HELFER (GRID <-> THREE.JS MM)
  // =========================================================================
  function gridToThreeXZ(md, colF, rowF) {
    const GT = global.GeoTerrain;
    const ex = GT.sampleGridBilinear(md.xMm, md.nx, md.ny, colF, rowF);
    const ey = GT.sampleGridBilinear(md.yMm, md.nx, md.ny, colF, rowF);
    const ez = GT.sampleGridBilinear(md.zMm, md.nx, md.ny, colF, rowF);
    return {
      x: ex - md.widthMm * 0.5,
      y: ez,
      z: md.depthMm * 0.5 - ey
    };
  }

  function isCellWater(md, colF, rowF) {
    if (!md.effectiveSeaCut || !md.landVertMask) return false;
    const c = Math.max(0, Math.min(md.nx - 1, Math.round(colF)));
    const r = Math.max(0, Math.min(md.ny - 1, Math.round(rowF)));
    return md.landVertMask[r * md.nx + c] === 0;
  }

  function isCellActive(md, colF, rowF) {
    const c = Math.floor(colF);
    const r = Math.floor(rowF);
    if (c < 1 || c >= md.cw - 1 || r < 1 || r >= md.ch - 1) return false;
    return md.cellActive[r * md.cw + c] === 1;
  }

  // =========================================================================
  // 5. BÜHNEN-KOMPOSITION („SCHAUSEITE“, HERO-FIRST, VIGNETTEN, POISSON-DISK)
  // =========================================================================
  function composeDioramaScene(md, assetPool, opts) {
    const GT = global.GeoTerrain;
    const rng = createRng(opts.seed || 42);
    const biomeInfo = classifyBiome(md.bounds, md, opts.biomeOverride, opts.placeName || '');
    const manifest = assetPool.getManifest();
    const density = Math.max(0.15, Math.min(1.0, opts.density !== undefined ? opts.density : 0.62));
    const scaleFactor = Math.max(0.65, Math.min(1.5, md.widthMm / 150));

    // Passende Assets für Region & Biom filtern (regionale Spezial-Tiere strikt bevorzugen!)
    const forBiome = (role, surface) => {
      const exactRegion = manifest.filter((m) => {
        if (role && m.role !== role) return false;
        if (surface && m.surface !== surface) return false;
        return m.regions && m.regions.includes(biomeInfo.region);
      });
      if (exactRegion.length > 0) return exactRegion;

      return manifest.filter((m) => {
        if (role && m.role !== role) return false;
        if (surface && m.surface !== surface) return false;
        if (m.regions && m.regions.length > 0 && !m.regions.includes(biomeInfo.id)) {
          if (m.role !== 'prop' && m.role !== 'sky') return false;
        }
        return true;
      });
    };

    const items = [];
    const placedDisks = []; // { x, z, r }
    const dioramaPads = []; // für smoothstep Terrain-Flattening
    let uidCounter = 1;

    function canPlaceAt(x, z, rMm) {
      for (let i = 0; i < placedDisks.length; i++) {
        const d = placedDisks[i];
        if (Math.hypot(x - d.x, z - d.z) < (rMm + d.r) * 0.85) return false;
      }
      return true;
    }

    function pickHeightMm(meta) {
      const [hMin, hMax] = meta.targetHeightMm || [8, 12];
      return (hMin + rng() * (hMax - hMin)) * scaleFactor;
    }

    function addItem(meta, colF, rowF, extra = {}) {
      const p = gridToThreeXZ(md, colF, rowF);
      const scaleMm = extra.scaleMm || pickHeightMm(meta);
      const fpMm = (meta.footprintRadiusMm || 5) * scaleFactor;

      const item = {
        uid: `dio_${uidCounter++}`,
        assetId: meta.id,
        name: meta.name,
        role: meta.role,
        poseProfile: meta.poseProfile || 'land_grounded',
        surface: meta.surface,
        colF,
        rowF,
        x: p.x,
        z: p.z,
        groundY: p.y,
        airY: extra.airY || (p.y + 18),
        hugPos: extra.hugPos || null,
        perchPos: extra.perchPos || null,
        scaleMm,
        rotY: extra.rotY !== undefined ? extra.rotY : rng() * Math.PI * 2,
        roll: (rng() - 0.5) * 0.14,
        breachPitch: 0.44 + rng() * 0.28, // +25° bis +41°
        embedDepthMm: meta.embedDepthMm || 0.6,
        sinkRatio: meta.sinkRatio || 0,
        bendStrength: meta.bendStrength || 0,
        footprintRadiusMm: fpMm,
        tintShift: (rng() - 0.5) * 0.08
      };

      items.push(item);
      if (meta.surface !== 'sky') {
        placedDisks.push({ x: p.x, z: p.z, r: fpMm });
      }
      if (meta.surface === 'land' || meta.surface === 'coast') {
        if (meta.role === 'hero' || meta.id === 'alpine_cabin' || meta.id === 'lighthouse') {
          dioramaPads.push({
            colF,
            rowF,
            radiusCells: Math.max(1.8, (fpMm * 0.72) / Math.max(0.2, md.dxMm))
          });
        }
      }
      return item;
    }

    // Hilfsfunktion: Kandidaten-Raster sammeln
    const waterCandidates = [];
    const coastCandidates = [];
    const landCandidates = [];
    const steepFlankCandidates = [];
    const peakCandidates = [];

    const stepR = Math.max(2, Math.floor(md.ny / 34));
    const stepC = Math.max(2, Math.floor(md.nx / 34));

    for (let r = 3; r < md.ny - 3; r += stepR) {
      for (let c = 3; c < md.nx - 3; c += stepC) {
        if (!isCellActive(md, c, r)) continue;
        const idx = r * md.nx + c;
        const water = isCellWater(md, c, r);
        const elevM = md.working[idx];
        const slopeDeg = GT.sampleSlopeDeg(md, c, r);
        const distLand = md.distToLandCells ? md.distToLandCells[idx] : 99;
        const rowNorm = r / Math.max(1, md.ny - 1); // 0 = hinten (Nord), 1 = vorne (Schauseite)

        if (water) {
          if (distLand >= 3.5) {
            waterCandidates.push({ c, r, distLand, rowNorm });
          }
        } else {
          if (distLand <= 2.5 && md.effectiveSeaCut && biomeInfo.waterRatio > 0.06 && slopeDeg < 34) {
            coastCandidates.push({ c, r, elevM, slopeDeg, rowNorm });
          }
          landCandidates.push({ c, r, elevM, slopeDeg, rowNorm });
          if (slopeDeg >= 24 && elevM > md.peakM * 0.45) {
            steepFlankCandidates.push({ c, r, elevM, slopeDeg });
          }
          if (elevM > md.peakM * 0.65) {
            peakCandidates.push({ c, r, elevM, slopeDeg });
          }
        }
      }
    }

    // -----------------------------------------------------------------------
    // A. HERO-FIRST PLATZIERUNG (Vordergrund / prägnante Punkte)
    // -----------------------------------------------------------------------
    // 1. Wasser-Hero (Wal im offenen Wasser, bevorzugt im vorderen Bühnenbereich)
    if (waterCandidates.length > 0) {
      const waterHeroes = forBiome('hero', 'water');
      if (waterHeroes.length > 0) {
        waterCandidates.sort((a, b) => (b.rowNorm * 2 + Math.min(b.distLand, 12) * 0.15) - (a.rowNorm * 2 + Math.min(a.distLand, 12) * 0.15));
        const pickPool = waterCandidates.slice(0, Math.max(1, Math.min(12, waterCandidates.length)));
        const cand = pickPool[Math.floor(rng() * pickPool.length)];
        const meta = waterHeroes[Math.floor(rng() * waterHeroes.length)];
        const p = gridToThreeXZ(md, cand.c, cand.r);
        if (canPlaceAt(p.x, p.z, meta.footprintRadiusMm * scaleFactor)) {
          addItem(meta, cand.c, cand.r, { rotY: (rng() - 0.5) * 1.4 });
        }
      }

      // Fischschwarm (marine_school: 3-5 Fische entlang einer sanften Strömungskurve)
      const schoolMeta = manifest.find((m) => m.poseProfile === 'marine_school');
      if (schoolMeta && waterCandidates.length > 4 && density >= 0.35) {
        const anchor = waterCandidates[Math.floor(rng() * Math.min(waterCandidates.length, 18))];
        const count = 3 + Math.floor(rng() * 3);
        const dirAng = rng() * Math.PI * 2;
        const ap = gridToThreeXZ(md, anchor.c, anchor.r);
        if (canPlaceAt(ap.x, ap.z, 8 * scaleFactor)) {
          for (let k = 0; k < count; k++) {
            const offC = Math.cos(dirAng) * (k - 1.5) * 2.1 + Math.sin(dirAng) * Math.sin(k * 1.1) * 1.2;
            const offR = Math.sin(dirAng) * (k - 1.5) * 2.1 - Math.cos(dirAng) * Math.sin(k * 1.1) * 1.2;
            const fc = anchor.c + offC;
            const fr = anchor.r + offR;
            if (isCellActive(md, fc, fr) && isCellWater(md, fc, fr)) {
              addItem(schoolMeta, fc, fr, { rotY: dirAng + (rng() - 0.5) * 0.35 });
            }
          }
        }
      }
    }

    // 2. Küsten-Hero (Leuchtturm auf exponierter Küstenstelle)
    if (coastCandidates.length > 0) {
      const coastHeroes = forBiome('hero', 'coast');
      if (coastHeroes.length > 0) {
        const cand = coastCandidates[Math.floor(rng() * coastCandidates.length)];
        const meta = coastHeroes[0];
        const p = gridToThreeXZ(md, cand.c, cand.r);
        if (canPlaceAt(p.x, p.z, meta.footprintRadiusMm * scaleFactor)) {
          addItem(meta, cand.c, cand.r, { rotY: rng() * Math.PI * 2 });
        }
      }
    }

    // 3. Land-Hero (Berghütte, Hirsch/Steinbock oder Eisbär auf sichtbarem flachem Plateau)
    const landHeroes = forBiome('hero', 'land');
    const flatLand = landCandidates.filter((pt) => pt.slopeDeg <= 24 && pt.elevM <= Math.max(800, biomeInfo.treelineM + 500));
    const heroTargetCount = waterCandidates.length > 0 ? 1 : 2;
    for (let h = 0; h < heroTargetCount && landHeroes.length > 0 && flatLand.length > 0; h++) {
      const meta = landHeroes[h % landHeroes.length];
      for (let attempt = 0; attempt < 24; attempt++) {
        const cand = flatLand[Math.floor(rng() * flatLand.length)];
        const p = gridToThreeXZ(md, cand.c, cand.r);
        if (canPlaceAt(p.x, p.z, meta.footprintRadiusMm * scaleFactor)) {
          // Blickrichtung dezent zur Schauseite (+Z)
          addItem(meta, cand.c, cand.r, { rotY: (rng() - 0.5) * 1.1 });
          break;
        }
      }
    }

    // -----------------------------------------------------------------------
    // B. FLORA & FELSEN PER POISSON-DISK + VIGNETTEN (BÜHNEN-GEWICHTUNG)
    // -----------------------------------------------------------------------
    const floraPool = forBiome('flora', 'land');
    const propPool = forBiome('prop', 'land');
    const maxVignettes = Math.round(6 + density * 18);

    if (floraPool.length > 0 && biomeInfo.treelineM > 0 && landCandidates.length > 0) {
      const validFloraSpots = landCandidates.filter(
        (pt) => pt.elevM <= biomeInfo.treelineM && pt.slopeDeg <= 34
      );

      for (let v = 0; v < maxVignettes && validFloraSpots.length > 0; v++) {
        // Schauseite: Bäume leicht stärker im hinteren Bereich gewichten (rowNorm < 0.78)
        let center = null;
        for (let tries = 0; tries < 14; tries++) {
          const cand = validFloraSpots[Math.floor(rng() * validFloraSpots.length)];
          if (cand.rowNorm > 0.78 && rng() < 0.65) continue;
          center = cand;
          break;
        }
        if (!center) continue;

        const groupSize = 2 + Math.floor(rng() * 3); // 2-4 Bäume pro Vignette
        const primaryMeta = floraPool[Math.floor(rng() * floraPool.length)];
        const radiusCells = Math.max(2.5, (primaryMeta.footprintRadiusMm * 2.1) / Math.max(0.2, md.dxMm));

        for (let g = 0; g < groupSize; g++) {
          const ang = rng() * Math.PI * 2;
          const dist = g === 0 ? 0 : (0.55 + rng() * 0.75) * radiusCells;
          const fc = center.c + Math.cos(ang) * dist;
          const fr = center.r + Math.sin(ang) * dist;
          if (!isCellActive(md, fc, fr) || isCellWater(md, fc, fr)) continue;

          const elevM = GT.sampleGridBilinear(md.working, md.nx, md.ny, fc, fr);
          const slopeDeg = GT.sampleSlopeDeg(md, fc, fr);
          if (elevM > biomeInfo.treelineM || slopeDeg > (primaryMeta.maxSlopeDeg || 34)) continue;

          const meta = (g === 0 || rng() < 0.72) ? primaryMeta : floraPool[Math.floor(rng() * floraPool.length)];
          const p = gridToThreeXZ(md, fc, fr);
          if (canPlaceAt(p.x, p.z, meta.footprintRadiusMm * scaleFactor * 0.82)) {
            addItem(meta, fc, fr);
          }
        }
      }
    }

    // Felsen / Findlinge als Akzente (auch oberhalb der Baumgrenze / Arktis)
    const boulderCount = Math.round(3 + density * 9);
    if (propPool.length > 0 && landCandidates.length > 0) {
      for (let b = 0; b < boulderCount; b++) {
        const cand = landCandidates[Math.floor(rng() * landCandidates.length)];
        if (cand.slopeDeg > 42) continue;
        const meta = propPool[Math.floor(rng() * propPool.length)];
        const p = gridToThreeXZ(md, cand.c, cand.r);
        if (canPlaceAt(p.x, p.z, meta.footprintRadiusMm * scaleFactor)) {
          addItem(meta, cand.c, cand.r);
        }
      }
    }

    // -----------------------------------------------------------------------
    // C. HIMMEL: WOLKEN (cloud_hug) & VÖGEL (sky_pin)
    // -----------------------------------------------------------------------
    const cloudMeta = manifest.find((m) => m.poseProfile === 'cloud_hug');
    const cloudCount = Math.max(1, Math.round(1 + density * 2.5));
    if (cloudMeta && landCandidates.length > 0) {
      const flankPool = steepFlankCandidates.length > 0 ? steepFlankCandidates : landCandidates;
      for (let k = 0; k < cloudCount; k++) {
        const anchor = flankPool[Math.floor(rng() * flankPool.length)];
        const p = gridToThreeXZ(md, anchor.c, anchor.r);
        const airY = Math.max(md.maxTotalHeightMm + 8, p.y + 12 + rng() * 9);
        // Für Einteilig-Modus: direkt an steile Bergflanke andocken (0.8 mm Überlappung)
        const hugPos = [p.x * 0.94, Math.max(md.floorBaseMm + 3, p.y - 0.8), p.z * 0.94];
        addItem(cloudMeta, anchor.c, anchor.r, { airY, hugPos });
      }
    }

    const birdMeta = manifest.find((m) => m.poseProfile === 'sky_pin');
    const birdCount = Math.max(1, Math.round(1 + density * 2.2));
    if (birdMeta && (peakCandidates.length > 0 || landCandidates.length > 0)) {
      const perchPool = peakCandidates.length > 0 ? peakCandidates : landCandidates;
      for (let k = 0; k < birdCount; k++) {
        const perch = perchPool[Math.floor(rng() * perchPool.length)];
        const p = gridToThreeXZ(md, perch.c, perch.r);
        const airY = Math.max(md.maxTotalHeightMm + 11, p.y + 14 + rng() * 8);
        addItem(birdMeta, perch.c, perch.r, {
          airY,
          perchPos: [p.x, p.y, p.z]
        });
      }
    }

    return {
      biome: biomeInfo,
      items,
      dioramaPads
    };
  }

  global.GeoDioramaEngine = {
    LIGHTING_PRESETS,
    computeTreelineM,
    classifyBiome,
    gridToThreeXZ,
    composeDioramaScene
  };
})(window);
