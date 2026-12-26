/* ============================================================================
 * SPHERIUM.ORG · Master Globe & Seamless Shell Engine (master-globe.js)
 *
 * - Shares ./shared/spherium-globe.js high-detail 3D displaced relief base
 *   with directional terrain self-shadows, cavity AO & NOAA/Studio lighting
 * - 9 connected planetary instruments morph smoothly in GLSL (420 ms)
 * - Fast Seamless Shell (720 ms zoom camouflage -> iframe -> SPHERIUM_READY ->
 *   complete cancelAnimationFrame pause with 0 background GPU load)
 * ============================================================================ */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  SPHERIUM_GLSL,
  loadEarthRasters,
  createReliefSphereGeometry,
  createAtmosphereMesh,
  createStarfield,
  createElevatedArc,
  latLonToVec3,
  vec3ToLatLon,
  formatCoord,
  detectCompactDevice
} from './shared/spherium-globe.js';

const tBootStart = performance.now();
const isCompact = detectCompactDevice();

/* ============================================================================
 * 1. ALL 9 CONNECTED INSTRUMENT LAYER DEFINITIONS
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
    focus: { lat: 46.55, lon: 9.85 },
    atmoDay: 0x9BB2C2,
    atmoNight: 0x263240,
    stars: 0.25,
    nightFactor: 0.0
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
    focus: { lat: -2.5, lon: 118.0 },
    atmoDay: 0x6ECFA9,
    atmoNight: 0x16332D,
    stars: 0.24,
    nightFactor: 0.0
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
    focus: { lat: 48.2, lon: 11.6 },
    atmoDay: 0xB8917D,
    atmoNight: 0x2A2322,
    stars: 0.30,
    nightFactor: 0.0
  },
  {
    id: 3,
    slug: 'ocean',
    code: 'SPH-04',
    color: '#06B6D4',
    labelDe: 'Ozean',
    labelEn: 'Ocean',
    titleDe: 'Ocean Pollution Atlas',
    titleEn: 'Ocean Pollution Atlas',
    subDe: 'Plastikwirbel, Strömungen & Schutz-Szenarien',
    subEn: 'Plastic gyres, currents & protection scenarios',
    focus: { lat: 31.0, lon: -142.0 },
    atmoDay: 0x56BDD1,
    atmoNight: 0x122A38,
    stars: 0.28,
    nightFactor: 0.0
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
    subDe: '600 Arten, 60 Habitate & ökologische Kaskaden',
    subEn: '600 species, 60 habitats & ecological cascades',
    focus: { lat: 12.0, lon: -12.0 },
    atmoDay: 0x34D399,
    atmoNight: 0x0B241B,
    stars: 0.42,
    nightFactor: 0.42
  },
  {
    id: 5,
    slug: 'acoustic',
    code: 'SPH-07',
    color: '#D4A359',
    labelDe: 'Acoustic',
    labelEn: 'Acoustic',
    titleDe: 'Acoustic Earth',
    titleEn: 'Acoustic Earth',
    subDe: '36 Klangstationen in 7 Familien, 7-DSP-Synthese & Spektrogramm',
    subEn: '36 sound stations in 7 families, 7-DSP synthesis & spectrogram',
    focus: { lat: 11.4, lon: 142.6 },
    atmoDay: 0xBCA37A,
    atmoNight: 0x28231E,
    stars: 0.42,
    nightFactor: 0.18
  },
  {
    id: 6,
    slug: 'deeptime',
    code: 'SPH-08',
    color: '#C86D51',
    labelDe: 'Deep Time',
    labelEn: 'Deep Time',
    titleDe: 'Deep Time · Plattentektonik',
    titleEn: 'Deep Time · Plate Tectonics',
    subDe: '550 Mio. Jahre Kontinentaldrift, GPlates & Paläoklima',
    subEn: '550 Myr continental drift, GPlates & paleoclimate',
    focus: { lat: 30.0, lon: 15.0 },
    atmoDay: 0xC9987B,
    atmoNight: 0x2D201D,
    stars: 0.30,
    nightFactor: 0.0
  },
  {
    id: 7,
    slug: 'skies',
    code: 'SPH-09',
    color: '#E89B3C',
    labelDe: 'Silent Skies',
    labelEn: 'Silent Skies',
    titleDe: 'Silent Skies · Zugvogel-Observatorium',
    titleEn: 'Silent Skies · Bird Migration Observatory',
    subDe: '9 Leitarten, Loop-Flyways, Höhenprofil & ALAN-Overlay',
    subEn: '9 flagship species, loop flyways, altitude profile & ALAN',
    focus: { lat: 24.0, lon: 18.0 },
    atmoDay: 0x6E9BB8,
    atmoNight: 0x162535,
    stars: 0.42,
    nightFactor: 0.0
  },
  {
    id: 8,
    slug: 'fieldbooks',
    code: 'SPH-10',
    color: '#D4A373',
    labelDe: 'Feldbücher',
    labelEn: 'Field Guides',
    titleDe: 'Feldbücher · Atlas',
    titleEn: 'Field Guides · Atlas',
    subDe: 'Namibia, Taiwan & Thailand — 460 Arten, 26 Regionen',
    subEn: 'Namibia, Taiwan & Thailand — 460 species, 26 regions',
    focus: { lat: 5.5, lon: 74.0 },
    atmoDay: 0xCBB18D,
    atmoNight: 0x282118,
    stars: 0.24,
    nightFactor: 0.0
  },
  {
    id: 9,
    slug: 'kora',
    code: 'EXP-01',
    color: '#2DD4BF',
    labelDe: 'Kora',
    labelEn: 'Kora',
    titleDe: 'Expedition Kora',
    titleEn: 'Expedition Kora',
    subDe: 'Interaktive 3D-Ozean-Expedition · Bildungs-Edition',
    subEn: 'Interactive 3D Ocean Expedition · Education Edition',
    focus: { lat: -14.5, lon: 148.0 },
    atmoDay: 0x38D4C4,
    atmoNight: 0x0C2A32,
    stars: 0.28,
    nightFactor: 0.0,
    standalone: true,
    preview: './kora/preview.jpg',
    badgeDe: 'EXP-01 · 3D-EXPEDITION',
    badgeEn: 'EXP-01 · 3D EXPEDITION',
    ctaDe: 'Expedition starten ↗',
    ctaEn: 'Launch Expedition ↗'
  }
];

const UI_TEXT = {
  de: {
    openInstrument: 'Instrument öffnen →',
    splitBtn: 'Split',
    splitLeft: 'LINKS',
    splitRight: 'RECHTS',
    lightSun: 'Sonne',
    lightStudio: 'Studio',
    subsolar: 'SUBSOLAR',
    moon: 'MOND',
    cursor: 'PUNKT',
    pinHint: 'KLICK = PUNKT SETZEN',
    initPrefix: 'INITIALISIERE',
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
    lightSun: 'Sun',
    lightStudio: 'Studio',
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
 * 2. NOAA REAL-TIME SOLAR POSITION & LUNAR PHASE (CLIENT-SIDE)
 * ============================================================================ */
function computeSolarSubpoint(date) {
  const rad = Math.PI / 180;
  const deg = 180 / Math.PI;
  const jd = date.getTime() / 86400000 + 2440587.5;
  const jc = (jd - 2451545.0) / 36525.0;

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
  const synodic = 29.53058867;
  const ref = Date.UTC(2000, 0, 6, 18, 14, 0);
  const days = (date.getTime() - ref) / 86400000;
  const cycle = ((days % synodic) + synodic) % synodic;
  const frac = cycle / synodic;
  const illum = Math.round(((1 - Math.cos(frac * Math.PI * 2)) * 0.5) * 100);
  const idx = Math.floor(((frac + 0.0625) % 1) * 8);
  return { illum, idx };
}

/* ============================================================================
 * 3. CUSTOM GLSL SHADER: 3D DISPLACED RELIEF + 9 LAYERS + SHADOWS + SPLIT
 * ============================================================================ */
const GLOBE_VERT = /* glsl */ `
  uniform sampler2D uTopoTex;
  uniform sampler2D uWaterTex;
  uniform float uTexReady;
  uniform float uTexFade;
  uniform float uReliefScale;

  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vPosWorld;
  varying vec3 vPosLocal;
  varying float vElev;

  ${SPHERIUM_GLSL.EARTH_SAMPLE_CHUNK}

  void main() {
    vUv = uv;
    vPosLocal = position;

    float elev = 0.0;
    if (uTexReady > 0.5) {
      elev = sphSampleElevFast(uTopoTex, uWaterTex, uv);
    }
    vElev = elev;

    vec3 displaced = position + normal * (elev * uReliefScale * uTexFade);
    vec4 wp = modelMatrix * vec4(displaced, 1.0);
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
  uniform float uTexFade;
  uniform vec3 uSunDir;
  uniform float uTime;
  uniform float uNightFactor;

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
  varying float vElev;

  ${SPHERIUM_GLSL.NOISE_CHUNK}
  ${SPHERIUM_GLSL.EARTH_SAMPLE_CHUNK}
  ${SPHERIUM_GLSL.RELIEF_LIGHTING_CHUNK}

  // Returns vec4(albedo.rgb, emissiveBoost)
  vec4 evalLayer(float layerId, float landMask, float elev, float coast, float lat, float lon, float time) {
    // 0: SPH-06 Relief (Bright gallery porcelain-clay landmass + architectural slate-porcelain sea)
    if (layerId < 0.5) {
      vec3 seaDeep = vec3(0.165, 0.212, 0.252);
      vec3 seaShelf = vec3(0.245, 0.302, 0.345);
      vec3 seaCol = mix(seaDeep, seaShelf, coast);

      vec3 landLow = vec3(0.685, 0.658, 0.612);
      vec3 landMid = vec3(0.845, 0.822, 0.780);
      vec3 landHigh = vec3(0.955, 0.938, 0.902);
      vec3 landCol = mix(landLow, landMid, smoothstep(0.05, 0.36, elev));
      landCol = mix(landCol, landHigh, smoothstep(0.36, 0.78, elev));

      float contour = smoothstep(0.935, 0.995, abs(sin(elev * 46.0)));
      landCol = mix(landCol, vec3(0.45, 0.43, 0.39), contour * 0.20);
      return vec4(mix(seaCol, landCol, landMask), 0.0);
    }

    // 1: SPH-02 Duality (Warm biscuit porcelain clay + emerald/teal biodiversity + coral-red endemism crests)
    if (layerId < 1.5) {
      vec3 abyssClay = vec3(0.46, 0.45, 0.43);
      vec3 shelfClay = vec3(0.64, 0.61, 0.56);
      vec3 seaCol = mix(abyssClay, shelfClay, coast);

      float tArg = lat / 26.0;
      float tropic = exp(-(tArg * tArg));
      float bio = tropic * 0.48;
      bio += 0.88 * sphHotspot(lat, lon, -4.0, -64.0, 14.0, 18.0);
      bio += 0.76 * sphHotspot(lat, lon, -1.0, 21.0, 11.0, 14.0);
      bio += 0.94 * sphHotspot(lat, lon, -2.0, 116.0, 12.0, 20.0);
      bio += 0.85 * sphHotspot(lat, lon, -19.0, 46.7, 9.0, 8.0);
      bio += 0.72 * sphHotspot(lat, lon, 11.0, -84.0, 9.0, 11.0);
      bio += 0.62 * sphHotspot(lat, lon, 27.0, 90.0, 8.0, 14.0);
      bio += 0.46 * sphHotspot(lat, lon, 46.5, 10.5, 6.0, 9.0);
      bio = clamp(bio * (1.0 - smoothstep(0.60, 0.92, elev)), 0.0, 1.0);

      float endemism = 0.0;
      endemism += 1.00 * sphHotspot(lat, lon, -19.0, 46.7, 7.0, 6.0);  // Madagascar
      endemism += 0.94 * sphHotspot(lat, lon, -2.5, 118.0, 8.0, 15.0);  // Wallacea / Borneo
      endemism += 0.86 * sphHotspot(lat, lon, -6.0, -72.0, 10.0, 9.0);  // Western Amazon / Andes
      endemism += 0.76 * sphHotspot(lat, lon, 10.5, -83.5, 6.5, 8.0);   // Mesoamerica
      endemism += 0.72 * sphHotspot(lat, lon, 12.0, 76.0, 6.0, 5.5);    // Western Ghats
      endemism += 0.66 * sphHotspot(lat, lon, -1.5, 22.0, 7.0, 9.0);    // Congo
      endemism = clamp(endemism * (1.0 - smoothstep(0.65, 0.95, elev)), 0.0, 1.0);

      vec3 porcelain = mix(vec3(0.76, 0.73, 0.67), vec3(0.96, 0.94, 0.90), smoothstep(0.18, 0.72, elev));
      vec3 emerald = mix(vec3(0.05, 0.48, 0.34), vec3(0.24, 0.88, 0.65), bio);
      vec3 coral = vec3(0.94, 0.38, 0.30); // #E85D4A endemism crest
      vec3 landCol = mix(porcelain, emerald, smoothstep(0.16, 0.72, bio) * 0.82);
      landCol = mix(landCol, coral, smoothstep(0.42, 0.92, endemism) * 0.85);
      // High alabaster mountain peaks pierce cleanly through bio veil
      landCol = mix(landCol, vec3(0.97, 0.95, 0.92), smoothstep(0.56, 0.84, elev));

      float reef = coast * tropic * (0.45 + 0.55 * sphHotspot(lat, lon, -4.0, 126.0, 22.0, 34.0));
      seaCol = mix(seaCol, vec3(0.08, 0.72, 0.65), reef * 0.72);
      return vec4(mix(seaCol, landCol, landMask), (bio * 0.14 + endemism * 0.34) * landMask);
    }

    // 2: SPH-03 Euro-Rail (EXACT signature: warm ivory/parchment landmass + deep matte petrol-slate ocean!)
    if (layerId < 2.5) {
      vec3 seaCol = mix(vec3(0.098, 0.141, 0.180), vec3(0.125, 0.175, 0.220), coast); // #19242E
      vec3 ivoryLow = vec3(0.769, 0.725, 0.635); // #C4B9A2
      vec3 ivoryHi  = vec3(0.937, 0.914, 0.863); // #EFE9DC
      vec3 landCol = mix(ivoryHi, ivoryLow, smoothstep(0.08, 0.78, elev));

      float hubs = 0.0;
      hubs += 1.00 * sphHotspot(lat, lon, 48.85, 2.35, 2.2, 2.8);
      hubs += 0.95 * sphHotspot(lat, lon, 52.52, 13.40, 2.2, 2.8);
      hubs += 0.92 * sphHotspot(lat, lon, 48.14, 11.58, 2.0, 2.5);
      hubs += 0.88 * sphHotspot(lat, lon, 47.37, 8.54, 1.8, 2.2);
      hubs += 0.90 * sphHotspot(lat, lon, 51.50, -0.12, 2.0, 2.5);
      hubs += 0.85 * sphHotspot(lat, lon, 45.46, 9.19, 2.0, 2.4);
      hubs += 0.80 * sphHotspot(lat, lon, 40.42, -3.70, 2.2, 2.6);
      hubs += 0.82 * sphHotspot(lat, lon, 52.23, 21.01, 2.2, 3.0);
      hubs += 0.95 * sphHotspot(lat, lon, 35.68, 139.69, 2.4, 2.8);
      hubs += 0.88 * sphHotspot(lat, lon, 31.23, 121.47, 3.0, 3.4);
      hubs += 0.82 * sphHotspot(lat, lon, 39.90, 116.40, 3.0, 3.4);
      hubs += 0.80 * sphHotspot(lat, lon, 28.61, 77.21, 3.2, 3.6);
      hubs += 0.82 * sphHotspot(lat, lon, 40.71, -74.00, 2.6, 3.4);

      float corridor = 0.0;
      corridor += 0.72 * sphHotspot(lat, lon, 48.8, 8.2, 5.8, 10.5);
      corridor += 0.56 * sphHotspot(lat, lon, 44.5, 11.5, 4.2, 6.5);
      corridor += 0.65 * sphHotspot(lat, lon, 36.0, 137.5, 3.5, 4.8);
      corridor += 0.58 * sphHotspot(lat, lon, 33.5, 115.0, 7.0, 8.5);
      corridor += 0.52 * sphHotspot(lat, lon, 23.0, 79.0, 6.5, 6.5);
      corridor += 0.52 * sphHotspot(lat, lon, 40.5, -77.5, 4.5, 8.5);

      vec3 copper = vec3(0.659, 0.220, 0.078); // #A83814
      vec3 steel  = vec3(0.133, 0.306, 0.471); // #224E78
      landCol = mix(landCol, mix(steel, copper, 0.62), clamp(corridor * 0.22, 0.0, 0.26));
      landCol = mix(landCol, copper, clamp(hubs * 0.58, 0.0, 0.72));
      return vec4(mix(seaCol, landCol, landMask), hubs * 0.14 * landMask);
    }

    // 3: SPH-04 Ocean Pollution Atlas (Warm matte coastal limestone land + 5 cyan-amber-coral gyres)
    if (layerId < 3.5) {
      vec3 landCol = mix(vec3(0.839, 0.816, 0.761), vec3(0.710, 0.675, 0.596), smoothstep(0.08, 0.78, elev));
      vec3 seaBase = vec3(0.039, 0.165, 0.243); // #0A2A3E

      float gyre = 0.0;
      gyre += 0.96 * sphHotspot(lat, lon, 32.0, -142.0, 10.0, 22.0);
      gyre += 0.78 * sphHotspot(lat, lon, 30.0, -45.0, 10.0, 18.0);
      gyre += 0.80 * sphHotspot(lat, lon, -26.0, 76.0, 10.0, 19.0);
      gyre += 0.66 * sphHotspot(lat, lon, -27.0, -108.0, 10.0, 18.0);
      gyre += 0.62 * sphHotspot(lat, lon, -28.0, -20.0, 9.0, 16.0);
      gyre += 0.86 * sphHotspot(lat, lon, 36.5, 18.0, 5.0, 14.0);
      gyre += 0.76 * sphHotspot(lat, lon, 56.0, 5.0, 5.0, 9.0);
      gyre += 0.88 * sphHotspot(lat, lon, 16.0, 114.0, 9.0, 12.0);
      gyre = clamp(gyre, 0.0, 1.0);

      vec3 seaCol = seaBase;
      seaCol = mix(seaCol, vec3(0.024, 0.714, 0.831), smoothstep(0.08, 0.38, gyre) * 0.82); // #06B6D4
      seaCol = mix(seaCol, vec3(0.902, 0.678, 0.278), smoothstep(0.36, 0.66, gyre) * 0.88); // #E6AD47
      seaCol = mix(seaCol, vec3(0.847, 0.180, 0.212), smoothstep(0.66, 0.94, gyre) * 0.94); // #D82E36
      seaCol = mix(seaCol, vec3(0.14, 0.56, 0.66), coast * 0.38);
      return vec4(mix(seaCol, landCol, landMask), gyre * (1.0 - landMask) * 0.18);
    }

    // 4: SPH-05 Biosphäre OS · Nexus (EXACT obsidian midnight-teal sea + dark forest land + jade coasts; 3D web in overlayGroups[4]!)
    if (layerId < 4.5) {
      vec3 seaCol = vec3(0.027, 0.063, 0.051); // #07100D
      vec3 landCol = mix(vec3(0.067, 0.118, 0.098), vec3(0.125, 0.215, 0.175), smoothstep(0.05, 0.68, elev)); // #111E19

      float habGlow = 0.0;
      habGlow += sphHotspot(lat, lon, 44.5, -110.5, 5.5, 7.0);
      habGlow += sphHotspot(lat, lon, -3.5, -62.0, 9.0, 11.0);
      habGlow += sphHotspot(lat, lon, -2.3, 34.8, 7.0, 8.0);
      habGlow += sphHotspot(lat, lon, 53.5, 108.0, 6.0, 8.0);
      habGlow += sphHotspot(lat, lon, -18.2, 147.7, 7.0, 8.0);
      habGlow += sphHotspot(lat, lon, -0.7, -90.5, 5.5, 6.5);
      habGlow += sphHotspot(lat, lon, 46.8, 10.2, 5.5, 7.0);
      habGlow += sphHotspot(lat, lon, 1.5, 114.0, 7.0, 9.0);
      habGlow += sphHotspot(lat, lon, -19.0, 46.7, 5.5, 5.0);
      habGlow = clamp(habGlow, 0.0, 1.0);

      vec3 base = mix(seaCol, landCol, landMask);
      float jadeCoast = smoothstep(0.18, 0.48, landMask) * (1.0 - smoothstep(0.48, 0.80, landMask));
      base = mix(base, vec3(0.141, 0.278, 0.227), jadeCoast * 0.92); // #24473A
      base += mix(vec3(0.204, 0.827, 0.600), vec3(0.722, 0.914, 0.275), habGlow) * habGlow * 0.24;
      return vec4(base, habGlow * 0.36 + jadeCoast * 0.16);
    }

    // 5: SPH-07 Acoustic Earth (Anodized slate + animated concentric brass acoustic rings)
    if (layerId < 5.5) {
      vec3 seaCol = mix(vec3(0.068, 0.082, 0.098), vec3(0.115, 0.138, 0.160), coast);
      vec3 landCol = mix(vec3(0.165, 0.185, 0.208), vec3(0.40, 0.39, 0.37), elev);
      vec3 base = mix(seaCol, landCol, landMask);

      float pulse = 0.0;
      float coreDot = 0.0;
      vec2 stations[6];
      stations[0] = vec2(11.37, 142.59);
      stations[1] = vec2(78.96, 11.93);
      stations[2] = vec2(-24.73, 15.29);
      stations[3] = vec2(3.50, 97.50);
      stations[4] = vec2(47.00, 11.50);
      stations[5] = vec2(-0.68, -76.40);

      for (int i = 0; i < 6; i++) {
        float dLat = lat - stations[i].x;
        float dLon = (mod(lon - stations[i].y + 540.0, 360.0) - 180.0) * max(0.25, cos(stations[i].x * 0.01745));
        float dist = length(vec2(dLat, dLon));
        float wavePhase = fract(dist * 0.075 - time * 0.55 + float(i) * 0.17);
        float ring = smoothstep(0.06, 0.0, abs(wavePhase - 0.5)) * exp(-dist * 0.085);
        pulse += ring;
        coreDot += smoothstep(3.0, 0.6, dist);
      }

      vec3 brass = vec3(0.831, 0.639, 0.349);
      vec3 bright = vec3(0.98, 0.88, 0.66);
      base += brass * clamp(pulse, 0.0, 1.4) * 0.68;
      base = mix(base, bright, clamp(coreDot, 0.0, 1.0) * 0.90);
      return vec4(base, clamp(pulse * 0.65 + coreDot * 0.85, 0.0, 1.0));
    }

    // 6: SPH-08 Deep Time (Matches redesigned sculpted 2K tectonic relief + turquoise shelf + polar ice!)
    if (layerId < 6.5) {
      vec3 seaCol = mix(vec3(0.028, 0.071, 0.102), vec3(0.14, 0.38, 0.44), coast * 0.92);
      float absLat = abs(lat) / 90.0;
      vec3 sage = vec3(0.32, 0.41, 0.31);
      vec3 redSand = vec3(0.74, 0.49, 0.35);
      vec3 travLow = vec3(0.68, 0.62, 0.53);
      vec3 travHi  = vec3(0.92, 0.89, 0.83);
      vec3 landCol = mix(travLow, travHi, smoothstep(0.06, 0.72, elev));
      float aArg = (absLat - 0.32) / 0.18;
      float hArg = absLat / 0.24;
      landCol = mix(landCol, redSand, exp(-(aArg * aArg)) * 0.55 * (1.0 - smoothstep(0.35, 0.72, elev)));
      landCol = mix(landCol, sage, exp(-(hArg * hArg)) * 0.58 * (1.0 - smoothstep(0.42, 0.78, elev)));
      landCol = mix(landCol, vec3(0.92, 0.94, 0.96), smoothstep(0.68, 0.86, absLat + elev * 0.14));
      float iso = smoothstep(0.925, 0.992, abs(sin(elev * 38.0)));
      landCol = mix(landCol, vec3(0.28, 0.22, 0.17), iso * 0.18);
      vec3 base = mix(seaCol, landCol, landMask);

      float eq = 1.0 - smoothstep(0.0, 0.48, abs(lat));
      base = mix(base, vec3(0.92, 0.85, 0.72), eq * 0.44);
      return vec4(base, 0.0);
    }

    // 7: SPH-09 Silent Skies (Sculpted ecological relief globe matching the 9-species Avian Observatory!)
    if (layerId < 7.5) {
      float absLat = abs(lat) / 90.0;
      vec3 seaCol = mix(vec3(0.039, 0.082, 0.125), vec3(0.075, 0.149, 0.220), coast * 0.85 + 0.18 * (1.0 - absLat));
      vec3 boreal = vec3(0.094, 0.165, 0.149);
      vec3 temperate = vec3(0.145, 0.212, 0.196);
      vec3 tropical = vec3(0.106, 0.200, 0.165);
      vec3 arid = vec3(0.235, 0.204, 0.169);
      vec3 alpine = vec3(0.561, 0.612, 0.651);
      float tArg = absLat / 0.24;
      vec3 landCol = mix(temperate, tropical, exp(-(tArg * tArg)) * 0.85);
      float bArg = (absLat - 0.66) / 0.18;
      landCol = mix(landCol, boreal, exp(-(bArg * bArg)) * 0.72);
      float dMask = sphHotspot(lat, lon, 23.0, 12.0, 11.0, 26.0)
                  + sphHotspot(lat, lon, 24.0, 48.0, 9.0, 12.0)
                  + sphHotspot(lat, lon, 41.0, 98.0, 8.0, 18.0);
      landCol = mix(landCol, arid, clamp(dMask, 0.0, 1.0) * 0.80 * (1.0 - smoothstep(0.32, 0.62, elev)));
      landCol = mix(landCol, alpine, smoothstep(0.36, 0.74, elev));
      landCol = mix(landCol, vec3(0.76, 0.80, 0.84), smoothstep(0.74, 0.90, absLat + elev * 0.12));
      vec3 base = mix(seaCol, landCol, landMask);
      base = mix(base, vec3(0.32, 0.44, 0.54), coast * 0.22);
      return vec4(base, 0.0);
    }

    // 8: SPH-10 Feldbücher Atlas (Prussian-slate ocean + archival parchment + expedition beacons)
    if (layerId < 8.5) {
      vec3 seaCol = mix(vec3(0.062, 0.115, 0.155), vec3(0.118, 0.215, 0.268), coast);
      vec3 parchmentLow = vec3(0.455, 0.405, 0.335);
      vec3 parchmentMid = vec3(0.715, 0.648, 0.535);
      vec3 parchmentHi  = vec3(0.935, 0.892, 0.805);
      vec3 landCol = mix(parchmentLow, parchmentMid, smoothstep(0.04, 0.34, elev));
      landCol = mix(landCol, parchmentHi, smoothstep(0.34, 0.78, elev));

      // Fine engraved cartographic isolines
      float iso = smoothstep(0.925, 0.992, abs(sin(elev * 36.0)));
      landCol = mix(landCol, vec3(0.32, 0.25, 0.18), iso * 0.22);

      vec3 base = mix(seaCol, landCol, landMask);

      // Subtle pulsing archival compass beacons for Namibia, Taiwan & Thailand
      vec2 books[3];
      books[0] = vec2(-22.56, 17.07);  // Namibia
      books[1] = vec2(23.70, 120.96);  // Taiwan
      books[2] = vec2(13.75, 100.50);  // Thailand
      float beaconGlow = 0.0;
      float beaconRing = 0.0;
      for (int i = 0; i < 3; i++) {
        float dLat = lat - books[i].x;
        float dLon = (mod(lon - books[i].y + 540.0, 360.0) - 180.0) * max(0.25, cos(books[i].x * 0.01745));
        float d = length(vec2(dLat, dLon));
        float rad = 3.5 + fract(time * 0.45 + float(i) * 0.33) * 14.0;
        beaconRing += smoothstep(1.2, 0.0, abs(d - rad)) * (1.0 - (rad - 3.5) / 14.0);
        beaconGlow += smoothstep(8.5, 0.0, d);
      }
      vec3 ochre = vec3(0.831, 0.639, 0.451); // #D4A373
      vec3 terra = vec3(0.820, 0.440, 0.285);
      base = mix(base, mix(ochre, terra, 0.4), clamp(beaconGlow * 0.35, 0.0, 0.55));
      base += mix(ochre, vec3(1.0, 0.92, 0.78), 0.45) * clamp(beaconRing, 0.0, 1.0) * 0.75;
      return vec4(base, clamp(beaconRing * 0.7 + beaconGlow * 0.25, 0.0, 1.0));
    }

    // 9: EXP-01 Expedition Kora (Luminous marine-teal ocean, coral lagoons & lush emerald islands!)
    vec3 deepSea = vec3(0.039, 0.184, 0.231);   // #0A2F3B
    vec3 shallow = vec3(0.090, 0.498, 0.545);   // #177F8B
    vec3 reefTeal = vec3(0.176, 0.831, 0.749);  // #2DD4BF
    float lagoon = coast * (0.65 + 0.35 * sphHotspot(lat, lon, -15.0, 148.0, 18.0, 22.0));
    vec3 seaCol = mix(deepSea, shallow, clamp(coast * 0.95 + 0.22 * sphHotspot(lat, lon, -14.5, 148.0, 22.0, 28.0), 0.0, 1.0));
    seaCol = mix(seaCol, reefTeal, clamp(lagoon * 0.52, 0.0, 0.60));

    // Sandy coastal rim -> lush volcanic emerald -> basalt ridges
    vec3 sand = vec3(0.835, 0.769, 0.612);
    vec3 jungle = vec3(0.165, 0.502, 0.298);
    vec3 highland = vec3(0.245, 0.310, 0.285);
    vec3 landCol = mix(sand, jungle, smoothstep(0.015, 0.12, elev));
    landCol = mix(landCol, highland, smoothstep(0.32, 0.76, elev));
    vec3 base = mix(seaCol, landCol, landMask);

    float reefPulse = sphHotspot(lat, lon, -16.5, 147.0, 8.0, 10.0)
                    + sphHotspot(lat, lon, -6.5, 128.0, 7.0, 9.0)
                    + sphHotspot(lat, lon, 36.5, 16.0, 6.0, 9.0)
                    + sphHotspot(lat, lon, 62.5, 4.5, 6.0, 8.0);
    float shimmer = 0.55 + 0.45 * sin(time * 2.2 + lat * 0.25);
    base += reefTeal * clamp(reefPulse, 0.0, 1.0) * (1.0 - landMask) * 0.22 * shimmer;
    return vec4(base, clamp(reefPulse * (1.0 - landMask) * 0.30, 0.0, 0.45));
  }

  void main() {
    vec3 Nbase = normalize(vNormalWorld);
    vec3 V = normalize(cameraPosition - vPosWorld);
    vec3 L = normalize(uSunDir);

    float lat = (vUv.y - 0.5) * 180.0;
    float lon = (vUv.x - 0.5) * 360.0;

    // Shared 2K Earth sampling
    vec3 earth = sphSampleEarth(uTopoTex, uWaterTex, vUv, uTexReady);
    float landMask = earth.x;
    float elev = earth.y;
    float coast = earth.z;

    // Shared high-detail normal, directional horizon shadow & cavity AO
    vec3 N = sphComputeReliefNormal(uTopoTex, uWaterTex, vUv, Nbase, vPosLocal, landMask, 34.0 * uTexFade, 0.0085 * uTexFade, uTexReady);
    float relShadow = sphComputeReliefShadow(uTopoTex, uWaterTex, vUv, Nbase, L, landMask, elev, 0.95 * uTexFade, uTexReady);
    float ao = sphComputeReliefAO(uTopoTex, vUv, landMask, coast, uTexReady);

    // Evaluate layer color & emissive boost (morph or split)
    vec4 res;
    if (uSplitEnabled > 0.5) {
      float sx = gl_FragCoord.x / max(uResolution.x, 1.0);
      vec4 cLeft = evalLayer(uLayerLeft, landMask, elev, coast, lat, lon, uTime);
      vec4 cRight = evalLayer(uLayerRight, landMask, elev, coast, lat, lon, uTime);
      res = mix(cLeft, cRight, step(uSplitX, sx));
    } else {
      vec4 cA = evalLayer(uLayerA, landMask, elev, coast, lat, lon, uTime);
      if (uMorph > 0.001 && uMorph < 0.999) {
        vec4 cB = evalLayer(uLayerB, landMask, elev, coast, lat, lon, uTime);
        res = mix(cA, cB, uMorph);
      } else if (uMorph >= 0.999) {
        res = evalLayer(uLayerB, landMask, elev, coast, lat, lon, uTime);
      } else {
        res = cA;
      }
    }

    vec3 albedo = res.rgb;
    float emissive = res.a;

    // Delicate 15° laboratory graticule + crisp coastline highlight
    float grat = sphGraticule(lat, lon);
    albedo = mix(albedo, vec3(0.92, 0.89, 0.84), grat * (1.0 - uNightFactor * 0.45));
    float shore = smoothstep(0.18, 0.48, landMask) * (1.0 - smoothstep(0.48, 0.82, landMask));
    albedo = mix(albedo, vec3(0.88, 0.86, 0.82), shore * mix(0.32, 0.18, uNightFactor));

    // Directional solar / studio lighting with real raking terrain shadows
    float ndotlGeom = dot(Nbase, L);
    float ndotlBump = max(dot(N, L), 0.0);
    float dayMask = smoothstep(-0.14, 0.16, ndotlGeom);
    float twilight = smoothstep(-0.22, 0.02, ndotlGeom) * (1.0 - smoothstep(0.02, 0.22, ndotlGeom));

    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), 46.0) * (1.0 - landMask) * dayMask * relShadow * 0.22;

    float nightFill = clamp(dot(N, normalize(V + vec3(0.28, 0.38, 0.15))), 0.0, 1.0);
    vec3 dayLit = albedo * (0.42 + 0.88 * ndotlBump * relShadow) * ao + vec3(0.92, 0.93, 0.94) * spec;
    vec3 nightLit = albedo * (0.34 + 0.26 * nightFill) * ao + vec3(0.015, 0.026, 0.044);

    vec3 termTint = vec3(0.84, 0.50, 0.26) * twilight * 0.20;
    vec3 lit = mix(nightLit, dayLit, dayMask * (1.0 - uNightFactor * 0.72)) + termTint;

    // Layer emissive signals (city lights, acoustic rings, tectonic magma, beacons) stay vibrant in shadow
    vec3 finalCol = lit + albedo * emissive * (0.45 + 0.55 * uNightFactor);

    // Subtle atmospheric Fresnel edge
    float fresnel = pow(1.0 - max(dot(Nbase, V), 0.0), 3.3);
    vec3 atmoCol = mix(vec3(0.26, 0.36, 0.48), vec3(0.74, 0.80, 0.82), dayMask * (1.0 - uNightFactor * 0.65));
    finalCol += atmoCol * fresnel * 0.32;

    gl_FragColor = vec4(finalCol, 1.0);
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
canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); });

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 120);
camera.position.set(0, 0.65, 3.25);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.068;
controls.enablePan = false;
controls.minDistance = 1.44;
controls.maxDistance = 5.4;
controls.rotateSpeed = 0.58;
controls.zoomSpeed = 0.72;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.22;

const GLOBE_RADIUS = 1.0;
const globeGeo = createReliefSphereGeometry(GLOBE_RADIUS, isCompact);
const initSun = computeSolarSubpoint(new Date());
const initSunVec = latLonToVec3(initSun.lat, initSun.lon, 1).normalize();

const uniforms = {
  uTopoTex: { value: null },
  uWaterTex: { value: null },
  uTexReady: { value: 0.0 },
  uTexFade: { value: 0.0 },
  uReliefScale: { value: 0.036 },
  uSunDir: { value: initSunVec.clone() },
  uTime: { value: 0.0 },
  uNightFactor: { value: 0.0 },
  uLayerA: { value: 0.0 },
  uLayerB: { value: 0.0 },
  uMorph: { value: 0.0 },
  uSplitEnabled: { value: 0.0 },
  uSplitX: { value: 0.5 },
  uLayerLeft: { value: 2.0 },
  uLayerRight: { value: 7.0 }, // Default split: Euro-Rail vs Silent Skies
  uResolution: { value: new THREE.Vector2(window.innerWidth * renderer.getPixelRatio(), window.innerHeight * renderer.getPixelRatio()) }
};

const globeMat = new THREE.ShaderMaterial({
  vertexShader: GLOBE_VERT,
  fragmentShader: GLOBE_FRAG,
  uniforms
});
const globeMesh = new THREE.Mesh(globeGeo, globeMat);
scene.add(globeMesh);

// Shared atmospheric Fresnel halo & reactive starfield
const atmoMesh = createAtmosphereMesh(GLOBE_RADIUS, {
  scale: 1.044,
  dayColor: LAYERS[0].atmoDay,
  nightColor: LAYERS[0].atmoNight,
  intensity: 0.44,
  sunDir: initSunVec
});
scene.add(atmoMesh);

const starfield = createStarfield({
  count: isCompact ? 1800 : 3200,
  radiusMin: 26,
  radiusMax: 64,
  brightness: LAYERS[0].stars
});
scene.add(starfield);

// 3D Coordinate Anchor Marker ("Mein Punkt auf der Erde")
const anchorGroup = new THREE.Group();
anchorGroup.visible = false;
const pinRing = new THREE.Mesh(
  new THREE.RingGeometry(0.017, 0.023, 32),
  new THREE.MeshBasicMaterial({ color: 0x5EEAD4, side: THREE.DoubleSide, transparent: true, opacity: 0.92 })
);
const pinDot = new THREE.Mesh(
  new THREE.SphereGeometry(0.009, 14, 14),
  new THREE.MeshBasicMaterial({ color: 0xE8E3DA })
);
const pinStem = new THREE.Line(
  new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, 0.068)]),
  new THREE.LineBasicMaterial({ color: 0x5EEAD4, transparent: true, opacity: 0.80 })
);
anchorGroup.add(pinRing, pinDot, pinStem);
scene.add(anchorGroup);

function updateAnchorVisual(anchor) {
  if (!anchor || !Number.isFinite(anchor.lat) || !Number.isFinite(anchor.lon)) {
    anchorGroup.visible = false;
    return;
  }
  const pos = latLonToVec3(anchor.lat, anchor.lon, GLOBE_RADIUS * 1.02);
  anchorGroup.position.copy(pos);
  anchorGroup.lookAt(pos.clone().multiplyScalar(2.0));
  anchorGroup.visible = true;
}

/* ============================================================================
 * 4B. 9 SIGNATURE 3D PREVIEW OVERLAYS (1:1 Visual Parity with Sub-Websites)
 * ============================================================================ */
const previewOverlayRoot = new THREE.Group();
scene.add(previewOverlayRoot);
const overlayGroups = [];
const overlayUpdaters = [];
const overlayPixelRatioUniforms = [];

function registerOverlayGroup(idx) {
  const grp = new THREE.Group();
  grp.userData.mats = [];
  grp.userData.uniforms = [];
  grp.visible = idx === 0;
  previewOverlayRoot.add(grp);
  overlayGroups[idx] = grp;
  return grp;
}

function trackOpacity(grp, mat, baseOpacity = 1.0) {
  mat.userData._baseOpacity = baseOpacity;
  mat.transparent = true;
  grp.userData.mats.push(mat);
  return mat;
}

function setOverlayAlpha(idx, alpha) {
  const grp = overlayGroups[idx];
  if (!grp) return;
  const vis = alpha > 0.015;
  grp.visible = vis;
  if (!vis) return;
  for (const m of grp.userData.mats) {
    m.opacity = (m.userData._baseOpacity !== undefined ? m.userData._baseOpacity : 1.0) * alpha;
  }
  for (const u of grp.userData.uniforms) {
    u.value = alpha;
  }
}

function buildAllPreviewOverlays() {
  // Helper: tangent ring at lat/lon
  const addTangentRing = (grp, lat, lon, r, rIn, rOut, colorHex, op = 0.72) => {
    const pos = latLonToVec3(lat, lon, r);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), pos.clone().normalize());
    const mat = trackOpacity(grp, new THREE.MeshBasicMaterial({ color: colorHex, side: THREE.DoubleSide, depthWrite: false }), op);
    const m = new THREE.Mesh(new THREE.RingGeometry(rIn, rOut, 28), mat);
    m.position.copy(pos); m.quaternion.copy(q);
    grp.add(m);
    return m;
  };

  // --- OVERLAY 0: RELIEF (Precision cerulean 3D crop frame over Alps) ---
  {
    const g = registerOverlayGroup(0);
    const lat0 = 42.5, lat1 = 49.5, lon0 = 5.0, lon1 = 15.5, r = 1.045;
    const pts = [];
    for (let i = 0; i <= 10; i++) pts.push(latLonToVec3(lat0, lon0 + (lon1 - lon0) * (i / 10), r));
    for (let i = 0; i <= 10; i++) pts.push(latLonToVec3(lat0 + (lat1 - lat0) * (i / 10), lon1, r));
    for (let i = 0; i <= 10; i++) pts.push(latLonToVec3(lat1, lon1 - (lon1 - lon0) * (i / 10), r));
    for (let i = 0; i <= 10; i++) pts.push(latLonToVec3(lat1 - (lat1 - lat0) * (i / 10), lon0, r));
    const mat = trackOpacity(g, new THREE.LineBasicMaterial({ color: 0x3898C8 }), 0.85);
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat));
  }

  // --- OVERLAY 1: DUALITY / BIOS (Translucent outer 3D emerald/coral bio-veil shell) ---
  {
    const g = registerOverlayGroup(1);
    const uAlpha = { value: 0.0 };
    g.userData.uniforms.push(uAlpha);
    const mat = new THREE.ShaderMaterial({
      uniforms: { uAlpha },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `varying vec2 vUv; varying vec3 vNormalWorld; varying vec3 vPosWorld; void main() { vUv = uv; vec4 wp = modelMatrix * vec4(position, 1.0); vPosWorld = wp.xyz; vNormalWorld = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * wp; }`,
      fragmentShader: /* glsl */ `
        precision highp float;
        uniform float uAlpha;
        varying vec2 vUv; varying vec3 vNormalWorld; varying vec3 vPosWorld;
        ${SPHERIUM_GLSL.NOISE_CHUNK}
        void main() {
          float lat = (vUv.y - 0.5) * 180.0;
          float lon = (vUv.x - 0.5) * 360.0;
          float bio = sphHotspot(lat, lon, -4.0, -64.0, 14.0, 18.0)
                    + sphHotspot(lat, lon, -2.0, 116.0, 12.0, 18.0)
                    + sphHotspot(lat, lon, -19.0, 46.7, 9.0, 8.0)
                    + sphHotspot(lat, lon, -1.0, 21.0, 10.0, 13.0)
                    + sphHotspot(lat, lon, 11.0, -84.0, 8.0, 10.0);
          float end = sphHotspot(lat, lon, -19.0, 46.7, 7.0, 6.0)
                    + sphHotspot(lat, lon, -2.5, 118.0, 7.0, 12.0)
                    + sphHotspot(lat, lon, -6.0, -72.0, 8.0, 7.0);
          float rim = pow(1.0 - max(dot(normalize(vNormalWorld), normalize(cameraPosition - vPosWorld)), 0.0), 2.4);
          vec3 col = mix(vec3(0.18, 0.88, 0.64), vec3(0.95, 0.38, 0.30), clamp(end * 0.9, 0.0, 1.0));
          float a = clamp(bio * 0.22 + end * 0.16, 0.0, 0.42) * (0.45 + rim * 0.95) * uAlpha;
          if (a < 0.01) discard;
          gl_FragColor = vec4(col, a);
        }
      `
    });
    g.add(new THREE.Mesh(new THREE.SphereGeometry(1.032, 64, 32), mat));
  }

  // --- OVERLAY 2: EURO-RAIL (3D burnt-copper & steel-blue rail corridors + animated train pulses) ---
  {
    const g = registerOverlayGroup(2);
    const trunkCoords = [
      [[51.5,-0.1],[48.8,2.3],[47.4,8.5],[45.5,9.2],[41.9,12.5]], // London-Paris-Zurich-Milan-Rome
      [[48.8,2.3],[50.8,4.3],[52.5,13.4],[52.2,21.0]],             // Paris-Brussels-Berlin-Warsaw
      [[48.1,11.6],[48.2,16.4],[47.5,19.0],[44.4,26.1]],           // Munich-Vienna-Budapest-Bucharest
      [[40.4,-3.7],[41.4,2.2],[45.8,4.8],[48.8,2.3]],              // Madrid-Barcelona-Lyon-Paris
      [[35.7,139.7],[34.7,135.5],[33.6,130.4]],                    // Tokyo-Osaka-Fukuoka
      [[39.9,116.4],[31.2,121.5],[23.1,113.3]],                    // Beijing-Shanghai-Guangzhou
      [[28.6,77.2],[19.1,72.9],[13.1,80.3],[22.6,88.4]],           // Delhi-Mumbai-Chennai-Kolkata
      [[42.4,-71.1],[40.7,-74.0],[38.9,-77.0],[41.9,-87.6]]        // Boston-NYC-DC-Chicago
    ];
    const regionalCoords = [
      [[47.4,8.5],[48.1,11.6],[50.1,8.7],[53.6,10.0],[55.7,12.6]], // Zurich-Munich-Frankfurt-Hamburg-Copenhagen
      [[45.5,9.2],[45.4,12.3],[46.0,14.5],[48.2,16.4]],            // Milan-Venice-Ljubljana-Vienna
      [[50.8,4.3],[52.4,4.9],[53.6,10.0]],                         // Brussels-Amsterdam-Hamburg
      [[51.5,-0.1],[53.5,-2.2],[55.9,-3.2]]                        // London-Manchester-Edinburgh
    ];
    const copperMat = trackOpacity(g, new THREE.LineBasicMaterial({ color: 0xC84B31 }), 0.96);
    const steelMat  = trackOpacity(g, new THREE.LineBasicMaterial({ color: 0x2A6294 }), 0.85);
    const pulseCurves = [];
    trunkCoords.forEach((seg, idx) => {
      for (let i = 0; i < seg.length - 1; i++) {
        g.add(new THREE.Line(createElevatedArc(seg[i][0], seg[i][1], seg[i + 1][0], seg[i + 1][1], 1.015, 0.012, 18), copperMat));
      }
      if (idx === 0 || idx === 1 || idx === 4) {
        const pts = seg.map(([la, lo]) => latLonToVec3(la, lo, 1.022));
        pulseCurves.push(new THREE.CatmullRomCurve3(pts));
      }
    });
    regionalCoords.forEach((seg) => {
      for (let i = 0; i < seg.length - 1; i++) {
        g.add(new THREE.Line(createElevatedArc(seg[i][0], seg[i][1], seg[i + 1][0], seg[i + 1][1], 1.014, 0.008, 14), steelMat));
      }
    });
    const trainDotMat = trackOpacity(g, new THREE.MeshBasicMaterial({ color: 0xFFE3C2 }), 0.98);
    const trainDots = pulseCurves.map((c) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 10), trainDotMat);
      g.add(m);
      return { mesh: m, curve: c };
    });
    overlayUpdaters.push((t) => {
      if (!g.visible) return;
      trainDots.forEach((d, i) => {
        const u = (t * 0.14 + i * 0.33) % 1;
        d.mesh.position.copy(d.curve.getPointAt(u));
      });
    });
  }

  // --- OVERLAY 3: OCEAN (Exact 5 closed 3D gyre current loops + 15 cyan drift beads + 8 beacons) ---
  {
    const g = registerOverlayGroup(3);
    const GYRES = [
      [[142,34],[175,40],[-145,38],[-125,28],[-145,16],[165,14],[136,22],[142,34]],
      [[-76,26],[-62,38],[-32,42],[-18,28],[-38,16],[-66,18],[-76,26]],
      [[-78,-14],[-115,-12],[-155,-24],[-135,-38],[-90,-38],[-74,-24],[-78,-14]],
      [[48,-16],[76,-12],[108,-18],[102,-34],[62,-36],[42,-26],[48,-16]],
      [[-36,-10],[-14,-14],[-6,-30],[-28,-38],[-48,-28],[-36,-10]]
    ];
    const lineMat = trackOpacity(g, new THREE.LineBasicMaterial({ color: 0x38BDF8 }), 0.56);
    const dotMat = trackOpacity(g, new THREE.MeshBasicMaterial({ color: 0x67E8F9 }), 0.96);
    const dots = [];
    GYRES.forEach((pts, idx) => {
      const curve = new THREE.CatmullRomCurve3(pts.map(([lo, la]) => latLonToVec3(la, lo, 1.016)), true);
      g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(72)), lineMat));
      for (let k = 0; k < 3; k++) {
        const m = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 8), dotMat);
        g.add(m);
        dots.push({ mesh: m, curve, off: (idx * 0.17 + k / 3) % 1 });
      }
    });
    const bMat = trackOpacity(g, new THREE.MeshBasicMaterial({ color: 0x22D3EE }), 0.92);
    [[32,-142],[30,-45],[-26,76],[-27,-108],[-28,-20],[36.5,18],[56,5],[16,114]].forEach(([la, lo]) => {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 10), bMat);
      b.position.copy(latLonToVec3(la, lo, 1.022));
      g.add(b);
    });
    overlayUpdaters.push((t) => {
      if (!g.visible) return;
      for (const d of dots) d.mesh.position.copy(d.curve.getPointAt((t * 0.06 + d.off) % 1));
    });
  }

  // --- OVERLAY 4: NEXUS (ICONIC 3D BIOSPHERE WEB: 26 hubs, ~115 Bezier arcs, GPU energy pulses, rings & species halos!) ---
  {
    const g = registerOverlayGroup(4);
    const HUBS = [
      [-3.5,-62.0],[44.5,-110.5],[-2.3,34.8],[46.8,10.2],[-18.2,147.7],[53.5,108.0],
      [-0.7,-90.5],[1.5,114.0],[-1.0,21.0],[-19.0,46.7],[77.5,15.0],[-4.0,128.0],
      [28.0,86.0],[-46.0,-71.0],[23.0,12.0],[53.5,7.0],[-17.5,-56.5],[-3.0,36.0],
      [58.0,-168.0],[38.5,-28.0],[20.8,-156.3],[22.0,38.0],[-23.5,-68.5],[-42.0,146.5],
      [38.0,136.0],[22.0,89.0]
    ];
    const WEB_LINKS = [];
    // Deterministic rich ecological graph (Food Web Amber, Symbiosis Emerald, Migration Lime)
    for (let i = 0; i < HUBS.length; i++) {
      for (let j = i + 1; j < HUBS.length; j++) {
        const dLat = HUBS[i][0] - HUBS[j][0];
        let dLon = Math.abs(HUBS[i][1] - HUBS[j][1]);
        if (dLon > 180) dLon = 360 - dLon;
        const d = Math.hypot(dLat, dLon);
        const h = ((i * 73 + j * 31) % 100);
        if ((d < 48 && h < 68) || (d < 92 && h < 22) || (d >= 92 && d < 145 && h < 9)) {
          const kind = (i + j) % 3; // 0: foodweb amber, 1: symbiosis emerald, 2: migration lime
          WEB_LINKS.push({ a: HUBS[i], b: HUBS[j], kind, seed: ((i * 19 + j * 41) % 100) / 100 });
        }
      }
    }

    const PAL = [new THREE.Color(0xFBBF24), new THREE.Color(0x34D399), new THREE.Color(0xB8E946)];
    const SEGS = 16;
    const arcPos = new Float32Array(WEB_LINKS.length * SEGS * 2 * 3);
    const arcCol = new Float32Array(WEB_LINKS.length * SEGS * 2 * 3);
    const pStart = new Float32Array(WEB_LINKS.length * 3);
    const pCtrl  = new Float32Array(WEB_LINKS.length * 3);
    const pEnd   = new Float32Array(WEB_LINKS.length * 3);
    const pCol   = new Float32Array(WEB_LINKS.length * 3);
    const pSeed  = new Float32Array(WEB_LINKS.length);

    let ai = 0;
    const R = 1.015;
    WEB_LINKS.forEach((lk, li) => {
      const p0 = latLonToVec3(lk.a[0], lk.a[1], R);
      const p2 = latLonToVec3(lk.b[0], lk.b[1], R);
      const dist = p0.distanceTo(p2);
      const mid = p0.clone().add(p2).multiplyScalar(0.5).normalize().multiplyScalar(R + 0.08 + Math.min(dist * 0.24, 0.36));
      const c = PAL[lk.kind];

      pStart[li * 3] = p0.x; pStart[li * 3 + 1] = p0.y; pStart[li * 3 + 2] = p0.z;
      pCtrl[li * 3]  = mid.x; pCtrl[li * 3 + 1] = mid.y; pCtrl[li * 3 + 2] = mid.z;
      pEnd[li * 3]   = p2.x; pEnd[li * 3 + 1] = p2.y; pEnd[li * 3 + 2] = p2.z;
      pCol[li * 3]   = c.r; pCol[li * 3 + 1] = c.g; pCol[li * 3 + 2] = c.b;
      pSeed[li] = lk.seed;

      let prev = p0;
      for (let s = 1; s <= SEGS; s++) {
        const u = s / SEGS, inv = 1 - u;
        const cur = new THREE.Vector3(
          inv * inv * p0.x + 2 * inv * u * mid.x + u * u * p2.x,
          inv * inv * p0.y + 2 * inv * u * mid.y + u * u * p2.y,
          inv * inv * p0.z + 2 * inv * u * mid.z + u * u * p2.z
        );
        arcPos[ai * 3] = prev.x; arcPos[ai * 3 + 1] = prev.y; arcPos[ai * 3 + 2] = prev.z;
        arcPos[ai * 3 + 3] = cur.x; arcPos[ai * 3 + 4] = cur.y; arcPos[ai * 3 + 5] = cur.z;
        arcCol[ai * 3] = c.r; arcCol[ai * 3 + 1] = c.g; arcCol[ai * 3 + 2] = c.b;
        arcCol[ai * 3 + 3] = c.r; arcCol[ai * 3 + 4] = c.g; arcCol[ai * 3 + 5] = c.b;
        ai += 2;
        prev = cur;
      }
    });

    const arcGeo = new THREE.BufferGeometry();
    arcGeo.setAttribute('position', new THREE.BufferAttribute(arcPos, 3));
    arcGeo.setAttribute('color', new THREE.BufferAttribute(arcCol, 3));
    const arcMat = trackOpacity(g, new THREE.LineBasicMaterial({
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    }), 0.62);
    g.add(new THREE.LineSegments(arcGeo, arcMat));

    // GPU-driven animated luminous energy-pulse particles streaming along every Bezier arc
    const uAlpha = { value: 0.0 };
    const uPr = { value: Math.min(window.devicePixelRatio || 1, 2) };
    g.userData.uniforms.push(uAlpha);
    overlayPixelRatioUniforms.push(uPr);

    const pulseGeo = new THREE.BufferGeometry();
    pulseGeo.setAttribute('position', new THREE.BufferAttribute(pStart, 3));
    pulseGeo.setAttribute('aCtrl', new THREE.BufferAttribute(pCtrl, 3));
    pulseGeo.setAttribute('aEnd', new THREE.BufferAttribute(pEnd, 3));
    pulseGeo.setAttribute('aColor', new THREE.BufferAttribute(pCol, 3));
    pulseGeo.setAttribute('aSeed', new THREE.BufferAttribute(pSeed, 1));
    const pulseMat = new THREE.ShaderMaterial({
      uniforms: { uTime: uniforms.uTime, uAlpha, uPixelRatio: uPr },
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        attribute vec3 aCtrl; attribute vec3 aEnd; attribute vec3 aColor; attribute float aSeed;
        uniform float uTime; uniform float uPixelRatio;
        varying vec3 vColor;
        void main() {
          vColor = aColor;
          float t = fract(uTime * (0.24 + aSeed * 0.14) + aSeed);
          float inv = 1.0 - t;
          vec3 p = inv * inv * position + 2.0 * inv * t * aCtrl + t * t * aEnd;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = (6.0 + 3.0 * sin(t * 3.14159)) * uPixelRatio;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `uniform float uAlpha; varying vec3 vColor; void main() { float d = length(gl_PointCoord - vec2(0.5)) * 2.0; if (d > 1.0) discard; float glow = exp(-d * d * 4.5); gl_FragColor = vec4(mix(vColor, vec3(1.0), glow * 0.45), glow * uAlpha); }`
    });
    g.add(new THREE.Points(pulseGeo, pulseMat));

    // 26 pulsing habitat rings + 150 bioluminescent species halo points
    const hubRings = HUBS.map(([la, lo], i) => addTangentRing(g, la, lo, 1.022, 0.022, 0.031, i % 2 === 0 ? 0x34D399 : 0xB8E946, 0.72));
    const sCount = 156;
    const sPos = new Float32Array(sCount * 3);
    const sCol = new Float32Array(sCount * 3);
    let sd = 1337;
    const sr = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
    for (let i = 0; i < sCount; i++) {
      const h = HUBS[i % HUBS.length];
      const v = latLonToVec3(h[0] + (sr() - 0.5) * 14, h[1] + (sr() - 0.5) * 16, 1.025 + sr() * 0.02);
      sPos[i * 3] = v.x; sPos[i * 3 + 1] = v.y; sPos[i * 3 + 2] = v.z;
      const c = PAL[i % 3];
      sCol[i * 3] = c.r; sCol[i * 3 + 1] = c.g; sCol[i * 3 + 2] = c.b;
    }
    const spGeo = new THREE.BufferGeometry();
    spGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
    spGeo.setAttribute('color', new THREE.BufferAttribute(sCol, 3));
    g.add(new THREE.Points(spGeo, trackOpacity(g, new THREE.PointsMaterial({
      size: 0.026, vertexColors: true, blending: THREE.AdditiveBlending, depthWrite: false
    }), 0.82)));

    overlayUpdaters.push((t) => {
      if (!g.visible) return;
      for (let i = 0; i < hubRings.length; i++) {
        const sc = 0.92 + 0.16 * Math.sin(t * 2.2 + i * 0.7);
        hubRings[i].scale.set(sc, sc, 1);
      }
    });
  }

  // --- OVERLAY 5: ACOUSTIC EARTH (36 stations color-coded across 7 acoustic families + elevated arcs!) ---
  {
    const g = registerOverlayGroup(5);
    const STNS = [
      // deepsea #38BDF8
      [11.37,142.59,0x38BDF8],[78.96,11.93,0x38BDF8],[36.75,-122.05,0x38BDF8],[26.14,-44.83,0x38BDF8],[-18.28,147.70,0x38BDF8],[62.80,-25.10,0x38BDF8],
      // ice #93C5FD
      [79.70,24.00,0x93C5FD],[-75.10,123.35,0x93C5FD],[-50.50,-73.05,0x93C5FD],[69.20,-51.10,0x93C5FD],[27.99,86.85,0x93C5FD],
      // forest #34D399
      [3.50,97.50,0x34D399],[24.50,121.54,0x34D399],[-0.68,-76.40,0x34D399],[2.93,16.25,0x34D399],[47.86,-123.93,0x34D399],[52.73,23.86,0x34D399],
      // arid #EAB308
      [-24.73,15.29,0xEAB308],[-23.02,-67.75,0xEAB308],[31.15,-3.97,0xEAB308],[44.14,103.71,0xEAB308],[-25.34,131.04,0xEAB308],
      // wetland #2DD4BF
      [-19.28,22.86,0x2DD4BF],[25.32,-80.93,0x2DD4BF],[21.95,89.18,0x2DD4BF],[-17.65,-56.92,0x2DD4BF],[53.55,108.16,0x2DD4BF],
      // geophony #F97316
      [19.41,-155.29,0xF97316],[64.31,-20.30,0xF97316],[14.24,40.30,0xF97316],[-25.69,-54.44,0xF97316],
      // transit #D4A359
      [47.00,11.51,0xD4A359],[53.87,8.70,0xD4A359],[35.17,138.68,0xD4A359],[41.12,29.07,0xD4A359],[51.51,-0.13,0xD4A359]
    ];
    const matCache = new Map();
    const arcCache = new Map();
    const pinGeo = new THREE.SphereGeometry(0.013, 8, 8);
    const byColor = new Map();
    STNS.forEach(([la, lo, hex]) => {
      if (!matCache.has(hex)) matCache.set(hex, trackOpacity(g, new THREE.MeshBasicMaterial({ color: hex }), 0.95));
      if (!arcCache.has(hex)) arcCache.set(hex, trackOpacity(g, new THREE.LineBasicMaterial({ color: hex, blending: THREE.AdditiveBlending, depthWrite: false }), 0.34));
      const m = new THREE.Mesh(pinGeo, matCache.get(hex));
      m.position.copy(latLonToVec3(la, lo, 1.028));
      g.add(m);
      addTangentRing(g, la, lo, 1.020, 0.018, 0.025, hex, 0.56);
      if (!byColor.has(hex)) byColor.set(hex, []);
      byColor.get(hex).push([la, lo]);
    });
    byColor.forEach((pts, hex) => {
      const aMat = arcCache.get(hex);
      for (let i = 0; i < pts.length - 1; i++) {
        g.add(new THREE.Line(createElevatedArc(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 1.018, 0.12, 24), aMat));
      }
    });
  }

  // --- OVERLAY 6: DEEP TIME (Glowing magma tectonic ridge/subduction TubeGeometry ribbons + paleo-equator) ---
  {
    const g = registerOverlayGroup(6);
    const RIDGES = [
      [[75,-5],[64,-22],[45,-28],[25,-45],[5,-32],[-15,-14],[-40,-16],[-55,-10]],
      [[58,-155],[40,-130],[15,-105],[-10,-82],[-35,-75],[-56,-72]],
      [[54,162],[38,144],[24,126],[10,128],[-8,148],[-32,178]],
      [[36,-6],[42,12],[38,28],[34,48],[30,74],[26,94],[6,102],[-8,118]]
    ];
    const uAlpha = { value: 0.0 };
    g.userData.uniforms.push(uAlpha);
    RIDGES.forEach((coords, idx) => {
      const pts = new THREE.CatmullRomCurve3(coords.map(([la, lo]) => latLonToVec3(la, lo, 1.022))).getPoints(48).map(v => v.normalize().multiplyScalar(1.022));
      const mat = new THREE.ShaderMaterial({
        uniforms: { uTime: uniforms.uTime, uAlpha, uPhase: { value: idx * 1.3 } },
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `uniform float uTime; uniform float uAlpha; uniform float uPhase; varying vec2 vUv; void main() { float f = 0.65 + 0.35 * sin(vUv.x * 24.0 - uTime * 2.4 + uPhase); gl_FragColor = vec4(mix(vec3(0.784,0.427,0.318), vec3(0.957,0.635,0.380), f), uAlpha * 0.85 * f); }`
      });
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.0046, 6, false), mat));
    });
    const eqPts = [];
    for (let i = 0; i <= 128; i++) { const a = (i / 128) * Math.PI * 2; eqPts.push(new THREE.Vector3(Math.cos(a) * 1.018, 0, Math.sin(a) * 1.018)); }
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(eqPts), trackOpacity(g, new THREE.LineBasicMaterial({ color: 0xE0C9A6 }), 0.50)));
  }

  // --- OVERLAY 7: SILENT SKIES (Multi-color avian migration corridors + bottleneck beacons!) ---
  {
    const g = registerOverlayGroup(7);
    const CORRIDORS = [
      { col: 0x5ED4E8, pts: [[70,-22],[48,-24],[12,-28],[-28,-22],[-65,-12],[-71,-26]] }, // Arctic Tern
      { col: 0x4CE0B3, pts: [[61,-163],[29,-172],[-6,178],[-37,174]] },                   // Bar-tailed Godwit
      { col: 0xF2E5C6, pts: [[52,16],[41.1,29],[24,33],[2,35],[-26,25]] },                // White Stork East
      { col: 0xF2E5C6, pts: [[50,7],[41,-1],[36,-5.6],[22,-11],[14,-15]] },               // White Stork West
      { col: 0xA5D8FF, pts: [[47,100],[36,95],[29.5,87.5],[25.5,84.5]] },                 // Bar-headed Goose
      { col: 0xF49D52, pts: [[47,126],[26.1,94.4],[12,62],[-6,41],[-27,27]] },            // Amur Falcon
      { col: 0xF472B6, pts: [[42,-78],[30,-89],[21,-89.5],[14,-88]] },                    // Ruby-throated Hummingbird
      { col: 0xA3E635, pts: [[50,10],[43,1],[34,-5]] }                                    // Blackcap
    ];
    const uAlpha = { value: 0.0 };
    g.userData.uniforms.push(uAlpha);
    CORRIDORS.forEach((c, idx) => {
      const vecs = c.pts.map(([la, lo]) => latLonToVec3(la, lo, 1.022));
      const curve = new THREE.CatmullRomCurve3(vecs.map((v, i) => v.clone().normalize().multiplyScalar(1.022 + Math.sin((i / (vecs.length - 1)) * Math.PI) * 0.045)));
      const mat = new THREE.ShaderMaterial({
        uniforms: { uTime: uniforms.uTime, uAlpha, uCol: { value: new THREE.Color(c.col) }, uPhase: { value: idx * 0.7 } },
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `uniform float uTime; uniform float uAlpha; uniform vec3 uCol; uniform float uPhase; varying vec2 vUv; void main() { float w = fract(vUv.x * 4.0 - uTime * 0.42 + uPhase); float p = smoothstep(0.0, 0.14, w) * smoothstep(0.85, 0.18, w); gl_FragColor = vec4(mix(uCol, vec3(1.0), p * 0.3), uAlpha * (0.42 + 0.58 * p)); }`
      });
      g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 44, 0.0048, 6, false), mat));
    });
    const beaconMat = trackOpacity(g, new THREE.MeshBasicMaterial({ color: 0xE89B3C }), 0.94);
    const beaconGeo = new THREE.OctahedronGeometry(0.017, 0);
    [[36,-5.6],[41.1,29],[26.1,94.4],[35,123],[21,-89.6],[38.9,-74.9],[-0.7,36.4],[53.6,7.8],[28,86.9],[-67.5,-24]].forEach(([la, lo]) => {
      const m = new THREE.Mesh(beaconGeo, beaconMat);
      m.position.copy(latLonToVec3(la, lo, 1.028));
      g.add(m);
    });
  }

  // --- OVERLAY 8: FELDBÜCHER (3 archival expedition beacons + 3 elevated ochre great-circle arcs) ---
  {
    const g = registerOverlayGroup(8);
    const BOOKS = [
      { lat: -22.56, lon: 17.07, col: 0xC86D51 },
      { lat: 23.70, lon: 120.96, col: 0x2E8B6E },
      { lat: 13.75, lon: 100.50, col: 0xB88A32 }
    ];
    const arcMat = trackOpacity(g, new THREE.LineBasicMaterial({ color: 0xD4A373 }), 0.65);
    [[0,2],[2,1],[0,1]].forEach(([a, b], i) => {
      g.add(new THREE.Line(createElevatedArc(BOOKS[a].lat, BOOKS[a].lon, BOOKS[b].lat, BOOKS[b].lon, 1.020, i === 2 ? 0.30 : 0.20, 44), arcMat));
    });
    const stemGeo = new THREE.CylinderGeometry(0.004, 0.003, 0.09, 8);
    BOOKS.forEach((b) => {
      const grp = new THREE.Group();
      const pos = latLonToVec3(b.lat, b.lon, 1.018);
      grp.position.copy(pos);
      grp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), pos.clone().normalize());
      const mat = trackOpacity(g, new THREE.MeshBasicMaterial({ color: b.col }), 0.96);
      const stem = new THREE.Mesh(stemGeo, mat); stem.position.y = 0.045; grp.add(stem);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.024, 14, 14), mat); head.position.y = 0.095; grp.add(head);
      g.add(grp);
      addTangentRing(g, b.lat, b.lon, 1.022, 0.032, 0.044, b.col, 0.72);
    });
  }

  // --- OVERLAY 9: EXPEDITION KORA (Coral lagoon rings, glowing expedition loop & animated MS Kora beacon!) ---
  {
    const g = registerOverlayGroup(9);
    const ZONES = [
      [-16.5, 147.0], // Coral Sea Reefs
      [-6.5, 128.0],  // Banda Sea / Coral Triangle
      [2.5, 134.0],   // Western Pacific
      [-23.5, 166.0]  // New Caledonia Lagoon
    ];
    const koraLoopPts = [
      [-16.5, 147.0], [-12.0, 140.5], [-6.5, 128.0], [2.5, 134.0],
      [1.5, 149.0], [-9.0, 160.0], [-23.5, 166.0], [-24.0, 154.0], [-16.5, 147.0]
    ];
    const loopCurve = new THREE.CatmullRomCurve3(koraLoopPts.map(([la, lo]) => latLonToVec3(la, lo, 1.021)), true);
    const loopMat = trackOpacity(g, new THREE.LineBasicMaterial({ color: 0x2DD4BF, blending: THREE.AdditiveBlending, depthWrite: false }), 0.78);
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(loopCurve.getPoints(96)), loopMat));

    const rings = ZONES.map(([la, lo]) => addTangentRing(g, la, lo, 1.022, 0.026, 0.038, 0x2DD4BF, 0.85));
    const reefPinMat = trackOpacity(g, new THREE.MeshBasicMaterial({ color: 0x99F6E4 }), 0.94);
    ZONES.forEach(([la, lo]) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 10), reefPinMat);
      m.position.copy(latLonToVec3(la, lo, 1.026));
      g.add(m);
    });

    // Animated MS Kora vessel beacon cruising the expedition loop
    const shipMat = trackOpacity(g, new THREE.MeshBasicMaterial({ color: 0xFFF7ED }), 1.0);
    const shipHaloMat = trackOpacity(g, new THREE.MeshBasicMaterial({ color: 0x2DD4BF, blending: THREE.AdditiveBlending, depthWrite: false }), 0.72);
    const ship = new THREE.Mesh(new THREE.OctahedronGeometry(0.022, 0), shipMat);
    const shipHalo = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 12), shipHaloMat);
    g.add(ship);
    g.add(shipHalo);

    overlayUpdaters.push((t) => {
      if (!g.visible) return;
      const p = loopCurve.getPointAt((t * 0.045) % 1);
      ship.position.copy(p);
      ship.rotation.y = t * 1.4;
      shipHalo.position.copy(p);
      const pulse = 0.92 + 0.18 * Math.sin(t * 2.6);
      rings.forEach((r, i) => {
        const s = 0.9 + 0.22 * Math.sin(t * 2.1 + i * 1.1);
        r.scale.set(s, s, 1);
      });
      shipHalo.scale.setScalar(pulse);
    });
  }
}

buildAllPreviewOverlays();

// Load unified 2K Earth relief rasters asynchronously (never blocks first frame)
let texFadeActive = false;
loadEarthRasters('./rail/assets/').then(({ topoTex, waterTex }) => {
  uniforms.uTopoTex.value = topoTex;
  uniforms.uWaterTex.value = waterTex;
  uniforms.uTexReady.value = 1.0;
  texFadeActive = true;
}).catch(() => {});

/* ============================================================================
 * 5. CAMERA FLIGHT, LAYER MORPHING, LIGHTING MODE & INTERACTION
 * ============================================================================ */
let activeLayerIdx = 0;
let morphFrom = 0;
let morphTo = 0;
let morphProgress = 1;
let targetNightFactor = 0;
let targetStars = LAYERS[0].stars;
const targetAtmoDay = new THREE.Color(LAYERS[0].atmoDay);
const targetAtmoNight = new THREE.Color(LAYERS[0].atmoNight);

let lightMode = 'studio'; // 'studio' (dramatic raking relief!) | 'sun' (live NOAA solar terminator)
let liveSunVec = initSunVec.clone();

let splitEnabled = false;
let splitX = 0.5;
let splitLeftIdx = 2;
let splitRightIdx = 7;

let flyAnim = null;
let currentViewCoord = { lat: 34.0, lon: 14.0 };
let hoverCoord = null;

function orientCameraTo(lat, lon, dist = 3.15, durationMs = 680, onDone = null) {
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
  targetNightFactor = layer.nightFactor || 0;
  targetStars = layer.stars !== undefined ? layer.stars : 0.3;
  targetAtmoDay.setHex(layer.atmoDay);
  targetAtmoNight.setHex(layer.atmoNight);
  if (window.SpheriumCore) window.SpheriumCore.prefetchModule(layer.slug);
  renderDockUI();
  if (shouldFly && layer.focus) {
    orientCameraTo(layer.focus.lat, layer.focus.lon, camera.position.length(), 720);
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
  hoverCoord = raycastGlobe(e.clientX, e.clientY);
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
 * 7. UI CONTROLS: 9 LAYER PILLS, STUDIO/SUN LIGHTING, SPLIT & CAPSULE
 * ============================================================================ */
const capsuleEl = document.getElementById('mgCapsule');
const capsuleDot = document.getElementById('mgCapsuleDot');
const capsuleCode = document.getElementById('mgCapsuleCode');
const capsuleTitle = document.getElementById('mgCapsuleTitle');
const capsuleSub = document.getElementById('mgCapsuleSub');
const openBtn = document.getElementById('mgOpenBtn');
const layerBar = document.getElementById('mgLayerBar');

const previewCard = document.getElementById('mgPreviewCard');
const previewImg = document.getElementById('mgPreviewImg');
const previewBadge = document.getElementById('mgPreviewBadge');
const previewTitle = document.getElementById('mgPreviewTitle');
const previewSub = document.getElementById('mgPreviewSub');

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
    btn.title = `${l.code} · ${lang === 'en' ? l.titleEn : l.titleDe} (${i + 1})`;
    btn.innerHTML = `<span class="mg-layer-dot" aria-hidden="true"></span><span>${lang === 'en' ? l.labelEn : l.labelDe}</span>`;
    btn.addEventListener('mouseenter', () => {
      if (window.SpheriumCore) window.SpheriumCore.prefetchModule(l.slug);
    });
    btn.addEventListener('click', () => {
      if (splitEnabled) setSplitEnabled(false);
      setActiveLayer(i, true);
    });
    layerBar.appendChild(btn);
  });

  const sep1 = document.createElement('span');
  sep1.className = 'mg-bar-sep';
  sep1.setAttribute('aria-hidden', 'true');
  layerBar.appendChild(sep1);

  const lightBtn = document.createElement('button');
  lightBtn.type = 'button';
  lightBtn.id = 'mgLightToggle';
  lightBtn.className = 'mg-layer-pill mg-light-pill' + (lightMode === 'studio' ? ' is-studio' : '');
  lightBtn.setAttribute('aria-pressed', String(lightMode === 'studio'));
  lightBtn.textContent = lightMode === 'studio' ? t.lightStudio : t.lightSun;
  lightBtn.title = 'L · Studio / NOAA Sonne';
  lightBtn.addEventListener('click', () => {
    lightMode = lightMode === 'studio' ? 'sun' : 'studio';
    lightBtn.classList.toggle('is-studio', lightMode === 'studio');
    lightBtn.setAttribute('aria-pressed', String(lightMode === 'studio'));
    lightBtn.textContent = lightMode === 'studio' ? t.lightStudio : t.lightSun;
  });
  layerBar.appendChild(lightBtn);

  const splitBtn = document.createElement('button');
  splitBtn.type = 'button';
  splitBtn.id = 'mgSplitToggle';
  splitBtn.className = 'mg-layer-pill mg-split-pill' + (splitEnabled ? ' is-active' : '');
  splitBtn.setAttribute('aria-pressed', String(splitEnabled));
  splitBtn.textContent = t.splitBtn;
  splitBtn.title = 'S · Split-Globe';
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
  openBtn.textContent = (lang === 'en' ? layer.ctaEn : layer.ctaDe) || t.openInstrument;

  if (previewCard) {
    if (layer.preview && !splitEnabled) {
      if (previewImg && previewImg.getAttribute('src') !== layer.preview) {
        previewImg.setAttribute('src', layer.preview);
      }
      if (previewImg) previewImg.alt = `${lang === 'en' ? layer.titleEn : layer.titleDe} Preview`;
      if (previewBadge) previewBadge.textContent = (lang === 'en' ? layer.badgeEn : layer.badgeDe) || layer.code;
      if (previewTitle) previewTitle.textContent = lang === 'en' ? layer.titleEn : layer.titleDe;
      if (previewSub) previewSub.textContent = lang === 'en' ? layer.subEn : layer.subDe;
      previewCard.hidden = false;
    } else {
      previewCard.hidden = true;
    }
  }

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
  const lBtn = document.getElementById('mgLightToggle');
  if (lBtn) {
    lBtn.classList.toggle('is-studio', lightMode === 'studio');
    lBtn.textContent = lightMode === 'studio' ? t.lightStudio : t.lightSun;
  }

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

openBtn.addEventListener('mouseenter', () => {
  if (window.SpheriumCore) window.SpheriumCore.prefetchModule(LAYERS[activeLayerIdx].slug);
});
openBtn.addEventListener('focus', () => {
  if (window.SpheriumCore) window.SpheriumCore.prefetchModule(LAYERS[activeLayerIdx].slug);
});
openBtn.addEventListener('click', () => launchModuleInShell(LAYERS[activeLayerIdx].slug));
if (previewCard) {
  previewCard.addEventListener('click', () => launchModuleInShell(LAYERS[activeLayerIdx].slug));
  previewCard.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      launchModuleInShell(LAYERS[activeLayerIdx].slug);
    }
  });
}

// Fast keyboard shortcuts (1-9 & 0 layers, Enter launch, S split, L sun/studio)
window.addEventListener('keydown', (e) => {
  if (shellActive) return;
  const tag = e.target && e.target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const num = e.key === '0' ? 10 : Number(e.key);
  if (num >= 1 && num <= LAYERS.length) {
    if (splitEnabled) setSplitEnabled(false);
    setActiveLayer(num - 1, true);
  } else if (e.key === 's' || e.key === 'S') {
    setSplitEnabled(!splitEnabled);
  } else if (e.key === 'l' || e.key === 'L') {
    lightMode = lightMode === 'studio' ? 'sun' : 'studio';
    renderDockUI();
  } else if (e.key === 'Enter' && tag !== 'BUTTON' && tag !== 'A') {
    launchModuleInShell(LAYERS[activeLayerIdx].slug);
  }
});

/* ============================================================================
 * 8. LIVE TELEMETRY (UTC, SUBSOLAR, MOON PHASE, CURSOR & OPTIONAL USGS FEED)
 * ============================================================================ */
function updateCursorReadout() {
  const lang = getLang();
  const t = UI_TEXT[lang] || UI_TEXT.de;
  if (hoverCoord) {
    teleCursor.textContent = formatCoord(hoverCoord.lat, hoverCoord.lon);
  } else {
    const a = window.SpheriumCore ? window.SpheriumCore.getAnchor() : null;
    teleCursor.textContent = a ? formatCoord(a.lat, a.lon) : t.pinHint;
  }
}

function updateTelemetry() {
  const now = new Date();
  const hh = String(now.getUTCHours()).padStart(2, '0');
  const mm = String(now.getUTCMinutes()).padStart(2, '0');
  const ss = String(now.getUTCSeconds()).padStart(2, '0');
  teleUtc.textContent = `${hh}:${mm}:${ss} UTC`;

  const sun = computeSolarSubpoint(now);
  liveSunVec.copy(latLonToVec3(sun.lat, sun.lon, 1).normalize());
  teleSubsolar.textContent = formatCoord(sun.lat, sun.lon);

  const moon = computeMoonPhase(now);
  const phases = (UI_TEXT[getLang()] || UI_TEXT.de).moonPhases;
  teleMoon.textContent = `${moon.illum}% ${phases[moon.idx] || ''}`;
  updateCursorReadout();
}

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
  } catch (_) {}
}

/* ============================================================================
 * 9. SEAMLESS SHELL (720 ms ZOOM CAMOUFLAGE + SPHERIUM_READY + 0-GPU PAUSE)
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
  let targetCoord = anchor || vec3ToLatLon(camera.position) || currentViewCoord;

  const portalRoot = (window.SpheriumCore && window.SpheriumCore.PORTAL_ROOT_URL)
    ? window.SpheriumCore.PORTAL_ROOT_URL
    : new URL('./', window.location.href).toString();

  // Standalone full-screen experiences (e.g. Expedition Kora) launch top-level
  if (slug === 'kora' || meta.standalone) {
    window.location.href = new URL(`${slug}/?lang=${encodeURIComponent(getLang())}`, portalRoot).toString();
    return;
  }

  let targetUrl = '';
  if (explicitUrl) {
    try {
      const safeBase = new URL(`${slug}/`, portalRoot);
      const parsed = new URL(explicitUrl, portalRoot);
      safeBase.search = parsed.search;
      safeBase.hash = parsed.hash;
      targetUrl = safeBase.toString();
      const qLat = Number(parsed.searchParams.get('lat'));
      const qLon = Number(parsed.searchParams.get('lon'));
      if (Number.isFinite(qLat) && Number.isFinite(qLon) && parsed.searchParams.has('lat') && parsed.searchParams.has('lon')) {
        targetCoord = { lat: qLat, lon: qLon };
      }
    } catch (_) {
      targetUrl = '';
    }
  }
  if (!targetUrl) {
    targetUrl = window.SpheriumCore
      ? window.SpheriumCore.buildModuleUrl(slug, {
          lat: targetCoord.lat,
          lon: targetCoord.lon,
          zoom: 4.2,
          lang: getLang()
        })
      : new URL(`${slug}/`, portalRoot).toString();
  }

  if (window.SpheriumCore) window.SpheriumCore.prefetchModule(slug);

  const lang = getLang();
  const t = UI_TEXT[lang] || UI_TEXT.de;
  const badgeText = meta.badge || (lang === 'en' ? meta.titleEn : meta.titleDe) || slug.toUpperCase();
  shellStatus.textContent = `${t.initPrefix} ${meta.code || 'SPH'} · ${badgeText}`;
  shellCoords.textContent = `${formatCoord(targetCoord.lat, targetCoord.lon)} · SEAMLESS SHELL`;

  const alreadyInShell = shellActive;
  shellActive = true;
  activeShellSlug = slug;
  controls.autoRotate = false;

  if (activeShellFrame) {
    try { activeShellFrame.src = 'about:blank'; } catch (_) {}
    activeShellFrame.remove();
    activeShellFrame = null;
  }

  const frame = document.createElement('iframe');
  frame.id = 'sphShellFrame';
  frame.className = 'sph-shell-frame';
  frame.setAttribute('allow', 'fullscreen; autoplay; clipboard-write');
  frame.setAttribute('title', badgeText);
  activeShellFrame = frame;

  let moduleReady = false;
  let zoomDone = alreadyInShell;

  const tryFinishTransition = () => {
    if (token !== shellLaunchToken) return;
    if (!moduleReady || !zoomDone) return;
    shellOverlay.classList.remove('is-booting');
    shellOverlay.classList.add('is-mounted');
    document.body.classList.add('sph-shell-active');
    pauseGlobeLoop();
  };

  const fallbackTimer = setTimeout(() => {
    if (token !== shellLaunchToken) return;
    moduleReady = true;
    tryFinishTransition();
  }, 2800);

  frame._markReady = () => {
    if (token !== shellLaunchToken) return;
    clearTimeout(fallbackTimer);
    moduleReady = true;
    tryFinishTransition();
  };

  if (alreadyInShell) {
    shellOverlay.classList.remove('is-mounted');
    shellOverlay.classList.add('is-booting');
    shellHost.appendChild(frame);
    frame.src = targetUrl;
  } else {
    preZoomDistance = camera.position.length();
    orientCameraTo(targetCoord.lat, targetCoord.lon, 1.38, 720, () => {
      zoomDone = true;
      tryFinishTransition();
    });
    shellHost.appendChild(frame);
    frame.src = targetUrl;
    setTimeout(() => {
      if (token !== shellLaunchToken) return;
      shellOverlay.classList.add('is-booting');
    }, 340);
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

  if (activeShellFrame) {
    const old = activeShellFrame;
    activeShellFrame = null;
    try { old.src = 'about:blank'; } catch (_) {}
    old.remove();
  }

  resumeGlobeLoop();
  buildLayerBar();
  populateSplitSelects();
  renderDockUI();
  updateTelemetry();
  const center = vec3ToLatLon(camera.position);
  orientCameraTo(center.lat, center.lon, Math.max(2.9, Math.min(3.5, preZoomDistance || 3.15)), 720, () => {
    controls.autoRotate = true;
  });
  requestAnimationFrame(() => shellOverlay.classList.remove('is-booting'));
}

window.addEventListener('message', (e) => {
  if (e.origin !== window.location.origin) return;
  const data = e.data;
  if (!data || typeof data !== 'object') return;
  if (data.type === 'SPHERIUM_READY') {
    if (activeShellFrame && typeof activeShellFrame._markReady === 'function') activeShellFrame._markReady();
  } else if (data.type === 'SPHERIUM_RETURN_HOME') {
    closeShellAndReturn();
  } else if (data.type === 'SPHERIUM_OPEN_MODULE' && data.slug) {
    launchModuleInShell(data.slug, data.url || null);
  }
});

window.addEventListener('spherium:launch-module', (e) => {
  if (!e.detail || !e.detail.slug || e.detail.slug === 'home') return;
  e.preventDefault();
  launchModuleInShell(e.detail.slug, e.detail.url || null);
});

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
  orientCameraTo(e.detail.lat, e.detail.lon, 2.35, 760);
});

/* ============================================================================
 * 10. RENDER LOOP & RESIZE HANDLING
 * ============================================================================ */
const tmpCamDir = new THREE.Vector3();
const tmpRight = new THREE.Vector3();
const tmpUp = new THREE.Vector3(0, 1, 0);
const tmpStudioSun = new THREE.Vector3();

function tick(now) {
  if (isPaused) { rafId = null; return; }
  rafId = requestAnimationFrame(tick);

  const dt = Math.min((now - lastTs) / 1000, 0.1);
  lastTs = now;
  uniforms.uTime.value += dt;

  // Smooth fade-in of 2K relief displacement (350 ms)
  if (texFadeActive && uniforms.uTexFade.value < 1.0) {
    uniforms.uTexFade.value = Math.min(1.0, uniforms.uTexFade.value + dt / 0.35);
  }

  // Smooth GLSL layer cross-fade (420 ms)
  if (morphProgress < 1) {
    morphProgress = Math.min(1, morphProgress + dt / 0.42);
    const eased = 1 - Math.pow(1 - morphProgress, 3);
    uniforms.uMorph.value = eased;
    if (morphProgress >= 1) {
      uniforms.uLayerA.value = morphTo;
      uniforms.uMorph.value = 0;
    }
  }

  // Dynamic atmosphere, stars & twilight shift per active layer
  const lerpK = Math.min(1, dt * 4.5);
  uniforms.uNightFactor.value += (targetNightFactor - uniforms.uNightFactor.value) * lerpK;
  starfield.userData.uniforms.uBrightness.value += (targetStars - starfield.userData.uniforms.uBrightness.value) * lerpK;
  atmoMesh.userData.uniforms.uDayColor.value.lerp(targetAtmoDay, lerpK);
  atmoMesh.userData.uniforms.uNightColor.value.lerp(targetAtmoNight, lerpK);

  // Studio raking relief light vs. real-time NOAA solar terminator
  if (lightMode === 'studio') {
    tmpCamDir.copy(camera.position).normalize();
    tmpRight.crossVectors(tmpUp, tmpCamDir).normalize();
    tmpStudioSun.copy(tmpCamDir).multiplyScalar(0.62)
      .addScaledVector(tmpRight, -0.58)
      .addScaledVector(tmpUp, 0.52)
      .normalize();
    uniforms.uSunDir.value.lerp(tmpStudioSun, Math.min(1, dt * 6.0)).normalize();
  } else {
    uniforms.uSunDir.value.lerp(liveSunVec, Math.min(1, dt * 4.0)).normalize();
  }
  atmoMesh.userData.uniforms.uSunDir.value.copy(uniforms.uSunDir.value);

  // Smooth camera flight / zoom camouflage
  if (flyAnim) {
    const p = Math.min(1, (now - flyAnim.startTime) / flyAnim.duration);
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

  if (anchorGroup.visible) {
    const pulse = 1.0 + 0.14 * Math.sin(uniforms.uTime.value * 2.8);
    pinRing.scale.set(pulse, pulse, 1);
  }

  // Sync 3D preview overlay opacity smoothly with GLSL layer morph (hidden in Split-Globe)
  for (let i = 0; i < overlayGroups.length; i++) {
    let a = 0;
    if (!splitEnabled) {
      if (morphProgress < 1) {
        if (i === morphFrom) a = 1 - uniforms.uMorph.value;
        else if (i === morphTo) a = uniforms.uMorph.value;
      } else if (i === activeLayerIdx) {
        a = 1;
      }
    }
    setOverlayAlpha(i, a);
  }
  for (const fn of overlayUpdaters) fn(uniforms.uTime.value);

  renderer.render(scene, camera);
  frameCount++;
  if (firstRenderMs === null) firstRenderMs = Math.round(performance.now() - tBootStart);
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
  starfield.userData.uniforms.uPixelRatio.value = dpr;
  for (const u of overlayPixelRatioUniforms) u.value = dpr;
}
window.addEventListener('resize', handleResize);

buildLayerBar();
populateSplitSelects();
renderDockUI();
updateTelemetry();
setInterval(updateTelemetry, 1000);
fetchUsgsQuake();
rafId = requestAnimationFrame(tick);

window.__SPHERIUM_MASTER__ = {
  get isPaused() { return isPaused; },
  get frameCount() { return frameCount; },
  get firstRenderMs() { return firstRenderMs; },
  get activeModule() { return activeShellSlug; },
  get activeLayer() { return LAYERS[activeLayerIdx].slug; },
  get splitEnabled() { return splitEnabled; },
  get lightMode() { return lightMode; },
  get layerCount() { return LAYERS.length; },
  get activeOverlayCount() { return overlayGroups.filter(g => g && g.visible).length; },
  setActiveLayer,
  setSplitEnabled,
  launchModuleInShell,
  closeShellAndReturn
};
