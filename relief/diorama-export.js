/* ============================================================================
 * Geo-Relief Studio · diorama-export.js
 * Multi-Object-.3MF-Exporter mit exaktem Z=0-Manifold-Clipping, Paletten-
 * Quantisierung (4/6/8/12 Slots), Steck-Bausatz-Bohrungen & Plate-2-Layout,
 * High-Res Studio-PNG (2x) & komplettem .GLB-Export
 * ============================================================================ */
(function (global) {
  'use strict';

  function hexToRgb(hex) {
    const clean = (hex || '#D8D4CA').replace('#', '');
    const n = parseInt(clean, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function colorDistSq(a, b) {
    const dr = a[0] - b[0];
    const dg = a[1] - b[1];
    const db = a[2] - b[2];
    return dr * dr * 0.30 + dg * dg * 0.59 + db * db * 0.11;
  }

  // =========================================================================
  // 1. PALETTEN-QUANTISIERUNG AUF MAXIMAL N FILAMENT-SLOTS (4 / 6 / 8 / 12)
  // =========================================================================
  function buildQuantizedPalette(colorUsageMap, maxSlots) {
    const entries = [];
    for (const [hex, weight] of colorUsageMap.entries()) {
      entries.push({ hex: hex.toUpperCase(), rgb: hexToRgb(hex), weight });
    }
    entries.sort((a, b) => b.weight - a.weight);

    const limit = Math.max(1, Math.min(12, maxSlots || 6));
    if (entries.length <= limit) {
      return entries.map((e, i) => ({ name: `Diorama_Slot_${i + 1}`, hex: e.hex, rgb: e.rgb }));
    }

    // Farthest-Point + Häufigkeits-gewichtete Auswahl für maximal distinkte Filament-Farben
    const chosen = [entries[0]];
    while (chosen.length < limit) {
      let bestIdx = -1;
      let bestScore = -1;
      for (let i = 0; i < entries.length; i++) {
        if (chosen.includes(entries[i])) continue;
        let minD = Infinity;
        for (let c = 0; c < chosen.length; c++) {
          const d = colorDistSq(entries[i].rgb, chosen[c].rgb);
          if (d < minD) minD = d;
        }
        const score = minD * Math.pow(entries[i].weight, 0.28);
        if (score > bestScore) {
          bestScore = score;
          bestIdx = i;
        }
      }
      if (bestIdx < 0) break;
      chosen.push(entries[bestIdx]);
    }

    return chosen.map((e, i) => ({ name: `Diorama_Slot_${i + 1}`, hex: e.hex, rgb: e.rgb }));
  }

  function findNearestSlot(hex, palette) {
    const rgb = hexToRgb(hex);
    let best = 0;
    let bestD = Infinity;
    for (let i = 0; i < palette.length; i++) {
      const d = colorDistSq(rgb, palette[i].rgb);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
    return best;
  }

  // =========================================================================
  // 2. EXAKTES Z = 0 MANIFOLD-CLIPPING + WASSERDICHTER BODEN-CAP (-Z)
  // =========================================================================
  function lerpPointOnZ0(a, b) {
    const t = (0 - a[2]) / ((b[2] - a[2]) || 1e-9);
    return [
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t,
      0
    ];
  }

  function clipTrianglesAtZZero(tris) {
    // tris: Array<{ a:[x,y,z], b:[x,y,z], c:[x,y,z], hex:string }>
    const out = [];
    const cutSegs = []; // [[p1, p2, hex], ...] auf der Z=0-Ebene
    const EPS = 1e-5;

    for (let i = 0; i < tris.length; i++) {
      const tr = tris[i];
      const pts = [tr.a, tr.b, tr.c];
      const above = [pts[0][2] >= -EPS, pts[1][2] >= -EPS, pts[2][2] >= -EPS];
      const cnt = (above[0] ? 1 : 0) + (above[1] ? 1 : 0) + (above[2] ? 1 : 0);

      if (cnt === 3) {
        out.push(tr);
        continue;
      }
      if (cnt === 0) continue;

      if (cnt === 1) {
        const idxA = above[0] ? 0 : (above[1] ? 1 : 2);
        const A = pts[idxA];
        const B = pts[(idxA + 1) % 3];
        const C = pts[(idxA + 2) % 3];
        const pAB = lerpPointOnZ0(A, B);
        const pAC = lerpPointOnZ0(A, C);
        out.push({ a: A, b: pAB, c: pAC, hex: tr.hex });
        cutSegs.push([pAB, pAC, tr.hex]);
      } else if (cnt === 2) {
        const idxB = !above[0] ? 0 : (!above[1] ? 1 : 2);
        const B = pts[idxB];
        const C = pts[(idxB + 1) % 3];
        const A = pts[(idxB + 2) % 3];
        const pBC = lerpPointOnZ0(B, C);
        const pBA = lerpPointOnZ0(B, A);
        out.push({ a: C, b: A, c: pBA, hex: tr.hex });
        out.push({ a: C, b: pBA, c: pBC, hex: tr.hex });
        cutSegs.push([pBA, pBC, tr.hex]);
      }
    }

    // Schnittkontur bei Z = 0 wasserdicht schließen (Fächer-Cap mit Normale -Z)
    if (cutSegs.length >= 3) {
      let cx = 0, cy = 0;
      for (let i = 0; i < cutSegs.length; i++) {
        cx += cutSegs[i][0][0] + cutSegs[i][1][0];
        cy += cutSegs[i][0][1] + cutSegs[i][1][1];
      }
      const center = [cx / (cutSegs.length * 2), cy / (cutSegs.length * 2), 0];
      for (let i = 0; i < cutSegs.length; i++) {
        const p1 = cutSegs[i][0];
        const p2 = cutSegs[i][1];
        // Normale nach -Z orientieren
        const crossZ = (p2[0] - center[0]) * (p1[1] - center[1]) - (p2[1] - center[1]) * (p1[0] - center[0]);
        if (crossZ <= 0) {
          out.push({ a: center, b: p2, c: p1, hex: cutSegs[i][2] });
        } else {
          out.push({ a: center, b: p1, c: p2, hex: cutSegs[i][2] });
        }
      }
    }

    return out;
  }

  // =========================================================================
  // 3. THREE.JS-MESH -> Z-UP EXPORTER-DREIECKE (MM)
  // =========================================================================
  function extractMeshTrianglesZUp(threeMesh, md, fallbackHex, THREE) {
    threeMesh.updateMatrixWorld(true);
    const geo = threeMesh.geometry;
    if (!geo) return [];
    const pos = geo.getAttribute('position');
    if (!pos) return [];
    const colAttr = geo.getAttribute('color');
    const idx = geo.index;

    const halfW = md.widthMm * 0.5;
    const halfD = md.depthMm * 0.5;
    const matW = threeMesh.matrixWorld;
    const v = new THREE.Vector3();

    const toZUp = (i) => {
      v.fromBufferAttribute(pos, i).applyMatrix4(matW);
      // Inverse von Three.js (tx = ex - halfW, ty = ez, tz = halfD - ey)
      return [v.x + halfW, halfD - v.z, v.y];
    };

    const hexOf = (i0, i1, i2) => {
      if (colAttr) {
        const r = Math.round(((colAttr.getX(i0) + colAttr.getX(i1) + colAttr.getX(i2)) / 3) * 255);
        const g = Math.round(((colAttr.getY(i0) + colAttr.getY(i1) + colAttr.getY(i2)) / 3) * 255);
        const b = Math.round(((colAttr.getZ(i0) + colAttr.getZ(i1) + colAttr.getZ(i2)) / 3) * 255);
        return '#' + [r, g, b].map((c) => Math.max(0, Math.min(255, c)).toString(16).padStart(2, '0')).join('').toUpperCase();
      }
      return fallbackHex || '#D8D4CA';
    };

    const tris = [];
    if (idx) {
      for (let i = 0; i < idx.count; i += 3) {
        const i0 = idx.getX(i), i1 = idx.getX(i + 1), i2 = idx.getX(i + 2);
        tris.push({ a: toZUp(i0), b: toZUp(i1), c: toZUp(i2), hex: hexOf(i0, i1, i2) });
      }
    } else {
      for (let i = 0; i < pos.count; i += 3) {
        tris.push({ a: toZUp(i), b: toZUp(i + 1), c: toZUp(i + 2), hex: hexOf(i, i + 1, i + 2) });
      }
    }
    return tris;
  }

  // Steckloch-Hülse (Ø 1.95 mm, Tiefe 3.0 mm) als sauberes wasserdichtes Referenz-Objekt
  function buildPinSocketCollarTris(ex, ey, ez, hex) {
    const segs = 12;
    const rOuter = 1.65; // Wandstärke rund um 1.95mm Bohrung
    const rInner = 0.975; // Ø 1.95 mm
    const h = 3.0;
    const zTop = Math.max(h + 0.2, ez);
    const zBot = Math.max(0.05, zTop - h);
    const tris = [];

    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const ox0 = ex + Math.cos(a0) * rOuter, oy0 = ey + Math.sin(a0) * rOuter;
      const ox1 = ex + Math.cos(a1) * rOuter, oy1 = ey + Math.sin(a1) * rOuter;
      const ix0 = ex + Math.cos(a0) * rInner, iy0 = ey + Math.sin(a0) * rInner;
      const ix1 = ex + Math.cos(a1) * rInner, iy1 = ey + Math.sin(a1) * rInner;

      const ot0 = [ox0, oy0, zTop], ot1 = [ox1, oy1, zTop];
      const ob0 = [ox0, oy0, zBot], ob1 = [ox1, oy1, zBot];
      const it0 = [ix0, iy0, zTop], it1 = [ix1, iy1, zTop];
      const ib0 = [ix0, iy0, zBot], ib1 = [ix1, iy1, zBot];

      // Außenwand
      tris.push({ a: ob0, b: ob1, c: ot1, hex }, { a: ob0, b: ot1, c: ot0, hex });
      // Innenwand (Steckloch Ø 1.95 mm)
      tris.push({ a: ib1, b: ib0, c: it0, hex }, { a: ib1, b: it0, c: it1, hex });
      // Oberer Ring
      tris.push({ a: ot0, b: ot1, c: it1, hex }, { a: ot0, b: it1, c: it0, hex });
      // Unterer Ring
      tris.push({ a: ob1, b: ob0, c: ib0, hex }, { a: ob1, b: ib0, c: ib1, hex });
    }
    return tris;
  }

  function serializeObjectXml(id, name, tris, palette) {
    const chunks = [
      `    <object id="${id}" name="${name}" type="model" pid="1" pindex="0">\n`,
      `      <mesh>\n        <vertices>\n`
    ];
    for (let i = 0; i < tris.length; i++) {
      const t = tris[i];
      chunks.push(`          <vertex x="${t.a[0].toFixed(3)}" y="${t.a[1].toFixed(3)}" z="${t.a[2].toFixed(3)}"/>\n`);
      chunks.push(`          <vertex x="${t.b[0].toFixed(3)}" y="${t.b[1].toFixed(3)}" z="${t.b[2].toFixed(3)}"/>\n`);
      chunks.push(`          <vertex x="${t.c[0].toFixed(3)}" y="${t.c[1].toFixed(3)}" z="${t.c[2].toFixed(3)}"/>\n`);
    }
    chunks.push(`        </vertices>\n        <triangles>\n`);
    for (let i = 0; i < tris.length; i++) {
      const base = i * 3;
      const p1 = findNearestSlot(tris[i].hex, palette);
      chunks.push(`          <triangle v1="${base}" v2="${base + 1}" v3="${base + 2}" pid="1" p1="${p1}"/>\n`);
    }
    chunks.push(`        </triangles>\n      </mesh>\n    </object>\n`);
    return chunks.join('');
  }

  // =========================================================================
  // 4. MULTI-OBJECT DIORAMA .3MF-EXPORTER
  // =========================================================================
  function downloadDiorama3MF(opts) {
    const {
      md,
      shadeMode,
      placeName,
      dioramaGroup,
      targetMode,
      maxSlots,
      includePlate2,
      THREE
    } = opts;

    const EX = global.GeoExporters;
    const GT = global.GeoTerrain;
    const fMode = (maxSlots && maxSlots <= 5) ? 'slots5' : 'detail12';
    const terrainPalette = GT.getActivePalette(shadeMode, fMode, false);
    const terrainMesh = EX.buildIndexedManifoldMesh(md, shadeMode, fMode);

    // 1. Farb-Nutzung für Paletten-Quantisierung sammeln
    const colorUsage = new Map();
    const bumpColor = (hex, w = 1) => {
      const h = (hex || '#D8D4CA').toUpperCase();
      colorUsage.set(h, (colorUsage.get(h) || 0) + w);
    };

    for (let i = 0; i < terrainMesh.tris.length; i += 4) {
      const mIdx = Math.min(terrainPalette.length - 1, terrainMesh.tris[i + 3]);
      bumpColor(terrainPalette[mIdx].hex, 1);
    }

    // 2. Alle Diorama-Objekte (Plinthe, Plakette, Assets, Wellenkränze) extrahieren & bei Z=0 clippen
    const extraObjects = [];
    const plate2Parts = [];
    let objId = 3;

    if (dioramaGroup) {
      dioramaGroup.updateMatrixWorld(true);
      dioramaGroup.traverse((node) => {
        if (!node.isMesh || node.userData.skipExport || !node.visible) return;
        const fallbackHex = node.userData.exportColorHex ||
          (node.material && node.material.color ? '#' + node.material.color.getHexString().toUpperCase() : '#D8D4CA');
        const rawTris = extractMeshTrianglesZUp(node, md, fallbackHex, THREE);
        if (rawTris.length === 0) return;

        // Steck-Bausatz: schwebende Teile optional flach auf Plate 2 ablegen
        const isAirborne = !!node.userData.isAirborneKitPart;
        if (targetMode === 'print_kit' && isAirborne && includePlate2) {
          let minZ = Infinity, minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
          for (const tr of rawTris) {
            for (const p of [tr.a, tr.b, tr.c]) {
              if (p[2] < minZ) minZ = p[2];
              if (p[0] < minX) minX = p[0];
              if (p[0] > maxX) maxX = p[0];
              if (p[1] < minY) minY = p[1];
              if (p[1] > maxY) maxY = p[1];
            }
          }
          plate2Parts.push({
            name: node.userData.exportName || `Kit_Part_${objId}`,
            tris: rawTris,
            minZ,
            cx: (minX + maxX) * 0.5,
            cy: (minY + maxY) * 0.5,
            span: Math.max(maxX - minX, maxY - minY, 8)
          });
          // Steckloch-Hülse im Terrain (Ø 1.95 mm, Tiefe 3.0 mm) erzeugen
          if (node.userData.pinAnchorZUp) {
            const pa = node.userData.pinAnchorZUp;
            const socketTris = buildPinSocketCollarTris(pa[0], pa[1], pa[2], '#B7B2A8');
            extraObjects.push({ id: objId++, name: `PinSocket_195mm_${objId}`, tris: socketTris });
            bumpColor('#B7B2A8', socketTris.length);
          }
          return;
        }

        const clipped = clipTrianglesAtZZero(rawTris);
        if (clipped.length === 0) return;
        for (const tr of clipped) bumpColor(tr.hex, 2);
        extraObjects.push({
          id: objId++,
          name: node.userData.exportName || `Diorama_Obj_${objId}`,
          tris: clipped
        });
      });
    }

    // Plate 2 flach neben der Haupt-Plinthe bei Z = 0 anordnen
    if (plate2Parts.length > 0) {
      let cursorY = 12;
      const plate2X = md.widthMm + 28;
      for (const part of plate2Parts) {
        const shifted = part.tris.map((tr) => ({
          a: [tr.a[0] - part.cx + plate2X, tr.a[1] - part.cy + cursorY, tr.a[2] - part.minZ],
          b: [tr.b[0] - part.cx + plate2X, tr.b[1] - part.cy + cursorY, tr.b[2] - part.minZ],
          c: [tr.c[0] - part.cx + plate2X, tr.c[1] - part.cy + cursorY, tr.c[2] - part.minZ],
          hex: tr.hex
        }));
        for (const tr of shifted) bumpColor(tr.hex, 2);
        extraObjects.push({ id: objId++, name: `Plate2_${part.name}`, tris: shifted });
        cursorY += part.span + 8;
      }
    }

    // 3. Finale quantisierte Slicer-Palette (max. N Slots)
    const palette = buildQuantizedPalette(colorUsage, maxSlots || 6);

    // 4. 3MF-XML zusammenbauen
    const slug = EX.slugifyName(placeName);
    const chunks = [
      `<?xml version="1.0" encoding="UTF-8"?>\n` +
      `<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02">\n` +
      `  <metadata name="Title">Geo-Diorama ${slug}</metadata>\n` +
      `  <metadata name="Application">Geo-Relief Studio · Diorama</metadata>\n` +
      `  <resources>\n` +
      `    <basematerials id="1">\n`
    ];
    for (const m of palette) {
      chunks.push(`      <base name="${m.name}" displaycolor="${m.hex}"/>\n`);
    }
    chunks.push(
      `    </basematerials>\n` +
      `    <object id="2" name="Diorama_Terrain_${slug}" type="model" pid="1" pindex="0">\n` +
      `      <mesh>\n        <vertices>\n`
    );

    const tv = terrainMesh.verts;
    for (let i = 0; i < terrainMesh.vCount; i++) {
      const p = i * 6;
      chunks.push(`          <vertex x="${tv[p].toFixed(3)}" y="${tv[p + 1].toFixed(3)}" z="${tv[p + 2].toFixed(3)}"/>\n`);
    }
    chunks.push(`        </vertices>\n        <triangles>\n`);

    const tSlotCache = terrainPalette.map((m) => findNearestSlot(m.hex, palette));
    for (let i = 0; i < terrainMesh.tris.length; i += 4) {
      const mIdx = Math.min(terrainPalette.length - 1, terrainMesh.tris[i + 3]);
      chunks.push(`          <triangle v1="${terrainMesh.tris[i]}" v2="${terrainMesh.tris[i + 1]}" v3="${terrainMesh.tris[i + 2]}" pid="1" p1="${tSlotCache[mIdx]}"/>\n`);
    }
    chunks.push(`        </triangles>\n      </mesh>\n    </object>\n`);

    for (const obj of extraObjects) {
      chunks.push(serializeObjectXml(obj.id, obj.name, obj.tris, palette));
    }

    chunks.push(`  </resources>\n  <build>\n    <item objectid="2"/>\n`);
    for (const obj of extraObjects) {
      chunks.push(`    <item objectid="${obj.id}"/>\n`);
    }
    chunks.push(`  </build>\n</model>\n`);

    const contentTypes =
      `<?xml version="1.0" encoding="UTF-8"?>\n` +
      `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">\n` +
      `  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>\n` +
      `  <Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/>\n` +
      `</Types>\n`;

    const rels =
      `<?xml version="1.0" encoding="UTF-8"?>\n` +
      `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n` +
      `  <Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/>\n` +
      `</Relationships>\n`;

    const zipBytes = EX.packZipStore([
      { name: '[Content_Types].xml', data: contentTypes },
      { name: '_rels/.rels', data: rels },
      { name: '3D/3dmodel.model', data: chunks.join('') }
    ]);

    const modeTag = targetMode === 'print_kit' ? 'SteckBausatz' : 'Einteilig';
    const fname = `GeoDiorama_${slug}_${modeTag}_${palette.length}Slots_${Math.round(md.widthMm)}mm.3mf`;
    EX.triggerDownload(new Blob([zipBytes], { type: 'model/3mf' }), fname);
  }

  // =========================================================================
  // 5. SHOWCASE-EXPORTE: HIGH-RES STUDIO-PNG (2x) & KOMPLETTES .GLB
  // =========================================================================
  function downloadStudioPNG(renderer, scene, camera, placeName) {
    const EX = global.GeoExporters;
    const prevPR = renderer.getPixelRatio();
    renderer.setPixelRatio(Math.min(2.5, (global.devicePixelRatio || 1) * 2));
    renderer.render(scene, camera);

    const dataUrl = renderer.domElement.toDataURL('image/png');
    renderer.setPixelRatio(prevPR);
    renderer.render(scene, camera);

    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `GeoDiorama_${EX.slugifyName(placeName)}_Studio2x.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function downloadDioramaGLB(exportRoot, GLTFExporterClass, placeName) {
    const EX = global.GeoExporters;
    if (!GLTFExporterClass || !exportRoot) return;
    const exporter = new GLTFExporterClass();
    exporter.parse(
      exportRoot,
      (result) => {
        if (result instanceof ArrayBuffer) {
          EX.triggerDownload(
            new Blob([result], { type: 'model/gltf-binary' }),
            `GeoDiorama_${EX.slugifyName(placeName)}.glb`
          );
        }
      },
      (err) => {
        console.error('GLB Export Error:', err);
      },
      { binary: true }
    );
  }

  global.GeoDioramaExport = {
    clipTrianglesAtZZero,
    buildQuantizedPalette,
    downloadDiorama3MF,
    downloadStudioPNG,
    downloadDioramaGLB
  };
})(window);
