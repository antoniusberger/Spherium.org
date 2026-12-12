/* ============================================================================
 * Geo-Relief Studio · exporters.js
 * Wasserdichter Manifold-Mesh-Builder, Binary-STL, farbiges .3MF (ZIP/XML),
 * farbiges Wavefront-.OBJ & normalisierte Graustufen-Heightmap (.PNG)
 * ============================================================================ */
(function (global) {
  'use strict';

  function slugifyName(name) {
    return (name || 'Relief')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9]+/g, '_')
      .replace(/^_|_$/g, '')
      .slice(0, 28) || 'Relief';
  }

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  // =========================================================================
  // 1. GEMEINSAMER WASSERDICHTER MANIFOLD-MESH-BUILDER (Z-UP IN MM)
  // =========================================================================
  function buildIndexedManifoldMesh(md, shadeMode, filamentMode) {
    const {
      nx, ny, cw, ch, cellActive, vertActive, minRow, minCol,
      xMm, yMm, zMm, vertColors, vertMatIdx, depthMm, dxMm, dyMm
    } = md;

    const fMode = filamentMode || md.filamentMode || 'detail12';
    const hasExplicitXY = !!(xMm && yMm);

    const topMap = new Int32Array(nx * ny).fill(-1);
    const botMap = new Int32Array(nx * ny).fill(-1);
    const verts = []; // [x, y, z, r, g, b]
    let vCount = 0;

    for (let r = 0; r < ny; r++) {
      const yFallback = depthMm - (r - minRow) * dyMm;
      for (let c = 0; c < nx; c++) {
        const i = r * nx + c;
        if (!vertActive[i]) continue;
        const x = hasExplicitXY ? xMm[i] : (c - minCol) * dxMm;
        const y = hasExplicitXY ? yMm[i] : yFallback;
        const cr = vertColors[i * 3];
        const cg = vertColors[i * 3 + 1];
        const cb = vertColors[i * 3 + 2];

        topMap[i] = vCount++;
        verts.push(x, y, zMm[i], cr, cg, cb);

        botMap[i] = vCount++;
        verts.push(x, y, 0, cr, cg, cb);
      }
    }

    const plinthMatIdx = (md.customPlinthMatIdx !== null && md.customPlinthMatIdx !== undefined)
      ? md.customPlinthMatIdx
      : global.GeoTerrain.getPlinthMatIdx(shadeMode, fMode);
    const tris = []; // [v1, v2, v3, matIdx]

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

        const t00 = topMap[i00], t10 = topMap[i10], t01 = topMap[i01], t11 = topMap[i11];
        const b00 = botMap[i00], b10 = botMap[i10], b01 = botMap[i01], b11 = botMap[i11];

        // Oberseite (+Z) mit Dreiecks-Farbmaterial
        tris.push(t00, t01, t11, vertMatIdx[i01]);
        tris.push(t00, t11, t10, vertMatIdx[i10]);

        // Umlaufende Seitenwände an allen offenen Konturkanten
        if (r === 0 || !cellActive[cr - cw + c]) {
          tris.push(t00, t10, b10, plinthMatIdx);
          tris.push(t00, b10, b00, plinthMatIdx);
        }
        if (r === ch - 1 || !cellActive[cr + cw + c]) {
          tris.push(t11, t01, b01, plinthMatIdx);
          tris.push(t11, b01, b11, plinthMatIdx);
        }
        if (c === 0 || !cellActive[cr + c - 1]) {
          tris.push(t01, t00, b00, plinthMatIdx);
          tris.push(t01, b00, b01, plinthMatIdx);
        }
        if (c === cw - 1 || !cellActive[cr + c + 1]) {
          tris.push(t10, t11, b11, plinthMatIdx);
          tris.push(t10, b11, b10, plinthMatIdx);
        }

        // Geschlossener Boden bei Z = 0 (-Z)
        tris.push(b00, b11, b01, plinthMatIdx);
        tris.push(b00, b10, b11, plinthMatIdx);
      }
    }

    return { verts, vCount, tris, triCount: tris.length / 4 };
  }

  // =========================================================================
  // 2. BINARY-STL-EXPORTER (RELIEF + OPTIONALE 3D-GEBÄUDE)
  // =========================================================================
  function writeStlTriangle(view, offset, ax, ay, az, bx, by, bz, cx, cy, cz) {
    const ux = bx - ax, uy = by - ay, uz = bz - az;
    const vx = cx - ax, vy = cy - ay, vz = cz - az;
    let nxN = uy * vz - uz * vy;
    let nyN = uz * vx - ux * vz;
    let nzN = ux * vy - uy * vx;
    const len = Math.hypot(nxN, nyN, nzN);
    if (len > 1e-12) {
      nxN /= len;
      nyN /= len;
      nzN /= len;
    } else {
      nxN = 0; nyN = 0; nzN = 1;
    }

    view.setFloat32(offset, nxN, true); offset += 4;
    view.setFloat32(offset, nyN, true); offset += 4;
    view.setFloat32(offset, nzN, true); offset += 4;

    view.setFloat32(offset, ax, true); offset += 4;
    view.setFloat32(offset, ay, true); offset += 4;
    view.setFloat32(offset, az, true); offset += 4;

    view.setFloat32(offset, bx, true); offset += 4;
    view.setFloat32(offset, by, true); offset += 4;
    view.setFloat32(offset, bz, true); offset += 4;

    view.setFloat32(offset, cx, true); offset += 4;
    view.setFloat32(offset, cy, true); offset += 4;
    view.setFloat32(offset, cz, true); offset += 4;

    view.setUint16(offset, 0, true); offset += 2;
    return offset;
  }

  function buildWatertightBinarySTL(md, shadeMode, filamentMode) {
    const { verts, tris, triCount } = buildIndexedManifoldMesh(md, shadeMode, filamentMode);
    const bMesh = md.buildingsMesh;
    const bTriCount = bMesh ? bMesh.triCount : 0;
    const totalTris = triCount + bTriCount;

    const buffer = new ArrayBuffer(84 + totalTris * 50);
    const view = new DataView(buffer);

    const header = `Geo-Relief Studio STL | ${md.widthMm.toFixed(1)}x${md.depthMm.toFixed(1)}mm | Watertight`;
    for (let i = 0; i < 80; i++) {
      view.setUint8(i, i < header.length ? header.charCodeAt(i) : 32);
    }
    view.setUint32(80, totalTris, true);

    let offset = 84;
    for (let i = 0; i < tris.length; i += 4) {
      const ia = tris[i] * 6;
      const ib = tris[i + 1] * 6;
      const ic = tris[i + 2] * 6;

      offset = writeStlTriangle(
        view, offset,
        verts[ia], verts[ia + 1], verts[ia + 2],
        verts[ib], verts[ib + 1], verts[ib + 2],
        verts[ic], verts[ic + 1], verts[ic + 2]
      );
    }

    if (bMesh) {
      const bv = bMesh.verts;
      const bi = bMesh.indices;
      for (let i = 0; i < bi.length; i += 3) {
        const ia = bi[i] * 3;
        const ib = bi[i + 1] * 3;
        const ic = bi[i + 2] * 3;
        offset = writeStlTriangle(
          view, offset,
          bv[ia], bv[ia + 1], bv[ia + 2],
          bv[ib], bv[ib + 1], bv[ib + 2],
          bv[ic], bv[ic + 1], bv[ic + 2]
        );
      }
    }

    return buffer;
  }

  // =========================================================================
  // 3. CLIENT-SIDE ZIP-PACKER (STORE + CRC32) FÜR .3MF
  // =========================================================================
  const CRC32_TABLE = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    CRC32_TABLE[i] = c >>> 0;
  }

  function crc32(bytes) {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) {
      c = CRC32_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    }
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  function packZipStore(files) {
    const enc = new TextEncoder();
    const entries = files.map((f) => {
      const nameBytes = enc.encode(f.name);
      const dataBytes = f.data instanceof Uint8Array ? f.data : enc.encode(f.data);
      return { nameBytes, dataBytes, crc: crc32(dataBytes) };
    });

    let localSize = 0;
    let centralSize = 0;
    for (const e of entries) {
      localSize += 30 + e.nameBytes.length + e.dataBytes.length;
      centralSize += 46 + e.nameBytes.length;
    }

    const out = new Uint8Array(localSize + centralSize + 22);
    const dv = new DataView(out.buffer);
    let off = 0;
    const offsets = [];

    for (const e of entries) {
      offsets.push(off);
      dv.setUint32(off, 0x04034B50, true);
      dv.setUint16(off + 4, 20, true);
      dv.setUint16(off + 6, 0x0800, true); // UTF-8
      dv.setUint16(off + 8, 0, true);      // Store (unkomprimiert, sofort lesbar)
      dv.setUint32(off + 14, e.crc, true);
      dv.setUint32(off + 18, e.dataBytes.length, true);
      dv.setUint32(off + 22, e.dataBytes.length, true);
      dv.setUint16(off + 26, e.nameBytes.length, true);
      out.set(e.nameBytes, off + 30);
      out.set(e.dataBytes, off + 30 + e.nameBytes.length);
      off += 30 + e.nameBytes.length + e.dataBytes.length;
    }

    const centralStart = off;
    for (let i = 0; i < entries.length; i++) {
      const e = entries[i];
      dv.setUint32(off, 0x02014B50, true);
      dv.setUint16(off + 4, 20, true);
      dv.setUint16(off + 6, 20, true);
      dv.setUint16(off + 8, 0x0800, true);
      dv.setUint16(off + 10, 0, true);
      dv.setUint32(off + 16, e.crc, true);
      dv.setUint32(off + 20, e.dataBytes.length, true);
      dv.setUint32(off + 24, e.dataBytes.length, true);
      dv.setUint16(off + 28, e.nameBytes.length, true);
      dv.setUint32(off + 42, offsets[i], true);
      out.set(e.nameBytes, off + 46);
      off += 46 + e.nameBytes.length;
    }

    dv.setUint32(off, 0x06054B50, true);
    dv.setUint16(off + 8, entries.length, true);
    dv.setUint16(off + 10, entries.length, true);
    dv.setUint32(off + 12, centralSize, true);
    dv.setUint32(off + 16, centralStart, true);

    return out;
  }

  // =========================================================================
  // 4. FARBIGER .3MF-EXPORTER (CORE SPEC <basematerials> + SEPARATES GEBÄUDE-OBJEKT)
  // =========================================================================
  function buildColored3MF(md, shadeMode, placeName, filamentMode) {
    const fMode = filamentMode || md.filamentMode || 'detail12';
    const bMesh = md.buildingsMesh;
    const hasBuildings = !!(bMesh && bMesh.triCount > 0);

    const { verts, vCount, tris } = buildIndexedManifoldMesh(md, shadeMode, fMode);
    const palette = (Array.isArray(md.customPalette) && md.customPalette.length > 0 && shadeMode !== 'pla')
      ? md.customPalette
      : global.GeoTerrain.getActivePalette(shadeMode, fMode, hasBuildings);
    const rawBMat = (md.customBuildingMatIdx !== null && md.customBuildingMatIdx !== undefined && shadeMode !== 'pla')
      ? md.customBuildingMatIdx
      : global.GeoTerrain.getBuildingMatIdx(shadeMode, fMode);
    const bMatIdx = Math.min(palette.length - 1, rawBMat);

    const chunks = [
      `<?xml version="1.0" encoding="UTF-8"?>\n` +
      `<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02">\n` +
      `  <metadata name="Title">Geo-Relief ${slugifyName(placeName)}</metadata>\n` +
      `  <metadata name="Application">Geo-Relief Studio</metadata>\n` +
      `  <resources>\n` +
      `    <basematerials id="1">\n`
    ];

    for (const m of palette) {
      chunks.push(`      <base name="${m.name}" displaycolor="${m.hex}"/>\n`);
    }

    chunks.push(
      `    </basematerials>\n` +
      `    <object id="2" name="Relief_${slugifyName(placeName)}" type="model" pid="1" pindex="0">\n` +
      `      <mesh>\n` +
      `        <vertices>\n`
    );

    for (let i = 0; i < vCount; i++) {
      const p = i * 6;
      chunks.push(`          <vertex x="${verts[p].toFixed(3)}" y="${verts[p + 1].toFixed(3)}" z="${verts[p + 2].toFixed(3)}"/>\n`);
    }

    chunks.push(`        </vertices>\n        <triangles>\n`);

    const maxMat = palette.length - 1;
    for (let i = 0; i < tris.length; i += 4) {
      const p1 = Math.min(maxMat, tris[i + 3]);
      chunks.push(`          <triangle v1="${tris[i]}" v2="${tris[i + 1]}" v3="${tris[i + 2]}" pid="1" p1="${p1}"/>\n`);
    }

    chunks.push(
      `        </triangles>\n` +
      `      </mesh>\n` +
      `    </object>\n`
    );

    // 3D-Gebäude als separates, wasserdichtes Objekt mit eigenem Material im .3MF
    if (hasBuildings) {
      const bv = bMesh.verts;
      const bi = bMesh.indices;
      const bVertCount = bv.length / 3;

      chunks.push(
        `    <object id="3" name="OSM_Buildings" type="model" pid="1" pindex="${bMatIdx}">\n` +
        `      <mesh>\n` +
        `        <vertices>\n`
      );
      for (let i = 0; i < bVertCount; i++) {
        const p = i * 3;
        chunks.push(`          <vertex x="${bv[p].toFixed(3)}" y="${bv[p + 1].toFixed(3)}" z="${bv[p + 2].toFixed(3)}"/>\n`);
      }
      chunks.push(`        </vertices>\n        <triangles>\n`);
      for (let i = 0; i < bi.length; i += 3) {
        chunks.push(`          <triangle v1="${bi[i]}" v2="${bi[i + 1]}" v3="${bi[i + 2]}" pid="1" p1="${bMatIdx}"/>\n`);
      }
      chunks.push(
        `        </triangles>\n` +
        `      </mesh>\n` +
        `    </object>\n`
      );
    }

    chunks.push(
      `  </resources>\n` +
      `  <build>\n` +
      `    <item objectid="2"/>\n` +
      (hasBuildings ? `    <item objectid="3"/>\n` : '') +
      `  </build>\n` +
      `</model>\n`
    );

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

    return packZipStore([
      { name: '[Content_Types].xml', data: contentTypes },
      { name: '_rels/.rels', data: rels },
      { name: '3D/3dmodel.model', data: chunks.join('') }
    ]);
  }

  // =========================================================================
  // 5. FARBIGER WAVEFRONT-.OBJ-EXPORTER (VERTEX-RGB + MATERIALGRUPPEN + GEBÄUDE)
  // =========================================================================
  function hexToRgb01(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }

  function buildColoredOBJ(md, shadeMode, placeName, filamentMode) {
    const fMode = filamentMode || md.filamentMode || 'detail12';
    const bMesh = md.buildingsMesh;
    const hasBuildings = !!(bMesh && bMesh.triCount > 0);

    const { verts, vCount, tris } = buildIndexedManifoldMesh(md, shadeMode, fMode);
    const palette = (Array.isArray(md.customPalette) && md.customPalette.length > 0 && shadeMode !== 'pla')
      ? md.customPalette
      : global.GeoTerrain.getActivePalette(shadeMode, fMode, hasBuildings);
    const rawBMat = (md.customBuildingMatIdx !== null && md.customBuildingMatIdx !== undefined && shadeMode !== 'pla')
      ? md.customBuildingMatIdx
      : global.GeoTerrain.getBuildingMatIdx(shadeMode, fMode);
    const bMatIdx = Math.min(palette.length - 1, rawBMat);

    const lines = [
      `# Geo-Relief Studio Wavefront OBJ (Watertight + Vertex Colors)`,
      `# Dimensions: ${md.widthMm.toFixed(1)} x ${md.depthMm.toFixed(1)} x ${md.maxTotalHeightMm.toFixed(1)} mm`,
      `o GeoRelief_${slugifyName(placeName)}`
    ];

    for (let i = 0; i < vCount; i++) {
      const p = i * 6;
      lines.push(
        `v ${verts[p].toFixed(3)} ${verts[p + 1].toFixed(3)} ${verts[p + 2].toFixed(3)} ` +
        `${verts[p + 3].toFixed(4)} ${verts[p + 4].toFixed(4)} ${verts[p + 5].toFixed(4)}`
      );
    }

    if (hasBuildings) {
      const bv = bMesh.verts;
      const bVertCount = bv.length / 3;
      const [br, bg, bb] = hexToRgb01(palette[bMatIdx].hex);
      const bRgbStr = `${br.toFixed(4)} ${bg.toFixed(4)} ${bb.toFixed(4)}`;
      for (let i = 0; i < bVertCount; i++) {
        const p = i * 3;
        lines.push(`v ${bv[p].toFixed(3)} ${bv[p + 1].toFixed(3)} ${bv[p + 2].toFixed(3)} ${bRgbStr}`);
      }
    }

    const buckets = palette.map(() => []);
    for (let i = 0; i < tris.length; i += 4) {
      const m = Math.min(palette.length - 1, tris[i + 3]);
      buckets[m].push(`f ${tris[i] + 1} ${tris[i + 1] + 1} ${tris[i + 2] + 1}`);
    }

    for (let m = 0; m < palette.length; m++) {
      if (buckets[m].length === 0) continue;
      lines.push(`g ${palette[m].name}`);
      lines.push(`usemtl ${palette[m].name}`);
      lines.push(buckets[m].join('\n'));
    }

    if (hasBuildings) {
      const bi = bMesh.indices;
      const bFaces = [];
      for (let i = 0; i < bi.length; i += 3) {
        bFaces.push(`f ${vCount + bi[i] + 1} ${vCount + bi[i + 1] + 1} ${vCount + bi[i + 2] + 1}`);
      }
      lines.push(`g OSM_Buildings`);
      lines.push(`usemtl ${palette[bMatIdx].name}`);
      lines.push(bFaces.join('\n'));
    }

    return lines.join('\n');
  }

  // =========================================================================
  // 6. DOWNLOAD-TRIGGER & PROJEKT-JSON
  // =========================================================================
  function downloadBinarySTL(md, shadeMode, placeName, filamentMode) {
    const buf = buildWatertightBinarySTL(md, shadeMode, filamentMode);
    const fname = `GeoRelief_${slugifyName(placeName)}_${Math.round(md.widthMm)}x${Math.round(md.depthMm)}mm.stl`;
    triggerDownload(new Blob([buf], { type: 'application/octet-stream' }), fname);
  }

  function download3MF(md, shadeMode, placeName, filamentMode) {
    const fMode = filamentMode || md.filamentMode || 'detail12';
    const slotTag = shadeMode === 'pla' ? 'pla' : `${shadeMode}_${fMode === 'slots5' ? '5slot' : '12zone'}`;
    const zipBytes = buildColored3MF(md, shadeMode, placeName, fMode);
    const fname = `GeoRelief_${slugifyName(placeName)}_${slotTag}_${Math.round(md.widthMm)}x${Math.round(md.depthMm)}mm.3mf`;
    triggerDownload(new Blob([zipBytes], { type: 'model/3mf' }), fname);
  }

  function downloadOBJ(md, shadeMode, placeName, filamentMode) {
    const objText = buildColoredOBJ(md, shadeMode, placeName, filamentMode);
    const fname = `GeoRelief_${slugifyName(placeName)}_${shadeMode}_${Math.round(md.widthMm)}x${Math.round(md.depthMm)}mm.obj`;
    triggerDownload(new Blob([objText], { type: 'text/plain;charset=utf-8' }), fname);
  }

  function downloadProjectJSON(projectData, placeName) {
    const jsonText = JSON.stringify(projectData, null, 2);
    const fname = `GeoRelief_${slugifyName(placeName)}_Project.json`;
    triggerDownload(new Blob([jsonText], { type: 'application/json;charset=utf-8' }), fname);
  }

  function downloadHeightmapPNG(md, placeName) {
    const canvas = document.createElement('canvas');
    canvas.width = md.nx;
    canvas.height = md.ny;
    const ctx = canvas.getContext('2d');
    const imgData = ctx.createImageData(md.nx, md.ny);
    const dst = imgData.data;

    for (let i = 0, p = 0; i < md.normGray.length; i++, p += 4) {
      const g = md.vertActive[i] ? md.normGray[i] : 0;
      dst[p] = g;
      dst[p + 1] = g;
      dst[p + 2] = g;
      dst[p + 3] = 255;
    }
    ctx.putImageData(imgData, 0, 0);

    canvas.toBlob((blob) => {
      if (!blob) return;
      const fname = `GeoRelief_${slugifyName(placeName)}_Heightmap_${md.nx}x${md.ny}.png`;
      triggerDownload(blob, fname);
    }, 'image/png');
  }

  global.GeoExporters = {
    slugifyName,
    triggerDownload,
    packZipStore,
    buildIndexedManifoldMesh,
    downloadBinarySTL,
    download3MF,
    downloadOBJ,
    downloadHeightmapPNG,
    downloadProjectJSON
  };
})(window);