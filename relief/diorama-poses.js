/* ============================================================================
 * Geo-Relief Studio · diorama-poses.js
 * Prozeduraler Bend-Deformer, Wellen-/Schaumkränze, Diorama-Plinthe,
 * gravierte Orts-Plakette, Steck-Bausatz-Lot & Ziel-Modus-Posen
 * ============================================================================ */
(function (global) {
  'use strict';

  // =========================================================================
  // 1. PROZEDURALER BEND-DEFORMER (SPRUNG-BOGEN & SCHWIMM-S-KURVE)
  // =========================================================================
  function applyBendDeformer(geometry, bendStrength, mode) {
    if (!geometry || !bendStrength || Math.abs(bendStrength) < 1e-4) return geometry;
    const pos = geometry.getAttribute('position');
    if (!pos) return geometry;

    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i);

      if (mode === 'arch') {
        // Dynamischer Sprung-Bogen entlang der Längsachse Z (für springende Wale/Delfine)
        const archOffset = bendStrength * (0.28 - z * z * 0.95);
        y += archOffset;
      } else if (mode === 'sway') {
        // Sanfte S-Kurven-Biegung entlang Z (für Fischschwärme)
        x += Math.sin(z * Math.PI * 1.45) * bendStrength * 0.28;
      }

      pos.setXYZ(i, x, y, z);
    }
    pos.needsUpdate = true;
    geometry.computeVertexNormals();
    return geometry;
  }

  // =========================================================================
  // 2. PROZEDURALER WELLEN- / SCHAUMKRANZ (WASSERDICHTER RING)
  // =========================================================================
  function buildSplashRingGeometry(radiusMm, heightMm, THREE) {
    const segs = 18;
    const outerR = Math.max(1.8, radiusMm);
    const innerR = outerR * 0.56;
    const h = Math.max(0.45, heightMm || 0.75);

    const shape = new THREE.Shape();
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const wobble = 1 + 0.14 * Math.sin(a * 5) + 0.08 * Math.cos(a * 3);
      const x = Math.cos(a) * outerR * wobble;
      const y = Math.sin(a) * outerR * wobble;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }

    const hole = new THREE.Path();
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const wobble = 1 + 0.08 * Math.sin(a * 4);
      const x = Math.cos(a) * innerR * wobble;
      const y = Math.sin(a) * innerR * wobble;
      if (i === 0) hole.moveTo(x, y);
      else hole.lineTo(x, y);
    }
    shape.holes.push(hole);

    const extrude = new THREE.ExtrudeGeometry(shape, {
      depth: h,
      bevelEnabled: true,
      bevelThickness: h * 0.25,
      bevelSize: outerR * 0.06,
      bevelSegments: 1,
      curveSegments: 1
    });
    // Von XY-Extrusion auf Y-Up drehen, Unterkante bei Y = 0
    extrude.rotateX(-Math.PI * 0.5);
    extrude.computeBoundingBox();
    extrude.translate(0, -extrude.boundingBox.min.y, 0);
    const nonIdx = extrude.index ? extrude.toNonIndexed() : extrude;
    nonIdx.computeVertexNormals();
    if (extrude !== nonIdx) extrude.dispose();
    return nonIdx;
  }

  // =========================================================================
  // 3. DIORAMA-PLINTHE (RUND / RECHTECKIG / ORGANISCH) & GRAVIERTE PLAKETTE
  // =========================================================================
  function buildPlinthGeometry(md, plinthShape, THREE) {
    const lipMm = 2.6;
    const h = Math.max(2.6, Math.min(5.0, (md.floorBaseMm || 2.0) + 0.8));

    let geo;
    if (plinthShape === 'circle') {
      const r = Math.max(md.widthMm, md.depthMm) * 0.5 + lipMm;
      geo = new THREE.CylinderGeometry(r - 0.6, r, h, 72);
      geo.translate(0, h * 0.5, 0);
    } else if (plinthShape === 'rect' || plinthShape === 'auto') {
      const w = md.widthMm + lipMm * 2;
      const d = md.depthMm + lipMm * 2;
      const rad = 3.5;
      const s = new THREE.Shape();
      const hw = w * 0.5, hd = d * 0.5;
      s.moveTo(-hw + rad, -hd);
      s.lineTo(hw - rad, -hd);
      s.quadraticCurveTo(hw, -hd, hw, -hd + rad);
      s.lineTo(hw, hd - rad);
      s.quadraticCurveTo(hw, hd, hw - rad, hd);
      s.lineTo(-hw + rad, hd);
      s.quadraticCurveTo(-hw, hd, -hw, hd - rad);
      s.lineTo(-hw, -hd + rad);
      s.quadraticCurveTo(-hw, -hd, -hw + rad, -hd);
      geo = new THREE.ExtrudeGeometry(s, {
        depth: h,
        bevelEnabled: true,
        bevelThickness: 0.45,
        bevelSize: 0.45,
        bevelSegments: 1
      });
      geo.rotateX(-Math.PI * 0.5);
      geo.computeBoundingBox();
      geo.translate(0, -geo.boundingBox.min.y, 0);
    } else {
      // Organische Oval-Plinthe für Land-/Freiform-Konturen
      const rx = md.widthMm * 0.5 + lipMm;
      const rz = md.depthMm * 0.5 + lipMm;
      geo = new THREE.CylinderGeometry(1.0, 1.02, h, 64);
      geo.scale(rx, 1, rz);
      geo.translate(0, h * 0.5, 0);
    }

    const nonIdx = geo.index ? geo.toNonIndexed() : geo;
    nonIdx.computeVertexNormals();
    if (geo !== nonIdx) geo.dispose();
    return { geometry: nonIdx, heightMm: h, lipMm };
  }

  function formatCoordLabel(bounds) {
    if (!bounds) return '';
    const midLat = (bounds.north + bounds.south) * 0.5;
    const midLon = (bounds.west + bounds.east) * 0.5;
    const latStr = `${Math.abs(midLat).toFixed(2)}° ${midLat >= 0 ? 'N' : 'S'}`;
    const lonStr = `${Math.abs(midLon).toFixed(2)}° ${midLon >= 0 ? 'E' : 'W'}`;
    return `${latStr} · ${lonStr}`;
  }

  function buildEngravedPlaque(placeName, bounds, md, plinthInfo, THREE) {
    const w = Math.min(54, Math.max(30, md.widthMm * 0.34));
    const h = Math.max(5.2, Math.min(7.5, plinthInfo.heightMm + 1.8));
    const d = 1.6;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 112;
    const ctx = canvas.getContext('2d');

    // Warmes Atelier-Messing / Steingrau-Plakettenfeld
    ctx.fillStyle = '#DCD6CA';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Feiner gravierter Innenrahmen
    ctx.strokeStyle = 'rgba(42, 44, 48, 0.35)';
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

    // Ortsname (fett, Versalien)
    ctx.fillStyle = '#2A2C30';
    ctx.font = '600 34px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const title = (placeName || 'DIORAMA').toUpperCase().slice(0, 22);
    ctx.fillText(title, canvas.width * 0.5, 44);

    // Koordinaten (Mono)
    ctx.fillStyle = '#55585E';
    ctx.font = '500 20px "JetBrains Mono", monospace';
    ctx.fillText(formatCoordLabel(bounds), canvas.width * 0.5, 80);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;

    const geo = new THREE.BoxGeometry(w, h, d);
    const frontMat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.62,
      metalness: 0.08
    });
    const sideMat = new THREE.MeshStandardMaterial({
      color: 0xC8C1B3,
      roughness: 0.72,
      metalness: 0.06
    });

    const mesh = new THREE.Mesh(geo, [sideMat, sideMat, sideMat, sideMat, frontMat, sideMat]);
    const frontZ = md.depthMm * 0.5 + plinthInfo.lipMm + d * 0.32;
    mesh.position.set(0, h * 0.5, frontZ);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.isPlaque = true;
    mesh.userData.exportColorHex = '#D2CCC0';

    return { mesh, texture: tex, widthMm: w, heightMm: h, depthMm: d, frontZ };
  }

  // =========================================================================
  // 4. ZIEL-MODUS-POSEN (SHOWCASE / EINTEILIG / STECK-BAUSATZ)
  // =========================================================================
  function computeTargetPose(item, targetMode) {
    const profile = item.poseProfile || 'land_grounded';
    const baseScale = item.scaleMm;
    const baseRotY = item.rotY;

    // 1. Marine Breach (Wal / Delfin)
    if (profile === 'marine_breach') {
      const pitch = item.breachPitch || 0.55; // ~32° Auftauchen
      const sinkY = item.groundY - baseScale * (item.sinkRatio || 0.44);
      return {
        pos: [item.x, sinkY, item.z],
        rot: [-pitch, baseRotY, item.roll || 0.08],
        scale: baseScale,
        showSplash: true,
        showPlumb: false,
        pinTargetY: item.groundY
      };
    }

    // 2. Marine School (Fischschwarm)
    if (profile === 'marine_school') {
      const sinkY = item.groundY - baseScale * (item.sinkRatio || 0.34);
      return {
        pos: [item.x, sinkY, item.z],
        rot: [0.06, baseRotY, item.roll || 0.05],
        scale: baseScale,
        showSplash: true,
        showPlumb: false,
        pinTargetY: item.groundY
      };
    }

    // 3. Wolken (cloud_hug): Schwebend im Showcase/Bausatz, angedockt an Bergflanke bei Einteilig
    if (profile === 'cloud_hug') {
      if (targetMode === 'print_single' && item.hugPos) {
        return {
          pos: [item.hugPos[0], item.hugPos[1], item.hugPos[2]],
          rot: [0, baseRotY, 0],
          scale: baseScale,
          showSplash: false,
          showPlumb: false,
          pinTargetY: item.hugPos[1]
        };
      }
      return {
        pos: [item.x, item.airY, item.z],
        rot: [0, baseRotY, 0],
        scale: baseScale,
        showSplash: false,
        showPlumb: targetMode === 'print_kit',
        pinTargetY: item.groundY
      };
    }

    // 4. Vögel (sky_pin): Kreisend im Showcase, auf Felsen/Gipfel bei Einteilig, Lot bei Bausatz
    if (profile === 'sky_pin') {
      if (targetMode === 'print_single' && item.perchPos) {
        return {
          pos: [item.perchPos[0], item.perchPos[1] - (item.embedDepthMm || 0.5), item.perchPos[2]],
          rot: [0, baseRotY, 0],
          scale: baseScale,
          showSplash: false,
          showPlumb: false,
          pinTargetY: item.perchPos[1]
        };
      }
      return {
        pos: [item.x, item.airY, item.z],
        rot: [0.08, baseRotY, 0.14],
        scale: baseScale,
        showSplash: false,
        showPlumb: targetMode === 'print_kit',
        pinTargetY: item.groundY
      };
    }

    // 5. Geerdete Land-Assets (Bäume, Hütten, Leuchtturm, Hirsche, Felsen)
    const embed = item.embedDepthMm || 0.6;
    return {
      pos: [item.x, item.groundY - embed, item.z],
      rot: [0, baseRotY, 0],
      scale: baseScale,
      showSplash: false,
      showPlumb: false,
      pinTargetY: item.groundY
    };
  }

  global.GeoDioramaPoses = {
    applyBendDeformer,
    buildSplashRingGeometry,
    buildPlinthGeometry,
    buildEngravedPlaque,
    computeTargetPose
  };
})(window);
