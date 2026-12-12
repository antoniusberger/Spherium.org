import { BilingualText, HOTSPOT_ZONES, HotspotZone, PollutantId } from '../data/oceanData';

export type LayerId = 'total' | PollutantId;

export interface Kernel {
  lon: number;
  lat: number;
  sx: number;
  sy: number;
  a: number;
  name?: BilingualText;
  sourceIds?: string[];
}

export interface Levers {
  reduce: number; // 0-100: Reduktion & Mehrweg
  collect: number; // 0-100: Sammlung, Recycling & Entsorgung
  intercept: number; // 0-100: Fluss-Abfang & Bergung auf See
  gear: number; // 0-100: Fanggeräte-Kennzeichnung & Netz-Pfand
  control: number; // 0-100: Abwasser-, Dünger- & Schiffskontrolle
  salvage: number; // 0-100: Munitions- & Altlastenbergung
}

export type RegionalLeversMap = Record<string, Levers>;

export const ZERO_LEVERS: Levers = {
  reduce: 0,
  collect: 0,
  intercept: 0,
  gear: 0,
  control: 0,
  salvage: 0,
};

export const PRESET_PARTIAL: Levers = {
  reduce: 50,
  collect: 50,
  intercept: 50,
  gear: 50,
  control: 50,
  salvage: 50,
};

export const PRESET_SYSTEM: Levers = {
  reduce: 100,
  collect: 100,
  intercept: 100,
  gear: 100,
  control: 100,
  salvage: 100,
};

/** Tailored regional protection package activated by "Schutzmaßnahme simulieren" */
export const ZONE_ACTION_PRESETS: Record<string, Levers> = {
  'north-pacific': { reduce: 75, collect: 70, intercept: 85, gear: 90, control: 40, salvage: 20 },
  mediterranean: { reduce: 80, collect: 85, intercept: 80, gear: 75, control: 75, salvage: 30 },
  'north-atlantic': { reduce: 80, collect: 75, intercept: 70, gear: 70, control: 60, salvage: 45 },
  'north-baltic': { reduce: 65, collect: 70, intercept: 60, gear: 75, control: 90, salvage: 95 },
  'indian-ocean': { reduce: 75, collect: 85, intercept: 95, gear: 65, control: 85, salvage: 20 },
  'coral-triangle': { reduce: 85, collect: 90, intercept: 95, gear: 80, control: 70, salvage: 20 },
  'arctic-fram': { reduce: 80, collect: 75, intercept: 65, gear: 75, control: 70, salvage: 65 },
};

/** Approximate global plastic inflow share weight for each region (illustrative coupling) */
const REGION_GLOBAL_PLASTIC_WEIGHT: Record<string, number> = {
  'north-pacific': 0.14,
  mediterranean: 0.06,
  'north-atlantic': 0.08,
  'north-baltic': 0.03,
  'indian-ocean': 0.18,
  'coral-triangle': 0.28,
  'arctic-fram': 0.03,
};

export function areLeversZero(levers: Levers | undefined): boolean {
  if (!levers) return true;
  return (
    levers.reduce === 0 &&
    levers.collect === 0 &&
    levers.intercept === 0 &&
    levers.gear === 0 &&
    levers.control === 0 &&
    levers.salvage === 0
  );
}

export function getRegionalLevers(map: RegionalLeversMap, zoneId: string): Levers {
  return map[zoneId] ?? ZERO_LEVERS;
}

export function countActiveRegionalZones(map: RegionalLeversMap): number {
  let c = 0;
  for (const z of HOTSPOT_ZONES) {
    if (!areLeversZero(map[z.id])) c++;
  }
  return c;
}

const D2R = Math.PI / 180;

export function distDeg(lon1: number, lat1: number, lon2: number, lat2: number): number {
  const dLat = (lat2 - lat1) * D2R;
  const dLon = (lon2 - lon1) * D2R;
  const sLat = Math.sin(dLat / 2);
  const sLon = Math.sin(dLon / 2);
  const a = sLat * sLat + Math.cos(lat1 * D2R) * Math.cos(lat2 * D2R) * sLon * sLon;
  return (2 * Math.asin(Math.min(1, Math.sqrt(a)))) / D2R;
}

const BG: Record<PollutantId, number> = {
  plastic: 0.03,
  ghost_nets: 0.02,
  chem_oil: 0.02,
  barrels: 0,
};

export const KERNELS: Record<PollutantId, Kernel[]> = {
  plastic: [
    { lon: -142, lat: 32, sx: 22, sy: 9, a: 1.0 },
    { lon: 150, lat: 30, sx: 18, sy: 8, a: 0.55 },
    { lon: -55, lat: 30, sx: 20, sy: 9, a: 0.62 },
    { lon: -105, lat: -30, sx: 22, sy: 9, a: 0.28 },
    { lon: -20, lat: -30, sx: 16, sy: 8, a: 0.22 },
    { lon: 78, lat: -28, sx: 20, sy: 8, a: 0.6 },
    { lon: 16, lat: 37, sx: 14, sy: 4, a: 0.75 },
    { lon: 88, lat: 15, sx: 6, sy: 5, a: 0.5 },
    { lon: 118, lat: 10, sx: 10, sy: 8, a: 0.7 },
    { lon: 110, lat: -5, sx: 10, sy: 5, a: 0.6 },
    { lon: 124, lat: 32, sx: 6, sy: 5, a: 0.55 },
    { lon: 2, lat: 4, sx: 8, sy: 5, a: 0.3 },
    { lon: -80, lat: 20, sx: 10, sy: 6, a: 0.35 },
    { lon: -40, lat: -15, sx: 6, sy: 8, a: 0.22 },
    { lon: 10, lat: 78, sx: 25, sy: 5, a: 0.3 },
    { lon: 3, lat: 56, sx: 5, sy: 3, a: 0.35 },
    { lon: 60, lat: 18, sx: 10, sy: 6, a: 0.3 },
  ],
  ghost_nets: [
    { lon: -142, lat: 32, sx: 20, sy: 9, a: 1.0 },
    { lon: -175, lat: 58, sx: 14, sy: 6, a: 0.6 },
    { lon: -50, lat: 32, sx: 18, sy: 9, a: 0.4 },
    { lon: 16, lat: 37, sx: 12, sy: 4, a: 0.5 },
    { lon: 5, lat: 57, sx: 8, sy: 4, a: 0.5 },
    { lon: 35, lat: 73, sx: 18, sy: 5, a: 0.45 },
    { lon: -17, lat: 15, sx: 7, sy: 6, a: 0.4 },
    { lon: 115, lat: 5, sx: 12, sy: 8, a: 0.6 },
    { lon: -60, lat: -45, sx: 8, sy: 6, a: 0.45 },
    { lon: 135, lat: -11, sx: 8, sy: 4, a: 0.45 },
    { lon: 70, lat: 5, sx: 10, sy: 6, a: 0.4 },
  ],
  chem_oil: [
    { lon: -90, lat: 28, sx: 5, sy: 3, a: 1.0 },
    { lon: 19, lat: 57, sx: 6, sy: 3, a: 0.9 },
    { lon: 11, lat: 55, sx: 4, sy: 2, a: 0.65 },
    { lon: 33, lat: 43, sx: 5, sy: 2.5, a: 0.7 },
    { lon: 123, lat: 30, sx: 5, sy: 4, a: 0.8 },
    { lon: 51, lat: 27, sx: 4, sy: 3, a: 0.9 },
    { lon: 6, lat: 4, sx: 4, sy: 3, a: 0.7 },
    { lon: 3, lat: 56, sx: 5, sy: 3, a: 0.5 },
    { lon: -75, lat: 37, sx: 4, sy: 3, a: 0.4 },
    { lon: 88, lat: 17, sx: 6, sy: 5, a: 0.5 },
    { lon: 100, lat: 3, sx: 4, sy: 4, a: 0.6 },
    { lon: 18, lat: 36, sx: 12, sy: 4, a: 0.4 },
    { lon: 65, lat: 15, sx: 8, sy: 5, a: 0.5 },
  ],
  barrels: [
    {
      lon: 15.5,
      lat: 55.3,
      sx: 2.5,
      sy: 1.5,
      a: 1.0,
      name: { de: 'Bornholm-Becken', en: 'Bornholm Basin' },
      sourceIds: ['helcom2013'],
    },
    {
      lon: 19.5,
      lat: 57.5,
      sx: 2.5,
      sy: 1.5,
      a: 0.75,
      name: { de: 'Gotlandtief', en: 'Gotland Deep' },
      sourceIds: ['helcom2013'],
    },
    {
      lon: 19.2,
      lat: 54.8,
      sx: 2,
      sy: 1.2,
      a: 0.6,
      name: { de: 'Danziger Tief', en: 'Gdańsk Deep' },
      sourceIds: ['helcom2013'],
    },
    {
      lon: 10.0,
      lat: 55.4,
      sx: 1.2,
      sy: 0.8,
      a: 0.5,
      name: { de: 'Kleiner Belt', en: 'Little Belt' },
      sourceIds: ['helcom2013'],
    },
    {
      lon: 10.3,
      lat: 54.5,
      sx: 1.8,
      sy: 1,
      a: 0.8,
      name: { de: 'Kieler Bucht (Kolberger Heide)', en: 'Kiel Bight (Kolberger Heide)' },
      sourceIds: ['boettcher2011'],
    },
    {
      lon: 11.0,
      lat: 54.0,
      sx: 1.5,
      sy: 0.9,
      a: 0.7,
      name: { de: 'Lübecker Bucht', en: 'Lübeck Bight' },
      sourceIds: ['boettcher2011'],
    },
    {
      lon: 9.5,
      lat: 58.2,
      sx: 2.5,
      sy: 1.5,
      a: 0.85,
      name: { de: 'Skagerrak', en: 'Skagerrak' },
      sourceIds: ['helcom2013'],
    },
    {
      lon: 7,
      lat: 54.5,
      sx: 2.5,
      sy: 1.5,
      a: 0.9,
      name: { de: 'Deutsche Bucht', en: 'German Bight' },
      sourceIds: ['boettcher2011'],
    },
    {
      lon: -5.4,
      lat: 54.6,
      sx: 1.8,
      sy: 1.2,
      a: 0.6,
      name: { de: "Beaufort's Dyke", en: "Beaufort's Dyke" },
      sourceIds: ['iaea1999'],
    },
    {
      lon: -2.7,
      lat: 49.7,
      sx: 1.8,
      sy: 1.2,
      a: 0.5,
      name: { de: 'Hurd Deep (Ärmelkanal)', en: 'Hurd Deep (English Channel)' },
      sourceIds: ['iaea1999'],
    },
    {
      lon: -17,
      lat: 46,
      sx: 3.5,
      sy: 2.5,
      a: 0.8,
      name: { de: 'NO-Atlantik-Versenkungsgebiet', en: 'NE Atlantic Dumping Site' },
      sourceIds: ['iaea1999'],
    },
    {
      lon: 58,
      lat: 73,
      sx: 4.5,
      sy: 2,
      a: 0.7,
      name: { de: 'Karasee / Nowaja Semlja', en: 'Kara Sea / Novaya Zemlya' },
      sourceIds: ['iaea1999'],
    },
    {
      lon: 135,
      lat: 40,
      sx: 3.5,
      sy: 2.5,
      a: 0.5,
      name: { de: 'Japanisches Meer', en: 'Sea of Japan' },
      sourceIds: ['iaea1999'],
    },
    {
      lon: -118.5,
      lat: 33.5,
      sx: 1.8,
      sy: 1.2,
      a: 0.7,
      name: { de: 'San-Pedro-Becken (DDT)', en: 'San Pedro Basin (DDT)' },
      sourceIds: ['kivenson2019'],
    },
    {
      lon: -123,
      lat: 37.6,
      sx: 1.8,
      sy: 1.2,
      a: 0.5,
      name: { de: 'Farallon-Inseln', en: 'Farallon Islands' },
      sourceIds: ['iaea1999'],
    },
  ],
};

export const POLLUTANT_IDS: PollutantId[] = ['plastic', 'ghost_nets', 'chem_oil', 'barrels'];

/**
 * Land-based mismanaged plastic waste & riverine emission hotspots
 * based on Jambeck et al. (2015), Meijer et al. (2021), and OECD (2022).
 */
export const LAND_KERNELS: Kernel[] = [
  { lon: 121.5, lat: 13.5, sx: 6, sy: 6, a: 1.0 }, // Philippines (~36% riverine share, Meijer 2021)
  { lon: 111.0, lat: -3.5, sx: 11, sy: 5, a: 0.85 }, // Indonesia (Java/Sumatra)
  { lon: 102.0, lat: 4.5, sx: 6, sy: 5, a: 0.72 }, // Malaysia & Malacca basin
  { lon: 106.5, lat: 15.5, sx: 6, sy: 7, a: 0.72 }, // Vietnam / Mekong
  { lon: 100.5, lat: 14.5, sx: 5, sy: 5, a: 0.62 }, // Thailand / Chao Phraya
  { lon: 96.0, lat: 19.0, sx: 5, sy: 6, a: 0.62 }, // Myanmar / Irrawaddy
  { lon: 116.5, lat: 30.5, sx: 11, sy: 8, a: 0.88 }, // Eastern China (Yangtze / Pearl River)
  { lon: 88.5, lat: 24.0, sx: 8, sy: 6, a: 0.85 }, // Bangladesh & Ganges-Brahmaputra
  { lon: 78.0, lat: 20.5, sx: 10, sy: 9, a: 0.82 }, // India coastal & river basins
  { lon: 80.5, lat: 7.5, sx: 3.5, sy: 3.5, a: 0.58 }, // Sri Lanka
  { lon: 68.5, lat: 26.5, sx: 5, sy: 5, a: 0.55 }, // Pakistan / Indus
  { lon: 6.5, lat: 7.5, sx: 8, sy: 5, a: 0.72 }, // West Africa / Nigeria & Ghana
  { lon: 31.0, lat: 30.0, sx: 6, sy: 4, a: 0.65 }, // Nile Delta / Egypt
  { lon: 3.0, lat: 36.0, sx: 7, sy: 3.5, a: 0.45 }, // Maghreb coast
  { lon: 29.0, lat: 39.5, sx: 7, sy: 3.5, a: 0.48 }, // Turkey / Eastern Med
  { lon: -44.0, lat: -14.0, sx: 9, sy: 10, a: 0.62 }, // Brazil coastal cities
  { lon: -75.0, lat: 6.0, sx: 7, sy: 6, a: 0.46 }, // Colombia / Venezuela / Central America
  { lon: -99.0, lat: 20.0, sx: 8, sy: 5, a: 0.48 }, // Mexico
  { lon: -82.0, lat: 35.0, sx: 11, sy: 7, a: 0.34 }, // US East/Gulf (high waste gen, lower mismanaged share)
  { lon: 9.0, lat: 49.0, sx: 11, sy: 6, a: 0.3 }, // Europe (high waste gen, high collection)
  { lon: 138.0, lat: 36.0, sx: 4, sy: 5, a: 0.28 }, // Japan
];

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

export function rawField(layer: PollutantId, lon: number, lat: number): number {
  const cosLat = Math.max(0, Math.cos(lat * D2R));
  let v = BG[layer] * cosLat;
  const ks = KERNELS[layer];
  for (let i = 0; i < ks.length; i++) {
    const k = ks[i];
    const dlon = ((lon - k.lon + 540) % 360) - 180;
    const dx = dlon / k.sx;
    const dy = (lat - k.lat) / k.sy;
    const d2 = dx * dx + dy * dy;
    if (d2 > 16) continue;
    v += k.a * Math.exp(-0.5 * d2);
  }
  return v;
}

/* ============================================================================
   Pre-baked 0.5° World Grid (720 x 361) for 60 FPS Globe + Slider Rendering
============================================================================ */
export const GRID_RES = 0.5;
export const GRID_NX = 720;
export const GRID_NY = 361;

export interface WorldGrid {
  nx: number;
  ny: number;
  res: number;
  norm: Record<PollutantId, Float32Array>;
  land: Float32Array;
  zone: Record<string, Float32Array>;
}

function buildLayerGrid(layer: PollutantId): Float32Array {
  const g = new Float32Array(GRID_NX * GRID_NY);
  for (let iy = 0; iy < GRID_NY; iy++) {
    const lat = -90 + iy * GRID_RES;
    const bg = BG[layer] * Math.max(0, Math.cos(lat * D2R));
    if (bg > 0) g.fill(bg, iy * GRID_NX, (iy + 1) * GRID_NX);
  }
  for (const k of KERNELS[layer]) {
    const iyMin = Math.max(0, Math.floor((k.lat - 4 * k.sy + 90) / GRID_RES));
    const iyMax = Math.min(GRID_NY - 1, Math.ceil((k.lat + 4 * k.sy + 90) / GRID_RES));
    const ixC = Math.round((k.lon + 180) / GRID_RES);
    const half = Math.ceil((4 * k.sx) / GRID_RES);
    for (let iy = iyMin; iy <= iyMax; iy++) {
      const lat = -90 + iy * GRID_RES;
      const dy = (lat - k.lat) / k.sy;
      const dy2 = dy * dy;
      if (dy2 > 16) continue;
      const row = iy * GRID_NX;
      for (let d = -half; d <= half; d++) {
        const ixRaw = ixC + d;
        const lon = -180 + ixRaw * GRID_RES;
        const dx = (lon - k.lon) / k.sx;
        const d2 = dx * dx + dy2;
        if (d2 > 16) continue;
        const ix = ((ixRaw % GRID_NX) + GRID_NX) % GRID_NX;
        g[row + ix] += k.a * Math.exp(-0.5 * d2);
      }
    }
  }
  return g;
}

function buildZoneMask(z: HotspotZone): Float32Array {
  const arr = new Float32Array(GRID_NX * GRID_NY);
  const sigma = 0.9 * z.radiusDeg;
  const cut = 4 * sigma;
  const iyMin = Math.max(0, Math.floor((z.lat - cut + 90) / GRID_RES));
  const iyMax = Math.min(GRID_NY - 1, Math.ceil((z.lat + cut + 90) / GRID_RES));
  const ixC = Math.round((z.lon + 180) / GRID_RES);
  for (let iy = iyMin; iy <= iyMax; iy++) {
    const lat = -90 + iy * GRID_RES;
    const cosL = Math.max(0.15, Math.cos(lat * D2R));
    const half = Math.min(GRID_NX / 2 - 1, Math.ceil(cut / cosL / GRID_RES));
    for (let d = -half; d <= half; d++) {
      const ixRaw = ixC + d;
      const lon = -180 + ixRaw * GRID_RES;
      const dd = distDeg(lon, lat, z.lon, z.lat);
      if (dd > cut) continue;
      const ix = ((ixRaw % GRID_NX) + GRID_NX) % GRID_NX;
      arr[iy * GRID_NX + ix] = Math.exp(-0.5 * (dd / sigma) * (dd / sigma));
    }
  }
  return arr;
}

const LAYER_MAX: Record<PollutantId, number> = {
  plastic: 1,
  ghost_nets: 1,
  chem_oil: 1,
  barrels: 1,
};

let LAND_MAX = 1;

function buildLandGrid(): Float32Array {
  const g = new Float32Array(GRID_NX * GRID_NY);
  for (const k of LAND_KERNELS) {
    const iyMin = Math.max(0, Math.floor((k.lat - 4 * k.sy + 90) / GRID_RES));
    const iyMax = Math.min(GRID_NY - 1, Math.ceil((k.lat + 4 * k.sy + 90) / GRID_RES));
    const ixC = Math.round((k.lon + 180) / GRID_RES);
    const half = Math.ceil((4 * k.sx) / GRID_RES);
    for (let iy = iyMin; iy <= iyMax; iy++) {
      const lat = -90 + iy * GRID_RES;
      const dy = (lat - k.lat) / k.sy;
      const dy2 = dy * dy;
      if (dy2 > 16) continue;
      const row = iy * GRID_NX;
      for (let d = -half; d <= half; d++) {
        const ixRaw = ixC + d;
        const lon = -180 + ixRaw * GRID_RES;
        const dx = (lon - k.lon) / k.sx;
        const d2 = dx * dx + dy2;
        if (d2 > 16) continue;
        const ix = ((ixRaw % GRID_NX) + GRID_NX) % GRID_NX;
        g[row + ix] += k.a * Math.exp(-0.5 * d2);
      }
    }
  }
  let max = 0.0001;
  for (let i = 0; i < g.length; i++) if (g[i] > max) max = g[i];
  LAND_MAX = max;
  for (let i = 0; i < g.length; i++) g[i] /= max;
  return g;
}

export const WORLD_GRID: WorldGrid = (() => {
  const norm = {} as Record<PollutantId, Float32Array>;
  for (const l of POLLUTANT_IDS) {
    const g = buildLayerGrid(l);
    let max = 0.0001;
    for (let i = 0; i < g.length; i++) if (g[i] > max) max = g[i];
    LAYER_MAX[l] = max;
    for (let i = 0; i < g.length; i++) g[i] /= max;
    norm[l] = g;
  }
  const land = buildLandGrid();
  const zone: Record<string, Float32Array> = {};
  for (const z of HOTSPOT_ZONES) zone[z.id] = buildZoneMask(z);
  return { nx: GRID_NX, ny: GRID_NY, res: GRID_RES, norm, land, zone };
})();

export function landIntensityAt(
  lon: number,
  lat: number,
  year: number,
  levers: Levers
): number {
  let v = 0;
  for (let i = 0; i < LAND_KERNELS.length; i++) {
    const k = LAND_KERNELS[i];
    const dlon = ((lon - k.lon + 540) % 360) - 180;
    const dx = dlon / k.sx;
    const dy = (lat - k.lat) / k.sy;
    const d2 = dx * dx + dy * dy;
    if (d2 > 16) continue;
    v += k.a * Math.exp(-0.5 * d2);
  }
  const norm = v / LAND_MAX;
  // Land mismanaged plastic scales with plastic production & upstream reduce/collect levers
  const r = ramp(year);
  const landRed = 0.82 * r * (0.52 * (levers.reduce / 100) + 0.48 * (levers.collect / 100));
  const f = yearFactor('plastic', year) * (1 - landRed);
  return indexFromT(valueToT(norm * f));
}

/** Fast grid-sampled global land-source index (< 0.2ms) */
export function globalMeanLandIndex(year: number, levers: Levers): number {
  const r = ramp(year);
  const landRed = 0.82 * r * (0.52 * (levers.reduce / 100) + 0.48 * (levers.collect / 100));
  const f = yearFactor('plastic', year) * (1 - landRed);
  const landNorm = WORLD_GRID.land;

  let sum = 0;
  let count = 0;
  const iyStart = Math.round((-56 + 90) / GRID_RES);
  const iyEnd = Math.round((70 + 90) / GRID_RES);

  for (let iy = iyStart; iy <= iyEnd; iy += 4) {
    const row = iy * GRID_NX;
    for (let ix = 0; ix < GRID_NX; ix += 4) {
      const val = landNorm[row + ix];
      if (val <= 0.02) continue;
      sum += valueToTFast(val * f);
      count++;
    }
  }
  return count > 0 ? Math.round((sum / count) * 100) : 0;
}

export function normField(layer: PollutantId, lon: number, lat: number): number {
  return rawField(layer, lon, lat) / LAYER_MAX[layer];
}

/* ============================================================================
   Time factors & Scenario Levers
============================================================================ */
function interp(table: [number, number][], year: number): number {
  if (year <= table[0][0]) return table[0][1];
  const last = table[table.length - 1];
  if (year >= last[0]) return last[1];
  for (let i = 0; i < table.length - 1; i++) {
    const [y0, v0] = table[i];
    const [y1, v1] = table[i + 1];
    if (year >= y0 && year <= y1) {
      const t = (year - y0) / (y1 - y0);
      return v0 + t * (v1 - v0);
    }
  }
  return last[1];
}

const PROD_TABLE: [number, number][] = [
  [1950, 2],
  [1960, 8],
  [1970, 35],
  [1980, 70],
  [1990, 120],
  [2000, 213],
  [2010, 313],
  [2015, 380],
  [2016, 400],
  [2019, 460],
];

const GHOST_NET_TIME: [number, number][] = [
  [1950, 0.1],
  [1960, 0.3],
  [1970, 0.55],
  [1980, 0.75],
  [1990, 0.9],
  [2000, 0.97],
  [2016, 1.0],
  [2040, 1.1],
];

const CHEM_OIL_TIME: [number, number][] = [
  [1950, 0.35],
  [1960, 0.55],
  [1970, 0.85],
  [1980, 0.95],
  [1990, 0.95],
  [2000, 0.97],
  [2016, 1.0],
  [2040, 1.15],
];

const BARRELS_TIME: [number, number][] = [
  [1945, 0],
  [1950, 0.15],
  [1960, 0.45],
  [1970, 0.75],
  [1982, 1.0],
  [2040, 1.0],
];

export function bauPlasticInflowMt(year: number): number {
  if (year <= 2016) {
    return (11 * interp(PROD_TABLE, year)) / 400;
  }
  const y = Math.min(2040, year);
  return 11 + ((29 - 11) * (y - 2016)) / (2040 - 2016);
}

export function yearFactor(layer: PollutantId, year: number): number {
  switch (layer) {
    case 'plastic':
      return bauPlasticInflowMt(year) / 11;
    case 'ghost_nets':
      return interp(GHOST_NET_TIME, year);
    case 'chem_oil':
      return interp(CHEM_OIL_TIME, year);
    case 'barrels':
      return interp(BARRELS_TIME, year);
  }
}

export function ramp(year: number): number {
  return clamp((year - 2026) / 14, 0, 1);
}

export function scenarioReduction(layer: PollutantId, year: number, levers: Levers): number {
  const r = ramp(year);
  if (r <= 0) return 0;
  switch (layer) {
    case 'plastic': {
      const w =
        0.45 * (levers.reduce / 100) +
        0.4 * (levers.collect / 100) +
        0.15 * (levers.intercept / 100);
      return 0.8 * r * w;
    }
    case 'ghost_nets': {
      const w = 0.7 * (levers.gear / 100) + 0.3 * (levers.intercept / 100);
      return 0.65 * r * w;
    }
    case 'chem_oil': {
      return 0.6 * r * (levers.control / 100);
    }
    case 'barrels': {
      return 0.55 * r * (levers.salvage / 100);
    }
  }
}

/** Global plastic inflow in Mt/yr, including weighted effect of any regional levers */
export function plasticInflowMt(
  year: number,
  levers: Levers,
  regionalLevers?: RegionalLeversMap
): number {
  const baseRed = scenarioReduction('plastic', year, levers);
  let regionalExtra = 0;
  if (regionalLevers) {
    for (const z of HOTSPOT_ZONES) {
      const rl = regionalLevers[z.id];
      if (!rl || areLeversZero(rl)) continue;
      const w = REGION_GLOBAL_PLASTIC_WEIGHT[z.id] ?? 0.05;
      regionalExtra += w * scenarioReduction('plastic', year, rl);
    }
  }
  const combinedRed = clamp(baseRed + (1 - baseRed) * regionalExtra, 0, 0.82);
  return bauPlasticInflowMt(year) * (1 - combinedRed);
}

export type LayerMultipliers = Record<PollutantId, number>;

export function layerMultipliers(year: number, levers: Levers): LayerMultipliers {
  return {
    plastic: yearFactor('plastic', year) * (1 - scenarioReduction('plastic', year, levers)),
    ghost_nets: yearFactor('ghost_nets', year) * (1 - scenarioReduction('ghost_nets', year, levers)),
    chem_oil: yearFactor('chem_oil', year) * (1 - scenarioReduction('chem_oil', year, levers)),
    barrels: yearFactor('barrels', year) * (1 - scenarioReduction('barrels', year, levers)),
  };
}

export interface ActiveRegionEffect {
  zoneId: string;
  mask: Float32Array;
  lon: number;
  lat: number;
  sigma: number;
  redPlastic: number;
  redGhost: number;
  redChem: number;
  redBarrels: number;
}

/** Precompute active regional reduction coefficients once per frame/update */
export function buildActiveRegionEffects(
  regionalLevers: RegionalLeversMap,
  year: number
): ActiveRegionEffect[] {
  if (ramp(year) <= 0) return [];
  const out: ActiveRegionEffect[] = [];
  for (const z of HOTSPOT_ZONES) {
    const rl = regionalLevers[z.id];
    if (!rl || areLeversZero(rl)) continue;
    out.push({
      zoneId: z.id,
      mask: WORLD_GRID.zone[z.id],
      lon: z.lon,
      lat: z.lat,
      sigma: 0.9 * z.radiusDeg,
      redPlastic: scenarioReduction('plastic', year, rl),
      redGhost: scenarioReduction('ghost_nets', year, rl),
      redChem: scenarioReduction('chem_oil', year, rl),
      redBarrels: scenarioReduction('barrels', year, rl),
    });
  }
  return out;
}

/* ============================================================================
   Index mapping (fast LUT + monotone co-burden Gesamt-Index)
============================================================================ */
const LOG_DENOM = Math.log1p(6 * 1.6);

export function valueToT(vNorm: number): number {
  if (vNorm <= 0) return 0;
  return clamp(Math.log1p(6 * vNorm) / LOG_DENOM, 0, 1);
}

const T_LUT_N = 2048;
const T_LUT_MAX = 1.6;
const T_LUT = (() => {
  const arr = new Float32Array(T_LUT_N + 2);
  for (let i = 0; i <= T_LUT_N + 1; i++) arr[i] = valueToT((i / T_LUT_N) * T_LUT_MAX);
  return arr;
})();

export function valueToTFast(v: number): number {
  if (v <= 0) return 0;
  if (v >= T_LUT_MAX) return 1;
  const x = v * (T_LUT_N / T_LUT_MAX);
  const i = x | 0;
  const f = x - i;
  return T_LUT[i] + (T_LUT[i + 1] - T_LUT[i]) * f;
}

export function indexFromT(t: number): number {
  return Math.round(clamp(t, 0, 1) * 100);
}

export const CO_BURDEN = 0.4;

/** Combined index is ALWAYS >= every individual pollutant layer */
export function combineTotal(t0: number, t1: number, t2: number, t3: number): number {
  let m = t0;
  if (t1 > m) m = t1;
  if (t2 > m) m = t2;
  if (t3 > m) m = t3;
  if (m >= 0.9999) return 1;
  const all = (1 - t0) * (1 - t1) * (1 - t2) * (1 - t3);
  const others = 1 - all / (1 - m);
  return m + (1 - m) * CO_BURDEN * others;
}

/** Exact point intensity (used by Inspector, ZoneDrawer, Markers) */
export function intensityAt(
  layer: LayerId,
  lon: number,
  lat: number,
  year: number,
  levers: Levers,
  regionalLevers: RegionalLeversMap
): number {
  const mult = layerMultipliers(year, levers);
  const effects = buildActiveRegionEffects(regionalLevers, year);

  let mPlastic = mult.plastic;
  let mGhost = mult.ghost_nets;
  let mChem = mult.chem_oil;
  let mBarrels = mult.barrels;

  for (let i = 0; i < effects.length; i++) {
    const ef = effects[i];
    const dd = distDeg(lon, lat, ef.lon, ef.lat);
    if (dd > 4 * ef.sigma) continue;
    const w = Math.exp(-0.5 * (dd / ef.sigma) * (dd / ef.sigma));
    mPlastic *= 1 - ef.redPlastic * w;
    mGhost *= 1 - ef.redGhost * w;
    mChem *= 1 - ef.redChem * w;
    mBarrels *= 1 - ef.redBarrels * w;
  }

  if (layer === 'total') {
    return indexFromT(
      combineTotal(
        valueToT(normField('plastic', lon, lat) * mPlastic),
        valueToT(normField('ghost_nets', lon, lat) * mGhost),
        valueToT(normField('chem_oil', lon, lat) * mChem),
        valueToT(normField('barrels', lon, lat) * mBarrels)
      )
    );
  }
  const m =
    layer === 'plastic'
      ? mPlastic
      : layer === 'ghost_nets'
      ? mGhost
      : layer === 'chem_oil'
      ? mChem
      : mBarrels;
  return indexFromT(valueToT(normField(layer, lon, lat) * m));
}

/** Fast grid-sampled global area-weighted mean index (< 0.3ms) */
export function globalMeanIndex(
  layer: LayerId,
  year: number,
  levers: Levers,
  regionalLevers: RegionalLeversMap
): number {
  const mult = layerMultipliers(year, levers);
  const effects = buildActiveRegionEffects(regionalLevers, year);

  let sum = 0;
  let wsum = 0;
  const iyStart = Math.round((-76 + 90) / GRID_RES);
  const iyEnd = Math.round((82 + 90) / GRID_RES);

  for (let iy = iyStart; iy <= iyEnd; iy += 4) {
    const lat = -90 + iy * GRID_RES;
    const w = Math.cos(lat * D2R);
    const row = iy * GRID_NX;
    for (let ix = 0; ix < GRID_NX; ix += 4) {
      const idx = row + ix;
      let mP = mult.plastic;
      let mG = mult.ghost_nets;
      let mC = mult.chem_oil;
      let mB = mult.barrels;

      for (let e = 0; e < effects.length; e++) {
        const ef = effects[e];
        const mw = ef.mask[idx];
        if (mw <= 0) continue;
        mP *= 1 - ef.redPlastic * mw;
        mG *= 1 - ef.redGhost * mw;
        mC *= 1 - ef.redChem * mw;
        mB *= 1 - ef.redBarrels * mw;
      }

      let t: number;
      if (layer === 'total') {
        t = combineTotal(
          valueToTFast(WORLD_GRID.norm.plastic[idx] * mP),
          valueToTFast(WORLD_GRID.norm.ghost_nets[idx] * mG),
          valueToTFast(WORLD_GRID.norm.chem_oil[idx] * mC),
          valueToTFast(WORLD_GRID.norm.barrels[idx] * mB)
        );
      } else {
        const m =
          layer === 'plastic'
            ? mP
            : layer === 'ghost_nets'
            ? mG
            : layer === 'chem_oil'
            ? mC
            : mB;
        t = valueToTFast(WORLD_GRID.norm[layer][idx] * m);
      }
      sum += t * w;
      wsum += w;
    }
  }
  return wsum > 0 ? Math.round((sum / wsum) * 100) : 0;
}

/* ============================================================================
   Color LUT (256 RGBA entries)
============================================================================ */
const COLOR_STOPS: { t: number; r: number; g: number; b: number; a: number }[] = [
  { t: 0.0, r: 11, g: 42, b: 54, a: 0 },
  { t: 0.15, r: 22, g: 78, b: 93, a: Math.round(0.55 * 255) },
  { t: 0.35, r: 94, g: 143, b: 150, a: Math.round(0.7 * 255) },
  { t: 0.55, r: 230, g: 173, b: 71, a: Math.round(0.85 * 255) },
  { t: 0.75, r: 232, g: 106, b: 88, a: Math.round(0.9 * 255) },
  { t: 1.0, r: 194, g: 65, b: 58, a: Math.round(0.92 * 255) },
];

export const COLOR_LUT = new Uint8ClampedArray(256 * 4);
export const COLOR_LUT_U32 = new Uint32Array(COLOR_LUT.buffer);

(() => {
  for (let i = 0; i < 256; i++) {
    const t = i / 255;
    let s0 = COLOR_STOPS[0];
    let s1 = COLOR_STOPS[COLOR_STOPS.length - 1];
    for (let k = 0; k < COLOR_STOPS.length - 1; k++) {
      if (t >= COLOR_STOPS[k].t && t <= COLOR_STOPS[k + 1].t) {
        s0 = COLOR_STOPS[k];
        s1 = COLOR_STOPS[k + 1];
        break;
      }
    }
    const span = s1.t - s0.t || 1;
    const f = (t - s0.t) / span;
    const off = i * 4;
    COLOR_LUT[off] = Math.round(s0.r + (s1.r - s0.r) * f);
    COLOR_LUT[off + 1] = Math.round(s0.g + (s1.g - s0.g) * f);
    COLOR_LUT[off + 2] = Math.round(s0.b + (s1.b - s0.b) * f);
    COLOR_LUT[off + 3] = Math.round(s0.a + (s1.a - s0.a) * f);
  }
})();

// Warm amber-terracotta LUT for land-based mismanaged waste overlay on continents
const LAND_STOPS: { t: number; r: number; g: number; b: number; a: number }[] = [
  { t: 0.0, r: 20, g: 63, b: 80, a: 0 },
  { t: 0.18, r: 168, g: 132, b: 68, a: Math.round(0.28 * 255) },
  { t: 0.45, r: 230, g: 173, b: 71, a: Math.round(0.62 * 255) },
  { t: 0.75, r: 232, g: 106, b: 88, a: Math.round(0.8 * 255) },
  { t: 1.0, r: 194, g: 65, b: 58, a: Math.round(0.88 * 255) },
];

export const LAND_LUT = new Uint8ClampedArray(256 * 4);
export const LAND_LUT_U32 = new Uint32Array(LAND_LUT.buffer);

(() => {
  for (let i = 0; i < 256; i++) {
    const t = i / 255;
    let s0 = LAND_STOPS[0];
    let s1 = LAND_STOPS[LAND_STOPS.length - 1];
    for (let k = 0; k < LAND_STOPS.length - 1; k++) {
      if (t >= LAND_STOPS[k].t && t <= LAND_STOPS[k + 1].t) {
        s0 = LAND_STOPS[k];
        s1 = LAND_STOPS[k + 1];
        break;
      }
    }
    const span = s1.t - s0.t || 1;
    const f = (t - s0.t) / span;
    const off = i * 4;
    LAND_LUT[off] = Math.round(s0.r + (s1.r - s0.r) * f);
    LAND_LUT[off + 1] = Math.round(s0.g + (s1.g - s0.g) * f);
    LAND_LUT[off + 2] = Math.round(s0.b + (s1.b - s0.b) * f);
    LAND_LUT[off + 3] = Math.round(s0.a + (s1.a - s0.a) * f);
  }
})();

/* ============================================================================
   Pre-baked 360 x 181 (1°) Physical Relief Textures (Bathymetry + Topography)
   Baked ONCE at module load for 0 ms per-frame 3D Relief Globe shading!
============================================================================ */
export const TEX_W = 360;
export const TEX_H = 181;

// Major real-world mountain belts & plateaus for realistic topographic hillshade relief
const MOUNTAIN_RANGES: [number, number, number, number, number][] = [
  // [lon, lat, sx, sy, height]
  [85, 32, 12, 5, 1.0], // Himalayas & Tibetan Plateau
  [73, 37, 7, 5, 0.85], // Pamir / Karakoram / Hindu Kush
  [88, 43, 12, 4, 0.65], // Tian Shan / Altai
  [10, 46.5, 6, 2.5, 0.72], // Alps
  [22, 46, 5, 3, 0.45], // Carpathians / Balkans
  [44, 42.5, 5, 2.5, 0.75], // Caucasus
  [52, 33, 8, 5, 0.65], // Zagros / Iranian Plateau
  [60, 61, 3, 10, 0.45], // Ural Mountains
  [14, 64, 4, 6, 0.55], // Scandinavian Mountains
  [-110, 43, 8, 12, 0.85], // Rocky Mountains
  [-120, 56, 7, 7, 0.72], // Canadian Rockies / Coast Mtns
  [-100, 21, 5, 6, 0.65], // Sierra Madre
  [-70, -18, 4, 15, 0.95], // Central Andes
  [-71, -41, 3, 12, 0.82], // Southern Andes
  [-75, 4, 4, 7, 0.78], // Northern Andes
  [37, 6, 5, 8, 0.75], // Ethiopian Highlands / East African Rift
  [27, -26, 6, 6, 0.55], // Drakensberg / Southern Africa Plateau
  [-4, 32, 7, 2.5, 0.55], // Atlas Mountains
  [-42, 73, 12, 8, 0.78], // Greenland Ice Sheet Dome
  [148, -32, 4, 7, 0.42], // Great Dividing Range
  [171, -43, 2.5, 3, 0.62], // Southern Alps NZ
  [138, 36, 2.5, 4, 0.58], // Japanese Alps
];

// Major ocean ridges & deep basins for subtle bathymetric relief
const OCEAN_RIDGES: [number, number, number, number, number][] = [
  [-30, 32, 4, 18, 0.65], // North Mid-Atlantic Ridge
  [-14, -22, 4, 22, 0.65], // South Mid-Atlantic Ridge
  [-110, -15, 6, 24, 0.6], // East Pacific Rise
  [66, -18, 6, 18, 0.55], // Central Indian Ridge
  [160, 25, 16, 10, -0.55], // NW Pacific Abyssal Basin
  [-145, 18, 18, 12, -0.5], // Central Pacific Abyssal Plain
  [85, -35, 16, 12, -0.45], // Wharton / SE Indian Basin
];

function hashNoise(lon: number, lat: number): number {
  return (
    Math.sin(lon * 0.23 + lat * 0.37) * 0.42 +
    Math.sin(lon * 0.57 - lat * 0.43) * 0.28 +
    Math.cos(lon * 1.19 + lat * 0.91) * 0.18 +
    Math.sin(lon * 2.41 - lat * 2.13) * 0.12
  );
}

// Major arid/desert belts for realistic physical biome coloring (Sahara, Arabia, Central Asia, Outback, SW US)
const DESERT_BELTS: [number, number, number, number, number][] = [
  [12, 23, 24, 8, 1.0], // Sahara
  [46, 23, 10, 7, 0.95], // Arabian Desert
  [64, 41, 14, 7, 0.72], // Karakum / Kyzylkum / Central Asia
  [98, 42, 14, 6, 0.75], // Gobi / Taklamakan
  [132, -25, 13, 8, 0.9], // Australian Outback
  [-111, 32, 8, 6, 0.65], // Sonora / Mojave
  [18, -24, 6, 7, 0.7], // Kalahari / Namib
  [-69, -23, 3, 8, 0.65], // Atacama
];

function desertFactorAt(lon: number, lat: number): number {
  let d = 0;
  for (let i = 0; i < DESERT_BELTS.length; i++) {
    const [dlon0, dlat0, sx, sy, amp] = DESERT_BELTS[i];
    const dlon = ((lon - dlon0 + 540) % 360) - 180;
    const dx = dlon / sx;
    const dy = (lat - dlat0) / sy;
    const d2 = dx * dx + dy * dy;
    if (d2 > 10) continue;
    d += amp * Math.exp(-0.5 * d2);
  }
  return clamp(d, 0, 1);
}

function landElevationAt(lon: number, lat: number): number {
  let h = 0.16 + 0.09 * hashNoise(lon, lat);
  for (let i = 0; i < MOUNTAIN_RANGES.length; i++) {
    const [mlon, mlat, sx, sy, amp] = MOUNTAIN_RANGES[i];
    const dlon = ((lon - mlon + 540) % 360) - 180;
    const dx = dlon / sx;
    const dy = (lat - mlat) / sy;
    const d2 = dx * dx + dy * dy;
    if (d2 > 12) continue;
    const ridge = 0.78 + 0.34 * Math.abs(hashNoise(lon * 1.9, lat * 1.9));
    h += amp * Math.exp(-0.5 * d2) * ridge;
  }
  return clamp(h, 0, 1.4);
}

function oceanDepthAt(lon: number, lat: number): number {
  let d = 0.42 + 0.12 * hashNoise(lon * 0.85, lat * 0.85);
  for (let i = 0; i < OCEAN_RIDGES.length; i++) {
    const [rlon, rlat, sx, sy, amp] = OCEAN_RIDGES[i];
    const dlon = ((lon - rlon + 540) % 360) - 180;
    const dx = dlon / sx;
    const dy = (lat - rlat) / sy;
    const d2 = dx * dx + dy * dy;
    if (d2 > 12) continue;
    d += amp * Math.exp(-0.5 * d2);
  }
  return clamp(d, 0, 1);
}

export const RELIEF_LAND_U32 = new Uint32Array(TEX_W * TEX_H);
export const RELIEF_OCEAN_U32 = new Uint32Array(TEX_W * TEX_H);

(() => {
  const landBytes = new Uint8ClampedArray(RELIEF_LAND_U32.buffer);
  const oceanBytes = new Uint8ClampedArray(RELIEF_OCEAN_U32.buffer);

  for (let ty = 0; ty < TEX_H; ty++) {
    const lat = -90 + ty;
    const absLat = Math.abs(lat);
    for (let tx = 0; tx < TEX_W; tx++) {
      const lon = -180 + tx;
      const idx = (ty * TEX_W + tx) * 4;

      // Crisp NW directional hillshade slope for unmistakable 3D physical relief
      const hC = landElevationAt(lon, lat);
      const hE = landElevationAt(lon + 1.0, lat);
      const hN = landElevationAt(lon, Math.min(89, lat + 1.0));
      const slopeL = (hN - hC) * 3.1 - (hE - hC) * 2.6;
      const shadeL = clamp(1 + slopeL * 1.15, 0.46, 1.56);
      const desert = desertFactorAt(lon, lat);

      // Physical Relief Globe palette: lush lowlands, warm desert plateaus, sculpted rock mountains, glacier peaks
      let lr: number;
      let lg: number;
      let lb: number;
      if (absLat > 69 || hC > 0.96) {
        // Polar ice sheets & high alpine snow
        lr = 204;
        lg = 218;
        lb = 226;
      } else if (hC > 0.5) {
        // Mountain ranges (sculpted terracotta-granite -> pale alpine ridges)
        const f = clamp((hC - 0.5) / 0.46, 0, 1);
        lr = 114 + f * 84;
        lg = 112 + f * 78;
        lb = 92 + f * 86;
      } else {
        // Lowlands & plains blended with arid desert plateaus
        const f = clamp(hC / 0.5, 0, 1);
        const vegR = 42 + f * 44;
        const vegG = 82 + f * 38;
        const vegB = 64 + f * 26;
        const aridR = 144 + f * 22;
        const aridG = 122 + f * 18;
        const aridB = 86 + f * 14;
        lr = vegR * (1 - desert) + aridR * desert;
        lg = vegG * (1 - desert) + aridG * desert;
        lb = vegB * (1 - desert) + aridB * desert;
      }

      landBytes[idx] = clamp(Math.round(lr * shadeL), 18, 242);
      landBytes[idx + 1] = clamp(Math.round(lg * shadeL), 28, 246);
      landBytes[idx + 2] = clamp(Math.round(lb * shadeL), 28, 250);
      landBytes[idx + 3] = 255;

      // Sculpted Bathymetric Ocean Relief (deep sapphire trenches -> mid-ocean ridges)
      const oC = oceanDepthAt(lon, lat);
      const oE = oceanDepthAt(lon + 1.4, lat);
      const oN = oceanDepthAt(lon, Math.min(89, lat + 1.4));
      const slopeO = (oN - oC) * 2.1 - (oE - oC) * 1.8;
      const shadeO = clamp(1 + slopeO * 0.95, 0.65, 1.38);

      const or = (10 + oC * 22) * shadeO;
      const og = (34 + oC * 44) * shadeO;
      const ob = (64 + oC * 56) * shadeO;

      oceanBytes[idx] = clamp(Math.round(or), 6, 58);
      oceanBytes[idx + 1] = clamp(Math.round(og), 18, 108);
      oceanBytes[idx + 2] = clamp(Math.round(ob), 36, 148);
      oceanBytes[idx + 3] = 255;
    }
  }
})();

export function bakeOceanTexture(
  outU32: Uint32Array,
  layer: LayerId,
  year: number,
  levers: Levers,
  regionalLevers: RegionalLeversMap
): void {
  const mult = layerMultipliers(year, levers);
  const effects = buildActiveRegionEffects(regionalLevers, year);
  const effCount = effects.length;
  const isTotal = layer === 'total';
  const normP = WORLD_GRID.norm.plastic;
  const normG = WORLD_GRID.norm.ghost_nets;
  const normC = WORLD_GRID.norm.chem_oil;
  const normB = WORLD_GRID.norm.barrels;
  const singleNorm = isTotal ? normP : WORLD_GRID.norm[layer];

  for (let ty = 0; ty < TEX_H; ty++) {
    const gy = ty * 2;
    const gRow = gy * GRID_NX;
    const tRow = ty * TEX_W;
    for (let tx = 0; tx < TEX_W; tx++) {
      const gIdx = gRow + tx * 2;
      let mP = mult.plastic;
      let mG = mult.ghost_nets;
      let mC = mult.chem_oil;
      let mB = mult.barrels;

      if (effCount > 0) {
        for (let e = 0; e < effCount; e++) {
          const ef = effects[e];
          const mw = ef.mask[gIdx];
          if (mw <= 0.002) continue;
          mP *= 1 - ef.redPlastic * mw;
          mG *= 1 - ef.redGhost * mw;
          mC *= 1 - ef.redChem * mw;
          mB *= 1 - ef.redBarrels * mw;
        }
      }

      let tVal: number;
      if (isTotal) {
        tVal = combineTotal(
          valueToTFast(normP[gIdx] * mP),
          valueToTFast(normG[gIdx] * mG),
          valueToTFast(normC[gIdx] * mC),
          valueToTFast(normB[gIdx] * mB)
        );
      } else {
        const m =
          layer === 'plastic'
            ? mP
            : layer === 'ghost_nets'
            ? mG
            : layer === 'chem_oil'
            ? mC
            : mB;
        tVal = valueToTFast(singleNorm[gIdx] * m);
      }

      outU32[tRow + tx] = COLOR_LUT_U32[(tVal * 255 + 0.5) | 0];
    }
  }
}

export function bakeLandTexture(
  outU32: Uint32Array,
  year: number,
  levers: Levers
): void {
  const r = ramp(year);
  const landRed = 0.82 * r * (0.52 * (levers.reduce / 100) + 0.48 * (levers.collect / 100));
  const f = yearFactor('plastic', year) * (1 - landRed);
  const landNorm = WORLD_GRID.land;

  for (let ty = 0; ty < TEX_H; ty++) {
    const gRow = ty * 2 * GRID_NX;
    const tRow = ty * TEX_W;
    for (let tx = 0; tx < TEX_W; tx++) {
      const tVal = valueToTFast(landNorm[gRow + tx * 2] * f);
      outU32[tRow + tx] = LAND_LUT_U32[(tVal * 255 + 0.5) | 0];
    }
  }
}

export const LEGEND_GRADIENT_CSS =
  'linear-gradient(90deg, rgba(11,42,54,0.3) 0%, rgba(22,78,93,0.75) 15%, rgba(94,143,150,0.85) 35%, #E6AD47 55%, #E86A58 75%, #C2413A 100%)';

export interface SeverityInfo {
  label: BilingualText;
  color: string;
}

export function severity(index: number): SeverityInfo {
  if (index < 20) return { label: { de: 'gering', en: 'low' }, color: '#5E8F96' };
  if (index < 40) return { label: { de: 'mäßig', en: 'moderate' }, color: '#8FB0B4' };
  if (index < 60) return { label: { de: 'erhöht', en: 'elevated' }, color: '#E6AD47' };
  if (index < 80) return { label: { de: 'hoch', en: 'high' }, color: '#E86A58' };
  return { label: { de: 'kritisch', en: 'critical' }, color: '#C2413A' };
}

/* ============================================================================
   Basins (Eriksen et al. 2014)
============================================================================ */
export type BasinId =
  | 'north_pacific'
  | 'south_pacific'
  | 'north_atlantic'
  | 'south_atlantic'
  | 'indian'
  | 'mediterranean'
  | 'north_baltic'
  | 'arctic'
  | 'southern'
  | 'black_sea';

export interface BasinInfo {
  id: BasinId;
  name: BilingualText;
  eriksenMassTonnes: number | null;
}

export const BASINS: Record<BasinId, BasinInfo> = {
  north_pacific: {
    id: 'north_pacific',
    name: { de: 'Nordpazifik', en: 'North Pacific' },
    eriksenMassTonnes: 96400,
  },
  north_atlantic: {
    id: 'north_atlantic',
    name: { de: 'Nordatlantik', en: 'North Atlantic' },
    eriksenMassTonnes: 56470,
  },
  indian: {
    id: 'indian',
    name: { de: 'Indischer Ozean', en: 'Indian Ocean' },
    eriksenMassTonnes: 59130,
  },
  south_pacific: {
    id: 'south_pacific',
    name: { de: 'Südpazifik', en: 'South Pacific' },
    eriksenMassTonnes: 21020,
  },
  south_atlantic: {
    id: 'south_atlantic',
    name: { de: 'Südatlantik', en: 'South Atlantic' },
    eriksenMassTonnes: 12780,
  },
  mediterranean: {
    id: 'mediterranean',
    name: { de: 'Mittelmeer', en: 'Mediterranean Sea' },
    eriksenMassTonnes: 23150,
  },
  north_baltic: {
    id: 'north_baltic',
    name: { de: 'Nord- & Ostsee', en: 'North & Baltic Seas' },
    eriksenMassTonnes: null,
  },
  arctic: {
    id: 'arctic',
    name: { de: 'Arktischer Ozean', en: 'Arctic Ocean' },
    eriksenMassTonnes: null,
  },
  southern: {
    id: 'southern',
    name: { de: 'Südlicher Ozean', en: 'Southern Ocean' },
    eriksenMassTonnes: null,
  },
  black_sea: {
    id: 'black_sea',
    name: { de: 'Schwarzes Meer', en: 'Black Sea' },
    eriksenMassTonnes: null,
  },
};

export function classifyBasin(lon: number, lat: number): BasinId {
  if (lat > 66) return 'arctic';
  if (lat < -60) return 'southern';

  if (lat >= 30 && lat <= 46 && lon >= -6 && lon <= 36) {
    if (lon > 27 && lat > 40.5) return 'black_sea';
    return 'mediterranean';
  }

  if (lat >= 51 && lat <= 66 && lon >= -4 && lon <= 31) return 'north_baltic';

  if (lat >= 0) {
    const border = lat < 15 ? -84 : -105;
    if (lon >= 30 && lon <= 100 && lat < 30) return 'indian';
    if (lon >= 100 || lon < border) return 'north_pacific';
    return 'north_atlantic';
  } else {
    if (lon > 147 || lon < -70) return 'south_pacific';
    if (lon >= -70 && lon <= 20) return 'south_atlantic';
    return 'indian';
  }
}

/* ============================================================================
   Gyres (ocean current loops rendered on the 3D globe)
============================================================================ */
export interface GyreLoop {
  id: string;
  type: 'Feature';
  geometry: {
    type: 'LineString';
    coordinates: [number, number][];
  };
  properties: { id: string };
}

function makeEllipse(id: string, cx: number, cy: number, rx: number, ry: number): GyreLoop {
  const coords: [number, number][] = [];
  const steps = 48;
  for (let i = 0; i <= steps; i++) {
    const theta = (i / steps) * Math.PI * 2;
    let lon = cx + rx * Math.cos(theta);
    if (lon > 180) lon -= 360;
    if (lon < -180) lon += 360;
    const lat = cy + ry * Math.sin(theta);
    coords.push([lon, lat]);
  }
  return {
    id,
    type: 'Feature',
    geometry: { type: 'LineString', coordinates: coords },
    properties: { id },
  };
}

export const GYRES: GyreLoop[] = [
  makeEllipse('np', -150, 32, 35, 12),
  makeEllipse('na', -50, 30, 25, 11),
  makeEllipse('sp', -110, -30, 30, 11),
  makeEllipse('sa', -15, -28, 18, 9),
  makeEllipse('io', 75, -28, 25, 10),
];
