/* ============================================================================
 * SPHERIUM.ORG · Lightweight Morphing Master Globe & Seamless Shell Engine
 * (master-globe.js)
 *
 * - Three.js 0.168.0 (shared jsDelivr ESM cache with bios/, ocean/, relief/)
 * - Strictly lightweight (< 1 s first frame): uses only local earth-topology
 *   & earth-water preview rasters + custom GLSL layer-morphing & split shader
 * - Client-side NOAA real-time solar terminator + lunar phase + live USGS feed
 * - Coordinate Anchor ("Mein Punkt auf der Erde") via click raycast
 * - Seamless Shell (Variant A): 1.2 s zoom camouflage -> same-origin iframe ->
 *   SPHERIUM_READY handshake -> COMPLETE cancelAnimationFrame pause (0 GPU load)
 * ============================================================================ */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const tBootStart = performance.now();

/* ============================================================================
 * 1. CONNECTED INSTRUMENT LAYER DEFINITIONS (Strictly existing modules)
 * ============================================================================ */
const LAYERS = [
  {
    id: 0,
    slug: 'relief',
    code: 'SPH-06',
    color: '#94A3B8',
    labelDe: 'Topografie',
    labelEn: 'Topography',
    titleDe: 'Geo-Relief Studio',
    titleEn: 'Geo-Relief Studio',
    subDe: '3D-Druck-Studio · STL / 3MF & Höhenreliefs',
    subEn: '3D print studio · STL / 3MF & elevation reliefs',
    focus: { lat: 46.55, lon: 9.85 }
  },
  {
    id: 1,
    slug: 'bios',
    code: 'SPH-02',
    color: '#10B981',
    labelDe: 'Duality',
    labelEn: 'Duality',
    titleDe: 'Duality · Biodiversität',
    titleEn: 'Duality · Biodiversity',
    subDe: 'Artenreichtum & Endemismus gegen Relief',
    subEn: 'Species richness & endemism against terrain',
    focus: { lat: -2.5, lon: 118.0 }
  },
  {
    id: 2,
    slug: 'rail',
    code: 'SPH-03',
    color: '#C84B31',
    labelDe: 'Euro-Rail',
    labelEn: 'Euro-Rail',
    titleDe: 'Euro-Rail Relief',
    titleEn: 'Euro-Rail Relief',
    subDe: 'Globales Schienennetz, A*-Routing & 3D-Prägung',
    subEn: 'Global rail network, A* routing & 3D embossing',
    focus: { lat: 48.2, lon: 11.6 }
  },
  {
    id: 3,
    slug: 'ocean',
    code: 'SPH-04',
    color: '#06B6D4',
    labelDe: 'Ozean & Müll',
    labelEn: 'Ocean Atlas',
    titleDe: 'Ocean Pollution Atlas',
    titleEn: 'Ocean Pollution Atlas',
    subDe: 'Plastikwirbel, Strömungen & Schutz-Szenarien',
    subEn: 'Plastic gyres, currents & protection scenarios',
    focus: { lat: 31.0, lon: -142.0 }
  },
  {
    id: 4,
    slug: 'nexus',
    code: 'SPH-05',
    color: '#E87A54',
    labelDe: 'Biosphäre',
    labelEn: 'Biosphere',
    titleDe: 'Biosphäre OS · Nexus',
    titleEn: 'Biosphere OS · Nexus',
    subDe: '400+ Arten, Nahrungsnetze & Kaskaden',
    subEn: '400+ species, food webs & ecological cascades',
    focus: { lat: -3.5, lon: -62.0 }
  }
];

const UI_TEXT = {
  de: {
    openInstrument: 'Instrument öffnen →',
    splitBtn: 'Split',
    splitLeft: 'LINKS',
    splitRight: 'RECHTS',
    subsolar: 'SUBSOLAR',
    moon: 'MOND',
    cursor: 'PUNKT',
    pinHint: 'KLICK = PUNKT SETZEN',
    initPrefix: 'INITIALIZING',
    sources: 'Quellen',
    imprint: 'Impressum',
    privacy: 'Datenschutz',
    moonPhases: ['NEUMOND', 'ZUNEHMEND', 'HALBMOND', 'ZUNEHMEND', 'VOLLMOND', 'ABNEHMEND', 'HALBMOND', 'ABNEHMEND']
  },
  en: {
    openInstrument: 'Open Instrument →',
    splitBtn: 'Split',
    splitLeft: 'LEFT',
    splitRight: 'RIGHT',
    subsolar: 'SUBSOLAR',
    moon: 'MOON',
    cursor: 'POINT',
    pinHint: 'CLICK = PIN POINT',
    initPrefix: 'INITIALIZING',
    sources: 'Sources',
    imprint: 'Imprint',
    privacy: 'Privacy',
    moonPhases: ['NEW MOON', 'WAXING', 'FIRST QTR', 'WAXING', 'FULL MOON', 'WANING', 'LAST QTR', 'WANING']
  }
};

/* ============================================================================
 * 2. NOAA REAL-TIME SOLAR POSITION & LUNAR PHASE (PURE CLIENT-SIDE)
 * ============================================================================ */
function computeSolarSubpoint(date) {
  const rad = Math.PI / 180;
  const deg = 180 / Math.PI;
  // Julian Day from UTC timestamp
  const jd = date.getTime() / 86400000 + 2440587.5;
  const jc = (jd - 2451545.0) / 36525.0;

  // NOAA solar equations
  const geomMeanLongSun = (280.46646 + jc * (36000.76983 + jc * 0.0003032)) % 360;
  const geomMeanAnomSun = 357.52911 + jc * (35999.05029 - 0.0001537 * jc);
  const eccentEarthOrbit = 0.016708634 - jc * (0.000042037 + 0.0000001267 * jc);

  const sunEqOfCtr =
    Math.sin(geomMeanAnomSun * rad) * (1.914602 - jc * (0.004817 + 0.000014 * jc)) +
    Math.sin(2 * geomMeanAnomSun * rad) * (0.019993 - 0.000101 * jc) +
    Math.sin(3 * geomMeanAnomSun * rad) * 0.000289;

  const sunTrueLong = geomMeanLongSun + sunEqOfCtr;
  const omega = 125.04 - 1934.136 * jc;
  const sunAppLong = sunTrueLong - 0.00569 - 0.00478 * Math.sin(omega * rad);

  const meanObliqEcliptic = 23 + (26 + (21.448 - jc * (46.815 + jc * (0.00059 - jc * 0.001813))) / 60) / 60;
  const obliqCorr = meanObliqEcliptic + 0.00256 * Math.cos(omega * rad);

  const declRad = Math.asin(Math.sin(obliqCorr * rad) * Math.sin(sunAppLong * rad));
  const lat = declRad * deg;

  const y = Math.tan((obliqCorr / 2) * rad) ** 2;
  const eqOfTimeMin = 4 * deg * (
    y * Math.sin(2 * geomMeanLongSun * rad) -
    2 * eccentEarthOrbit * Math.sin(geomMeanAnomSun * rad) +
    4 * eccentEarthOrbit * y * Math.sin(geomMeanAnomSun * rad) * Math.cos(2 * geomMeanLongSun * rad) -
    0.5 * y * y * Math.sin(4 * geomMeanLongSun * rad) -
    1.25 * eccentEarthOrbit * eccentEarthOrbit * Math.sin(2 * geomMeanAnomSun * rad)
  );

  const utcMin = date.getUTCHours() * 60 + date.getUTCMinutes() + date.getUTCSeconds() / 60;
  let lon = (720 - utcMin - eqOfTimeMin) / 4;
  lon = ((lon + 180) % 360 + 360) % 360 - 180;

  return { lat, lon };
}

function computeMoonPhase(date) {
  // Known New Moon reference: 2000-01-06 18:14 UTC
  const synodic = 29.53058867;
  const ref = Date.UTC(2000, 0, 6, 18, 14, 0);
  const days = (date.getTime() - ref) / 86400000;
  const cycle = ((days % synodic) + synodic) % synodic;
  const frac = cycle / synodic; // 0 = new, 0.5 = full
  const illum = Math.round(((1 - Math.cos(frac * Math.PI * 2)) * 0.5) * 100);
  const idx = Math.floor(((frac + 0.0625) % 1) * 8);
  return { illum, idx };
}

function latLonToVec3(lat, lon, radius = 1) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const y = radius * Math.cos(phi);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  return new THREE.Vector3(x, y, z);
}

function vec3ToLatLon(v) {
  const n = v.clone().normalize();
  const lat = Math.asin(THREE.MathUtils.clamp(n.y, -1, 1)) * (180 / Math.PI);
  const lon = Math.atan2(n.z, -n.x) * (180 / Math.PI) - 180;
  const normLon = ((lon + 540) % 360) - 180;
  return { lat, lon: normLon };
}

function fmtCoord(lat, lon) {
  const ns = lat >= 0 ? 'N' : 'S';
  const ew = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(1)}°${ns} ${Math.abs(lon).toFixed(1)}°${ew}`;
}

/* ============================================================================
 * 3. CUSTOM GLSL SHADER: MORPHING PLANETARY LAYERS + NOAA TERMINATOR + SPLIT
 * ============================================================================ */
const GLOBE_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vPosWorld;
  varying vec3 vPosLocal;

  void main() {
    vUv = uv;
    vPosLocal = position;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vPosWorld = wp.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const GLOBE_FRAG = /* glsl */ `
  precision highp float;

  uniform sampler2D uTopoTex;
  uniform sampler2D uWaterTex;
  uniform float uTexReady;
  uniform vec3 uSunDir;
  uniform float uTime;

  uniform float uLayerA;
  uniform float uLayerB;
  uniform float uMorph;

  uniform float uSplitEnabled;
  uniform float uSplitX;
  uniform float uLayerLeft;
  uniform float uLayerRight;
  uniform vec2 uResolution;

  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vPosWorld;
  varying vec3 vPosLocal;

  // Spherical Gaussian hotspot helper (in degrees lat/lon)
  float hotspot(float lat, float lon, float cLat, float cLon, float rLat, float rLon) {
    float dLat = (lat - cLat) / rLat;
    float dLon = mod(lon - cLon + 540.0, 360.0) - 180.0;
    dLon /= rLon;
    return exp(-0.5 * (dLat * dLat + dLon * dLon));
  }

  // Compute each instrument's preview palette purely from lightweight inputs
  vec3 evalLayer(float layerId, float landMask, float elev, float coast, float lat, float lon, float time) {
    // 0: SPH-06 Relief (Matte limestone & slate topographic elevation + isolines)
    if (layerId < 0.5) {
      vec3 seaDeep = vec3(0.095, 0.128, 0.155);
      vec3 seaShelf = vec3(0.165, 0.222, 0.258);
      vec3 seaCol = mix(seaDeep, seaShelf, coast);

      vec3 landLow = vec3(0.320, 0.335, 0.328);
      vec3 landMid = vec3(0.560, 0.545, 0.508);
      vec3 landHigh = vec3(0.900, 0.875, 0.828);
      vec3 landCol = mix(landLow, landMid, smoothstep(0.06, 0.38, elev));
      landCol = mix(landCol, landHigh, smoothstep(0.38, 0.80, elev));

      // Crisp topographic contour isolines
      float contour = smoothstep(0.93, 0.995, abs(sin(elev * 40.0)));
      landCol = mix(landCol, vec3(0.96, 0.94, 0.90), contour * 0.24);
      return mix(seaCol, landCol, landMask);
    }

    // 1: SPH-02 Duality (Biodiversity richness & endemism contrasted with matte relief)
    if (layerId < 1.5) {
      vec3 seaCol = mix(vec3(0.075, 0.122, 0.142), vec3(0.115, 0.235, 0.240), coast);
      float tropic = exp(-pow(lat / 25.0, 2.0));
      float bio = tropic * 0.55;
      bio += 0.82 * hotspot(lat, lon, -4.0, -64.0, 14.0, 18.0);   // Amazon
      bio += 0.72 * hotspot(lat, lon, -1.0, 21.0, 11.0, 14.0);    // Congo
      bio += 0.90 * hotspot(lat, lon, -2.0, 116.0, 12.0, 20.0);   // Indo-Malay
      bio += 0.78 * hotspot(lat, lon, -19.0, 46.7, 9.0, 8.0);     // Madagascar
      bio += 0.64 * hotspot(lat, lon, 11.0, -84.0, 9.0, 11.0);    // Mesoamerica
      bio += 0.56 * hotspot(lat, lon, 27.0, 90.0, 8.0, 14.0);     // Himalaya foothills
      bio += 0.42 * hotspot(lat, lon, 46.5, 10.5, 6.0, 9.0);      // Alpine endemism
      bio = clamp(bio * (1.0 - smoothstep(0.68, 0.95, elev)), 0.0, 1.0);

      vec3 limestone = mix(vec3(0.30, 0.31, 0.30), vec3(0.84, 0.81, 0.76), elev);
      vec3 emerald = mix(vec3(0.06, 0.50, 0.36), vec3(0.18, 0.88, 0.60), bio);
      vec3 landCol = mix(limestone, emerald, smoothstep(0.14, 0.78, bio));

      float reef = coast * tropic * (0.45 + 0.55 * hotspot(lat, lon, -4.0, 126.0, 22.0, 34.0));
      seaCol = mix(seaCol, vec3(0.08, 0.68, 0.56), reef * 0.60);
      return mix(seaCol, landCol, landMask);
    }

    // 2: SPH-03 Euro-Rail (Organic rail hubs & corridor density over dark slate relief)
    if (layerId < 2.5) {
      vec3 seaCol = vec3(0.082, 0.098, 0.115);
      vec3 landCol = mix(vec3(0.220, 0.232, 0.244), vec3(0.420, 0.408, 0.392), elev);

      // Major rail metropolitan hubs & trunk corridors
      float hubs = 0.0;
      hubs += 1.00 * hotspot(lat, lon, 48.85, 2.35, 2.2, 2.8);    // Paris
      hubs += 0.95 * hotspot(lat, lon, 52.52, 13.40, 2.2, 2.8);   // Berlin
      hubs += 0.92 * hotspot(lat, lon, 48.14, 11.58, 2.0, 2.5);   // Munich / Alps
      hubs += 0.88 * hotspot(lat, lon, 47.37, 8.54, 1.8, 2.2);    // Zurich
      hubs += 0.90 * hotspot(lat, lon, 51.50, -0.12, 2.0, 2.5);   // London
      hubs += 0.85 * hotspot(lat, lon, 45.46, 9.19, 2.0, 2.4);    // Milan
      hubs += 0.80 * hotspot(lat, lon, 40.42, -3.70, 2.2, 2.6);   // Madrid
      hubs += 0.82 * hotspot(lat, lon, 52.23, 21.01, 2.2, 3.0);   // Warsaw
      hubs += 0.78 * hotspot(lat, lon, 48.21, 16.37, 2.0, 2.6);   // Vienna
      hubs += 0.95 * hotspot(lat, lon, 35.68, 139.69, 2.4, 2.8);  // Tokyo
      hubs += 0.88 * hotspot(lat, lon, 31.23, 121.47, 3.0, 3.4);  // Shanghai
      hubs += 0.82 * hotspot(lat, lon, 39.90, 116.40, 3.0, 3.4);  // Beijing
      hubs += 0.80 * hotspot(lat, lon, 28.61, 77.21, 3.2, 3.6);   // Delhi
      hubs += 0.82 * hotspot(lat, lon, 40.71, -74.00, 2.6, 3.4);  // New York

      float corridor = 0.0;
      corridor += 0.85 * hotspot(lat, lon, 48.8, 8.2, 6.2, 11.5);   // Western/Central EU backbone
      corridor += 0.62 * hotspot(lat, lon, 44.5, 11.5, 4.5, 7.5);   // Trans-Alpine / Italy
      corridor += 0.55 * hotspot(lat, lon, 53.5, 28.0, 5.5, 16.0);  // East-West trunk
      corridor += 0.80 * hotspot(lat, lon, 36.0, 137.5, 3.8, 5.2);  // Japan Shinkansen
      corridor += 0.72 * hotspot(lat, lon, 33.5, 115.0, 8.0, 9.5);  // China HSR
      corridor += 0.65 * hotspot(lat, lon, 23.0, 79.0, 7.5, 7.5);   // India Rail
      corridor += 0.60 * hotspot(lat, lon, 40.5, -77.5, 5.0, 9.5);  // NE Corridor

      // Fine curved artery traces along elevation valleys
      float warp = sin(lon * 0.25) * 1.6 + cos(lat * 0.3) * 1.4;
      float arteryA = smoothstep(0.955, 0.996, abs(sin((lat * 1.15 + warp) * 1.45)));
      float arteryB = smoothstep(0.955, 0.996, abs(sin((lon * 0.95 - warp) * 1.35)));
      float arteries = max(arteryA, arteryB) * smoothstep(0.18, 0.85, corridor);

      vec3 terracotta = vec3(0.84, 0.32, 0.20);
      vec3 warmAmber = vec3(0.98, 0.74, 0.42);
      landCol = mix(landCol, terracotta, clamp(corridor * 0.36, 0.0, 0.48));
      landCol += mix(terracotta, warmAmber, 0.45) * arteries * 0.85;
      landCol = mix(landCol, warmAmber, clamp(hubs * 0.82, 0.0, 0.92));
      return mix(seaCol, landCol, landMask);
    }

    // 3: SPH-04 Ocean Pollution Atlas (5 Gyres, coastal stress & current filaments)
    if (layerId < 3.5) {
      vec3 landCol = mix(vec3(0.25, 0.26, 0.26), vec3(0.46, 0.45, 0.42), elev);
      vec3 seaBase = vec3(0.062, 0.135, 0.180);

      float gyre = 0.0;
      gyre += 0.96 * hotspot(lat, lon, 32.0, -142.0, 10.0, 22.0);  // North Pacific GPGP
      gyre += 0.78 * hotspot(lat, lon, 30.0, -45.0, 10.0, 18.0);   // North Atlantic
      gyre += 0.80 * hotspot(lat, lon, -26.0, 76.0, 10.0, 19.0);   // Indian Ocean
      gyre += 0.66 * hotspot(lat, lon, -27.0, -108.0, 10.0, 18.0); // South Pacific
      gyre += 0.62 * hotspot(lat, lon, -28.0, -20.0, 9.0, 16.0);   // South Atlantic
      gyre += 0.86 * hotspot(lat, lon, 36.5, 18.0, 5.0, 14.0);     // Mediterranean
      gyre += 0.76 * hotspot(lat, lon, 56.0, 5.0, 5.0, 9.0);       // North/Baltic Sea
      gyre += 0.88 * hotspot(lat, lon, 16.0, 114.0, 9.0, 12.0);    // South China Sea
      gyre = clamp(gyre, 0.0, 1.0);

      float wave = sin(lon * 0.28 + lat * 0.14 - time * 0.7) * 0.5 + 0.5;
      float stream = smoothstep(0.78, 0.98, wave) * (1.0 - abs(lat) / 88.0) * 0.18;

      vec3 seaCol = seaBase + vec3(0.04, 0.30, 0.38) * stream;
      vec3 warnCyan = vec3(0.06, 0.62, 0.76);
      vec3 warnAmber = vec3(0.90, 0.52, 0.18);
      vec3 warnRed = vec3(0.88, 0.26, 0.18);

      seaCol = mix(seaCol, warnCyan, smoothstep(0.08, 0.38, gyre) * 0.78);
      seaCol = mix(seaCol, warnAmber, smoothstep(0.35, 0.68, gyre) * 0.85);
      seaCol = mix(seaCol, warnRed, smoothstep(0.66, 0.94, gyre) * 0.90);
      seaCol = mix(seaCol, vec3(0.14, 0.48, 0.56), coast * 0.34);
      return mix(seaCol, landCol, landMask);
    }

    // 4: SPH-05 Biosphäre OS (Fine trophic web filaments & biome sanctuary rings)
    vec3 seaCol = vec3(0.056, 0.095, 0.090);
    vec3 landCol = mix(vec3(0.145, 0.215, 0.175), vec3(0.285, 0.365, 0.295), elev);

    // Ultra-fine migration / trophic filaments (hair-thin, never chunky stripes)
    float arc1 = smoothstep(0.986, 0.999, abs(sin((lat * 0.08 + lon * 0.045) * 3.1 + time * 0.14)));
    float arc2 = smoothstep(0.988, 0.999, abs(sin((lat * 0.065 - lon * 0.052) * 3.5 - time * 0.11)));
    float web = max(arc1, arc2);

    float nodes = 0.0;
    nodes += hotspot(lat, lon, 44.5, -110.5, 4.5, 5.5);   // Yellowstone
    nodes += hotspot(lat, lon, -3.5, -62.0, 7.5, 9.0);    // Amazon
    nodes += hotspot(lat, lon, -2.3, 34.8, 5.5, 6.5);     // Serengeti
    nodes += hotspot(lat, lon, 53.5, 108.0, 5.0, 6.5);    // Baikal
    nodes += hotspot(lat, lon, -18.2, 147.7, 5.5, 6.5);   // Great Barrier Reef
    nodes += hotspot(lat, lon, -0.7, -90.5, 4.5, 5.5);    // Galápagos
    nodes += hotspot(lat, lon, 46.8, 10.2, 4.2, 5.2);     // Alpine Biosphere
    nodes += hotspot(lat, lon, 64.0, 15.0, 5.5, 9.5);     // Boreal North
    nodes = clamp(nodes, 0.0, 1.0);

    // Crisp sanctuary ring around each biome hotspot
    float ring = smoothstep(0.32, 0.44, nodes) * (1.0 - smoothstep(0.46, 0.58, nodes));

    vec3 base = mix(seaCol, landCol, landMask);
    vec3 lime = vec3(0.72, 0.94, 0.34);
    vec3 teal = vec3(0.18, 0.85, 0.65);
    vec3 coral = vec3(0.94, 0.50, 0.34);
    base += lime * web * 0.48;
    base = mix(base, teal, nodes * 0.42);
    base += mix(lime, coral, smoothstep(0.55, 0.95, nodes)) * ring * 0.95;
    base += lime * smoothstep(0.78, 0.98, nodes) * 0.55;
    return base;
  }

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(cameraPosition - vPosWorld);
    vec3 L = normalize(uSunDir);

    // Spherical lat/lon in degrees matching Three.js SphereGeometry UV mapping
    float lat = (vUv.y - 0.5) * 180.0;
    float lon = (vUv.x - 0.5) * 360.0;

    // Sample ultra-lightweight topology & water rasters (graceful procedural fallback pre-decode)
    float elev = 0.25;
    float landMask = 0.0;
    float coast = 0.0;
    vec3 bumpN = N;

    if (uTexReady > 0.5) {
      vec2 texel = vec2(1.0 / 1024.0, 1.0 / 512.0);
      float wC = texture2D(uWaterTex, vUv).r;
      // In earth-water.png, bright = water, dark = land
      landMask = 1.0 - smoothstep(0.28, 0.52, wC);

      // Coastal shelf proximity via 4-tap blur of landMask
      float wAvg = 0.25 * (
        texture2D(uWaterTex, vUv + vec2(texel.x * 5.0, 0.0)).r +
        texture2D(uWaterTex, vUv - vec2(texel.x * 5.0, 0.0)).r +
        texture2D(uWaterTex, vUv + vec2(0.0, texel.y * 5.0)).r +
        texture2D(uWaterTex, vUv - vec2(0.0, texel.y * 5.0)).r
      );
      coast = clamp((1.0 - wAvg) * (1.0 - landMask) * 1.8, 0.0, 1.0);

      elev = texture2D(uTopoTex, vUv).r;
      float eR = texture2D(uTopoTex, vUv + vec2(texel.x * 2.0, 0.0)).r;
      float eU = texture2D(uTopoTex, vUv + vec2(0.0, texel.y * 2.0)).r;

      // Subtle tangent-space hillshade normal perturbation for crisp relief
      vec3 up = abs(N.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
      vec3 T = normalize(cross(up, N));
      vec3 B = cross(N, T);
      float strength = 2.6 * landMask;
      bumpN = normalize(N + T * ((elev - eR) * strength) + B * ((elev - eU) * strength));
    }

    // Evaluate layer color (either normal morph or Split-Globe custom hairline clip)
    vec3 albedo;
    if (uSplitEnabled > 0.5) {
      float sx = gl_FragCoord.x / max(uResolution.x, 1.0);
      vec3 cLeft = evalLayer(uLayerLeft, landMask, elev, coast, lat, lon, uTime);
      vec3 cRight = evalLayer(uLayerRight, landMask, elev, coast, lat, lon, uTime);
      albedo = mix(cLeft, cRight, step(uSplitX, sx));
    } else {
      vec3 cA = evalLayer(uLayerA, landMask, elev, coast, lat, lon, uTime);
      if (uMorph > 0.001 && uMorph < 0.999) {
        vec3 cB = evalLayer(uLayerB, landMask, elev, coast, lat, lon, uTime);
        albedo = mix(cA, cB, uMorph);
      } else if (uMorph >= 0.999) {
        albedo = evalLayer(uLayerB, landMask, elev, coast, lat, lon, uTime);
      } else {
        albedo = cA;
      }
    }

    // Crisp 15-degree laboratory graticule hairlines
    float gLat = 1.0 - smoothstep(0.0, 0.22, abs(mod(lat + 90.0 + 7.5, 15.0) - 7.5));
    float gLon = 1.0 - smoothstep(0.0, 0.24, abs(mod(lon + 180.0 + 7.5, 15.0) - 7.5));
    float equator = 1.0 - smoothstep(0.0, 0.28, abs(lat));
    float grat = max(gLat, gLon) * 0.065 + equator * 0.055;
    albedo = mix(albedo, vec3(0.91, 0.89, 0.85), grat);

    // Crisp 1px coastline accent
    float shoreLine = smoothstep(0.18, 0.50, landMask) * (1.0 - smoothstep(0.50, 0.82, landMask));
    albedo = mix(albedo, vec3(0.88, 0.86, 0.82), shoreLine * 0.34);

    // Real-time NOAA Day-Night Terminator
    float ndotlGeom = dot(N, L);
    float ndotlBump = dot(bumpN, L);
    float dayMask = smoothstep(-0.14, 0.16, ndotlGeom);
    float twilight = smoothstep(-0.22, 0.02, ndotlGeom) * (1.0 - smoothstep(0.02, 0.22, ndotlGeom));

    // Sunlit diffuse + restrained laboratory specular over oceans
    float diffuse = clamp(ndotlBump, 0.0, 1.0);
    float nightRelief = clamp(dot(bumpN, normalize(V + vec3(0.25, 0.35, 0.0))), 0.0, 1.0);
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), 42.0) * (1.0 - landMask) * dayMask * 0.20;

    vec3 dayLit = albedo * (0.54 + 0.76 * diffuse) + vec3(0.88, 0.90, 0.92) * spec;
    // Readable matte nocturnal side with subtle cool moonlight relief shading
    vec3 nightLit = albedo * (0.38 + 0.22 * nightRelief) + vec3(0.018, 0.028, 0.042);

    // Subtle warm terminator rim line
    vec3 termTint = vec3(0.80, 0.50, 0.28) * twilight * 0.18;

    // Restrained Fresnel atmospheric edge (matte laboratory look, zero neon glow)
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.2);
    vec3 atmoCol = mix(vec3(0.32, 0.40, 0.48), vec3(0.72, 0.78, 0.80), dayMask);

    vec3 color = mix(nightLit, dayLit, dayMask) + termTint + atmoCol * fresnel * 0.34;
    gl_FragColor = vec4(color, 1.0);
  }
`;

/* ============================================================================
 * 4. SCENE INITIALIZATION & STATE
 * ============================================================================ */
const canvas = document.getElementById('masterCanvas');
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance',
  alpha: false
});
renderer.setClearColor(0x14171A, 1);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight, false);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 0.65, 3.25);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.065;
controls.enablePan = false;
controls.minDistance = 1.48;
controls.maxDistance = 5.4;
controls.rotateSpeed = 0.55;
controls.zoomSpeed = 0.7;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.24;

// Globe sphere
const GLOBE_RADIUS = 1.0;
const globeGeo = new THREE.SphereGeometry(GLOBE_RADIUS, 72, 54);
const initSun = computeSolarSubpoint(new Date());
const initSunVec = latLonToVec3(initSun.lat, initSun.lon, 1).normalize();

const uniforms = {
  uTopoTex: { value: null },
  uWaterTex: { value: null },
  uTexReady: { value: 0.0 },
  uSunDir: { value: initSunVec },
  uTime: { value: 0.0 },
  uLayerA: { value: 0.0 },
  uLayerB: { value: 0.0 },
  uMorph: { value: 0.0 },
  uSplitEnabled: { value: 0.0 },
  uSplitX: { value: 0.5 },
  uLayerLeft: { value: 2.0 },  // Default Split Left: Euro-Rail
  uLayerRight: { value: 4.0 }, // Default Split Right: Biosphäre OS
  uResolution: { value: new THREE.Vector2(window.innerWidth * renderer.getPixelRatio(), window.innerHeight * renderer.getPixelRatio()) }
};

const globeMat = new THREE.ShaderMaterial({
  vertexShader: GLOBE_VERT,
  fragmentShader: GLOBE_FRAG,
  uniforms
});

const globeMesh = new THREE.Mesh(globeGeo, globeMat);
scene.add(globeMesh);

// Subtle matte atmosphere hairline halo
const haloGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.028, 64, 48);
const haloMat = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  transparent: true,
  depthWrite: false,
  uniforms: { uSunDir: uniforms.uSunDir },
  vertexShader: `
    varying vec3 vN;
    varying vec3 vW;
    void main() {
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vW = wp.xyz;
      vN = normalize(mat3(modelMatrix) * normal);
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `,
  fragmentShader: `
    uniform vec3 uSunDir;
    varying vec3 vN;
    varying vec3 vW;
    void main() {
      vec3 V = normalize(cameraPosition - vW);
      float rim = pow(clamp(0.62 - dot(-vN, V), 0.0, 1.0), 3.0);
      float day = smoothstep(-0.3, 0.5, dot(vN, normalize(uSunDir)));
      vec3 col = mix(vec3(0.24, 0.30, 0.36), vec3(0.62, 0.68, 0.72), day);
      gl_FragColor = vec4(col, rim * 0.42);
    }
  `
});
scene.add(new THREE.Mesh(haloGeo, haloMat));

// 3D Coordinate Anchor Marker ("Mein Punkt auf der Erde")
const anchorGroup = new THREE.Group();
anchorGroup.visible = false;
const pinRingGeo = new THREE.RingGeometry(0.016, 0.022, 32);
const pinRingMat = new THREE.MeshBasicMaterial({ color: 0x5EEAD4, side: THREE.DoubleSide, transparent: true, opacity: 0.92 });
const pinRing = new THREE.Mesh(pinRingGeo, pinRingMat);
const pinDotGeo = new THREE.SphereGeometry(0.009, 14, 14);
const pinDotMat = new THREE.MeshBasicMaterial({ color: 0xE8E3DA });
const pinDot = new THREE.Mesh(pinDotGeo, pinDotMat);
const pinStemGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, 0.055)]);
const pinStemMat = new THREE.LineBasicMaterial({ color: 0x5EEAD4, transparent: true, opacity: 0.78 });
const pinStem = new THREE.Line(pinStemGeo, pinStemMat);
anchorGroup.add(pinRing, pinDot, pinStem);
scene.add(anchorGroup);

function updateAnchorVisual(anchor) {
  if (!anchor || !Number.isFinite(anchor.lat) || !Number.isFinite(anchor.lon)) {
    anchorGroup.visible = false;
    return;
  }
  const pos = latLonToVec3(anchor.lat, anchor.lon, GLOBE_RADIUS * 1.004);
  anchorGroup.position.copy(pos);
  anchorGroup.lookAt(pos.clone().multiplyScalar(2.0));
  anchorGroup.visible = true;
}

// Load lightweight local preview rasters asynchronously (never blocks first frame!)
const texLoader = new THREE.TextureLoader();
let loadedCount = 0;
function onRasterReady() {
  loadedCount++;
  if (loadedCount >= 2) {
    uniforms.uTexReady.value = 1.0;
  }
}

texLoader.load('./rail/assets/earth-topology.png', (tex) => {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  uniforms.uTopoTex.value = tex;
  onRasterReady();
});

texLoader.load('./rail/assets/earth-water.png', (tex) => {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  uniforms.uWaterTex.value = tex;
  onRasterReady();
});

/* ============================================================================
 * 5. CAMERA FLIGHT, LAYER MORPHING & INTERACTION
 * ============================================================================ */
let activeLayerIdx = 0;
let morphFrom = 0;
let morphTo = 0;
let morphProgress = 1;

let splitEnabled = false;
let splitX = 0.5;
let splitLeftIdx = 2;  // Euro-Rail
let splitRightIdx = 4; // Biosphäre OS

let flyAnim = null;
let currentViewCoord = { lat: 46.55, lon: 10.5 };
let hoverCoord = null;

function orientCameraTo(lat, lon, dist = 3.15, durationMs = 750, onDone = null) {
  const startPos = camera.position.clone();
  const targetDir = latLonToVec3(lat, lon, 1).normalize();
  const endPos = targetDir.multiplyScalar(dist);
  currentViewCoord = { lat, lon };
  flyAnim = {
    startPos,
    endPos,
    startDist: startPos.length(),
    endDist: dist,
    startTime: performance.now(),
    duration: durationMs,
    onDone
  };
}

// Initial orientation: anchor if saved, else Europe / Alps sunlit-friendly view
const initAnchor = window.SpheriumCore ? window.SpheriumCore.getAnchor() : null;
if (initAnchor) {
  updateAnchorVisual(initAnchor);
  camera.position.copy(latLonToVec3(initAnchor.lat, initAnchor.lon, 3.1));
  currentViewCoord = { lat: initAnchor.lat, lon: initAnchor.lon };
} else {
  camera.position.copy(latLonToVec3(34.0, 14.0, 3.15));
  currentViewCoord = { lat: 34.0, lon: 14.0 };
}
controls.update();

function setActiveLayer(idx, shouldFly = false) {
  const clamped = Math.max(0, Math.min(LAYERS.length - 1, idx));
  if (clamped !== activeLayerIdx) {
    morphFrom = activeLayerIdx;
    morphTo = clamped;
    morphProgress = 0;
    uniforms.uLayerA.value = morphFrom;
    uniforms.uLayerB.value = morphTo;
    uniforms.uMorph.value = 0;
    activeLayerIdx = clamped;
  }
  const layer = LAYERS[activeLayerIdx];
  // Selection prefetching (Phase 3)
  if (window.SpheriumCore) window.SpheriumCore.prefetchModule(layer.slug);
  renderDockUI();
  if (shouldFly && !initAnchor && layer.focus) {
    orientCameraTo(layer.focus.lat, layer.focus.lon, camera.position.length(), 850);
  }
}

/* ============================================================================
 * 6. POINTER RAYCASTING: LIVE COORDINATES + CLICK-TO-PIN ANCHOR
 * ============================================================================ */
const raycaster = new THREE.Raycaster();
const pointerNdc = new THREE.Vector2();
let downPos = null;
let autoRotateResumeTimer = null;

function raycastGlobe(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointerNdc, camera);
  const hits = raycaster.intersectObject(globeMesh, false);
  if (!hits.length) return null;
  return vec3ToLatLon(hits[0].point);
}

canvas.addEventListener('pointerdown', (e) => {
  downPos = { x: e.clientX, y: e.clientY };
  controls.autoRotate = false;
  flyAnim = null;
  clearTimeout(autoRotateResumeTimer);
});

canvas.addEventListener('pointermove', (e) => {
  const pt = raycastGlobe(e.clientX, e.clientY);
  hoverCoord = pt;
  updateCursorReadout();
});

canvas.addEventListener('pointerup', (e) => {
  if (downPos) {
    const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
    if (dist < 5) {
      const hit = raycastGlobe(e.clientX, e.clientY);
      if (hit && window.SpheriumCore) {
        const saved = window.SpheriumCore.setAnchor({ lat: hit.lat, lon: hit.lon, label: '' });
        updateAnchorVisual(saved);
        currentViewCoord = { lat: hit.lat, lon: hit.lon };
      }
    }
  }
  downPos = null;
  clearTimeout(autoRotateResumeTimer);
  autoRotateResumeTimer = setTimeout(() => {
    if (!shellActive) controls.autoRotate = true;
  }, 5500);
});

canvas.addEventListener('pointerleave', () => {
  hoverCoord = null;
  updateCursorReadout();
});

/* ============================================================================
 * 7. UI CONTROLS: LAYER PILLS, MODULE CAPSULE, SPLIT-GLOBE & TELEMETRY
 * ============================================================================ */
const capsuleEl = document.getElementById('mgCapsule');
const capsuleDot = document.getElementById('mgCapsuleDot');
const capsuleCode = document.getElementById('mgCapsuleCode');
const capsuleTitle = document.getElementById('mgCapsuleTitle');
const capsuleSub = document.getElementById('mgCapsuleSub');
const openBtn = document.getElementById('mgOpenBtn');
const layerBar = document.getElementById('mgLayerBar');

const splitOverlay = document.getElementById('mgSplitOverlay');
const splitLine = document.getElementById('mgSplitLine');
const splitHandle = document.getElementById('mgSplitHandle');
const splitSelectLeft = document.getElementById('mgSplitLeft');
const splitSelectRight = document.getElementById('mgSplitRight');
const splitLabelLeft = document.getElementById('mgSplitLabelLeft');
const splitLabelRight = document.getElementById('mgSplitLabelRight');

const teleUtc = document.getElementById('mgTeleUtc');
const teleSubsolar = document.getElementById('mgTeleSubsolar');
const teleMoon = document.getElementById('mgTeleMoon');
const teleCursor = document.getElementById('mgTeleCursor');
const teleQuakeWrap = document.getElementById('mgTeleQuakeWrap');
const teleQuake = document.getElementById('mgTeleQuake');

function getLang() {
  return window.SpheriumCore ? window.SpheriumCore.getLang() : 'de';
}

function buildLayerBar() {
  const lang = getLang();
  const t = UI_TEXT[lang] || UI_TEXT.de;

  layerBar.innerHTML = '';
  LAYERS.forEach((l, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mg-layer-pill' + (i === activeLayerIdx && !splitEnabled ? ' is-active' : '');
    btn.style.setProperty('--pill-color', l.color);
    btn.setAttribute('data-layer-idx', String(i));
    btn.setAttribute('aria-pressed', String(i === activeLayerIdx && !splitEnabled));
    btn.innerHTML = `<span class="mg-layer-dot" aria-hidden="true"></span><span>${lang === 'en' ? l.labelEn : l.labelDe}</span>`;
    btn.addEventListener('mouseenter', () => {
      if (window.SpheriumCore) window.SpheriumCore.prefetchModule(l.slug);
    });
    btn.addEventListener('click', () => {
      if (splitEnabled) setSplitEnabled(false);
      setActiveLayer(i, false);
    });
    layerBar.appendChild(btn);
  });

  const sep = document.createElement('span');
  sep.className = 'mg-bar-sep';
  sep.setAttribute('aria-hidden', 'true');
  layerBar.appendChild(sep);

  const splitBtn = document.createElement('button');
  splitBtn.type = 'button';
  splitBtn.id = 'mgSplitToggle';
  splitBtn.className = 'mg-layer-pill mg-split-pill' + (splitEnabled ? ' is-active' : '');
  splitBtn.setAttribute('aria-pressed', String(splitEnabled));
  splitBtn.textContent = t.splitBtn;
  splitBtn.addEventListener('click', () => setSplitEnabled(!splitEnabled));
  layerBar.appendChild(splitBtn);
}

function populateSplitSelects() {
  const lang = getLang();
  const opts = LAYERS.map((l, i) =>
    `<option value="${i}">${l.code} · ${lang === 'en' ? l.labelEn : l.labelDe}</option>`
  ).join('');
  splitSelectLeft.innerHTML = opts;
  splitSelectRight.innerHTML = opts;
  splitSelectLeft.value = String(splitLeftIdx);
  splitSelectRight.value = String(splitRightIdx);
  const t = UI_TEXT[lang] || UI_TEXT.de;
  splitLabelLeft.textContent = t.splitLeft;
  splitLabelRight.textContent = t.splitRight;
}

function renderDockUI() {
  const lang = getLang();
  const t = UI_TEXT[lang] || UI_TEXT.de;
  const layer = LAYERS[activeLayerIdx];

  capsuleEl.style.setProperty('--mg-accent', layer.color);
  capsuleDot.style.background = layer.color;
  capsuleCode.textContent = layer.code;
  capsuleTitle.textContent = lang === 'en' ? layer.titleEn : layer.titleDe;
  capsuleSub.textContent = lang === 'en' ? layer.subEn : layer.subDe;
  openBtn.textContent = t.openInstrument;

  layerBar.querySelectorAll('.mg-layer-pill[data-layer-idx]').forEach((b) => {
    const active = !splitEnabled && Number(b.getAttribute('data-layer-idx')) === activeLayerIdx;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-pressed', String(active));
  });
  const sBtn = document.getElementById('mgSplitToggle');
  if (sBtn) {
    sBtn.classList.toggle('is-active', splitEnabled);
    sBtn.setAttribute('aria-pressed', String(splitEnabled));
  }

  // Update footer static labels
  document.querySelectorAll('[data-mg-i18n]').forEach((el) => {
    const k = el.getAttribute('data-mg-i18n');
    if (t[k]) el.textContent = t[k];
  });
}

function setSplitEnabled(on) {
  splitEnabled = Boolean(on);
  uniforms.uSplitEnabled.value = splitEnabled ? 1.0 : 0.0;
  uniforms.uSplitX.value = splitX;
  uniforms.uLayerLeft.value = splitLeftIdx;
  uniforms.uLayerRight.value = splitRightIdx;
  splitOverlay.classList.toggle('is-active', splitEnabled);
  splitOverlay.setAttribute('aria-hidden', String(!splitEnabled));
  updateSplitPosition(splitX);
  renderDockUI();
}

function updateSplitPosition(normX) {
  splitX = THREE.MathUtils.clamp(normX, 0.08, 0.92);
  uniforms.uSplitX.value = splitX;
  const pct = (splitX * 100).toFixed(3) + '%';
  splitLine.style.left = pct;
  splitHandle.style.left = pct;
}

let draggingSplit = false;
splitHandle.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  e.stopPropagation();
  draggingSplit = true;
  splitHandle.classList.add('is-dragging');
  splitHandle.setPointerCapture(e.pointerId);
});
splitHandle.addEventListener('pointermove', (e) => {
  if (!draggingSplit) return;
  updateSplitPosition(e.clientX / Math.max(window.innerWidth, 1));
});
const endSplitDrag = () => {
  draggingSplit = false;
  splitHandle.classList.remove('is-dragging');
};
splitHandle.addEventListener('pointerup', endSplitDrag);
splitHandle.addEventListener('pointercancel', endSplitDrag);

splitSelectLeft.addEventListener('change', () => {
  splitLeftIdx = Number(splitSelectLeft.value);
  uniforms.uLayerLeft.value = splitLeftIdx;
  if (window.SpheriumCore) window.SpheriumCore.prefetchModule(LAYERS[splitLeftIdx].slug);
});
splitSelectRight.addEventListener('change', () => {
  splitRightIdx = Number(splitSelectRight.value);
  uniforms.uLayerRight.value = splitRightIdx;
  if (window.SpheriumCore) window.SpheriumCore.prefetchModule(LAYERS[splitRightIdx].slug);
});

// Hover prefetch + launch on primary capsule button
openBtn.addEventListener('mouseenter', () => {
  if (window.SpheriumCore) window.SpheriumCore.prefetchModule(LAYERS[activeLayerIdx].slug);
});
openBtn.addEventListener('focus', () => {
  if (window.SpheriumCore) window.SpheriumCore.prefetchModule(LAYERS[activeLayerIdx].slug);
});
openBtn.addEventListener('click', () => {
  const layer = LAYERS[activeLayerIdx];
  launchModuleInShell(layer.slug);
});

/* ============================================================================
 * 8. LIVE TELEMETRY (UTC, SUBSOLAR, MOON PHASE, CURSOR & OPTIONAL USGS FEED)
 * ============================================================================ */
function updateCursorReadout() {
  const lang = getLang();
  const t = UI_TEXT[lang] || UI_TEXT.de;
  if (hoverCoord) {
    teleCursor.textContent = fmtCoord(hoverCoord.lat, hoverCoord.lon);
  } else {
    const a = window.SpheriumCore ? window.SpheriumCore.getAnchor() : null;
    teleCursor.textContent = a ? fmtCoord(a.lat, a.lon) : t.pinHint;
  }
}

function updateTelemetry() {
  const now = new Date();
  const hh = String(now.getUTCHours()).padStart(2, '0');
  const mm = String(now.getUTCMinutes()).padStart(2, '0');
  const ss = String(now.getUTCSeconds()).padStart(2, '0');
  teleUtc.textContent = `${hh}:${mm}:${ss} UTC`;

  const sun = computeSolarSubpoint(now);
  uniforms.uSunDir.value.copy(latLonToVec3(sun.lat, sun.lon, 1).normalize());
  teleSubsolar.textContent = fmtCoord(sun.lat, sun.lon);

  const moon = computeMoonPhase(now);
  const lang = getLang();
  const phases = (UI_TEXT[lang] || UI_TEXT.de).moonPhases;
  teleMoon.textContent = `${moon.illum}% ${phases[moon.idx] || ''}`;

  updateCursorReadout();
}

// Optional live USGS M4.5+ earthquake pulse (free GeoJSON, no API key, silent fallback)
async function fetchUsgsQuake() {
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 4000);
    const res = await fetch('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson', {
      signal: ctrl.signal,
      cache: 'no-store'
    });
    clearTimeout(timer);
    if (!res.ok) return;
    const data = await res.json();
    const feat = data && Array.isArray(data.features) && data.features[0];
    if (!feat || !feat.properties) return;
    const mag = Number(feat.properties.mag);
    const place = String(feat.properties.place || '').toUpperCase();
    if (Number.isFinite(mag) && place) {
      teleQuake.textContent = `USGS M${mag.toFixed(1)} · ${place}`;
      teleQuakeWrap.hidden = false;
    }
  } catch (_) {
    // Offline or blocked: stay calm & clean
  }
}

/* ============================================================================
 * 9. PHASE 3 · SEAMLESS SHELL (ZOOM CAMOUFLAGE + SPHERIUM_READY + RAF PAUSE)
 * ============================================================================ */
const shellOverlay = document.getElementById('sphShellOverlay');
const shellStatus = document.getElementById('sphShellStatus');
const shellCoords = document.getElementById('sphShellCoords');
const shellHost = document.getElementById('sphShellHost');

let shellActive = false;
let activeShellSlug = null;
let activeShellFrame = null;
let shellLaunchToken = 0;
let preZoomDistance = 3.15;

// Render Loop Management (GUARANTEED 0 double GPU load when paused!)
let rafId = null;
let isPaused = false;
let frameCount = 0;
let firstRenderMs = null;
let lastTs = performance.now();

function pauseGlobeLoop() {
  isPaused = true;
  if (rafId !== null) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
}

function resumeGlobeLoop() {
  if (!isPaused && rafId !== null) return;
  isPaused = false;
  lastTs = performance.now();
  rafId = requestAnimationFrame(tick);
}

function getCameraCenterLatLon() {
  return vec3ToLatLon(camera.position);
}

function launchModuleInShell(slug, explicitUrl = null) {
  if (!slug || slug === 'home') {
    closeShellAndReturn();
    return;
  }
  const meta = (window.SpheriumCore && window.SpheriumCore.INSTRUMENTS.find((m) => m.slug === slug)) ||
               LAYERS.find((l) => l.slug === slug);
  if (!meta) return;

  const token = ++shellLaunchToken;
  const anchor = window.SpheriumCore ? window.SpheriumCore.getAnchor() : null;
  const targetCoord = anchor || getCameraCenterLatLon() || currentViewCoord;

  // Build synchronized target URL
  const targetUrl = explicitUrl || (window.SpheriumCore
    ? window.SpheriumCore.buildModuleUrl(slug, {
        lat: targetCoord.lat,
        lon: targetCoord.lon,
        zoom: 4.2,
        lang: getLang()
      })
    : `./${slug}/`);

  // Prefetch immediately if not already prefetched
  if (window.SpheriumCore) window.SpheriumCore.prefetchModule(slug);

  const lang = getLang();
  const t = UI_TEXT[lang] || UI_TEXT.de;
  const badgeText = meta.badge || (lang === 'en' ? meta.titleEn : meta.titleDe) || slug.toUpperCase();
  shellStatus.textContent = `${t.initPrefix} ${meta.code || 'SPH'} · ${badgeText}`;
  shellCoords.textContent = `${fmtCoord(targetCoord.lat, targetCoord.lon)} · SEAMLESS SHELL`;

  const alreadyInShell = shellActive;
  shellActive = true;
  activeShellSlug = slug;
  controls.autoRotate = false;

  // Tear down any existing iframe cleanly
  if (activeShellFrame) {
    try { activeShellFrame.src = 'about:blank'; } catch (_) {}
    activeShellFrame.remove();
    activeShellFrame = null;
  }

  // Create background iframe
  const frame = document.createElement('iframe');
  frame.id = 'sphShellFrame';
  frame.className = 'sph-shell-frame';
  frame.setAttribute('allow', 'fullscreen; autoplay; clipboard-write');
  frame.setAttribute('title', badgeText);
  activeShellFrame = frame;

  let moduleReady = false;
  let zoomDone = alreadyInShell; // Instant scrim swap when jumping module -> module

  const tryFinishTransition = () => {
    if (token !== shellLaunchToken) return;
    if (!moduleReady || !zoomDone) return;
    shellOverlay.classList.remove('is-booting');
    shellOverlay.classList.add('is-mounted');
    document.body.classList.add('sph-shell-active');
    // CRITICAL FOR 60 FPS: completely pause Master Globe WebGL loop!
    pauseGlobeLoop();
  };

  // Fallback readiness timer (never hangs even on slow external tiles)
  const fallbackTimer = setTimeout(() => {
    if (token !== shellLaunchToken) return;
    moduleReady = true;
    tryFinishTransition();
  }, 3400);

  frame._markReady = () => {
    if (token !== shellLaunchToken) return;
    clearTimeout(fallbackTimer);
    moduleReady = true;
    tryFinishTransition();
  };

  if (alreadyInShell) {
    // Switching directly between two instruments in Seamless Shell
    shellOverlay.classList.remove('is-mounted');
    shellOverlay.classList.add('is-booting');
    shellHost.appendChild(frame);
    frame.src = targetUrl;
  } else {
    // 1.2 s Camera Zoom Camouflage from Master Globe into target coordinate
    preZoomDistance = camera.position.length();
    orientCameraTo(targetCoord.lat, targetCoord.lon, 1.36, 1200, () => {
      zoomDone = true;
      tryFinishTransition();
    });

    // Mount iframe in background immediately while camera zooms in
    shellHost.appendChild(frame);
    frame.src = targetUrl;

    // Fade in the dark #14171A scrim & monospace loader midway through the zoom dive
    setTimeout(() => {
      if (token !== shellLaunchToken) return;
      shellOverlay.classList.add('is-booting');
    }, 520);
  }
}

function closeShellAndReturn() {
  if (!shellActive) return;
  shellLaunchToken++;
  shellActive = false;
  activeShellSlug = null;

  shellOverlay.classList.remove('is-mounted');
  shellOverlay.classList.add('is-booting');
  document.body.classList.remove('sph-shell-active');

  // Unload iframe cleanly to free module WebGL context & GPU memory
  if (activeShellFrame) {
    const old = activeShellFrame;
    activeShellFrame = null;
    try { old.src = 'about:blank'; } catch (_) {}
    old.remove();
  }

  // Resume Master Globe loop and zoom smoothly back out from coordinate
  resumeGlobeLoop();
  const center = getCameraCenterLatLon();
  const returnDist = Math.max(2.9, Math.min(3.5, preZoomDistance || 3.15));
  orientCameraTo(center.lat, center.lon, returnDist, 850, () => {
    controls.autoRotate = true;
  });

  requestAnimationFrame(() => {
    shellOverlay.classList.remove('is-booting');
  });
}

// Listen to Seamless Shell postMessage handshake from embedded modules
window.addEventListener('message', (e) => {
  if (e.origin !== window.location.origin) return;
  const data = e.data;
  if (!data || typeof data !== 'object') return;

  if (data.type === 'SPHERIUM_READY') {
    if (activeShellFrame && typeof activeShellFrame._markReady === 'function') {
      activeShellFrame._markReady();
    }
  } else if (data.type === 'SPHERIUM_RETURN_HOME') {
    closeShellAndReturn();
  } else if (data.type === 'SPHERIUM_OPEN_MODULE' && data.slug) {
    launchModuleInShell(data.slug, data.url || null);
  }
});

// Intercept Index Drawer module clicks on Master Globe to route via Seamless Shell
window.addEventListener('spherium:launch-module', (e) => {
  if (!e.detail || !e.detail.slug || e.detail.slug === 'home') return;
  e.preventDefault();
  launchModuleInShell(e.detail.slug, e.detail.url || null);
});

// Sync with Bridge events (language, anchor fly-to, anchor clear)
window.addEventListener('spherium:langchange', () => {
  buildLayerBar();
  populateSplitSelects();
  renderDockUI();
  updateTelemetry();
});

window.addEventListener('spherium:anchorchange', (e) => {
  updateAnchorVisual(e.detail);
  updateCursorReadout();
});

window.addEventListener('spherium:flyto', (e) => {
  if (!e.detail || !Number.isFinite(e.detail.lat) || !Number.isFinite(e.detail.lon)) return;
  if (shellActive) closeShellAndReturn();
  orientCameraTo(e.detail.lat, e.detail.lon, 2.35, 900);
});

/* ============================================================================
 * 10. RENDER LOOP & RESIZE HANDLING
 * ============================================================================ */
function tick(now) {
  if (isPaused) {
    rafId = null;
    return;
  }
  rafId = requestAnimationFrame(tick);

  const dt = Math.min((now - lastTs) / 1000, 0.1);
  lastTs = now;
  uniforms.uTime.value += dt;

  // Smooth GLSL layer cross-fade (550 ms)
  if (morphProgress < 1) {
    morphProgress = Math.min(1, morphProgress + dt / 0.55);
    const eased = 1 - Math.pow(1 - morphProgress, 3);
    uniforms.uMorph.value = eased;
    if (morphProgress >= 1) {
      uniforms.uLayerA.value = morphTo;
      uniforms.uMorph.value = 0;
    }
  }

  // Smooth camera flight / zoom camouflage
  if (flyAnim) {
    const p = Math.min(1, (now - flyAnim.startTime) / flyAnim.duration);
    // Smooth cubic ease-in-out
    const t = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    const dirA = flyAnim.startPos.clone().normalize();
    const dirB = flyAnim.endPos.clone().normalize();
    const interpDir = dirA.lerp(dirB, t).normalize();
    const dist = THREE.MathUtils.lerp(flyAnim.startDist, flyAnim.endDist, t);
    camera.position.copy(interpDir.multiplyScalar(dist));
    camera.lookAt(0, 0, 0);
    if (p >= 1) {
      const cb = flyAnim.onDone;
      flyAnim = null;
      if (cb) cb();
    }
  } else {
    controls.update();
  }

  // Subtle anchor pin pulse
  if (anchorGroup.visible) {
    const pulse = 1.0 + 0.14 * Math.sin(uniforms.uTime.value * 2.8);
    pinRing.scale.set(pulse, pulse, 1);
  }

  renderer.render(scene, camera);
  frameCount++;
  if (firstRenderMs === null) {
    firstRenderMs = Math.round(performance.now() - tBootStart);
  }
}

function handleResize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(dpr);
  renderer.setSize(w, h, false);
  uniforms.uResolution.value.set(w * dpr, h * dpr);
}
window.addEventListener('resize', handleResize);

// Boot UI & start loop immediately
buildLayerBar();
populateSplitSelects();
renderDockUI();
updateTelemetry();
setInterval(updateTelemetry, 1000);
fetchUsgsQuake();
rafId = requestAnimationFrame(tick);

// Diagnostic handle for QA verification (firstRenderMs, 0-GPU-load pause check)
window.__SPHERIUM_MASTER__ = {
  get isPaused() { return isPaused; },
  get frameCount() { return frameCount; },
  get firstRenderMs() { return firstRenderMs; },
  get activeModule() { return activeShellSlug; },
  get activeLayer() { return LAYERS[activeLayerIdx].slug; },
  get splitEnabled() { return splitEnabled; },
  setActiveLayer,
  setSplitEnabled,
  launchModuleInShell,
  closeShellAndReturn
};
