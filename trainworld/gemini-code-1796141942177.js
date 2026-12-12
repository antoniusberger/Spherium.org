// === [SECTION: THREE.JS SCULPTED ALABASTER GLOBE, SEAMLESS COASTAL PATCH, CITIES & GLASS DROP] ===
window.HydroCycle = window.HydroCycle || {};

(function (HC) {
  let renderer, scene, camera, globeMesh, globeGeo;
  let cloudGroup, dropGroup, dropMesh, dropLight, causticMesh, tideWaterMesh;
  let cityInstMesh, citySpecs = [], cityFlashTimers = [];
  let coastalPatchMesh = null, coastalPatchState = null;
  let targetBeaconGroup = null, targetBeaconRing = null;
  let trailGroup, trailDotsMesh, trailLineMesh;

  const ripples = [];
  const evapRings = [];
  const splashes = [];
  const vaporPuffs = [];

  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  const UP_VEC = new THREE.Vector3(0, 1, 0);
  const BASE_CITY_COL = new THREE.Color(0xF6F4EF);
  const FLASH_CITY_COL = new THREE.Color(0x22B5D6);
  const TMP_COL = new THREE.Color();
  const TMP_MAT4 = new THREE.Matrix4();
  const TMP_POS = new THREE.Vector3();
  const TMP_QUAT = new THREE.Quaternion();
  const TMP_SCALE = new THREE.Vector3();

  // Sphärische Studio-Kamera (Startblick auf Europa / Afrika)
  const CAM = {
    lon: 11.5,
    lat: 26.5,
    dist: 2.95,
    targetLon: 11.5,
    targetLat: 26.5,
    targetDist: 2.95,
    lookAt: new THREE.Vector3(0, -0.02, 0),
    targetLookAt: new THREE.Vector3(0, -0.02, 0),
    isDragging: false,
    lastX: 0,
    lastY: 0,
    dragDist: 0
  };

  HC.lonLatToVec3 = function (lon, lat, radius) {
    const phi = (lon + 180) * (Math.PI / 180);
    const theta = (90 - lat) * (Math.PI / 180);
    return new THREE.Vector3(
      -radius * Math.cos(phi) * Math.sin(theta),
       radius * Math.cos(theta),
       radius * Math.sin(phi) * Math.sin(theta)
    );
  };

  HC.vec3ToLonLat = function (vec) {
    const n = vec.clone().normalize();
    const lat = Math.asin(HC.clamp(n.y, -1, 1)) * (180 / Math.PI);
    let phi = Math.atan2(n.z, -n.x);
    if (phi < 0) phi += Math.PI * 2;
    const lon = phi * (180 / Math.PI) - 180;
    return { lon: HC.normalizeLon(lon), lat: HC.clamp(lat, -82, 82) };
  };

  function elevationToRadiusOffset(elevMeters, detailBoost = 1.0) {
    if (elevMeters <= 0) return 0;
    const landShelf = 0.0115;
    const mountain = Math.pow(HC.clamp(elevMeters / 6500, 0, 1), 0.72) * HC.CFG.reliefScale * detailBoost;
    return landShelf + mountain;
  }

  HC.surfaceRadiusAt = function (lon, lat) {
    const elev = HC.sampleGlobalGrid(lon, lat);
    const baseR = HC.CFG.globeRadius + elevationToRadiusOffset(elev);
    // Wenn das lokale Küsten-Patch eingeblendet ist, Tropfenhöhe nahtlos mitziehen
    if (coastalPatchState && HC.STATE.coastalBlend > 0.01) {
      const p = coastalPatchState.meta;
      const dLon = HC.normalizeLon(lon - p.centerLon) * p.cosLat;
      const dLat = lat - p.centerLat;
      const rNorm = Math.hypot(dLon, dLat) / (p.spanDeg * 0.5);
      if (rNorm < 1.0) {
        const edgeFade = 1 - smoothstep(0.62, 0.98, rNorm);
        const hiElev = HC.sampleElevationSync(lon, lat);
        const hiR = HC.CFG.globeRadius + elevationToRadiusOffset(hiElev, 1.38);
        return baseR + (hiR - baseR) * edgeFade * HC.STATE.coastalBlend;
      }
    }
    return baseR;
  };

  function smoothstep(edge0, edge1, x) {
    const t = HC.clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function createStudioEnvironment() {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0xF1F0EC);

    const panelGeo = new THREE.PlaneGeometry(8, 8);
    const topLight = new THREE.Mesh(panelGeo, new THREE.MeshBasicMaterial({ color: 0xFFFFFF, side: THREE.DoubleSide }));
    topLight.position.set(-4, 6, 4);
    topLight.lookAt(0, 0, 0);
    envScene.add(topLight);

    const sideLight = new THREE.Mesh(panelGeo, new THREE.MeshBasicMaterial({ color: 0xE2F2F7, side: THREE.DoubleSide }));
    sideLight.position.set(5, 2, -4);
    sideLight.lookAt(0, 0, 0);
    envScene.add(sideLight);

    const envRT = pmrem.fromScene(envScene, 0.04);
    pmrem.dispose();
    return envRT.texture;
  }

  // Normalmap + dezente gravierte Küstenkontur (für klare Spielbarkeit beim Zielen)
  function buildReliefMaps() {
    const meta = HC.getGlobalGridMeta();
    const { width, height, data } = meta;

    const nCan = document.createElement('canvas');
    nCan.width = width;
    nCan.height = height;
    const nCtx = nCan.getContext('2d');
    const nImg = nCtx.createImageData(width, height);
    const nOut = nImg.data;

    const aCan = document.createElement('canvas');
    aCan.width = width;
    aCan.height = height;
    const aCtx = aCan.getContext('2d');
    const aImg = aCtx.createImageData(width, height);
    const aOut = aImg.data;

    for (let y = 0; y < height; y++) {
      const ym = Math.max(0, y - 1);
      const yp = Math.min(height - 1, y + 1);
      for (let x = 0; x < width; x++) {
        const xm = (x - 1 + width) % width;
        const xp = (x + 1) % width;
        const eC = data[y * width + x];
        const eL = data[y * width + xm];
        const eR = data[y * width + xp];
        const eU = data[ym * width + x];
        const eD = data[yp * width + x];

        const hl = elevationToRadiusOffset(eL);
        const hr = elevationToRadiusOffset(eR);
        const hu = elevationToRadiusOffset(eU);
        const hd = elevationToRadiusOffset(eD);

        const grain = (Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
        const dx = (hl - hr) * 34 + (grain - 0.5) * 0.025;
        const dy = (hu - hd) * 34 + (grain - 0.5) * 0.025;
        const dz = 1.0;
        const len = Math.hypot(dx, dy, dz);

        const idx = (y * width + x) * 4;
        nOut[idx]     = Math.round(((dx / len) * 0.5 + 0.5) * 255);
        nOut[idx + 1] = Math.round(((dy / len) * 0.5 + 0.5) * 255);
        nOut[idx + 2] = Math.round(((dz / len) * 0.5 + 0.5) * 255);
        nOut[idx + 3] = 255;

        // Feine gravierte Küstenlinie (#D2CFC8) bei Übergang Land <-> Meer
        const isLand = eC > 0;
        const coastEdge = (isLand !== (eL > 0)) || (isLand !== (eR > 0)) || (isLand !== (eU > 0)) || (isLand !== (eD > 0));
        let rCol, gCol, bCol;
        if (coastEdge) {
          rCol = 207; gCol = 204; bCol = 197;
        } else if (!isLand) {
          rCol = 235; gCol = 233; bCol = 228;
        } else {
          const hi = HC.clamp(eC / 4500, 0, 1);
          rCol = Math.round(244 + hi * 10);
          gCol = Math.round(243 + hi * 10);
          bCol = Math.round(239 + hi * 10);
        }
        aOut[idx]     = rCol;
        aOut[idx + 1] = gCol;
        aOut[idx + 2] = bCol;
        aOut[idx + 3] = 255;
      }
    }

    nCtx.putImageData(nImg, 0, 0);
    aCtx.putImageData(aImg, 0, 0);

    // Dezente Referenz-Flussgravuren in warmem Grau auf die Alabaster-Textur zeichnen
    aCtx.strokeStyle = 'rgba(182, 180, 174, 0.55)';
    aCtx.lineWidth = 1.1;
    aCtx.lineCap = 'round';
    aCtx.lineJoin = 'round';
    for (let i = 0; i < HC.RIVER_RAW.length; i++) {
      const pts = HC.RIVER_RAW[i].pts;
      aCtx.beginPath();
      for (let j = 0; j < pts.length; j++) {
        const px = ((pts[j][0] + 180) / 360) * width;
        const py = ((90 - pts[j][1]) / 180) * height;
        if (j === 0) aCtx.moveTo(px, py);
        else aCtx.lineTo(px, py);
      }
      aCtx.stroke();
    }

    const normalMap = new THREE.CanvasTexture(nCan);
    normalMap.wrapS = THREE.RepeatWrapping;
    normalMap.wrapT = THREE.ClampToEdgeWrapping;

    const albedoMap = new THREE.CanvasTexture(aCan);
    albedoMap.encoding = THREE.sRGBEncoding;
    albedoMap.wrapS = THREE.RepeatWrapping;
    albedoMap.wrapT = THREE.ClampToEdgeWrapping;
    albedoMap.anisotropy = renderer ? Math.min(8, renderer.capabilities.getMaxAnisotropy()) : 4;

    return { normalMap, albedoMap };
  }

  HC.rebuildGlobeRelief = function () {
    if (!globeGeo || !globeMesh) return;
    const pos = globeGeo.attributes.position;
    const uv = globeGeo.attributes.uv;
    const baseR = HC.CFG.globeRadius;

    for (let i = 0; i < pos.count; i++) {
      const u = uv.getX(i);
      const v = uv.getY(i);
      const lon = u * 360 - 180;
      const lat = v * 180 - 90;
      const elev = HC.sampleGlobalGrid(lon, lat);
      const r = baseR + elevationToRadiusOffset(elev);
      const dir = HC.lonLatToVec3(lon, lat, 1);
      pos.setXYZ(i, dir.x * r, dir.y * r, dir.z * r);
    }

    pos.needsUpdate = true;
    globeGeo.computeVertexNormals();

    const maps = buildReliefMaps();
    if (globeMesh.material.normalMap) globeMesh.material.normalMap.dispose();
    if (globeMesh.material.map) globeMesh.material.map.dispose();
    globeMesh.material.normalMap = maps.normalMap;
    globeMesh.material.normalScale.set(0.72, 0.72);
    globeMesh.material.map = maps.albedoMap;
    globeMesh.material.needsUpdate = true;

    updateCityInstancesTransform();
  };

  // === NAHTLOSES 3D-KÜSTENDIORAMA (SPHÄRISCHES DETAIL-PATCH OHNE SCHNITT) ===
  HC.clearCoastalPatch = function () {
    if (coastalPatchMesh) {
      scene.remove(coastalPatchMesh);
      coastalPatchMesh.geometry.dispose();
      coastalPatchMesh.material.dispose();
      coastalPatchMesh = null;
    }
    coastalPatchState = null;
    HC.STATE.coastalBlend = 0;
  };

  HC.buildCoastalPatch = function (patchMeta) {
    HC.clearCoastalPatch();
    if (!scene || !patchMeta) return;

    const { centerLon, centerLat, spanDeg, cosLat, gridRes, data } = patchMeta;
    const geo = new THREE.PlaneGeometry(1, 1, gridRes, gridRes);
    const pos = geo.attributes.position;
    const count = pos.count;

    const basePos = new Float32Array(count * 3);
    const detailPos = new Float32Array(count * 3);
    const edgeFade = new Float32Array(count);
    const colors = new Float32Array(count * 3);

    for (let iy = 0; iy <= gridRes; iy++) {
      const v = iy / gridRes;
      const lat = centerLat + (0.5 - v) * spanDeg;
      for (let ix = 0; ix <= gridRes; ix++) {
        const u = ix / gridRes;
        const lon = HC.normalizeLon(centerLon + (u - 0.5) * (spanDeg / cosLat));
        const idx = iy * (gridRes + 1) + ix;

        // Radialer Smoothstep: am Patch-Rand exakt 0 -> kein sichtbarer Übergang zum Globus
        const rNorm = Math.hypot((u - 0.5) * 2, (v - 0.5) * 2);
        const fade = 1 - smoothstep(0.58, 0.96, rNorm);
        edgeFade[idx] = fade;

        const gElev = HC.sampleGlobalGrid(lon, lat);
        const hiElev = data[idx];
        const rBase = HC.CFG.globeRadius + elevationToRadiusOffset(gElev) + 0.0005;
        const rDetail = HC.CFG.globeRadius + elevationToRadiusOffset(hiElev, 1.42) + 0.0018 * fade;

        const dir = HC.lonLatToVec3(lon, lat, 1);
        basePos[idx * 3]     = dir.x * rBase;
        basePos[idx * 3 + 1] = dir.y * rBase;
        basePos[idx * 3 + 2] = dir.z * rBase;

        detailPos[idx * 3]     = dir.x * rDetail;
        detailPos[idx * 3 + 1] = dir.y * rDetail;
        detailPos[idx * 3 + 2] = dir.z * rDetail;

        pos.setXYZ(idx, basePos[idx * 3], basePos[idx * 3 + 1], basePos[idx * 3 + 2]);

        // Feine Alabaster-Schattierung für Hochauflösungs-Ästuar & Küstenkante
        if (hiElev <= 0) {
          colors[idx * 3] = 0.905; colors[idx * 3 + 1] = 0.902; colors[idx * 3 + 2] = 0.888;
        } else {
          const hi = HC.clamp(hiElev / 1800, 0, 1);
          colors[idx * 3] = 0.955 + hi * 0.035;
          colors[idx * 3 + 1] = 0.952 + hi * 0.035;
          colors[idx * 3 + 2] = 0.938 + hi * 0.035;
        }
      }
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    const mat = new THREE.MeshStandardMaterial({
      color: 0xFFFFFF,
      vertexColors: true,
      roughness: 0.86,
      metalness: 0.0,
      transparent: true,
      opacity: 0.0,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    });

    coastalPatchMesh = new THREE.Mesh(geo, mat);
    coastalPatchMesh.castShadow = true;
    coastalPatchMesh.receiveShadow = true;
    coastalPatchMesh.visible = false;
    scene.add(coastalPatchMesh);

    coastalPatchState = { meta: patchMeta, basePos, detailPos, edgeFade, lastBlend: -1 };
  };

  HC.setCoastalBlend = function (blend01) {
    const b = HC.clamp(blend01, 0, 1);
    HC.STATE.coastalBlend = b;
    if (!coastalPatchMesh || !coastalPatchState) return;
    if (Math.abs(b - coastalPatchState.lastBlend) < 0.004) return;
    coastalPatchState.lastBlend = b;

    if (b <= 0.005) {
      coastalPatchMesh.visible = false;
      return;
    }

    coastalPatchMesh.visible = true;
    coastalPatchMesh.material.opacity = smoothstep(0.0, 0.35, b);

    const pos = coastalPatchMesh.geometry.attributes.position;
    const { basePos, detailPos, edgeFade } = coastalPatchState;
    const eased = smoothstep(0, 1, b);

    for (let i = 0; i < pos.count; i++) {
      const f = eased * edgeFade[i];
      const i3 = i * 3;
      pos.setXYZ(
        i,
        basePos[i3]     + (detailPos[i3]     - basePos[i3])     * f,
        basePos[i3 + 1] + (detailPos[i3 + 1] - basePos[i3 + 1]) * f,
        basePos[i3 + 2] + (detailPos[i3 + 2] - basePos[i3 + 2]) * f
      );
    }
    pos.needsUpdate = true;
    coastalPatchMesh.geometry.computeVertexNormals();
  };

  // === SKULPTURALE MINIATUR-STÄDTE (1 INSTANCED-MESH DRAW-CALL) ===
  function buildMiniatureCities() {
    citySpecs = HC.buildCityBuildingSpecs();
    cityFlashTimers = new Float32Array(HC.CITIES.length);

    const boxGeo = new THREE.BoxGeometry(1, 1, 1);
    boxGeo.translate(0, 0.5, 0); // Boden bei y = 0
    const mat = new THREE.MeshStandardMaterial({
      color: 0xFFFFFF,
      roughness: 0.78,
      metalness: 0.02
    });

    cityInstMesh = new THREE.InstancedMesh(boxGeo, mat, citySpecs.length);
    cityInstMesh.castShadow = true;
    cityInstMesh.receiveShadow = true;

    for (let i = 0; i < citySpecs.length; i++) {
      cityInstMesh.setColorAt(i, BASE_CITY_COL);
    }
    if (cityInstMesh.instanceColor) cityInstMesh.instanceColor.needsUpdate = true;

    scene.add(cityInstMesh);
    updateCityInstancesTransform();
  }

  function updateCityInstancesTransform() {
    if (!cityInstMesh || !citySpecs.length) return;
    const east = new THREE.Vector3();
    const north = new THREE.Vector3();
    const rotQ = new THREE.Quaternion();

    for (let i = 0; i < citySpecs.length; i++) {
      const sp = citySpecs[i];
      const r = HC.CFG.globeRadius + elevationToRadiusOffset(HC.sampleGlobalGrid(sp.lon, sp.lat)) - 0.001;
      const center = HC.lonLatToVec3(sp.lon, sp.lat, r);
      const normal = center.clone().normalize();

      // Lokale Tangentialebene für Gebäude-Cluster
      east.crossVectors(UP_VEC, normal);
      if (east.lengthSq() < 1e-4) east.set(1, 0, 0);
      else east.normalize();
      north.crossVectors(normal, east).normalize();

      TMP_POS.copy(center)
        .addScaledVector(east, sp.offsetX)
        .addScaledVector(north, sp.offsetZ);

      TMP_QUAT.setFromUnitVectors(UP_VEC, normal);
      rotQ.setFromAxisAngle(normal, sp.rotY);
      TMP_QUAT.premultiply(rotQ);

      TMP_SCALE.set(sp.sx, sp.sy, sp.sz);
      TMP_MAT4.compose(TMP_POS, TMP_QUAT, TMP_SCALE);
      cityInstMesh.setMatrixAt(i, TMP_MAT4);
    }
    cityInstMesh.instanceMatrix.needsUpdate = true;
  }

  HC.flashCityCluster = function (cityIdx) {
    if (cityIdx >= 0 && cityIdx < cityFlashTimers.length) {
      cityFlashTimers[cityIdx] = 1.0;
    }
  };

  function updateCityFlashes(dtSec) {
    if (!cityInstMesh || !cityInstMesh.instanceColor) return;
    let dirty = false;
    for (let c = 0; c < cityFlashTimers.length; c++) {
      if (cityFlashTimers[c] <= 0) continue;
      cityFlashTimers[c] = Math.max(0, cityFlashTimers[c] - dtSec * 0.42);
      const city = HC.CITIES[c];
      TMP_COL.copy(BASE_CITY_COL).lerp(FLASH_CITY_COL, Math.sin(cityFlashTimers[c] * Math.PI));
      for (let k = 0; k < city.instCount; k++) {
        cityInstMesh.setColorAt(city.instStart + k, TMP_COL);
      }
      dirty = true;
    }
    if (dirty) cityInstMesh.instanceColor.needsUpdate = true;
  }

  // === ZIEL-MARKIERUNG (ZIEL-JAGD) ===
  function buildTargetBeacon() {
    const group = new THREE.Group();
    const ringGeo = new THREE.RingGeometry(0.018, 0.026, 36);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: HC.COLORS.copper,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    targetBeaconRing = new THREE.Mesh(ringGeo, ringMat);
    group.add(targetBeaconRing);

    const pin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0025, 0.0025, 0.048, 12),
      new THREE.MeshStandardMaterial({ color: HC.COLORS.copper, roughness: 0.35 })
    );
    pin.position.y = 0.024;
    group.add(pin);

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.009, 16, 16),
      new THREE.MeshStandardMaterial({ color: HC.COLORS.copper, roughness: 0.25 })
    );
    head.position.y = 0.052;
    group.add(head);

    group.visible = false;
    scene.add(group);
    return group;
  }

  HC.setTargetBeacon = function (lon, lat, visible) {
    if (!targetBeaconGroup) return;
    targetBeaconGroup.visible = Boolean(visible);
    if (!visible) return;
    const r = HC.surfaceRadiusAt(lon, lat) + 0.004;
    const pos = HC.lonLatToVec3(lon, lat, r);
    targetBeaconGroup.position.copy(pos);
    targetBeaconGroup.quaternion.setFromUnitVectors(UP_VEC, pos.clone().normalize());
  };

  // === SOCKEL, WOLKENBÄNDER & PHYSIKALISCHER GLAS-TROPFEN ===
  function buildSculptedPedestal() {
    const pedGroup = new THREE.Group();
    const pedMat = new THREE.MeshStandardMaterial({ color: 0xF2F0EB, roughness: 0.92, metalness: 0.0 });
    const puffGeo = new THREE.IcosahedronGeometry(0.11, 2);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const r = 0.23 + (i % 3) * 0.035;
      const m = new THREE.Mesh(puffGeo, pedMat);
      m.position.set(Math.cos(a) * r, -1.035 + (i % 2) * 0.018, Math.sin(a) * r);
      m.scale.set(1.35, 0.56, 1.15);
      m.rotation.y = -a;
      m.castShadow = true;
      m.receiveShadow = true;
      pedGroup.add(m);
    }
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.11, 24), pedMat);
    core.position.y = -1.045;
    core.castShadow = true;
    core.receiveShadow = true;
    pedGroup.add(core);
    return pedGroup;
  }

  function buildSculptedCloudRibbons() {
    const group = new THREE.Group();
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xFAF9F6,
      roughness: 0.94,
      metalness: 0.0,
      transparent: true,
      opacity: 0.92
    });

    const bands = [
      { lat0: 44, lat1: 54, lonStart: -48, span: 78, amp: 8, thick: 0.022 },
      { lat0: 14, lat1: 6,  lonStart: -52, span: 68, amp: 6, thick: 0.024 },
      { lat0: -8, lat1: -18,lonStart: -22, span: 85, amp: 9, thick: 0.023 },
      { lat0: 28, lat1: 42, lonStart: 25,  span: 74, amp: 7, thick: 0.021 },
      { lat0: -32,lat1: -22,lonStart: 40,  span: 80, amp: 6, thick: 0.020 },
      { lat0: 18, lat1: 28, lonStart: 120, span: 72, amp: 8, thick: 0.022 },
      { lat0: -14,lat1: -26,lonStart: -140,span: 82, amp: 7, thick: 0.022 }
    ];

    bands.forEach((b, bIdx) => {
      const pts = [];
      const steps = 18;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const lon = b.lonStart + t * b.span;
        const lat = b.lat0 + (b.lat1 - b.lat0) * t + Math.sin(t * Math.PI * 2 + bIdx) * b.amp;
        const r = HC.CFG.globeRadius + 0.072 + Math.sin(t * Math.PI) * 0.018;
        pts.push(HC.lonLatToVec3(lon, lat, r));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const tubeGeo = new THREE.TubeGeometry(curve, 36, b.thick, 8, false);
      const pos = tubeGeo.attributes.position;
      const centerPts = curve.getSpacedPoints(36);
      for (let s = 0; s <= 36; s++) {
        const taper = Math.sin((s / 36) * Math.PI);
        const cPt = centerPts[s];
        for (let r = 0; r <= 8; r++) {
          const vi = s * 9 + r;
          if (vi >= pos.count) continue;
          const vx = pos.getX(vi), vy = pos.getY(vi), vz = pos.getZ(vi);
          const scale = 0.22 + Math.pow(taper, 0.7) * 0.95;
          pos.setXYZ(vi, cPt.x + (vx - cPt.x) * scale, cPt.y + (vy - cPt.y) * scale, cPt.z + (vz - cPt.z) * scale);
        }
      }
      tubeGeo.computeVertexNormals();
      const mesh = new THREE.Mesh(tubeGeo, cloudMat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
    });
    return group;
  }

  function createCausticTexture() {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
    gr.addColorStop(0, 'rgba(65, 224, 245, 0.72)');
    gr.addColorStop(0.45, 'rgba(34, 181, 214, 0.34)');
    gr.addColorStop(0.8, 'rgba(34, 181, 214, 0.08)');
    gr.addColorStop(1, 'rgba(34, 181, 214, 0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  function buildGlassTeardrop() {
    const group = new THREE.Group();
    const profile = [];
    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const y = t * 0.145;
      const r = t < 0.34
        ? Math.sin((t / 0.34) * (Math.PI * 0.5)) * 0.048
        : Math.pow(1 - (t - 0.34) / 0.66, 1.38) * 0.048;
      profile.push(new THREE.Vector2(Math.max(0.0005, r), y));
    }
    const geo = new THREE.LatheGeometry(profile, 32);
    geo.computeVertexNormals();

    const mat = new THREE.MeshPhysicalMaterial({
      color: 0x35C6E4,
      emissive: 0x0A4B5C,
      emissiveIntensity: 0.14,
      roughness: 0.05,
      metalness: 0.02,
      transmission: 0.76,
      thickness: 0.18,
      ior: 1.333,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      transparent: true,
      opacity: 0.96
    });

    dropMesh = new THREE.Mesh(geo, mat);
    dropMesh.castShadow = true;
    group.add(dropMesh);

    // Projizierter Kaustik-Lichtfleck direkt unter dem Tropfen auf dem weißen Relief
    const cGeo = new THREE.PlaneGeometry(0.11, 0.11);
    cGeo.rotateX(-Math.PI / 2);
    const cMat = new THREE.MeshBasicMaterial({
      map: createCausticTexture(),
      transparent: true,
      opacity: 0.65,
      depthWrite: false
    });
    causticMesh = new THREE.Mesh(cGeo, cMat);
    causticMesh.position.y = 0.003;
    group.add(causticMesh);

    dropLight = new THREE.PointLight(0x28CBE8, 0.9, 0.44, 2);
    dropLight.position.set(0, 0.05, 0);
    group.add(dropLight);

    return group;
  }

  function buildTideWaterDisc() {
    const geo = new THREE.CircleGeometry(0.068, 42);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshPhysicalMaterial({
      color: 0x26BBD9,
      roughness: 0.12,
      metalness: 0.0,
      transmission: 0.58,
      transparent: true,
      opacity: 0.64,
      clearcoat: 0.92,
      side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.visible = false;
    return mesh;
  }

  function createDotSprite() {
    const c = document.createElement('canvas');
    c.width = 32;
    c.height = 32;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(16, 16, 2, 16, 16, 14);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.55, 'rgba(255,255,255,0.92)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 32, 32);
    return new THREE.CanvasTexture(c);
  }

  function initTrailObjects() {
    trailGroup = new THREE.Group();
    const dotGeo = new THREE.BufferGeometry();
    const dotMat = new THREE.PointsMaterial({
      size: 0.022,
      map: createDotSprite(),
      vertexColors: true,
      transparent: true,
      opacity: 0.96,
      depthWrite: false,
      sizeAttenuation: true
    });
    trailDotsMesh = new THREE.Points(dotGeo, dotMat);
    trailGroup.add(trailDotsMesh);

    const lineGeo = new THREE.BufferGeometry();
    const lineMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.42
    });
    trailLineMesh = new THREE.Line(lineGeo, lineMat);
    trailGroup.add(trailLineMesh);
    scene.add(trailGroup);
  }

  HC.updateTrailVisual = function () {
    if (!trailDotsMesh) return;
    const pts = HC.STATE.trailPoints;
    const count = pts.length;
    if (count === 0) {
      trailDotsMesh.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(0), 3));
      trailLineMesh.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(0), 3));
      return;
    }

    const posArr = new Float32Array(count * 3);
    const colArr = new Float32Array(count * 3);
    const cTmp = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const p = pts[i];
      const baseR = HC.surfaceRadiusAt(p.lon, p.lat);
      const r = p.phase === 'vapor' ? (HC.CFG.globeRadius + 0.095) : (baseR + 0.008);
      const v = HC.lonLatToVec3(p.lon, p.lat, r);
      posArr[i * 3] = v.x;
      posArr[i * 3 + 1] = v.y;
      posArr[i * 3 + 2] = v.z;

      if (p.phase === 'vapor') cTmp.setHex(HC.COLORS.copper);
      else if (p.phase === 'wadi') cTmp.setHex(HC.COLORS.ochre);
      else cTmp.setHex(HC.COLORS.cyan);

      colArr[i * 3] = cTmp.r;
      colArr[i * 3 + 1] = cTmp.g;
      colArr[i * 3 + 2] = cTmp.b;
    }

    trailDotsMesh.geometry.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    trailDotsMesh.geometry.setAttribute('color', new THREE.BufferAttribute(colArr, 3));
    trailLineMesh.geometry.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    trailLineMesh.geometry.setAttribute('color', new THREE.BufferAttribute(colArr, 3));
  };

  // === PARTIKEL-EFFEKTE: AUFPRALL-SPRITZER, RIPPLES & DAMPF ===
  HC.spawnSplash = function (lon, lat, colorHex = HC.COLORS.cyan) {
    if (!scene) return;
    const r = HC.surfaceRadiusAt(lon, lat) + 0.008;
    const origin = HC.lonLatToVec3(lon, lat, r);
    const normal = origin.clone().normalize();
    const t1 = new THREE.Vector3().crossVectors(UP_VEC, normal);
    if (t1.lengthSq() < 1e-4) t1.set(1, 0, 0);
    else t1.normalize();
    const t2 = new THREE.Vector3().crossVectors(normal, t1).normalize();

    const geo = new THREE.SphereGeometry(0.0052, 8, 8);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.random() * 0.4;
      const spdOut = 0.045 + Math.random() * 0.045;
      const spdUp = 0.075 + Math.random() * 0.055;
      const vel = normal.clone().multiplyScalar(spdUp)
        .addScaledVector(t1, Math.cos(a) * spdOut)
        .addScaledVector(t2, Math.sin(a) * spdOut);

      const mat = new THREE.MeshPhysicalMaterial({
        color: colorHex,
        roughness: 0.08,
        transmission: 0.65,
        transparent: true,
        opacity: 0.92
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(origin);
      scene.add(mesh);
      splashes.push({ mesh, vel, normal: normal.clone(), life: 1.0 });
    }
  };

  HC.spawnVaporPuff = function (lon, lat) {
    if (!scene || vaporPuffs.length > 26) return;
    const r = HC.surfaceRadiusAt(lon, lat) + 0.025;
    const pos = HC.lonLatToVec3(lon, lat, r);
    const normal = pos.clone().normalize();
    const mesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.011, 1),
      new THREE.MeshBasicMaterial({ color: HC.COLORS.copper, transparent: true, opacity: 0.42, depthWrite: false })
    );
    mesh.position.copy(pos);
    scene.add(mesh);
    vaporPuffs.push({ mesh, normal, life: 1.0 });
  };

  HC.spawnRipple = function (lon, lat, colorHex = HC.COLORS.cyan) {
    if (!scene) return;
    const r = HC.surfaceRadiusAt(lon, lat) + 0.008;
    const pos = HC.lonLatToVec3(lon, lat, r);
    const normal = pos.clone().normalize();
    const geo = new THREE.RingGeometry(0.012, 0.018, 32);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(pos);
    mesh.quaternion.setFromUnitVectors(UP_VEC, normal);
    scene.add(mesh);
    ripples.push({ mesh, life: 1.0 });
  };

  HC.spawnEvapRing = function (lon, lat) {
    if (!scene) return;
    const r = HC.surfaceRadiusAt(lon, lat) + 0.015;
    const pos = HC.lonLatToVec3(lon, lat, r);
    const normal = pos.clone().normalize();
    const geo = new THREE.RingGeometry(0.016, 0.022, 28);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      color: HC.COLORS.copper,
      transparent: true,
      opacity: 0.82,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(pos);
    mesh.quaternion.setFromUnitVectors(UP_VEC, normal);
    scene.add(mesh);
    evapRings.push({ mesh, normal, life: 1.0 });
  };

  // === SMART CAMERA FOLLOW ===
  HC.focusCameraOn = function (lon, lat, dist = 2.55, lookOffset = null, force = false) {
    const S = HC.STATE;
    if (!force && (!S.cameraFollow || S.cameraDetached)) return;
    CAM.targetLon = lon;
    CAM.targetLat = HC.clamp(lat, -74, 74);
    CAM.targetDist = HC.clamp(dist, 1.38, 4.2);
    if (lookOffset) CAM.targetLookAt.copy(lookOffset);
    else CAM.targetLookAt.set(0, -0.02, 0);
  };

  HC.reattachCamera = function () {
    const S = HC.STATE;
    S.cameraFollow = true;
    S.cameraDetached = false;
    const d = S.phase === 'tide' ? 1.56 : (S.active ? 2.38 : 2.95);
    HC.focusCameraOn(S.lon, S.lat, d, null, true);
  };

  HC.zoomCameraBy = function (delta) {
    CAM.targetDist = HC.clamp(CAM.targetDist + delta, 1.38, 4.2);
  };

  HC.getCameraCenterLonLat = function () {
    return { lon: HC.normalizeLon(CAM.lon), lat: HC.clamp(CAM.lat, -76, 76) };
  };

  HC.initScene = function (onGlobeClick) {
    const container = document.getElementById('stage');
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    scene = new THREE.Scene();
    scene.environment = createStudioEnvironment();
    camera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 0.04, 30);

    scene.add(new THREE.HemisphereLight(0xFFFFFF, 0xDCD8CE, 0.92));

    const keyLight = new THREE.DirectionalLight(0xFFFDF8, 0.96);
    keyLight.position.set(-2.6, 3.8, 2.8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 12;
    const d = 1.85;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.radius = 4;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xE8F1F5, 0.42);
    rimLight.position.set(3.2, 1.4, -2.6);
    scene.add(rimLight);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(12, 12),
      new THREE.ShadowMaterial({ opacity: 0.14 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.11;
    floor.receiveShadow = true;
    scene.add(floor);

    // Schärferer Basis-Globus (320×160 Segmente für saubere Gebirgskämme & Küsten)
    globeGeo = new THREE.SphereGeometry(HC.CFG.globeRadius, 320, 160);
    const globeMat = new THREE.MeshStandardMaterial({
      color: 0xFFFFFF,
      roughness: 0.88,
      metalness: 0.0
    });
    globeMesh = new THREE.Mesh(globeGeo, globeMat);
    globeMesh.castShadow = true;
    globeMesh.receiveShadow = true;
    scene.add(globeMesh);

    scene.add(buildSculptedPedestal());
    cloudGroup = buildSculptedCloudRibbons();
    scene.add(cloudGroup);

    buildMiniatureCities();
    targetBeaconGroup = buildTargetBeacon();

    dropGroup = buildGlassTeardrop();
    scene.add(dropGroup);

    tideWaterMesh = buildTideWaterDisc();
    scene.add(tideWaterMesh);

    initTrailObjects();

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', (e) => {
      CAM.isDragging = true;
      CAM.lastX = e.clientX;
      CAM.lastY = e.clientY;
      CAM.dragDist = 0;
      container.classList.add('dragging');
    });

    window.addEventListener('pointermove', (e) => {
      if (!CAM.isDragging) return;
      const dx = e.clientX - CAM.lastX;
      const dy = e.clientY - CAM.lastY;
      CAM.lastX = e.clientX;
      CAM.lastY = e.clientY;
      CAM.dragDist += Math.hypot(dx, dy);

      if (CAM.dragDist > 8 && HC.STATE.active) {
        HC.STATE.cameraDetached = true;
        HC.STATE.manualInteractAt = performance.now();
      }
      const sens = 0.24 * (CAM.dist / 2.8);
      CAM.targetLon = HC.normalizeLon(CAM.targetLon - dx * sens);
      CAM.targetLat = HC.clamp(CAM.targetLat + dy * sens, -74, 74);
    });

    window.addEventListener('pointerup', (e) => {
      if (!CAM.isDragging) return;
      CAM.isDragging = false;
      container.classList.remove('dragging');
      if (CAM.dragDist < 6 && e.target === dom) {
        pointerNdc.x = (e.clientX / window.innerWidth) * 2 - 1;
        pointerNdc.y = -(e.clientY / window.innerHeight) * 2 + 1;
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObject(globeMesh, false);
        if (hits.length > 0 && onGlobeClick) {
          const ll = HC.vec3ToLonLat(hits[0].point);
          onGlobeClick(ll.lon, ll.lat);
        }
      }
    });

    dom.addEventListener('wheel', (e) => {
      e.preventDefault();
      if (HC.STATE.active) {
        HC.STATE.cameraDetached = true;
        HC.STATE.manualInteractAt = performance.now();
      }
      HC.zoomCameraBy(e.deltaY * 0.0014);
    }, { passive: false });

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    HC.rebuildGlobeRelief();
  };

  HC.renderSceneFrame = function (dtSec) {
    if (!renderer) return;
    const S = HC.STATE;

    // Sanfte Kamera-Interpolation
    let dLon = CAM.targetLon - CAM.lon;
    if (dLon > 180) dLon -= 360;
    if (dLon < -180) dLon += 360;
    const lerp = Math.min(1, dtSec * 5.2);
    CAM.lon = HC.normalizeLon(CAM.lon + dLon * lerp);
    CAM.lat += (CAM.targetLat - CAM.lat) * lerp;
    CAM.dist += (CAM.targetDist - CAM.dist) * lerp;
    CAM.lookAt.lerp(CAM.targetLookAt, lerp);

    camera.position.copy(HC.lonLatToVec3(CAM.lon, CAM.lat, CAM.dist));
    camera.lookAt(CAM.lookAt);

    // Wolken-Drift (blendet im 3D-Küstendiorama sanft aus, damit Sicht auf Mündung frei bleibt)
    if (cloudGroup && !S.paused) {
      cloudGroup.rotation.y += (0.014 + S.weather.wind_speed_850hPa * 0.00035) * dtSec;
      const baseOp = HC.clamp(0.42 + (S.weather.cloud_cover / 100) * 0.50, 0.35, 0.94);
      const coastalClear = 1 - S.coastalBlend * 0.55;
      cloudGroup.children.forEach(m => { m.material.opacity = baseOp * coastalClear; });
    }

    // Pulsierender Ziel-Ring (Ziel-Jagd)
    if (targetBeaconRing && targetBeaconGroup && targetBeaconGroup.visible) {
      const p = 1 + Math.sin(performance.now() * 0.0045) * 0.22;
      targetBeaconRing.scale.set(p, 1, p);
    }

    // Physikalischer Glas-Tropfen: Fall, Squash-&-Stretch-Bounce, Fluss-Morphing & Kaustik
    if (dropGroup && dropMesh) {
      const surfR = HC.surfaceRadiusAt(S.lon, S.lat);
      const isVapor = S.phase === 'flight' || S.phase === 'evaporating';
      const isWadi = S.phase === 'wadi';
      const isFalling = S.phase === 'falling';

      let lift = 0.005;
      if (S.phase === 'idle') {
        lift = 0.032 + Math.sin(performance.now() * 0.0032) * 0.010;
      } else if (isFalling) {
        // Beschleunigter Fall (t^2) von Schwebehöhe aufs Relief
        lift = 0.14 * (1 - S.fallProgress * S.fallProgress);
      } else if (isVapor) {
        lift = S.phase === 'evaporating' ? (0.01 + (S.evapTimer / 2.1) * 0.085) : 0.095;
      }

      const pos = HC.lonLatToVec3(S.lon, S.lat, surfR + lift);
      const normal = pos.clone().normalize();
      dropGroup.position.copy(pos);
      dropGroup.quaternion.setFromUnitVectors(UP_VEC, normal);

      // Gedämpfte Aufprall-Schwingung + gefälleabhängige Fließ-Form
      if (S.impactBounce > 0) S.impactBounce = Math.max(0, S.impactBounce - dtSec * 1.9);
      const bounceWave = Math.sin(S.impactBounce * Math.PI * 3.5) * S.impactBounce * 0.42;

      const mat = dropMesh.material;
      if (isVapor) {
        mat.color.setHex(HC.COLORS.copper);
        mat.emissive.setHex(0x6B2714);
        dropLight.color.setHex(HC.COLORS.copper);
        const w = 1.15 + Math.sin(performance.now() * 0.006) * 0.08;
        dropMesh.scale.set(w, 0.58, w);
        causticMesh.material.opacity = 0.18;
      } else if (isWadi) {
        mat.color.setHex(HC.COLORS.ochre);
        mat.emissive.setHex(0x52310A);
        dropLight.color.setHex(HC.COLORS.ochre);
        const s = Math.max(0.32, 0.85 - S.wadiTimer * 0.16);
        dropMesh.scale.set(s * 1.25, s * 0.62, s * 1.25);
        causticMesh.material.opacity = 0.35 * s;
      } else if (isFalling) {
        mat.color.setHex(0x35C6E4);
        mat.emissive.setHex(0x0A4B5C);
        dropLight.color.setHex(0x28CBE8);
        // Beim Fallen aerodynamisch vertikal gestreckt
        const stretch = 1.0 + S.fallProgress * 0.35;
        dropMesh.scale.set(1.05 / Math.sqrt(stretch), 1.05 * stretch, 1.05 / Math.sqrt(stretch));
        causticMesh.material.opacity = 0.25 + S.fallProgress * 0.5;
      } else if (S.phase === 'idle') {
        mat.color.setHex(0x35C6E4);
        mat.emissive.setHex(0x0A4B5C);
        dropLight.color.setHex(0x28CBE8);
        dropMesh.scale.set(1.22, 1.22, 1.22);
        causticMesh.material.opacity = 0.55;
      } else {
        mat.color.setHex(0x35C6E4);
        mat.emissive.setHex(0x0A4B5C);
        dropLight.color.setHex(0x28CBE8);
        // Im Gebirge dynamisch-stromlinienförmig, in Ebenen flachere Wasserlinse
        const steep = HC.clamp((S.slope || 0) * 180, 0, 1);
        const wobble = Math.sin(performance.now() * 0.009) * 0.04;
        const baseScale = S.phase === 'tide' ? 0.88 : 0.76;
        const sx = baseScale * (1.18 - steep * 0.14 + bounceWave + wobble);
        const sy = baseScale * (0.64 + steep * 0.30 - bounceWave * 0.75);
        const sz = baseScale * (1.18 + steep * 0.22 + bounceWave - wobble);
        dropMesh.scale.set(Math.max(0.3, sx), Math.max(0.28, sy), Math.max(0.3, sz));
        causticMesh.material.opacity = 0.62 + Math.sin(performance.now() * 0.008) * 0.12;
      }
      causticMesh.position.y = -lift + 0.004;
    }

    // 3D-Gezeiten-Wassersaum
    if (tideWaterMesh) {
      if ((S.phase === 'tide' || S.coastalBlend > 0.35) && (S.tideOrigin || S.predicted)) {
        const origin = S.tideOrigin || (S.predicted && S.predicted.reachedSea ? { lon: S.predicted.mouthLon, lat: S.predicted.mouthLat } : null);
        if (origin) {
          tideWaterMesh.visible = true;
          const norm = HC.clamp((S.tide.level / (S.tide.amplitude + 0.01) + 1) * 0.5, 0, 1);
          const r = HC.CFG.globeRadius + 0.006 + norm * 0.015;
          const pos = HC.lonLatToVec3(origin.lon, origin.lat, r);
          tideWaterMesh.position.copy(pos);
          tideWaterMesh.quaternion.setFromUnitVectors(UP_VEC, pos.clone().normalize());
          const sc = 0.76 + norm * 0.62;
          tideWaterMesh.scale.set(sc, 1, sc);
          tideWaterMesh.material.opacity = (0.32 + norm * 0.36) * Math.max(S.phase === 'tide' ? 1 : 0, S.coastalBlend);
        }
      } else {
        tideWaterMesh.visible = false;
      }
    }

    updateCityFlashes(dtSec);

    // Spritz-Tröpfchen (Schwerkraft zurück zur Kugeloberfläche)
    for (let i = splashes.length - 1; i >= 0; i--) {
      const sp = splashes[i];
      sp.life -= dtSec * 1.9;
      if (sp.life <= 0) {
        scene.remove(sp.mesh);
        sp.mesh.material.dispose();
        splashes.splice(i, 1);
        continue;
      }
      sp.vel.addScaledVector(sp.normal, -0.26 * dtSec);
      sp.mesh.position.addScaledVector(sp.vel, dtSec);
      const s = sp.life * 0.9;
      sp.mesh.scale.set(s, s, s);
      sp.mesh.material.opacity = sp.life * 0.9;
    }

    // Aufsteigende Dampfwölkchen
    for (let i = vaporPuffs.length - 1; i >= 0; i--) {
      const vp = vaporPuffs[i];
      vp.life -= dtSec * 0.9;
      if (vp.life <= 0) {
        scene.remove(vp.mesh);
        vp.mesh.geometry.dispose();
        vp.mesh.material.dispose();
        vaporPuffs.splice(i, 1);
        continue;
      }
      vp.mesh.position.addScaledVector(vp.normal, dtSec * 0.075);
      const sc = 1 + (1 - vp.life) * 2.2;
      vp.mesh.scale.set(sc, sc, sc);
      vp.mesh.material.opacity = vp.life * 0.42;
    }

    // Wasser-Ripples
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.life -= dtSec * 0.9;
      if (rp.life <= 0) {
        scene.remove(rp.mesh);
        rp.mesh.geometry.dispose();
        rp.mesh.material.dispose();
        ripples.splice(i, 1);
        continue;
      }
      const sc = 1 + (1 - rp.life) * 5.2;
      rp.mesh.scale.set(sc, 1, sc);
      rp.mesh.material.opacity = rp.life * 0.75;
    }

    // Verdunstungsringe
    for (let i = evapRings.length - 1; i >= 0; i--) {
      const er = evapRings[i];
      er.life -= dtSec * 0.75;
      if (er.life <= 0) {
        scene.remove(er.mesh);
        er.mesh.geometry.dispose();
        er.mesh.material.dispose();
        evapRings.splice(i, 1);
        continue;
      }
      er.mesh.position.addScaledVector(er.normal, dtSec * 0.09);
      const sc = 1 + (1 - er.life) * 3.4;
      er.mesh.scale.set(sc, 1, sc);
      er.mesh.material.opacity = er.life * 0.8;
    }

    renderer.render(scene, camera);
  };
})(window.HydroCycle);