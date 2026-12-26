/**
 * SPHERIUM / Euro-Rail Relief — High-Resolution 2K Tactile 3D Globe
 * - 2048x1024 elevation & hillshade map + 360x180 3D relief sphere
 * - High-contrast dark slate oceans (#19242E) vs. warm sculpted ivory land (#EFE9DC)
 * - Dark obsidian studio backdrop with subtle atmospheric rim for strong Earth contrast
 * - True 3D ribbon geometry for Fernverkehr & Regional tracks (thick, crisp lines)
 * - Highlightable country borders & clickable railway tracks with auto-stop rotation
 */
window.TrainWorld = window.TrainWorld || {};

(function (TW) {
  const CFG = {
    globeRadius: 1.0,
    reliefScale: 0.030,
    landShelf: 0.008
  };

  // High-contrast railway palette matching the Euro-Rail Relief reference
  const LAYER_COLORS = {
    0: 0xA83814, // Fernverkehr: Deep burnt terracotta-copper
    1: 0x224E78, // Regionalverkehr: Deep steel-ink blue
    2: 0x1A664B, // Nahverkehr: Deep alpine green
    3: 0xB36B12  // Geschätzte Abschnitte: Rich amber
  };

  const LAYER_OFFSETS = {
    0: 0.0042,
    1: 0.0033,
    2: 0.0025,
    3: 0.0037
  };

  let renderer, scene, camera, globeMesh, globeGeo, worldGroup;
  let borderLines = null;
  let storedCountryPolys = null;
  let landHillshadeCanvas = null;
  let detailPatchMesh = null;
  let detailPatchState = { lon: 999, lat: 999, span: 999, lastBuildAt: 0 };
  let layerMeshes = {};
  let layerUserVisible = { 0: true, 1: true, 2: true, 3: true };
  let routeGroup = null;
  let previewGroup = null;
  let highlightGroup = null;
  let countryHighlightGroup = null;
  let countryDimMesh = null;
  let countryDimCanvas = null;
  let countryDimCtx = null;
  let countryDimTex = null;
  let routeTrainMesh = null;
  let routeTrailMeshes = [];
  let routeCurve = null;
  let routeAnimT = 0;
  let routeAnimSpeed = 0.08;
  let routePaused = false;
  let hasActiveFocus = false;
  let beaconA = null;
  let beaconB = null;
  let autoRotate = true;
  let onRotateChangeCb = null;

  // Upgraded 2K relief grid (4x pixel resolution)
  const GRID_W = 2048;
  const GRID_H = 1024;
  let elevGrid = new Float32Array(GRID_W * GRID_H);
  let landMask = new Uint8Array(GRID_W * GRID_H);

  const UP_VEC = new THREE.Vector3(0, 1, 0);
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();

  // Standardized 78% viewport height framing at fov = 38 deg
  const TW_FOV = 38;
  const TW_MIN_DIST = 1.22;
  const TW_MAX_DIST = 5.20;
  const TW_DEFAULT_DIST = Math.sqrt(1 + 1 / Math.pow(0.78 * Math.tan((TW_FOV * Math.PI) / 360), 2));

  const INIT_VIEW = window.SpheriumState
    ? window.SpheriumState.getInitialView({ module: 'trainworld' })
    : { lat: 47.0, lon: 11.0, zoom: 2.8, fromUrl: false };
  const INIT_DIST = window.SpheriumState
    ? window.SpheriumState.zoomToDistance(INIT_VIEW.zoom, TW_MIN_DIST, TW_MAX_DIST, TW_DEFAULT_DIST)
    : TW_DEFAULT_DIST;
  if (INIT_VIEW.fromUrl) autoRotate = false;

  const CAM = {
    lon: INIT_VIEW.lon,
    lat: INIT_VIEW.lat,
    dist: INIT_DIST,
    targetLon: INIT_VIEW.lon,
    targetLat: INIT_VIEW.lat,
    targetDist: INIT_DIST,
    isDragging: false,
    lastX: 0,
    lastY: 0,
    dragDist: 0
  };
  let lastSyncedKey = '';

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function smoothstep(e0, e1, x) {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function normalizeLon(lon) {
    let x = ((lon + 180) % 360 + 360) % 360 - 180;
    return x === -180 ? 180 : x;
  }

  TW.lonLatToVec3 = function (lon, lat, radius) {
    const phi = (lon + 180) * (Math.PI / 180);
    const theta = (90 - lat) * (Math.PI / 180);
    return new THREE.Vector3(
      -radius * Math.cos(phi) * Math.sin(theta),
       radius * Math.cos(theta),
       radius * Math.sin(phi) * Math.sin(theta)
    );
  };

  TW.vec3ToLonLat = function (vec) {
    const n = vec.clone().normalize();
    const lat = Math.asin(clamp(n.y, -1, 1)) * (180 / Math.PI);
    let phi = Math.atan2(n.z, -n.x);
    if (phi < 0) phi += Math.PI * 2;
    const lon = phi * (180 / Math.PI) - 180;
    return { lon: normalizeLon(lon), lat: clamp(lat, -84, 84) };
  };

  function sampleGrid(lon, lat) {
    const u = ((normalizeLon(lon) + 180) / 360) * (GRID_W - 1);
    const v = ((90 - clamp(lat, -90, 90)) / 180) * (GRID_H - 1);
    const x0 = Math.floor(u), y0 = Math.floor(v);
    const x1 = (x0 + 1) % GRID_W;
    const y1 = Math.min(GRID_H - 1, y0 + 1);
    const fx = u - x0, fy = v - y0;

    const e00 = elevGrid[y0 * GRID_W + x0];
    const e10 = elevGrid[y0 * GRID_W + x1];
    const e01 = elevGrid[y1 * GRID_W + x0];
    const e11 = elevGrid[y1 * GRID_W + x1];
    const e = (e00 * (1 - fx) + e10 * fx) * (1 - fy) + (e01 * (1 - fx) + e11 * fx) * fy;

    const isLand = landMask[y0 * GRID_W + x0] > 0;
    return { elev: e, isLand };
  }

  function elevationToRadiusOffset(elev01, isLand) {
    if (!isLand && elev01 <= 0.02) return 0;
    const shelf = isLand ? CFG.landShelf : 0;
    return shelf + Math.pow(clamp(elev01, 0, 1), 0.70) * CFG.reliefScale;
  }

  TW.surfaceRadiusAt = function (lon, lat) {
    const s = sampleGrid(lon, lat);
    return CFG.globeRadius + elevationToRadiusOffset(s.elev, s.isLand);
  };

  TW.getCameraDist = function () { return CAM.dist; };
  TW.getCameraState = function () {
    const zoom = window.SpheriumState
      ? window.SpheriumState.distanceToZoom(CAM.dist, TW_MIN_DIST, TW_MAX_DIST, TW_DEFAULT_DIST)
      : 3.0;
    return { lat: CAM.lat, lon: CAM.lon, dist: CAM.dist, zoom };
  };
  TW.CAM_BOUNDS = { minDist: TW_MIN_DIST, maxDist: TW_MAX_DIST, defaultDist: TW_DEFAULT_DIST };

  function loadImageWithTimeout(src, timeoutMs = 12000) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      const timer = setTimeout(() => reject(new Error('Image timeout: ' + src)), timeoutMs);
      img.onload = () => { clearTimeout(timer); resolve(img); };
      img.onerror = () => { clearTimeout(timer); reject(new Error('Image load failed: ' + src)); };
      img.src = src;
    });
  }

  async function loadReliefGrid() {
    try {
      const [topoImg, waterImg] = await Promise.all([
        loadImageWithTimeout('assets/earth-topology.png', 12000),
        loadImageWithTimeout('assets/earth-water.png', 12000)
      ]);

      const c = document.createElement('canvas');
      c.width = GRID_W;
      c.height = GRID_H;
      const ctx = c.getContext('2d');

      ctx.drawImage(topoImg, 0, 0, GRID_W, GRID_H);
      const topoData = ctx.getImageData(0, 0, GRID_W, GRID_H).data;

      ctx.clearRect(0, 0, GRID_W, GRID_H);
      ctx.drawImage(waterImg, 0, 0, GRID_W, GRID_H);
      const waterData = ctx.getImageData(0, 0, GRID_W, GRID_H).data;

      for (let i = 0; i < GRID_W * GRID_H; i++) {
        const p = i * 4;
        const isWater = waterData[p] > 110;
        landMask[i] = isWater ? 0 : 1;
        elevGrid[i] = isWater ? 0.0 : (topoData[p] / 255.0);
      }
    } catch (err) {
      console.warn('Relief fallback active:', err);
      landMask.fill(1);
      elevGrid.fill(0.05);
    }
  }

  function createStudioEnvironment() {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x141B22);

    const panelGeo = new THREE.PlaneGeometry(8, 8);
    const topLight = new THREE.Mesh(panelGeo, new THREE.MeshBasicMaterial({ color: 0xFFFBF2, side: THREE.DoubleSide }));
    topLight.position.set(-4, 6, 4);
    topLight.lookAt(0, 0, 0);
    envScene.add(topLight);

    const rimPanel = new THREE.Mesh(panelGeo, new THREE.MeshBasicMaterial({ color: 0x627D94, side: THREE.DoubleSide }));
    rimPanel.position.set(5, 2, -4);
    rimPanel.lookAt(0, 0, 0);
    envScene.add(rimPanel);

    const envRT = pmrem.fromScene(envScene, 0.04);
    pmrem.dispose();
    return envRT.texture;
  }

  /**
   * 2048x1024 High-Contrast Cartographic Relief:
   * - Deep matte petrol-slate oceans (#1A252F) with crisp dark shore shadow
   * - Warm sculpted ivory/parchment landmass (#EFE9DC -> #C9BFA9) with strong NW->SE alpine hillshade
   */
  function buildHighContrastReliefMaps() {
    const nCan = document.createElement('canvas');
    nCan.width = GRID_W;
    nCan.height = GRID_H;
    const nCtx = nCan.getContext('2d');
    const nImg = nCtx.createImageData(GRID_W, GRID_H);
    const nOut = nImg.data;

    const aCan = document.createElement('canvas');
    aCan.width = GRID_W;
    aCan.height = GRID_H;
    const aCtx = aCan.getContext('2d');
    const aImg = aCtx.createImageData(GRID_W, GRID_H);
    const aOut = aImg.data;

    const lx = -0.64, ly = -0.62, lz = 0.45;

    for (let y = 0; y < GRID_H; y++) {
      const ym = Math.max(0, y - 1);
      const yp = Math.min(GRID_H - 1, y + 1);
      for (let x = 0; x < GRID_W; x++) {
        const xm = (x - 1 + GRID_W) % GRID_W;
        const xp = (x + 1) % GRID_W;

        const iC = y * GRID_W + x;
        const iL = y * GRID_W + xm;
        const iR = y * GRID_W + xp;
        const iU = ym * GRID_W + x;
        const iD = yp * GRID_W + x;

        const isLand = landMask[iC] === 1;
        const hl = elevationToRadiusOffset(elevGrid[iL], landMask[iL] === 1);
        const hr = elevationToRadiusOffset(elevGrid[iR], landMask[iR] === 1);
        const hu = elevationToRadiusOffset(elevGrid[iU], landMask[iU] === 1);
        const hd = elevationToRadiusOffset(elevGrid[iD], landMask[iD] === 1);

        const dx = (hl - hr) * 78;
        const dy = (hu - hd) * 78;
        const dz = 1.0;
        const len = Math.hypot(dx, dy, dz);
        const nx = dx / len, ny = dy / len, nz = dz / len;

        const idx = iC * 4;
        nOut[idx]     = Math.round((nx * 0.5 + 0.5) * 255);
        nOut[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
        nOut[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
        nOut[idx + 3] = 255;

        let rCol, gCol, bCol;
        // Pure warm sculpted ivory landmass hillshade (ocean is clipped via crisp vector polygons!)
        const hi = elevGrid[iC];
        const dot = clamp(nx * lx + ny * ly + nz * lz, 0, 1);
        const hill = (dot - 0.45) * 1.45;

        const baseR = 239 - hi * 15;
        const baseG = 233 - hi * 19;
        const baseB = 220 - hi * 27;

        const lit = hill * 44;
        rCol = clamp(Math.round(baseR + lit), 156, 250);
        gCol = clamp(Math.round(baseG + lit * 1.03), 148, 245);
        bCol = clamp(Math.round(baseB + lit * 1.08), 134, 236);

        aOut[idx]     = rCol;
        aOut[idx + 1] = gCol;
        aOut[idx + 2] = bCol;
        aOut[idx + 3] = 255;
      }
    }

    nCtx.putImageData(nImg, 0, 0);
    aCtx.putImageData(aImg, 0, 0);
    landHillshadeCanvas = aCan;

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

  // Subtle atmospheric Fresnel-like outer rim so Earth separates crisply from dark studio space
  function buildAtmosphereRim() {
    const rimGeo = new THREE.SphereGeometry(CFG.globeRadius * 1.038, 64, 64);
    const rimMat = new THREE.ShaderMaterial({
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPos.xyz);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          float rim = 1.0 - max(0.0, dot(vNormal, vViewDir));
          float glow = pow(rim, 3.2) * 0.42;
          gl_FragColor = vec4(0.68, 0.76, 0.84, glow);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      depthWrite: false
    });
    return new THREE.Mesh(rimGeo, rimMat);
  }

  function buildBeacon(colorHex) {
    const group = new THREE.Group();
    const discGeo = new THREE.CircleGeometry(0.0058, 24);
    discGeo.rotateX(-Math.PI / 2);
    const disc = new THREE.Mesh(discGeo, new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
      toneMapped: false
    }));
    group.add(disc);

    const pin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0010, 0.0008, 0.018, 10),
      new THREE.MeshBasicMaterial({ color: colorHex, toneMapped: false })
    );
    pin.position.y = 0.009;
    group.add(pin);

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.0038, 14, 14),
      new THREE.MeshBasicMaterial({ color: colorHex, toneMapped: false })
    );
    head.position.y = 0.020;
    group.add(head);

    group.visible = false;
    worldGroup.add(group);
    return group;
  }

  /**
   * Build true 3D surface-tangent ribbon mesh with automatic segment subdivision
   * so tracks hug curved terrain & mountains cleanly without ever burying under relief!
   */
  function buildRibbonLayer(segs, halfWidth, lift, colorHex) {
    // Subdivide any segment > 0.16 deg so long coastal/mountain chords stay above the sphere
    const subSegs = [];
    for (let i = 0; i < segs.length; i += 4) {
      const lon1 = segs[i], lat1 = segs[i + 1];
      const lon2 = segs[i + 2], lat2 = segs[i + 3];
      const d = Math.hypot(lon2 - lon1, lat2 - lat1);
      if (d <= 0.16) {
        subSegs.push(lon1, lat1, lon2, lat2);
      } else {
        const steps = Math.min(24, Math.ceil(d / 0.14));
        for (let s = 0; s < steps; s++) {
          const t0 = s / steps;
          const t1 = (s + 1) / steps;
          subSegs.push(
            lon1 + (lon2 - lon1) * t0, lat1 + (lat2 - lat1) * t0,
            lon1 + (lon2 - lon1) * t1, lat1 + (lat2 - lat1) * t1
          );
        }
      }
    }

    const segCount = subSegs.length / 4;
    const positions = new Float32Array(segCount * 6 * 3);
    const v1 = new THREE.Vector3();
    const v2 = new THREE.Vector3();
    const dir = new THREE.Vector3();
    const norm = new THREE.Vector3();
    const side = new THREE.Vector3();

    let out = 0;
    for (let i = 0; i < subSegs.length; i += 4) {
      const lon1 = subSegs[i], lat1 = subSegs[i + 1];
      const lon2 = subSegs[i + 2], lat2 = subSegs[i + 3];

      const r1 = TW.surfaceRadiusAt(lon1, lat1) + lift;
      const r2 = TW.surfaceRadiusAt(lon2, lat2) + lift;
      v1.copy(TW.lonLatToVec3(lon1, lat1, r1));
      v2.copy(TW.lonLatToVec3(lon2, lat2, r2));

      dir.subVectors(v2, v1);
      if (dir.lengthSq() < 1e-10) continue;
      norm.copy(v1).add(v2).normalize();
      side.crossVectors(dir, norm).normalize().multiplyScalar(halfWidth);

      const ax = v1.x + side.x, ay = v1.y + side.y, az = v1.z + side.z;
      const bx = v1.x - side.x, by = v1.y - side.y, bz = v1.z - side.z;
      const cx = v2.x + side.x, cy = v2.y + side.y, cz = v2.z + side.z;
      const dx = v2.x - side.x, dy = v2.y - side.y, dz = v2.z - side.z;

      positions[out++] = ax; positions[out++] = ay; positions[out++] = az;
      positions[out++] = bx; positions[out++] = by; positions[out++] = bz;
      positions[out++] = cx; positions[out++] = cy; positions[out++] = cz;

      positions[out++] = bx; positions[out++] = by; positions[out++] = bz;
      positions[out++] = dx; positions[out++] = dy; positions[out++] = dz;
      positions[out++] = cx; positions[out++] = cy; positions[out++] = cz;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions.subarray(0, out), 3));
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.96,
      side: THREE.DoubleSide,
      toneMapped: false
    });
    return new THREE.Mesh(geo, mat);
  }

  function updateZoomHierarchy() {
    const zoomT = 1.0 - smoothstep(1.36, 2.65, CAM.dist);
    const dimFactor = hasActiveFocus ? 0.25 : 1.0;

    const targetOpacity = {
      0: (0.94 + 0.06 * zoomT) * (hasActiveFocus ? 0.30 : 1.0),
      1: (0.32 + 0.62 * smoothstep(0.12, 0.72, zoomT)) * dimFactor,
      2: (0.06 + 0.80 * smoothstep(0.38, 0.92, zoomT)) * dimFactor,
      3: (0.55 + 0.38 * zoomT) * dimFactor
    };

    for (let cls = 0; cls < 4; cls++) {
      const m = layerMeshes[cls];
      if (!m) continue;
      const op = targetOpacity[cls];
      m.visible = layerUserVisible[cls] && op > 0.025;
      m.material.opacity = op;
    }
  }

  TW.initGlobe = async function (onGlobeClick, onRotateChange) {
    onRotateChangeCb = onRotateChange || null;
    const container = document.getElementById('stage');
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    container.appendChild(renderer.domElement);

    scene = new THREE.Scene();
    scene.environment = createStudioEnvironment();
    camera = new THREE.PerspectiveCamera(TW_FOV, window.innerWidth / window.innerHeight, 0.03, 30);

    // High-contrast architectural studio lighting
    scene.add(new THREE.HemisphereLight(0xFFFDF8, 0x26323E, 0.86));

    const keyLight = new THREE.DirectionalLight(0xFFF9EE, 1.12);
    keyLight.position.set(-2.8, 3.6, 2.6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x8FB4D4, 0.52);
    rimLight.position.set(3.2, 1.2, -2.8);
    scene.add(rimLight);

    worldGroup = new THREE.Group();
    scene.add(worldGroup);

    await loadReliefGrid();

    // High-resolution 360x180 3D sphere
    globeGeo = new THREE.SphereGeometry(CFG.globeRadius, 360, 180);
    const pos = globeGeo.attributes.position;
    const uv = globeGeo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const lon = uv.getX(i) * 360 - 180;
      const lat = uv.getY(i) * 180 - 90;
      const r = TW.surfaceRadiusAt(lon, lat);
      const dir = TW.lonLatToVec3(lon, lat, 1);
      pos.setXYZ(i, dir.x * r, dir.y * r, dir.z * r);
    }
    pos.needsUpdate = true;
    globeGeo.computeVertexNormals();

    const maps = buildHighContrastReliefMaps();
    const globeMat = new THREE.MeshStandardMaterial({
      color: 0xFFFFFF,
      map: maps.albedoMap,
      normalMap: maps.normalMap,
      normalScale: new THREE.Vector2(1.25, 1.25),
      roughness: 0.92,
      metalness: 0.02
    });

    globeMesh = new THREE.Mesh(globeGeo, globeMat);
    worldGroup.add(globeMesh);
    worldGroup.add(buildAtmosphereRim());

    beaconA = buildBeacon(0xE0532C);
    beaconB = buildBeacon(0xF5F2EB);

    previewGroup = new THREE.Group();
    worldGroup.add(previewGroup);

    countryHighlightGroup = new THREE.Group();
    worldGroup.add(countryHighlightGroup);

    // Subtle focus veil mesh: dims rest of globe smoothly when a country is focused
    countryDimCanvas = document.createElement('canvas');
    countryDimCanvas.width = 1024;
    countryDimCanvas.height = 512;
    countryDimCtx = countryDimCanvas.getContext('2d');
    countryDimTex = new THREE.CanvasTexture(countryDimCanvas);
    countryDimTex.wrapS = THREE.RepeatWrapping;
    countryDimTex.wrapT = THREE.ClampToEdgeWrapping;
    const dimGeo = new THREE.SphereGeometry(CFG.globeRadius + CFG.landShelf + CFG.reliefScale + 0.0028, 96, 48);
    const dimMat = new THREE.MeshBasicMaterial({
      map: countryDimTex,
      transparent: true,
      depthWrite: false
    });
    countryDimMesh = new THREE.Mesh(dimGeo, dimMat);
    countryDimMesh.visible = false;
    countryDimMesh.renderOrder = 3;
    worldGroup.add(countryDimMesh);

    highlightGroup = new THREE.Group();
    worldGroup.add(highlightGroup);

    routeGroup = new THREE.Group();
    worldGroup.add(routeGroup);

    // Multi-touch Orbit / Drag / Pinch-to-Zoom / Click controls
    const dom = renderer.domElement;
    const activePointers = new Map();
    let prevPinchDist = 0;

    dom.addEventListener('pointerdown', (e) => {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activePointers.size === 1) {
        CAM.isDragging = true;
        CAM.lastX = e.clientX;
        CAM.lastY = e.clientY;
        CAM.dragDist = 0;
        container.classList.add('dragging');
      } else if (activePointers.size === 2) {
        CAM.isDragging = false;
        CAM.dragDist = 999; // suppress tap-click during pinch
        const pts = Array.from(activePointers.values());
        prevPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      }
    });

    window.addEventListener('pointermove', (e) => {
      if (!activePointers.has(e.pointerId)) return;
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (activePointers.size === 2) {
        const pts = Array.from(activePointers.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (prevPinchDist > 0) {
          const delta = (prevPinchDist - dist) * 0.0045;
          TW.zoomCameraBy(delta);
        }
        prevPinchDist = dist;
        return;
      }

      if (!CAM.isDragging) return;
      const dx = e.clientX - CAM.lastX;
      const dy = e.clientY - CAM.lastY;
      CAM.lastX = e.clientX;
      CAM.lastY = e.clientY;
      CAM.dragDist += Math.hypot(dx, dy);

      const sens = 0.21 * (CAM.dist / 2.5);
      CAM.targetLon = normalizeLon(CAM.targetLon - dx * sens);
      CAM.targetLat = clamp(CAM.targetLat + dy * sens, -78, 78);
    });

    function handlePointerEnd(e) {
      if (!activePointers.has(e.pointerId)) return;
      activePointers.delete(e.pointerId);
      if (activePointers.size < 2) prevPinchDist = 0;

      if (activePointers.size === 0) {
        const wasTap = CAM.isDragging && CAM.dragDist < 8 && e.target === dom;
        CAM.isDragging = false;
        container.classList.remove('dragging');
        if (wasTap) {
          pointerNdc.x = (e.clientX / window.innerWidth) * 2 - 1;
          pointerNdc.y = -(e.clientY / window.innerHeight) * 2 + 1;
          raycaster.setFromCamera(pointerNdc, camera);
          const hits = raycaster.intersectObject(globeMesh, false);
          if (hits.length > 0 && onGlobeClick) {
            const ll = TW.vec3ToLonLat(hits[0].point);
            onGlobeClick(ll.lon, ll.lat);
          }
        }
      }
    }

    window.addEventListener('pointerup', handlePointerEnd);
    window.addEventListener('pointercancel', handlePointerEnd);

    dom.addEventListener('wheel', (e) => {
      e.preventDefault();
      TW.zoomCameraBy(e.deltaY * 0.0012);
    }, { passive: false });

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    let lastT = performance.now();
    function tick(now) {
      requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - lastT) * 0.001);
      lastT = now;

      if (autoRotate && !CAM.isDragging) {
        CAM.targetLon = normalizeLon(CAM.targetLon + dt * 3.8);
      }

      let dLon = CAM.targetLon - CAM.lon;
      if (dLon > 180) dLon -= 360;
      if (dLon < -180) dLon += 360;
      const lerp = Math.min(1, dt * 6.0);
      CAM.lon = normalizeLon(CAM.lon + dLon * lerp);
      CAM.lat += (CAM.targetLat - CAM.lat) * lerp;
      CAM.dist += (CAM.targetDist - CAM.dist) * lerp;

      camera.position.copy(TW.lonLatToVec3(CAM.lon, CAM.lat, CAM.dist));
      camera.lookAt(0, 0, 0);

      // Sync live camera position to SpheriumState
      if (window.SpheriumState) {
        const key = `${CAM.lat.toFixed(2)}|${CAM.lon.toFixed(2)}|${CAM.dist.toFixed(2)}`;
        if (key !== lastSyncedKey) {
          lastSyncedKey = key;
          const zoom = window.SpheriumState.distanceToZoom(CAM.dist, TW_MIN_DIST, TW_MAX_DIST, TW_DEFAULT_DIST);
          window.SpheriumState.saveView({ lat: CAM.lat, lon: CAM.lon, zoom, planet: 'earth' });
        }
      }

      updateZoomHierarchy();
      updateZoomDetailPatch(now);

      // Smooth directional train capsule + subtle fading comet tail along active route
      if (routeTrainMesh && routeCurve) {
        if (!routePaused) {
          routeAnimT = (routeAnimT + dt * routeAnimSpeed) % 1.0;
        }
        const pt = routeCurve.getPointAt(routeAnimT);
        const tangent = routeCurve.getTangentAt(routeAnimT).normalize();
        routeTrainMesh.position.copy(pt);
        routeTrainMesh.quaternion.setFromUnitVectors(UP_VEC, tangent);

        for (let k = 0; k < routeTrailMeshes.length; k++) {
          const tTrail = routeAnimT - (k + 1) * 0.011;
          const segMesh = routeTrailMeshes[k];
          if (tTrail <= 0.001) {
            segMesh.visible = false;
          } else {
            segMesh.visible = true;
            const tp = routeCurve.getPointAt(tTrail);
            const tt = routeCurve.getTangentAt(tTrail).normalize();
            segMesh.position.copy(tp);
            segMesh.quaternion.setFromUnitVectors(UP_VEC, tt);
          }
        }
      }

      renderer.render(scene, camera);
    }
    requestAnimationFrame(tick);
  };

  TW.addRailwayLayers = function (byClass) {
    // Class 0 (Fernverkehr) & Class 1 (Regional) as crisp, architectural 3D ribbons
    if (byClass[0] && byClass[0].length) {
      const m0 = buildRibbonLayer(byClass[0], 0.00058, LAYER_OFFSETS[0], LAYER_COLORS[0]);
      m0.renderOrder = 6;
      worldGroup.add(m0);
      layerMeshes[0] = m0;
    }
    if (byClass[1] && byClass[1].length) {
      const m1 = buildRibbonLayer(byClass[1], 0.00038, LAYER_OFFSETS[1], LAYER_COLORS[1]);
      m1.renderOrder = 5;
      worldGroup.add(m1);
      layerMeshes[1] = m1;
    }

    // Class 2 (Nahverkehr) & Class 3 (Geschätzt) as crisp vector LineSegments
    for (const cls of [2, 3]) {
      const segs = byClass[cls];
      if (!segs || !segs.length) continue;
      const vertexCount = segs.length / 2;
      const positions = new Float32Array(vertexCount * 3);
      const lift = LAYER_OFFSETS[cls];
      for (let i = 0, vi = 0; i < segs.length; i += 2, vi += 3) {
        const lon = segs[i], lat = segs[i + 1];
        const v = TW.lonLatToVec3(lon, lat, TW.surfaceRadiusAt(lon, lat) + lift);
        positions[vi] = v.x; positions[vi + 1] = v.y; positions[vi + 2] = v.z;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const mat = new THREE.LineBasicMaterial({
        color: LAYER_COLORS[cls],
        transparent: true,
        opacity: cls === 3 ? 0.85 : 0.72
      });
      const lines = new THREE.LineSegments(geo, mat);
      lines.renderOrder = cls === 3 ? 5 : 4;
      worldGroup.add(lines);
      layerMeshes[cls] = lines;
    }
    updateZoomHierarchy();
  };

  // Upgrade albedo texture to 4K (4096x2048) with vector-crisp coastlines from countryPolys!
  function sharpenCoastlines4K(countryPolys) {
    if (!globeMesh || !globeMesh.material || !globeMesh.material.map) return;
    const baseImg = globeMesh.material.map.image;
    const W = 4096, H = 2048;

    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');

    // 1. Fill crisp deep matte petrol-slate ocean
    ctx.fillStyle = '#1B2630';
    ctx.fillRect(0, 0, W, H);

    // 2. Build vector-sharp land clip path from all 2.2km country polygons
    ctx.save();
    ctx.beginPath();
    const keys = Object.keys(countryPolys);
    for (let k = 0; k < keys.length; k++) {
      const rings = countryPolys[keys[k]];
      for (let r = 0; r < rings.length; r++) {
        const ring = rings[r];
        if (ring.length < 3) continue;
        for (let j = 0; j < ring.length; j++) {
          const px = ((ring[j][0] + 180) / 360) * W;
          const py = ((90 - ring[j][1]) / 180) * H;
          if (j === 0) ctx.moveTo(px, py);
          else if (Math.abs(ring[j][0] - ring[j - 1][0]) > 90) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
      }
    }

    // Subtle dark coastal drop-shadow into ocean
    ctx.save();
    ctx.strokeStyle = 'rgba(12, 18, 24, 0.72)';
    ctx.lineWidth = 3.2;
    ctx.stroke();
    ctx.restore();

    // Clip to vector land and paint the pure sculpted land-only hillshade inside (ZERO ocean bleed!)
    ctx.clip();
    ctx.fillStyle = '#EDE6D8';
    ctx.fillRect(0, 0, W, H);
    if (landHillshadeCanvas) {
      ctx.drawImage(landHillshadeCanvas, 0, 0, W, H);
    }

    // Crisp dark-ivory coastline inner stroke
    ctx.strokeStyle = 'rgba(130, 122, 108, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();

    const tex4k = new THREE.CanvasTexture(c);
    tex4k.encoding = THREE.sRGBEncoding;
    tex4k.wrapS = THREE.RepeatWrapping;
    tex4k.wrapT = THREE.ClampToEdgeWrapping;
    tex4k.anisotropy = renderer ? Math.min(8, renderer.capabilities.getMaxAnisotropy()) : 4;

    globeMesh.material.map.dispose();
    globeMesh.material.map = tex4k;
    globeMesh.material.needsUpdate = true;
  }

  /**
   * Dynamic Zoom-Adaptive HD Spherical Patch (LOD):
   * Whenever zoomed in close (CAM.dist < 1.92), dynamically rasterizes a crisp 1024x1024
   * local vector-coastline + relief tile right under the camera (~50K global texture equivalent!),
   * fading smoothly at its radial edges so Taiwan, Japan, Europe, etc. stay razor-sharp!
   */
  function updateZoomDetailPatch(now) {
    if (!storedCountryPolys || !landHillshadeCanvas || !worldGroup) return;

    if (CAM.dist >= 1.92) {
      if (detailPatchMesh) detailPatchMesh.visible = false;
      return;
    }

    // Compute desired angular span based on zoom level (tighter span = exponentially higher resolution!)
    const targetSpan = clamp((CAM.dist - 1.08) * 26.0, 6.5, 24.0);
    const cosLat = Math.max(0.28, Math.cos(CAM.lat * Math.PI / 180));
    const dLon = Math.abs(normalizeLon(CAM.lon - detailPatchState.lon)) * cosLat;
    const dLat = Math.abs(CAM.lat - detailPatchState.lat);
    const movedEnough = (dLon > detailPatchState.span * 0.16) || (dLat > detailPatchState.span * 0.16);
    const zoomedEnough = Math.abs(targetSpan - detailPatchState.span) > detailPatchState.span * 0.20;

    if (detailPatchMesh) detailPatchMesh.visible = true;

    if (!movedEnough && !zoomedEnough && detailPatchMesh) return;
    if (now - detailPatchState.lastBuildAt < 180) return;

    buildLocalDetailPatch(CAM.lon, CAM.lat, targetSpan, now);
  }

  function buildLocalDetailPatch(centerLon, centerLat, spanLat, now) {
    const cosLat = Math.max(0.28, Math.cos(centerLat * Math.PI / 180));
    const spanLon = spanLat / cosLat;
    const minLon = centerLon - spanLon * 0.5;
    const maxLon = centerLon + spanLon * 0.5;
    const minLat = clamp(centerLat - spanLat * 0.5, -85, 85);
    const maxLat = clamp(centerLat + spanLat * 0.5, -85, 85);

    const RES = 1024;
    const c = document.createElement('canvas');
    c.width = RES;
    c.height = RES;
    const ctx = c.getContext('2d');

    // 1. Ocean fill
    ctx.fillStyle = '#1B2630';
    ctx.fillRect(0, 0, RES, RES);

    // 2. Vector-sharp land polygons intersecting this local viewport
    ctx.save();
    ctx.beginPath();
    const keys = Object.keys(storedCountryPolys);
    for (let k = 0; k < keys.length; k++) {
      const rings = storedCountryPolys[keys[k]];
      for (let r = 0; r < rings.length; r++) {
        const ring = rings[r];
        if (ring.length < 3) continue;
        // Quick bbox reject
        let hit = false;
        for (let j = 0; j < ring.length; j++) {
          const rlon = ring[j][0], rlat = ring[j][1];
          if (rlon >= minLon - 2 && rlon <= maxLon + 2 && rlat >= minLat - 2 && rlat <= maxLat + 2) {
            hit = true;
            break;
          }
        }
        if (!hit) continue;

        for (let j = 0; j < ring.length; j++) {
          const px = ((ring[j][0] - minLon) / spanLon) * RES;
          const py = ((maxLat - ring[j][1]) / (maxLat - minLat)) * RES;
          if (j === 0) ctx.moveTo(px, py);
          else if (Math.abs(ring[j][0] - ring[j - 1][0]) > 90) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
      }
    }

    // Crisp coastal drop-shadow into deep ocean
    ctx.save();
    ctx.strokeStyle = 'rgba(10, 15, 20, 0.8)';
    ctx.lineWidth = 4.0;
    ctx.stroke();
    ctx.restore();

    // Clip to vector land & draw corresponding sub-rect of pure land hillshade
    ctx.clip();
    ctx.fillStyle = '#EDE6D8';
    ctx.fillRect(0, 0, RES, RES);

    const sx = ((minLon + 180) / 360) * GRID_W;
    const sy = ((90 - maxLat) / 180) * GRID_H;
    const sw = (spanLon / 360) * GRID_W;
    const sh = ((maxLat - minLat) / 180) * GRID_H;
    if (sx >= 0 && sx + sw <= GRID_W && sy >= 0 && sy + sh <= GRID_H) {
      ctx.drawImage(landHillshadeCanvas, sx, sy, sw, sh, 0, 0, RES, RES);
    }

    // Fine architectural coastline inner hairline
    ctx.strokeStyle = 'rgba(122, 114, 100, 0.65)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();

    // 3. Radial edge alpha fade so the HD patch melts seamlessly into the 4K globe
    ctx.globalCompositeOperation = 'destination-in';
    const grad = ctx.createRadialGradient(RES * 0.5, RES * 0.5, RES * 0.34, RES * 0.5, RES * 0.5, RES * 0.5);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.75, 'rgba(255,255,255,1)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, RES, RES);
    ctx.globalCompositeOperation = 'source-over';

    // Build / update spherical patch geometry
    const segs = 48;
    const geo = new THREE.PlaneGeometry(1, 1, segs, segs);
    const pos = geo.attributes.position;
    for (let iy = 0; iy <= segs; iy++) {
      const v = iy / segs;
      const lat = maxLat - v * (maxLat - minLat);
      for (let ix = 0; ix <= segs; ix++) {
        const u = ix / segs;
        const lon = minLon + u * spanLon;
        const idx = iy * (segs + 1) + ix;
        const r = TW.surfaceRadiusAt(lon, lat) + 0.0012;
        const p3 = TW.lonLatToVec3(lon, lat, r);
        pos.setXYZ(idx, p3.x, p3.y, p3.z);
      }
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = renderer ? Math.min(8, renderer.capabilities.getMaxAnisotropy()) : 4;

    if (detailPatchMesh) {
      detailPatchMesh.geometry.dispose();
      if (detailPatchMesh.material.map) detailPatchMesh.material.map.dispose();
      detailPatchMesh.geometry = geo;
      detailPatchMesh.material.map = tex;
      detailPatchMesh.material.needsUpdate = true;
    } else {
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.92,
        metalness: 0.02,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1
      });
      detailPatchMesh = new THREE.Mesh(geo, mat);
      detailPatchMesh.renderOrder = 1;
      worldGroup.add(detailPatchMesh);
    }

    detailPatchState = { lon: centerLon, lat: centerLat, span: spanLat, lastBuildAt: now };
  }

  TW.addCountryBorders = function (countryPolys) {
    storedCountryPolys = countryPolys;
    sharpenCoastlines4K(countryPolys);

    const verts = [];
    const keys = Object.keys(countryPolys);
    for (let k = 0; k < keys.length; k++) {
      const rings = countryPolys[keys[k]];
      for (let r = 0; r < rings.length; r++) {
        const ring = rings[r];
        for (let j = 0; j < ring.length - 1; j++) {
          const [lon1, lat1] = ring[j];
          const [lon2, lat2] = ring[j + 1];
          if (Math.abs(lon1 - lon2) > 90) continue;
          const v1 = TW.lonLatToVec3(lon1, lat1, TW.surfaceRadiusAt(lon1, lat1) + 0.0018);
          const v2 = TW.lonLatToVec3(lon2, lat2, TW.surfaceRadiusAt(lon2, lat2) + 0.0018);
          verts.push(v1.x, v1.y, v1.z, v2.x, v2.y, v2.z);
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    const mat = new THREE.LineBasicMaterial({
      color: 0x8F8777,
      transparent: true,
      opacity: 0.52
    });
    borderLines = new THREE.LineSegments(geo, mat);
    borderLines.renderOrder = 3;
    worldGroup.add(borderLines);
  };

  TW.setLayerVisible = function (cls, visible) {
    layerUserVisible[cls] = Boolean(visible);
    updateZoomHierarchy();
  };

  TW.setBordersVisible = function (visible) {
    if (borderLines) borderLines.visible = visible;
  };

  TW.setAutoRotate = function (enabled) {
    autoRotate = Boolean(enabled);
    if (onRotateChangeCb) onRotateChangeCb(autoRotate);
  };

  TW.isAutoRotating = function () { return autoRotate; };

  TW.focusCameraOn = function (lon, lat, dist = 1.85) {
    CAM.targetLon = normalizeLon(lon);
    CAM.targetLat = clamp(lat, -76, 76);
    CAM.targetDist = clamp(dist, TW_MIN_DIST, TW_MAX_DIST);
  };

  TW.zoomCameraBy = function (delta) {
    CAM.targetDist = clamp(CAM.targetDist + delta, TW_MIN_DIST, TW_MAX_DIST);
  };

  TW.setBeacon = function (which, lon, lat, visible) {
    const b = which === 'A' ? beaconA : beaconB;
    if (!b) return;
    b.visible = Boolean(visible);
    if (!visible) return;
    const r = TW.surfaceRadiusAt(lon, lat) + 0.005;
    const pos = TW.lonLatToVec3(lon, lat, r);
    b.position.copy(pos);
    b.quaternion.setFromUnitVectors(UP_VEC, pos.clone().normalize());
  };

  function clearGroup(grp) {
    if (!grp) return;
    while (grp.children.length > 0) {
      const m = grp.children[0];
      grp.remove(m);
      if (m.geometry) m.geometry.dispose();
      if (m.material) m.material.dispose();
    }
  }

  // Highlight clicked/selected country with bold 3D border ribbon + dim rest of globe
  TW.clearCountryHighlight = function () {
    clearGroup(countryHighlightGroup);
    if (countryDimMesh) countryDimMesh.visible = false;
    // Restore full opacity on railway layers
    for (let cls = 0; cls < 4; cls++) {
      const m = layerMeshes[cls];
      if (m && m.material) m.material.opacity = 1.0;
    }
  };

  TW.highlightCountryBorders = function (rings) {
    clearGroup(countryHighlightGroup);
    if (!rings || !rings.length) {
      if (countryDimMesh) countryDimMesh.visible = false;
      return;
    }

    // Punch selected country cleanly out of dark focus veil so rest of globe recedes into background
    if (countryDimMesh && countryDimCtx && countryDimTex) {
      const W = countryDimCanvas.width;
      const H = countryDimCanvas.height;
      countryDimCtx.globalCompositeOperation = 'source-over';
      countryDimCtx.clearRect(0, 0, W, H);
      countryDimCtx.fillStyle = 'rgba(7, 13, 19, 0.56)';
      countryDimCtx.fillRect(0, 0, W, H);

      countryDimCtx.globalCompositeOperation = 'destination-out';
      countryDimCtx.fillStyle = 'rgba(255, 255, 255, 1)';
      countryDimCtx.beginPath();
      for (let r = 0; r < rings.length; r++) {
        const ring = rings[r];
        if (!ring || ring.length < 3) continue;
        let prevLon = ring[0][0];
        for (let j = 0; j < ring.length; j++) {
          const lon = ring[j][0];
          const lat = ring[j][1];
          const px = ((lon + 180) / 360) * W;
          const py = ((90 - lat) / 180) * H;
          if (j === 0 || Math.abs(lon - prevLon) > 90) countryDimCtx.moveTo(px, py);
          else countryDimCtx.lineTo(px, py);
          prevLon = lon;
        }
        countryDimCtx.closePath();
      }
      countryDimCtx.fill();
      countryDimCtx.globalCompositeOperation = 'source-over';
      countryDimTex.needsUpdate = true;
      countryDimMesh.visible = true;
    }

    const segs = [];
    const lineVerts = [];
    for (let r = 0; r < rings.length; r++) {
      const ring = rings[r];
      for (let j = 0; j < ring.length - 1; j++) {
        const [lon1, lat1] = ring[j];
        const [lon2, lat2] = ring[j + 1];
        if (Math.abs(lon1 - lon2) > 90) continue;
        segs.push(lon1, lat1, lon2, lat2);
        const v1 = TW.lonLatToVec3(lon1, lat1, TW.surfaceRadiusAt(lon1, lat1) + 0.0056);
        const v2 = TW.lonLatToVec3(lon2, lat2, TW.surfaceRadiusAt(lon2, lat2) + 0.0056);
        lineVerts.push(v1.x, v1.y, v1.z, v2.x, v2.y, v2.z);
      }
    }
    if (!segs.length) return;

    // Ultra-fine architectural glow ribbon + crisp bright vector contour
    const ribbon = buildRibbonLayer(segs, 0.00048, 0.0046, 0xE85D2C);
    ribbon.material.opacity = 0.78;
    ribbon.renderOrder = 10;
    countryHighlightGroup.add(ribbon);

    // Razor-sharp bright inner vector contour line
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(lineVerts, 3));
    const lineMat = new THREE.LineBasicMaterial({
      color: 0xFFC29E,
      transparent: true,
      opacity: 0.96,
      toneMapped: false
    });
    const lineMesh = new THREE.LineSegments(lineGeo, lineMat);
    lineMesh.renderOrder = 11;
    countryHighlightGroup.add(lineMesh);
  };

  // Highlight clicked individual railway line
  TW.clearTrackHighlight = function () {
    clearGroup(highlightGroup);
  };

  TW.highlightTrack = function (pts) {
    clearGroup(highlightGroup);
    if (!pts || pts.length < 2) return;

    const segs = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [lon1, lat1] = pts[i];
      const [lon2, lat2] = pts[i + 1];
      if (Math.abs(lon1 - lon2) > 90) continue;
      segs.push(lon1, lat1, lon2, lat2);
    }
    if (!segs.length) return;
    const mesh = buildRibbonLayer(segs, 0.0042, 0.0082, 0xFF6B35);
    mesh.renderOrder = 13;
    highlightGroup.add(mesh);

    const mid = pts[Math.floor(pts.length / 2)];
    TW.setAutoRotate(false);
    TW.focusCameraOn(mid[0], mid[1], Math.min(CAM.dist, 1.56));
  };

  TW.clearPreviewVisual = function () {
    clearGroup(previewGroup);
  };

  TW.showPreviewVisual = function (pathLonLat) {
    clearGroup(previewGroup);
    if (!pathLonLat || pathLonLat.length < 2) return;

    const segs = [];
    for (let i = 0; i < pathLonLat.length - 1; i++) {
      segs.push(pathLonLat[i][0], pathLonLat[i][1], pathLonLat[i + 1][0], pathLonLat[i + 1][1]);
    }
    const mesh = buildRibbonLayer(segs, 0.0022, 0.0085, 0xF4F1EA);
    mesh.material.opacity = 0.85;
    mesh.renderOrder = 10;
    previewGroup.add(mesh);
  };

  TW.clearRouteVisual = function () {
    hasActiveFocus = false;
    routePaused = false;
    clearGroup(routeGroup);
    routeTrainMesh = null;
    routeTrailMeshes = [];
    routeCurve = null;
    updateZoomHierarchy();
  };

  TW.setRoutePaused = function (paused) { routePaused = Boolean(paused); };
  TW.isRoutePaused = function () { return routePaused; };

  TW.showRouteVisual = function (pathLonLat) {
    TW.clearPreviewVisual();
    TW.clearTrackHighlight();
    TW.clearRouteVisual();
    if (!pathLonLat || pathLonLat.length < 2) return;

    TW.setAutoRotate(false);
    hasActiveFocus = true;

    const pts3d = [];
    for (let i = 0; i < pathLonLat.length; i++) {
      const [lon, lat] = pathLonLat[i];
      const r = TW.surfaceRadiusAt(lon, lat) + 0.0072;
      pts3d.push(TW.lonLatToVec3(lon, lat, r));
    }

    let curvePts = pts3d;
    if (pts3d.length > 350) {
      curvePts = [];
      const step = Math.ceil(pts3d.length / 350);
      for (let i = 0; i < pts3d.length; i += step) curvePts.push(pts3d[i]);
      if (curvePts[curvePts.length - 1] !== pts3d[pts3d.length - 1]) {
        curvePts.push(pts3d[pts3d.length - 1]);
      }
    }

    routeCurve = new THREE.CatmullRomCurve3(curvePts);
    const tubeSegs = Math.min(480, Math.max(48, curvePts.length * 2));

    // Fine architectural dual-layer route: dark hairline casing + crisp signal-copper core
    const casingGeo = new THREE.TubeGeometry(routeCurve, tubeSegs, 0.0021, 8, false);
    const casingMat = new THREE.MeshBasicMaterial({ color: 0x10161D, toneMapped: false });
    const casingMesh = new THREE.Mesh(casingGeo, casingMat);
    casingMesh.renderOrder = 11;
    routeGroup.add(casingMesh);

    const coreGeo = new THREE.TubeGeometry(routeCurve, tubeSegs, 0.00145, 8, false);
    const coreMat = new THREE.MeshBasicMaterial({ color: 0xF25C2A, toneMapped: false });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreMesh.renderOrder = 12;
    routeGroup.add(coreMesh);

    // Sleek directional train capsule aligned along track tangent (no clunky circles!)
    const trainGeo = new THREE.CylinderGeometry(0.0022, 0.0022, 0.014, 10);
    const trainMat = new THREE.MeshBasicMaterial({ color: 0xFFFDF8, toneMapped: false });
    routeTrainMesh = new THREE.Mesh(trainGeo, trainMat);
    routeTrainMesh.renderOrder = 15;
    routeGroup.add(routeTrainMesh);

    // Subtle tapered luminous comet tail following smoothly behind the train
    routeTrailMeshes = [];
    const trailCount = 5;
    for (let k = 0; k < trailCount; k++) {
      const frac = 1 - (k + 1) / (trailCount + 1);
      const tGeo = new THREE.CylinderGeometry(0.0018 * frac, 0.0014 * frac, 0.009, 8);
      const tMat = new THREE.MeshBasicMaterial({
        color: 0xFFB088,
        transparent: true,
        opacity: 0.65 * frac,
        depthWrite: false,
        toneMapped: false
      });
      const tm = new THREE.Mesh(tGeo, tMat);
      tm.renderOrder = 14;
      tm.visible = false;
      routeGroup.add(tm);
      routeTrailMeshes.push(tm);
    }

    // Scale animation speed gracefully to route length
    const curveLen = routeCurve.getLength();
    routeAnimSpeed = clamp(0.045 / Math.max(0.18, curveLen), 0.035, 0.14);
    routeAnimT = 0;
    routePaused = false;

    const first = pathLonLat[0];
    const last = pathLonLat[pathLonLat.length - 1];
    TW.setBeacon('A', first[0], first[1], true);
    TW.setBeacon('B', last[0], last[1], true);

    const mid = pathLonLat[Math.floor(pathLonLat.length / 2)];
    const span = Math.hypot(first[0] - last[0], first[1] - last[1]);
    const dist = clamp(1.36 + span * 0.026, 1.44, 2.65);
    TW.focusCameraOn(mid[0], mid[1], dist);
    updateZoomHierarchy();
  };
})(window.TrainWorld);
