/* ============================================================================
 * SPHERIUM.ORG · Shared High-Detail Relief Base Globe Engine
 * (shared/spherium-globe.js)
 *
 * Reusable ES module for Three.js 0.168.0 providing one unified, sculpted,
 * shadow-casting planetary foundation shared across Master Globe & subdomains:
 *   - 2K Earth topology (2048x1024) + land/water mask (1600x800) loader
 *     with O(1) CPU lookup grid (512x256)
 *   - Real 3D topographic vertex displacement geometry builder
 *   - Shared GLSL chunks: sampling, central-difference normals, ridged micro-
 *     detail, 4-tap directional horizon self-shadowing, Laplacian cavity AO,
 *     and restrained 15° laboratory graticule
 *   - BackSide Fresnel atmosphere halo, starfield w/ Milky Way, & elevated arcs
 * ============================================================================ */

import * as THREE from 'three';

export const DEG2RAD = Math.PI / 180;
export const RAD2DEG = 180 / Math.PI;

/** Convert geographic coordinates (degrees) to Three.js SphereGeometry space. */
export function latLonToVec3(lat, lon, radius = 1.0) {
  const phi = (90 - lat) * DEG2RAD;
  const theta = (lon + 180) * DEG2RAD;
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

/** Inverse conversion from 3D sphere vector to normalized lat/lon (degrees). */
export function vec3ToLatLon(v) {
  const len = v.length() || 1;
  const ny = THREE.MathUtils.clamp(v.y / len, -1, 1);
  const lat = Math.asin(ny) * RAD2DEG;
  let lon = Math.atan2(v.z / len, -v.x / len) * RAD2DEG - 180;
  lon = ((lon + 540) % 360) - 180;
  return { lat, lon };
}

/** Great-circle distance in kilometers between two lat/lon points. */
export function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * DEG2RAD;
  const dLon = (lon2 - lon1) * DEG2RAD;
  const a =
    Math.sin(dLat * 0.5) * Math.sin(dLat * 0.5) +
    Math.cos(lat1 * DEG2RAD) * Math.cos(lat2 * DEG2RAD) *
    Math.sin(dLon * 0.5) * Math.sin(dLon * 0.5);
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));
}

/** Format lat/lon cleanly in monospace laboratory notation. */
export function formatCoord(lat, lon, decimals = 1) {
  const ns = lat >= 0 ? 'N' : 'S';
  const ew = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(decimals)}°${ns} ${Math.abs(lon).toFixed(decimals)}°${ew}`;
}

/** Check whether device is likely mobile/low-power for geometry density tuning. */
export function detectCompactDevice() {
  try {
    return (
      window.matchMedia('(pointer: coarse)').matches ||
      window.innerWidth <= 768 ||
      (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2)
    );
  } catch (_) {
    return false;
  }
}

/* ============================================================================
 * 1. SHARED GLSL SHADER CHUNK LIBRARY (High-Detail Relief, Shadows & AO)
 * ============================================================================ */
export const SPHERIUM_GLSL = {
  NOISE_CHUNK: /* glsl */ `
    float sphHash31(vec3 p) {
      p = fract(p * 0.1031);
      p += dot(p, p.yzx + 33.33);
      return fract((p.x + p.y) * p.z);
    }

    float sphNoise3(vec3 p) {
      vec3 i = floor(p);
      vec3 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      float n000 = sphHash31(i + vec3(0.0, 0.0, 0.0));
      float n100 = sphHash31(i + vec3(1.0, 0.0, 0.0));
      float n010 = sphHash31(i + vec3(0.0, 1.0, 0.0));
      float n110 = sphHash31(i + vec3(1.0, 1.0, 0.0));
      float n001 = sphHash31(i + vec3(0.0, 0.0, 1.0));
      float n101 = sphHash31(i + vec3(1.0, 0.0, 1.0));
      float n011 = sphHash31(i + vec3(0.0, 1.0, 1.0));
      float n111 = sphHash31(i + vec3(1.0, 1.0, 1.0));
      float nx00 = mix(n000, n100, f.x);
      float nx10 = mix(n010, n110, f.x);
      float nx01 = mix(n001, n101, f.x);
      float nx11 = mix(n011, n111, f.x);
      float nxy0 = mix(nx00, nx10, f.y);
      float nxy1 = mix(nx01, nx11, f.y);
      return mix(nxy0, nxy1, f.z);
    }

    float sphRidgedFbm(vec3 p) {
      float sum = 0.0;
      float amp = 0.55;
      float freq = 1.0;
      for (int i = 0; i < 3; i++) {
        float n = sphNoise3(p * freq);
        float r = 1.0 - abs(n * 2.0 - 1.0);
        sum += r * r * amp;
        freq *= 2.13;
        amp *= 0.48;
      }
      return sum;
    }

    float sphHotspot(float lat, float lon, float cLat, float cLon, float rLat, float rLon) {
      float dLat = (lat - cLat) / rLat;
      float dLon = mod(lon - cLon + 540.0, 360.0) - 180.0;
      dLon /= rLon;
      return exp(-0.5 * (dLat * dLat + dLon * dLon));
    }
  `,

  EARTH_SAMPLE_CHUNK: /* glsl */ `
    /**
     * Sample unified 2K Earth topology + water mask.
     * Returns vec3(landMask [0..1], elev [0..1], coast [0..1]).
     * In earth-water.png, bright = water, dark = land.
     */
    vec3 sphSampleEarth(sampler2D topoTex, sampler2D waterTex, vec2 uv, float texReady) {
      if (texReady < 0.5) {
        return vec3(0.0, 0.0, 0.0);
      }
      vec2 wStep = vec2(5.0 / 1600.0, 5.0 / 800.0);
      float wC = texture2D(waterTex, uv).r;
      float landMask = 1.0 - smoothstep(0.26, 0.56, wC);

      float wAvg = 0.25 * (
        texture2D(waterTex, vec2(fract(uv.x + wStep.x), uv.y)).r +
        texture2D(waterTex, vec2(fract(uv.x - wStep.x), uv.y)).r +
        texture2D(waterTex, vec2(uv.x, clamp(uv.y + wStep.y, 0.001, 0.999))).r +
        texture2D(waterTex, vec2(uv.x, clamp(uv.y - wStep.y, 0.001, 0.999))).r
      );
      float coast = clamp((1.0 - wAvg) * (1.0 - landMask) * 1.95, 0.0, 1.0);

      float topo = texture2D(topoTex, uv).r;
      float elev = pow(clamp((topo - 0.03) / 0.92, 0.0, 1.0), 1.25) * landMask;
      return vec3(landMask, elev, coast);
    }

    float sphSampleElevFast(sampler2D topoTex, sampler2D waterTex, vec2 uv) {
      vec2 suv = vec2(fract(uv.x), clamp(uv.y, 0.001, 0.999));
      float w = texture2D(waterTex, suv).r;
      float lm = 1.0 - smoothstep(0.28, 0.56, w);
      float t = texture2D(topoTex, suv).r;
      return pow(clamp((t - 0.03) / 0.92, 0.0, 1.0), 1.25) * lm;
    }
  `,

  RELIEF_LIGHTING_CHUNK: /* glsl */ `
    /**
     * 4-tap central-difference terrain normal + subtle spherical ridged micro-detail.
     */
    vec3 sphComputeReliefNormal(
      sampler2D topoTex,
      sampler2D waterTex,
      vec2 uv,
      vec3 Nbase,
      vec3 posLocal,
      float landMask,
      float reliefGain,
      float microGain,
      float texReady
    ) {
      if (texReady < 0.5) return normalize(Nbase);
      vec2 duv = vec2(1.25 / 2048.0, 1.25 / 1024.0);
      float eR = sphSampleElevFast(topoTex, waterTex, uv + vec2(duv.x, 0.0));
      float eL = sphSampleElevFast(topoTex, waterTex, uv - vec2(duv.x, 0.0));
      float eU = sphSampleElevFast(topoTex, waterTex, uv + vec2(0.0, duv.y));
      float eD = sphSampleElevFast(topoTex, waterTex, uv - vec2(0.0, duv.y));

      // Account for meridian convergence near poles to prevent pinched shading
      float latRad = (uv.y - 0.5) * 3.14159265;
      float cosLat = max(0.22, cos(latRad));

      vec3 N = normalize(Nbase);
      vec3 upRef = abs(N.y) < 0.985 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
      vec3 T = normalize(cross(upRef, N));
      vec3 B = normalize(cross(N, T));

      float dHdu = ((eR - eL) / cosLat) * reliefGain * mix(0.2, 1.0, landMask);
      float dHdv = (eU - eD) * reliefGain * mix(0.2, 1.0, landMask);

      vec3 Nout = N - T * dHdu - B * dHdv;
      if (microGain > 0.001 && landMask > 0.02) {
        vec3 sp = normalize(posLocal);
        float eps = 0.004;
        float mC = sphRidgedFbm(sp * 28.0);
        float mX = sphRidgedFbm((sp + vec3(eps, 0.0, 0.0)) * 28.0) - mC;
        float mY = sphRidgedFbm((sp + vec3(0.0, eps, 0.0)) * 28.0) - mC;
        float mZ = sphRidgedFbm((sp + vec3(0.0, 0.0, eps)) * 28.0) - mC;
        vec3 mGrad = vec3(mX, mY, mZ) / eps;
        vec3 mTan = mGrad - N * dot(mGrad, N);
        Nout -= mTan * (microGain * landMask);
      }
      return normalize(Nout);
    }

    /**
     * 4-tap tangent-projected directional horizon raymarch toward Lsun.
     * Casts soft, physically believable terrain self-shadows across mountain ranges.
     */
    float sphComputeReliefShadow(
      sampler2D topoTex,
      sampler2D waterTex,
      vec2 uv,
      vec3 Nbase,
      vec3 Lsun,
      float landMask,
      float centerElev,
      float shadowStrength,
      float texReady
    ) {
      if (texReady < 0.5 || shadowStrength < 0.001) return 1.0;
      float ndotl = dot(normalize(Nbase), normalize(Lsun));
      if (ndotl <= -0.08) return 0.52;

      vec3 N = normalize(Nbase);
      vec3 upRef = abs(N.y) < 0.985 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
      vec3 T = normalize(cross(upRef, N));
      vec3 B = normalize(cross(N, T));

      float latRad = (uv.y - 0.5) * 3.14159265;
      float cosLat = max(0.28, cos(latRad));

      vec2 dirUv = vec2(dot(Lsun, T) / cosLat, dot(Lsun, B));
      float dLen = length(dirUv);
      if (dLen < 0.0001) return 1.0;
      dirUv /= dLen;

      // Grazing sun angles cast longer mountain shadows
      float slopeRate = clamp(ndotl * 0.14 + 0.018, 0.018, 0.18);
      vec2 baseStep = dirUv * vec2(1.0 / 1024.0, 1.0 / 512.0) * 2.6;
      float occl = 0.0;

      for (int i = 1; i <= 4; i++) {
        float fi = float(i);
        vec2 sUv = uv + baseStep * fi;
        float hS = sphSampleElevFast(topoTex, waterTex, sUv);
        float diff = (hS - centerElev) - slopeRate * fi * 0.42;
        if (diff > 0.0) {
          occl += clamp(diff * 7.2, 0.0, 1.0) * (1.0 - (fi - 1.0) * 0.18);
        }
      }
      float shade = 1.0 - clamp(occl * shadowStrength * 0.42, 0.0, 0.68);
      return mix(1.0, shade, mix(0.28, 1.0, landMask));
    }

    /**
     * Laplacian cavity ambient occlusion + subtle coastline contact shadow.
     */
    float sphComputeReliefAO(sampler2D topoTex, vec2 uv, float landMask, float coast, float texReady) {
      if (texReady < 0.5) return 1.0;
      vec2 s = vec2(2.2 / 2048.0, 2.2 / 1024.0);
      float c = texture2D(topoTex, uv).r;
      float avg = 0.25 * (
        texture2D(topoTex, vec2(fract(uv.x + s.x), uv.y)).r +
        texture2D(topoTex, vec2(fract(uv.x - s.x), uv.y)).r +
        texture2D(topoTex, vec2(uv.x, clamp(uv.y + s.y, 0.001, 0.999))).r +
        texture2D(topoTex, vec2(uv.x, clamp(uv.y - s.y, 0.001, 0.999))).r
      );
      float cavity = max(0.0, avg - c);
      float ao = clamp(1.0 - cavity * 10.5 * landMask, 0.72, 1.0);
      ao *= (1.0 - coast * 0.09);
      return ao;
    }

    /** Restrained 15-degree laboratory hairline graticule. */
    float sphGraticule(float lat, float lon) {
      float gLat = 1.0 - smoothstep(0.0, 0.20, abs(mod(lat + 90.0 + 7.5, 15.0) - 7.5));
      float gLon = 1.0 - smoothstep(0.0, 0.22, abs(mod(lon + 180.0 + 7.5, 15.0) - 7.5));
      float eq = 1.0 - smoothstep(0.0, 0.26, abs(lat));
      return max(gLat, gLon) * 0.06 + eq * 0.055;
    }
  `
};

/* ============================================================================
 * 2. SHARED 2K EARTH RASTER LOADER + O(1) CPU SAMPLING GRID
 * ============================================================================ */
export function loadEarthRasters(assetBasePath = '../rail/assets/') {
  const loader = new THREE.TextureLoader();
  const base = assetBasePath.endsWith('/') ? assetBasePath : assetBasePath + '/';

  const GW = 512;
  const GH = 256;
  const elevGrid = new Float32Array(GW * GH);
  const landGrid = new Uint8Array(GW * GH);
  let cpuReady = false;

  const bakeCpuChannel = (img, isWater) => {
    try {
      const c = document.createElement('canvas');
      c.width = GW;
      c.height = GH;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, GW, GH);
      const data = ctx.getImageData(0, 0, GW, GH).data;
      for (let i = 0; i < GW * GH; i++) {
        const val = data[i * 4] / 255;
        if (isWater) {
          landGrid[i] = val < 0.44 ? 1 : 0;
        } else {
          elevGrid[i] = val;
        }
      }
      cpuReady = true;
    } catch (_) {
      // Canvas tainted or unavailable: keep graceful zeros
    }
  };

  const configureTex = (tex) => {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = true;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  };

  const loadTex = (url, isWater) =>
    new Promise((resolve, reject) => {
      loader.load(
        url,
        (tex) => {
          configureTex(tex);
          if (tex.image) bakeCpuChannel(tex.image, isWater);
          resolve(tex);
        },
        undefined,
        reject
      );
    });

  const promise = Promise.all([
    loadTex(`${base}earth-topology.png`, false),
    loadTex(`${base}earth-water.png`, true)
  ]).then(([topoTex, waterTex]) => ({
    topoTex,
    waterTex,
    ready: true,
    sampleTopo(lat, lon) {
      if (!cpuReady) return 0;
      const u = (((lon + 180) % 360) + 360) % 360 / 360;
      const v = THREE.MathUtils.clamp((90 - lat) / 180, 0, 0.9999);
      const gx = Math.min(GW - 1, Math.floor(u * GW));
      const gy = Math.min(GH - 1, Math.floor(v * GH));
      return elevGrid[gy * GW + gx];
    },
    sampleLand(lat, lon) {
      if (!cpuReady) return false;
      const u = (((lon + 180) % 360) + 360) % 360 / 360;
      const v = THREE.MathUtils.clamp((90 - lat) / 180, 0, 0.9999);
      const gx = Math.min(GW - 1, Math.floor(u * GW));
      const gy = Math.min(GH - 1, Math.floor(v * GH));
      return landGrid[gy * GW + gx] === 1;
    }
  }));

  return promise;
}

/* ============================================================================
 * 3. SHARED GEOMETRY, ATMOSPHERE, STARFIELD & ELEVATED ARC BUILDERS
 * ============================================================================ */
export function createReliefSphereGeometry(radius = 1.0, isMobile = false) {
  const segW = isMobile ? 144 : 224;
  const segH = isMobile ? 72 : 112;
  return new THREE.SphereGeometry(radius, segW, segH);
}

export function createAtmosphereMesh(radius = 1.0, opts = {}) {
  const scale = opts.scale || 1.045;
  const dayColor = new THREE.Color(opts.dayColor !== undefined ? opts.dayColor : 0x8CA8B8);
  const nightColor = new THREE.Color(opts.nightColor !== undefined ? opts.nightColor : 0x263547);
  const intensity = opts.intensity !== undefined ? opts.intensity : 0.44;
  const power = opts.power !== undefined ? opts.power : 3.2;

  const uniforms = {
    uSunDir: { value: opts.sunDir ? opts.sunDir.clone().normalize() : new THREE.Vector3(-0.6, 0.55, 0.7).normalize() },
    uDayColor: { value: dayColor },
    uNightColor: { value: nightColor },
    uIntensity: { value: intensity },
    uPower: { value: power }
  };

  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
    blending: opts.additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms,
    vertexShader: /* glsl */ `
      varying vec3 vNormalWorld;
      varying vec3 vPosWorld;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vPosWorld = wp.xyz;
        vNormalWorld = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uSunDir;
      uniform vec3 uDayColor;
      uniform vec3 uNightColor;
      uniform float uIntensity;
      uniform float uPower;
      varying vec3 vNormalWorld;
      varying vec3 vPosWorld;
      void main() {
        vec3 V = normalize(cameraPosition - vPosWorld);
        vec3 N = normalize(vNormalWorld);
        float rim = pow(clamp(0.64 - dot(-N, V), 0.0, 1.0), uPower);
        float day = smoothstep(-0.35, 0.55, dot(N, normalize(uSunDir)));
        vec3 col = mix(uNightColor, uDayColor, day);
        gl_FragColor = vec4(col, clamp(rim * uIntensity, 0.0, 0.92));
      }
    `
  });

  const geo = new THREE.SphereGeometry(radius * scale, 64, 48);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.userData.uniforms = uniforms;
  return mesh;
}

export function createStarfield(opts = {}) {
  const count = opts.count || 3200;
  const mwCount = opts.milkyWayCount || Math.floor(count * 0.36);
  const rMin = opts.radiusMin || 28;
  const rMax = opts.radiusMax || 65;
  const initialBrightness = opts.brightness !== undefined ? opts.brightness : 0.45;

  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const thresholds = new Float32Array(count);

  let seed = opts.seed || 4219;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const mwTilt = new THREE.Euler(0.62, 0.40, 0.55);

  for (let i = 0; i < count; i++) {
    const isMw = i < mwCount;
    const r = rMin + rnd() * (rMax - rMin);
    let v;
    if (isMw) {
      const th = rnd() * Math.PI * 2;
      const spread = (rnd() + rnd() + rnd() - 1.5) * 0.25;
      v = new THREE.Vector3(
        r * Math.cos(th) * Math.cos(spread),
        r * Math.sin(spread),
        r * Math.sin(th) * Math.cos(spread)
      ).applyEuler(mwTilt);
      sizes[i] = 0.75 + rnd() * 1.35;
      thresholds[i] = 0.16 + rnd() * 0.82;
      colors[i * 3] = 0.79;
      colors[i * 3 + 1] = 0.84;
      colors[i * 3 + 2] = 0.93;
    } else {
      const u = rnd();
      const w = rnd();
      const th = 2 * Math.PI * u;
      const ph = Math.acos(2 * w - 1);
      v = new THREE.Vector3(
        r * Math.sin(ph) * Math.cos(th),
        r * Math.cos(ph),
        r * Math.sin(ph) * Math.sin(th)
      );
      sizes[i] = 0.85 + Math.pow(rnd(), 2.3) * 2.25;
      thresholds[i] = rnd();
      const tint = rnd();
      colors[i * 3] = tint > 0.8 ? 0.96 : 0.80;
      colors[i * 3 + 1] = tint > 0.8 ? 0.88 : 0.84;
      colors[i * 3 + 2] = tint > 0.8 ? 0.78 : 0.94;
    }
    positions[i * 3] = v.x;
    positions[i * 3 + 1] = v.y;
    positions[i * 3 + 2] = v.z;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('aThresh', new THREE.BufferAttribute(thresholds, 1));

  const uniforms = {
    uBrightness: { value: initialBrightness },
    uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) }
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute vec3 color;
      attribute float aSize;
      attribute float aThresh;
      uniform float uBrightness;
      uniform float uPixelRatio;
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        vColor = color;
        float vis = smoothstep(aThresh * 0.78 - 0.14, aThresh * 0.78 + 0.34, uBrightness + 0.28);
        vAlpha = vis * clamp(uBrightness * 1.15, 0.0, 1.0);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * uPixelRatio * (0.85 + 0.35 * uBrightness);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float soft = pow(1.0 - d * 2.0, 1.85);
        gl_FragColor = vec4(vColor, soft * vAlpha);
      }
    `
  });

  const pts = new THREE.Points(geo, mat);
  pts.userData.uniforms = uniforms;
  return pts;
}

/** Create a smooth elevated great-circle arc between two geographic coordinates. */
export function createElevatedArc(lat1, lon1, lat2, lon2, radius = 1.0, maxAlt = 0.14, segments = 48) {
  const v0 = latLonToVec3(lat1, lon1, 1).normalize();
  const v1 = latLonToVec3(lat2, lon2, 1).normalize();
  const dot = THREE.MathUtils.clamp(v0.dot(v1), -1, 1);
  const omega = Math.acos(dot);
  const sinOmega = Math.sin(omega);

  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    let dir;
    if (sinOmega < 1e-4) {
      dir = v0.clone().lerp(v1, t).normalize();
    } else {
      const a = Math.sin((1 - t) * omega) / sinOmega;
      const b = Math.sin(t * omega) / sinOmega;
      dir = new THREE.Vector3().addScaledVector(v0, a).addScaledVector(v1, b).normalize();
    }
    const alt = Math.sin(t * Math.PI) * maxAlt;
    pts.push(dir.multiplyScalar(radius + alt));
  }
  return new THREE.BufferGeometry().setFromPoints(pts);
}
