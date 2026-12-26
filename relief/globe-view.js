/* ============================================================================
 * Geo-Relief Studio · globe-view.js
 * Interaktiver 3D-Clay-Globus (Three.js) mit Länder-Erkennung per Klick/Hover,
 * farblicher Hervorhebung der Ländergrenzen & nahtlosem Zoom-Übergang zur 2D-Karte
 * ============================================================================ */
(function (global) {
  'use strict';

  const COUNTRIES_URLS = [
    'https://cdn.jsdelivr.net/gh/johan/world.geo.json@master/countries.geo.json',
    'https://raw.githubusercontent.com/johan/world.geo.json/master/countries.geo.json'
  ];

  function latLonToSphereVec3(lat, lon, radius, THREE) {
    const u = (lon + 180) / 360;
    const v = (lat + 90) / 180;
    const phi = u * Math.PI * 2;
    const theta = (1 - v) * Math.PI;
    return new THREE.Vector3(
      -radius * Math.cos(phi) * Math.sin(theta),
      radius * Math.cos(theta),
      radius * Math.sin(phi) * Math.sin(theta)
    );
  }

  function pointInRing(lon, lat, ring) {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const xi = ring[i][0], yi = ring[i][1];
      const xj = ring[j][0], yj = ring[j][1];
      const intersect = ((yi > lat) !== (yj > lat)) &&
        (lon < (xj - xi) * (lat - yi) / ((yj - yi) || 1e-12) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function pointInPolygons(lon, lat, polygons) {
    for (let p = 0; p < polygons.length; p++) {
      const poly = polygons[p];
      if (!poly || poly.length === 0) continue;
      if (!pointInRing(lon, lat, poly[0])) continue;
      let inHole = false;
      for (let h = 1; h < poly.length; h++) {
        if (pointInRing(lon, lat, poly[h])) {
          inHole = true;
          break;
        }
      }
      if (!inHole) return true;
    }
    return false;
  }

  function prepareCountryFeatures(geojson) {
    if (!geojson || !Array.isArray(geojson.features)) return [];
    const list = [];

    for (const feat of geojson.features) {
      const geom = feat.geometry;
      if (!geom) continue;
      let polygons = null;
      if (geom.type === 'Polygon') polygons = [geom.coordinates];
      else if (geom.type === 'MultiPolygon') polygons = geom.coordinates;
      if (!polygons || polygons.length === 0) continue;

      let minLon = 180, maxLon = -180, minLat = 90, maxLat = -90;
      for (const poly of polygons) {
        const outer = poly[0] || [];
        for (let i = 0; i < outer.length; i++) {
          const lon = outer[i][0];
          const lat = outer[i][1];
          if (lon < minLon) minLon = lon;
          if (lon > maxLon) maxLon = lon;
          if (lat < minLat) minLat = lat;
          if (lat > maxLat) maxLat = lat;
        }
      }

      const name = (feat.properties && (feat.properties.name || feat.properties.ADMIN || feat.properties.NAME)) || 'Country';
      list.push({
        id: feat.id || name,
        name,
        polygons,
        geojson: geom,
        bbox: { minLon, maxLon, minLat, maxLat }
      });
    }
    return list;
  }

  function createGlobeView(opts) {
    const {
      THREE,
      OrbitControls,
      canvas,
      tooltipEl,
      onCountrySelect,
      onZoomInToMap
    } = opts;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.05, 50);
    // Startfokus auf Mitteleuropa / Mittelmeer (wie im Studio-Porzellan-Look)
    const startDir = latLonToSphereVec3(42, 12, 2.72, THREE);
    camera.position.copy(startDir);

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.enablePan = false;
    controls.rotateSpeed = 0.62;
    controls.zoomSpeed = 1.05;
    controls.minDistance = 1.28;
    controls.maxDistance = 4.2;

    // Weiches, helles Galerie-/Porzellan-Atelierlicht
    const hemi = new THREE.HemisphereLight(0xFFFFFF, 0xDFDCD4, 0.82);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xFFFDF9, 1.38);
    sun.position.set(3.6, 2.8, 2.4);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 1024;
    sun.shadow.mapSize.height = 1024;
    sun.shadow.camera.near = 1.0;
    sun.shadow.camera.far = 10.0;
    sun.shadow.camera.left = -1.3;
    sun.shadow.camera.right = 1.3;
    sun.shadow.camera.top = 1.3;
    sun.shadow.camera.bottom = -1.3;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.015;
    scene.add(sun);

    const rim = new THREE.DirectionalLight(0xFFFFFF, 0.34);
    rim.position.set(-3.2, 1.4, -2.6);
    scene.add(rim);

    // 4096x2048 Matt-Porzellan-Textur (4x schärfer) + sanfte Normal-Map + echte 3D-Vektor-Länderlinien
    const TEX_W = 4096;
    const TEX_H = 2048;
    const texCanvas = document.createElement('canvas');
    texCanvas.width = TEX_W;
    texCanvas.height = TEX_H;
    const texCtx = texCanvas.getContext('2d');

    const normalCanvas = document.createElement('canvas');
    normalCanvas.width = 1024;
    normalCanvas.height = 512;
    const normalCtx = normalCanvas.getContext('2d');
    normalCtx.fillStyle = 'rgb(128, 128, 255)';
    normalCtx.fillRect(0, 0, 1024, 512);

    const hillshadeCanvas = document.createElement('canvas');
    hillshadeCanvas.width = 1024;
    hillshadeCanvas.height = 512;
    const hillshadeCtx = hillshadeCanvas.getContext('2d');
    let hasGlobalRelief = false;
    let globalElevNorm = null; // Float32Array(1024 * 512) in [0..1]

    const maxAniso = Math.min(16, renderer.capabilities.getMaxAnisotropy() || 4);
    const globeTex = new THREE.CanvasTexture(texCanvas);
    globeTex.colorSpace = THREE.SRGBColorSpace;
    globeTex.anisotropy = maxAniso;
    globeTex.minFilter = THREE.LinearMipmapLinearFilter;
    globeTex.magFilter = THREE.LinearFilter;

    const normalTex = new THREE.CanvasTexture(normalCanvas);
    normalTex.anisotropy = maxAniso;
    normalTex.minFilter = THREE.LinearMipmapLinearFilter;
    normalTex.magFilter = THREE.LinearFilter;

    // Hochaufgelöste, performante Porzellan-Kugel (192x128) ohne Bodenschatten
    const sphereGeo = new THREE.SphereGeometry(1.0, 192, 128);
    const basePositions = new Float32Array(sphereGeo.attributes.position.array);
    const sphereMat = new THREE.MeshStandardMaterial({
      map: globeTex,
      normalMap: normalTex,
      normalScale: new THREE.Vector2(1.15, 1.15),
      roughness: 0.84,
      metalness: 0.01
    });
    const sphereMesh = new THREE.Mesh(sphereGeo, sphereMat);
    sphereMesh.castShadow = true;
    sphereMesh.receiveShadow = true;
    scene.add(sphereMesh);

    // Reine 3D-Vektor-Länderlinien (pixel- & treppenfrei bei jedem Zoom!)
    let allBordersLines = null;
    let highlightLines = null;

    let countries = [];
    let hoveredCountry = null;
    let selectedCountry = null;
    let isVisible = true;
    let zoomTransitionLock = false;

    function drawPolygonsOnCtx(ctx, polygons, w, h) {
      ctx.beginPath();
      for (const poly of polygons) {
        for (const ring of poly) {
          if (ring.length < 3) continue;
          for (let i = 0; i < ring.length; i++) {
            const px = ((ring[i][0] + 180) / 360) * w;
            const py = ((90 - ring[i][1]) / 180) * h;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
        }
      }
    }

    function redrawBumpMap() {
      // Platzhalter-Hook (echte Relief-Normalen kommen aus loadGlobalReliefZ2)
    }

    function smoothFloatGrid(src, W, H, passes) {
      let cur = src;
      let nxt = new Float32Array(src.length);
      for (let p = 0; p < passes; p++) {
        for (let y = 0; y < H; y++) {
          const yU = Math.max(0, y - 1);
          const yD = Math.min(H - 1, y + 1);
          const off = y * W;
          for (let x = 0; x < W; x++) {
            const xL = (x - 1 + W) % W;
            const xR = (x + 1) % W;
            nxt[off + x] = (
              cur[yU * W + xL] + 2 * cur[yU * W + x] + cur[yU * W + xR] +
              2 * cur[off + xL] + 4 * cur[off + x] + 2 * cur[off + xR] +
              cur[yD * W + xL] + 2 * cur[yD * W + x] + cur[yD * W + xR]
            ) * 0.0625;
          }
        }
        const tmp = cur; cur = nxt; nxt = tmp;
      }
      return cur;
    }

    function sampleBilinearNorm(elevNorm, W, H, fx, fy) {
      const x = Math.max(0, Math.min(W - 1.001, fx));
      const y = Math.max(0, Math.min(H - 1.001, fy));
      const x0 = Math.floor(x);
      const y0 = Math.floor(y);
      const x1 = (x0 + 1) % W;
      const y1 = Math.min(H - 1, y0 + 1);
      const tx = x - x0;
      const ty = y - y0;
      const r0 = y0 * W;
      const r1 = y1 * W;
      const top = elevNorm[r0 + x0] + (elevNorm[r0 + x1] - elevNorm[r0 + x0]) * tx;
      const bot = elevNorm[r1 + x0] + (elevNorm[r1 + x1] - elevNorm[r1 + x0]) * tx;
      return top + (bot - top) * ty;
    }

    function applyReliefToSphereGeometry(elevNorm, W, H) {
      const pos = sphereGeo.attributes.position;
      const uv = sphereGeo.attributes.uv;
      // Elegantes, sauberes Porzellan-Relief mit bilinearer Interpolation (keine Treppen)
      const dispScale = 0.036;

      for (let i = 0; i < pos.count; i++) {
        const bx = basePositions[i * 3];
        const by = basePositions[i * 3 + 1];
        const bz = basePositions[i * 3 + 2];
        const u = Math.max(0, Math.min(1, uv.getX(i)));
        const v = Math.max(0, Math.min(1, uv.getY(i)));
        const hNorm = sampleBilinearNorm(elevNorm, W, H, u * W, (1 - v) * H);
        const r = 1.0 + hNorm * dispScale;
        pos.setXYZ(i, bx * r, by * r, bz * r);
      }
      pos.needsUpdate = true;
      sphereGeo.computeVertexNormals();
      sphereGeo.computeBoundingSphere();
    }

    async function loadGlobalReliefZ2() {
      // Lädt 16 AWS-Terrarium-Kacheln (Z2 = 4x4) für echtes 3D-Globus-Relief + Normal-Map
      const tasks = [];
      for (let ty = 0; ty < 4; ty++) {
        for (let tx = 0; tx < 4; tx++) {
          tasks.push(new Promise((resolve) => {
            const img = new Image();
            img.crossOrigin = 'Anonymous';
            img.onload = () => resolve({ tx, ty, img, ok: true });
            img.onerror = () => resolve({ tx, ty, img: null, ok: false });
            img.src = `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/2/${tx}/${ty}.png`;
          }));
        }
      }
      const tiles = await Promise.all(tasks);
      const okCount = tiles.filter((t) => t.ok).length;
      if (okCount === 0) {
        console.warn('Globe Terrarium Z2 tiles unreachable');
        return;
      }

      const mercSize = 1024;
      const mercCanvas = document.createElement('canvas');
      mercCanvas.width = mercSize;
      mercCanvas.height = mercSize;
      const mCtx = mercCanvas.getContext('2d', { willReadFrequently: true });
      mCtx.fillStyle = 'rgb(128, 0, 0)';
      mCtx.fillRect(0, 0, mercSize, mercSize);
      for (const t of tiles) {
        if (t.ok && t.img) mCtx.drawImage(t.img, t.tx * 256, t.ty * 256);
      }
      const mRgba = mCtx.getImageData(0, 0, mercSize, mercSize).data;

      // In Equirectangular (1024x512) umprojizieren für SphereGeometry-UVs
      const W = 1024;
      const H = 512;
      const elevM = new Float32Array(W * H);
      const elevNorm = new Float32Array(W * H);
      const DEG2RAD = Math.PI / 180;

      for (let y = 0; y < H; y++) {
        const lat = Math.max(-85.0, Math.min(85.0, 90 - ((y + 0.5) / H) * 180));
        const rad = lat * DEG2RAD;
        const normY = (1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2;
        const my = Math.max(0, Math.min(mercSize - 1, Math.floor(normY * mercSize)));
        const rowOff = y * W;
        const mRowOff = my * mercSize;

        for (let x = 0; x < W; x++) {
          const p = (mRowOff + x) * 4;
          const h = (mRgba[p] * 256 + mRgba[p + 1] + mRgba[p + 2] / 256) - 32768;
          elevM[rowOff + x] = h;
          if (h > 1) {
            // Spürbare Küstenstufe + plastische Gebirgs-Kurve
            const mNorm = Math.pow(Math.min(1, h / 4800), 0.60);
            elevNorm[rowOff + x] = 0.16 + mNorm * 0.84;
          } else {
            elevNorm[rowOff + x] = 0;
          }
        }
      }

      // Seidige 3x3-Gauß-Glättung für einen sauberen Gips-/Porzellan-Look ohne Pixel-Rauschen
      const smoothNorm = smoothFloatGrid(elevNorm, W, H, 2);
      const smoothElev = smoothFloatGrid(elevM, W, H, 2);
      globalElevNorm = smoothNorm;
      applyReliefToSphereGeometry(smoothNorm, W, H);

      // 1. Weiche Normal-Map + 2. Monochromes Matt-Weiß Porzellan-Hillshading
      const nImg = normalCtx.createImageData(W, H);
      const nd = nImg.data;
      const hImg = hillshadeCtx.createImageData(W, H);
      const hd = hImg.data;

      for (let y = 0; y < H; y++) {
        const yU = Math.max(0, y - 1);
        const yD = Math.min(H - 1, y + 1);
        const off = y * W;
        for (let x = 0; x < W; x++) {
          const xL = (x - 1 + W) % W;
          const xR = (x + 1) % W;
          const idx = off + x;
          const p = idx * 4;

          const h = smoothElev[idx];
          const nL = smoothNorm[off + xL];
          const nR = smoothNorm[off + xR];
          const nU = smoothNorm[yU * W + x];
          const nD = smoothNorm[yD * W + x];

          const gx = (nR - nL) * 4.2;
          const gy = (nD - nU) * 4.2;

          // Sanfte, saubere Tangent-Space Normal-Map
          let nx = -gx;
          let ny = gy;
          let nz = 1.0;
          const nLen = Math.hypot(nx, ny, nz) || 1;
          nd[p] = Math.round(((nx / nLen) * 0.5 + 0.5) * 255);
          nd[p + 1] = Math.round(((ny / nLen) * 0.5 + 0.5) * 255);
          nd[p + 2] = Math.round(((nz / nLen) * 0.5 + 0.5) * 255);
          nd[p + 3] = 255;

          if (h > 1) {
            // Reines, warmes Matt-Porzellan-Weiß mit zartem Skulptur-Schatten
            const shade = Math.max(0.80, Math.min(1.04, 0.99 - gx * 0.18 - gy * 0.16));
            const baseR = 247, baseG = 246, baseB = 242;
            hd[p] = Math.min(255, Math.round(baseR * shade));
            hd[p + 1] = Math.min(255, Math.round(baseG * shade));
            hd[p + 2] = Math.min(255, Math.round(baseB * shade));
            hd[p + 3] = 255;
          } else {
            // Ruhiger, seidiger Porzellan-Ozean (minimal dunkler als Land, rein monochrom)
            hd[p] = 236;
            hd[p + 1] = 234;
            hd[p + 2] = 229;
            hd[p + 3] = 255;
          }
        }
      }

      normalCtx.putImageData(nImg, 0, 0);
      normalTex.needsUpdate = true;
      hillshadeCtx.putImageData(hImg, 0, 0);
      hasGlobalRelief = true;
      redrawGlobeTexture();
      rebuildAllCountryVectorBorders();
      if (selectedCountry || hoveredCountry) {
        updateHighlightLineMesh(hoveredCountry || selectedCountry);
      }
    }

    function rebuildAllCountryVectorBorders() {
      if (allBordersLines) {
        scene.remove(allBordersLines);
        allBordersLines.geometry.dispose();
        allBordersLines.material.dispose();
        allBordersLines = null;
      }
      if (countries.length === 0) return;

      const pts = [];
      for (const c of countries) {
        for (const poly of c.polygons) {
          const ring = poly[0];
          if (!ring || ring.length < 2) continue;
          for (let i = 0; i < ring.length - 1; i++) {
            const lonA = ring[i][0], latA = ring[i][1];
            const lonB = ring[i + 1][0], latB = ring[i + 1][1];
            // Antimeridian-Sprung verhindern
            if (Math.abs(lonB - lonA) > 180) continue;
            const rA = sampleGlobeRadius(latA, lonA) - 0.0012;
            const rB = sampleGlobeRadius(latB, lonB) - 0.0012;
            const a = latLonToSphereVec3(latA, lonA, rA, THREE);
            const b = latLonToSphereVec3(latB, lonB, rB, THREE);
            pts.push(a.x, a.y, a.z, b.x, b.y, b.z);
          }
        }
      }
      if (pts.length === 0) return;

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
      const mat = new THREE.LineBasicMaterial({
        color: 0x7A7770,
        transparent: true,
        opacity: 0.36
      });
      allBordersLines = new THREE.LineSegments(geo, mat);
      scene.add(allBordersLines);
      requestRender(2);
    }

    function redrawGlobeTexture() {
      // 1. Monochromes Porzellan-Relief (4K-hochskaliert mit weichem Smoothing)
      texCtx.imageSmoothingEnabled = true;
      texCtx.imageSmoothingQuality = 'high';

      if (hasGlobalRelief) {
        texCtx.drawImage(hillshadeCanvas, 0, 0, TEX_W, TEX_H);
      } else {
        texCtx.fillStyle = '#ECEAE5';
        texCtx.fillRect(0, 0, TEX_W, TEX_H);
        for (const c of countries) {
          drawPolygonsOnCtx(texCtx, c.polygons, TEX_W, TEX_H);
          texCtx.fillStyle = '#F7F6F2';
          texCtx.fill('evenodd');
        }
      }

      // 2. Nur sanfte Flächen-Tönung bei Hover/Selektion (die Linien selbst sind 100% 3D-Vektor!)
      for (const c of countries) {
        if (selectedCountry && c.id === selectedCountry.id) {
          drawPolygonsOnCtx(texCtx, c.polygons, TEX_W, TEX_H);
          texCtx.fillStyle = 'rgba(38, 138, 184, 0.38)';
          texCtx.fill('evenodd');
        } else if (hoveredCountry && c.id === hoveredCountry.id) {
          drawPolygonsOnCtx(texCtx, c.polygons, TEX_W, TEX_H);
          texCtx.fillStyle = 'rgba(43, 148, 196, 0.20)';
          texCtx.fill('evenodd');
        }
      }

      globeTex.needsUpdate = true;
      requestRender(2);
    }

    function sampleGlobeRadius(lat, lon) {
      if (!globalElevNorm) return 1.004;
      const fx = ((lon + 180) / 360) * 1024;
      const fy = ((90 - lat) / 180) * 512;
      const hNorm = sampleBilinearNorm(globalElevNorm, 1024, 512, fx, fy);
      return 1.003 + hNorm * 0.0365;
    }

    function updateHighlightLineMesh(country) {
      if (highlightLines) {
        scene.remove(highlightLines);
        highlightLines.geometry.dispose();
        highlightLines.material.dispose();
        highlightLines = null;
      }
      if (!country) return;

      const pts = [];
      for (const poly of country.polygons) {
        const ring = poly[0];
        if (!ring || ring.length < 2) continue;
        for (let i = 0; i < ring.length - 1; i++) {
          if (Math.abs(ring[i + 1][0] - ring[i][0]) > 180) continue;
          const rA = sampleGlobeRadius(ring[i][1], ring[i][0]);
          const rB = sampleGlobeRadius(ring[i + 1][1], ring[i + 1][0]);
          const a = latLonToSphereVec3(ring[i][1], ring[i][0], rA, THREE);
          const b = latLonToSphereVec3(ring[i + 1][1], ring[i + 1][0], rB, THREE);
          pts.push(a.x, a.y, a.z, b.x, b.y, b.z);
        }
      }
      if (pts.length === 0) return;

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
      const mat = new THREE.LineBasicMaterial({ color: 0x164B87, transparent: true, opacity: 0.95 });
      highlightLines = new THREE.LineSegments(geo, mat);
      scene.add(highlightLines);
    }

    function findCountryAtLatLon(lat, lon) {
      for (let i = 0; i < countries.length; i++) {
        const c = countries[i];
        const b = c.bbox;
        if (lat < b.minLat || lat > b.maxLat || lon < b.minLon || lon > b.maxLon) continue;
        if (pointInPolygons(lon, lat, c.polygons)) return c;
      }
      return null;
    }

    async function loadCountriesGeoJSON() {
      redrawGlobeTexture();
      for (const url of COUNTRIES_URLS) {
        try {
          const resp = await fetch(url, { headers: { Accept: 'application/json' } });
          if (!resp.ok) continue;
          const json = await resp.json();
          const parsed = prepareCountryFeatures(json);
          if (parsed.length > 0) {
            countries = parsed;
            redrawBumpMap();
            redrawGlobeTexture();
            rebuildAllCountryVectorBorders();
            return;
          }
        } catch (err) {
          // Nächsten Fallback testen
        }
      }
    }

    // Raycasting für Hover & Klick
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downPos = null;

    function hitTestPointer(e) {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return null;
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObject(sphereMesh, false);
      if (hits.length === 0 || !hits[0].uv) return null;
      const uv = hits[0].uv;
      const lon = uv.x * 360 - 180;
      const lat = uv.y * 180 - 90;
      return { lat, lon, clientX: e.clientX - rect.left, clientY: e.clientY - rect.top };
    }

    let lastHoverTs = 0;

    canvas.addEventListener('pointerdown', (e) => {
      downPos = { x: e.clientX, y: e.clientY };
      requestRender(35);
      if (tooltipEl) tooltipEl.classList.remove('visible');
    });

    canvas.addEventListener('wheel', () => requestRender(35), { passive: true });

    canvas.addEventListener('pointermove', (e) => {
      if (!isVisible || countries.length === 0) return;
      // Während der Rotation kein Raycasting / 4K-Textur-Redraw -> butterweiche 60 FPS!
      if (downPos) {
        requestRender(35);
        return;
      }
      const now = performance.now();
      if (now - lastHoverTs < 32) return;
      lastHoverTs = now;

      const hit = hitTestPointer(e);
      if (!hit) {
        if (hoveredCountry) {
          hoveredCountry = null;
          redrawGlobeTexture();
          updateHighlightLineMesh(selectedCountry);
        }
        if (tooltipEl) tooltipEl.classList.remove('visible');
        canvas.style.cursor = 'grab';
        return;
      }

      const c = findCountryAtLatLon(hit.lat, hit.lon);
      if (c !== hoveredCountry) {
        hoveredCountry = c;
        redrawGlobeTexture();
        updateHighlightLineMesh(hoveredCountry || selectedCountry);
      }

      if (c) {
        canvas.style.cursor = 'pointer';
        if (tooltipEl) {
          tooltipEl.textContent = c.name;
          tooltipEl.style.left = `${hit.clientX + 12}px`;
          tooltipEl.style.top = `${hit.clientY - 10}px`;
          tooltipEl.classList.add('visible');
        }
      } else {
        canvas.style.cursor = 'grab';
        if (tooltipEl) tooltipEl.classList.remove('visible');
      }
    });

    canvas.addEventListener('pointerleave', () => {
      if (hoveredCountry) {
        hoveredCountry = null;
        redrawGlobeTexture();
        updateHighlightLineMesh(selectedCountry);
      }
      if (tooltipEl) tooltipEl.classList.remove('visible');
    });

    canvas.addEventListener('pointerup', (e) => {
      if (!downPos || !isVisible) return;
      const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      downPos = null;
      if (dist > 6) return; // War eine Rotation, kein Klick

      const hit = hitTestPointer(e);
      if (!hit) return;
      const c = findCountryAtLatLon(hit.lat, hit.lon);
      if (c) {
        selectedCountry = c;
        redrawGlobeTexture();
        updateHighlightLineMesh(c);
        if (typeof onCountrySelect === 'function') {
          onCountrySelect(c);
        }
      }
    });

    let dirtyFrames = 4;
    function requestRender(frames = 2) {
      dirtyFrames = Math.max(dirtyFrames, frames);
    }

    // Nahtloser Übergang in die flache 2D-Karte beim tiefen Hineinzoomen + Zoom-abhängige Drehgeschwindigkeit
    controls.addEventListener('change', () => {
      requestRender(35);
      const camDist = camera.position.length();
      controls.rotateSpeed = Math.max(0.22, Math.min(0.75, (camDist - 1.0) * 0.34));
      if (!isVisible || zoomTransitionLock) return;
      if (camDist < 1.44 && typeof onZoomInToMap === 'function') {
        zoomTransitionLock = true;
        raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
        const hits = raycaster.intersectObject(sphereMesh, false);
        let lat = 47.4, lon = 11.0;
        if (hits.length > 0 && hits[0].uv) {
          lon = hits[0].uv.x * 360 - 180;
          lat = hits[0].uv.y * 180 - 90;
        }
        onZoomInToMap(lat, lon);
        setTimeout(() => { zoomTransitionLock = false; }, 600);
      }
    });

    function resize() {
      const parent = canvas.parentElement;
      if (!parent) return;
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      requestRender(2);
    }

    function focusLatLon(lat, lon, dist = 2.45) {
      const pos = latLonToSphereVec3(lat, lon, Math.max(1.65, Math.min(3.8, dist)), THREE);
      camera.position.copy(pos);
      controls.target.set(0, 0, 0);
      controls.update();
      requestRender(4);
    }

    function setVisible(v) {
      isVisible = !!v;
      if (isVisible) {
        resize();
        requestRender(3);
      } else if (tooltipEl) {
        tooltipEl.classList.remove('visible');
      }
    }

    function clearSelection() {
      selectedCountry = null;
      redrawGlobeTexture();
      updateHighlightLineMesh(null);
      requestRender(2);
    }

    function animate() {
      requestAnimationFrame(animate);
      if (!isVisible) return;
      const moved = controls.update();
      if (moved || dirtyFrames > 0) {
        if (dirtyFrames > 0) dirtyFrames--;
        renderer.render(scene, camera);
      }
    }

    new ResizeObserver(resize).observe(canvas.parentElement);
    resize();
    loadCountriesGeoJSON();
    loadGlobalReliefZ2();
    animate();

    return {
      resize,
      focusLatLon,
      setVisible,
      clearSelection
    };
  }

  global.GeoGlobe = { createGlobeView };
})(window);
