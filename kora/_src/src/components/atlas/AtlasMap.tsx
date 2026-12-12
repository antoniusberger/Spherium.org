import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  geoCircle,
  geoDistance,
  geoGraticule10,
  geoOrthographic,
  geoPath,
  GeoProjection,
} from 'd3-geo';
import { feature, mesh } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { Feature, FeatureCollection, MultiLineString } from 'geojson';
import { HOTSPOT_ZONES } from '../../data/oceanData';
import {
  areLeversZero,
  bakeLandTexture,
  bakeOceanTexture,
  BASINS,
  classifyBasin,
  GYRES,
  intensityAt,
  KERNELS,
  landIntensityAt,
  RELIEF_LAND_U32,
  RELIEF_OCEAN_U32,
  severity,
  TEX_H,
  TEX_W,
} from '../../model/pollutionModel';
import { useAtlas } from '../../state/AtlasContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { Cite } from '../common/Cite';

export interface AtlasMapHandle {
  zoomBy: (factor: number) => void;
  reset: () => void;
  flyTo: (lon: number, lat: number, k?: number) => void;
  toggleSpin: () => void;
  getViewState: () => { lat: number; lon: number; zoom: number };
}

interface GeoDataBundle {
  countries: FeatureCollection;
  borders: MultiLineString;
  coastlines: MultiLineString;
}

interface WorldAtlasTopology extends Topology {
  objects: {
    countries: GeometryCollection;
  };
}

interface GlobeView {
  rotLon: number;
  rotLat: number;
  zoom: number;
}

const DEFAULT_VIEW: GlobeView = {
  rotLon: -10,
  rotLat: -24,
  zoom: 1,
};

function sphZoomToKora(z: number): number {
  return Math.max(1.0, Math.min(4.5, Math.pow(1.26, z - 2.8)));
}

function koraZoomToSph(k: number): number {
  return Math.max(1.0, Math.min(12.0, 2.8 + Math.log(Math.max(0.6, k)) / Math.log(1.26)));
}

function getInitialKoraView(): { view: GlobeView; fromUrl: boolean } {
  const sv = typeof window !== 'undefined' ? window.SpheriumState?.getInitialView?.({ module: 'kora' }) : null;
  if (sv && Number.isFinite(sv.lat) && Number.isFinite(sv.lon)) {
    return {
      view: {
        rotLon: -sv.lon,
        rotLat: -Math.max(-75, Math.min(75, sv.lat)),
        zoom: sphZoomToKora(sv.zoom ?? 2.8),
      },
      fromUrl: Boolean(sv.fromUrl),
    };
  }
  return { view: { ...DEFAULT_VIEW }, fromUrl: false };
}

const D2R = Math.PI / 180;
const R2D = 180 / Math.PI;
const GRATICULE = geoGraticule10();

function shortestAngleDelta(from: number, to: number): number {
  let diff = ((to - from + 540) % 360) - 180;
  if (diff < -180) diff += 360;
  return diff;
}

function formatCoord(lon: number, lat: number): string {
  const ns = lat >= 0 ? 'N' : 'S';
  const ew = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(1).replace('.', ',')}° ${ns} · ${Math.abs(lon)
    .toFixed(1)
    .replace('.', ',')}° ${ew}`;
}

export const AtlasMap = forwardRef<
  AtlasMapHandle,
  {
    onZoomChange?: (k: number) => void;
    onSpinChange?: (spinning: boolean) => void;
  }
>(({ onZoomChange, onSpinChange }, ref) => {
  const { lang, t } = useLanguage();
  const {
    layer,
    year,
    levers,
    regionalLevers,
    selectedZoneId,
    panel,
    inspectPoint,
    showLandPollution,
    openZone,
    inspect,
    markInteracted,
  } = useAtlas();

  const containerRef = useRef<HTMLDivElement | null>(null);
  const globeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const landHitCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const oceanOffscreenRef = useRef<HTMLCanvasElement | null>(null);
  const landOffscreenRef = useRef<HTMLCanvasElement | null>(null);
  const oceanReliefOffRef = useRef<HTMLCanvasElement | null>(null);
  const landReliefOffRef = useRef<HTMLCanvasElement | null>(null);

  // Direct DOM refs for 0-React-render marker positioning at 60 FPS
  const markerRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const barrelRefs = useRef<Record<number, HTMLButtonElement | null>>({});

  // Pre-baked 360x181 RGBA textures (recomputed ONLY when data state changes)
  const oceanTexU32Ref = useRef<Uint32Array>(new Uint32Array(TEX_W * TEX_H));
  const landTexU32Ref = useRef<Uint32Array>(new Uint32Array(TEX_W * TEX_H));

  const initialKoraRef = useRef(getInitialKoraView());
  const [size, setSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [geoLoaded, setGeoLoaded] = useState(false);
  const [autoSpin, setAutoSpin] = useState(!initialKoraRef.current.fromUrl);

  const [hoverInfo, setHoverInfo] = useState<{
    x: number;
    y: number;
    lon: number;
    lat: number;
    title: string;
    index: number;
    severityLabel: string;
    severityColor: string;
    isLand: boolean;
  } | null>(null);

  const [hoveredBarrel, setHoveredBarrel] = useState<{
    x: number;
    y: number;
    name: string;
    sourceIds: string[];
  } | null>(null);

  // Mutable refs for 60 FPS zero-re-render loop
  const viewRef = useRef<GlobeView>({ ...initialKoraRef.current.view });
  const sizeRef = useRef(size);
  sizeRef.current = size;
  const panelRef = useRef(panel);
  panelRef.current = panel;
  const layerRef = useRef(layer);
  layerRef.current = layer;
  const selectedZoneIdRef = useRef(selectedZoneId);
  selectedZoneIdRef.current = selectedZoneId;
  const inspectPointRef = useRef(inspectPoint);
  inspectPointRef.current = inspectPoint;
  const showLandRef = useRef(showLandPollution);
  showLandRef.current = showLandPollution;
  const regionalLeversRef = useRef(regionalLevers);
  regionalLeversRef.current = regionalLevers;
  const yearRef = useRef(year);
  yearRef.current = year;
  const leversRef = useRef(levers);
  leversRef.current = levers;

  const geoDataRef = useRef<GeoDataBundle | null>(null);
  const loaded10mRef = useRef(false);
  const loading10mRef = useRef(false);
  const hitDirtyRef = useRef(true);
  const interactingRef = useRef(false);

  const animRafRef = useRef<number | null>(null);
  const spinRafRef = useRef<number | null>(null);
  const paintRafRef = useRef<number | null>(null);
  const hoverRafRef = useRef<number | null>(null);

  const dragRef = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    startRotLon: number;
    startRotLat: number;
  }>({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    startRotLon: 0,
    startRotLat: 0,
  });

  // Compute current globe geometry & projection from refs
  const getGeomAndProj = useCallback((): {
    cx: number;
    cy: number;
    r: number;
    proj: GeoProjection | null;
  } => {
    const { w, h } = sizeRef.current;
    if (w < 20 || h < 20) return { cx: 0, cy: 0, r: 0, proj: null };
    const leftReserve = w >= 768 ? 78 : 0;
    const rightReserve = panelRef.current !== 'none' && w >= 1024 ? 390 : w >= 1024 ? 170 : 0;
    const availW = Math.max(220, w - leftReserve - rightReserve);
    const topPad = w >= 768 ? 86 : 74;
    const bottomPad = w >= 768 ? 168 : 132;
    const availH = Math.max(200, h - topPad - bottomPad);
    const baseR = Math.min(w, h) * 0.39;
    const cx = panelRef.current !== 'none' && w >= 1024 ? (w - 380) * 0.5 : w * 0.5;
    const cy = h * 0.5;
    const r = Math.max(85, baseR * viewRef.current.zoom);
    const proj = geoOrthographic()
      .clipAngle(90)
      .precision(0.5)
      .translate([cx, cy])
      .scale(r)
      .rotate([viewRef.current.rotLon, viewRef.current.rotLat, 0]);
    return { cx, cy, r, proj };
  }, []);

  // =========================================================================
  // ULTRA-FAST 60 FPS SINGLE-PASS GLOBE PAINTER (Zero React Re-Renders!)
  // =========================================================================
  const paintNow = useCallback(() => {
    const canvas = globeCanvasRef.current;
    const { w, h } = sizeRef.current;
    if (!canvas || w < 20 || h < 20) return;

    const { cx, cy, r, proj } = getGeomAndProj();
    if (!proj || r <= 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(w * dpr);
    const targetH = Math.round(h * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    hitDirtyRef.current = true;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // 1. Atmospheric Halo (crisp sapphire-cyan glow against deep obsidian space)
    const halo = ctx.createRadialGradient(cx, cy, r * 0.9, cx, cy, r * 1.18);
    halo.addColorStop(0, 'rgba(66, 198, 224, 0.28)');
    halo.addColorStop(0.45, 'rgba(26, 98, 128, 0.14)');
    halo.addColorStop(1, 'rgba(5, 10, 16, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.18, 0, Math.PI * 2);
    ctx.fill();

    // 2. Clip to Sphere
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();

    // 3. Project Pre-baked 3D Bathymetric Relief + Topographic Land Relief + Pollution Textures!
    const hs = interactingRef.current || w < 768 ? 5 : 4;
    const x0 = Math.max(0, Math.floor((cx - r) / hs));
    const y0 = Math.max(0, Math.floor((cy - r) / hs));
    const x1 = Math.min(Math.ceil(w / hs), Math.ceil((cx + r) / hs));
    const y1 = Math.min(Math.ceil(h / hs), Math.ceil((cy + r) / hs));
    const gw = Math.max(1, x1 - x0);
    const gh = Math.max(1, y1 - y0);

    const ensureOff = (refObj: React.MutableRefObject<HTMLCanvasElement | null>) => {
      if (!refObj.current) refObj.current = document.createElement('canvas');
      if (refObj.current.width !== gw || refObj.current.height !== gh) {
        refObj.current.width = gw;
        refObj.current.height = gh;
      }
      return refObj.current;
    };

    const oceanReliefOff = ensureOff(oceanReliefOffRef);
    const landReliefOff = ensureOff(landReliefOffRef);
    const oceanOff = ensureOff(oceanOffscreenRef);
    const drawLandHeat = showLandRef.current;
    const landOff = drawLandHeat ? ensureOff(landOffscreenRef) : null;

    const orCtx = oceanReliefOff.getContext('2d');
    const lrCtx = landReliefOff.getContext('2d');
    const oCtx = oceanOff.getContext('2d');
    const lOffCtx = landOff ? landOff.getContext('2d') : null;

    if (orCtx && lrCtx && oCtx) {
      const orImg = orCtx.createImageData(gw, gh);
      const orU32 = new Uint32Array(orImg.data.buffer);
      const lrImg = lrCtx.createImageData(gw, gh);
      const lrU32 = new Uint32Array(lrImg.data.buffer);
      const oImg = oCtx.createImageData(gw, gh);
      const oU32 = new Uint32Array(oImg.data.buffer);
      const lImg = lOffCtx ? lOffCtx.createImageData(gw, gh) : null;
      const lU32 = lImg ? new Uint32Array(lImg.data.buffer) : null;

      const oceanTex = oceanTexU32Ref.current;
      const landTex = landTexU32Ref.current;

      const lambda0 = -viewRef.current.rotLon * D2R;
      const phi0 = -viewRef.current.rotLat * D2R;
      const sinPhi0 = Math.sin(phi0);
      const cosPhi0 = Math.cos(phi0);
      const invR = 1 / r;

      for (let gy = 0; gy < gh; gy++) {
        const py = (y0 + gy) * hs + hs * 0.5;
        const ny = -(py - cy) * invR;
        const ny2 = ny * ny;
        if (ny2 >= 1) continue;
        const rowOff = gy * gw;
        for (let gx = 0; gx < gw; gx++) {
          const px = (x0 + gx) * hs + hs * 0.5;
          const nx = (px - cx) * invR;
          const r2 = nx * nx + ny2;
          if (r2 >= 1) continue;

          const nz = Math.sqrt(1 - r2);
          const sinLat = ny * cosPhi0 + nz * sinPhi0;
          const latDeg = Math.asin(sinLat < -1 ? -1 : sinLat > 1 ? 1 : sinLat) * R2D;
          let lonDeg = (lambda0 + Math.atan2(nx, nz * cosPhi0 - ny * sinPhi0)) * R2D;
          if (lonDeg > 180) lonDeg -= 360;
          else if (lonDeg < -180) lonDeg += 360;

          let tx = (lonDeg + 180.5) | 0;
          if (tx < 0) tx += TEX_W;
          else if (tx >= TEX_W) tx -= TEX_W;
          let ty = (latDeg + 90.5) | 0;
          if (ty < 0) ty = 0;
          else if (ty >= TEX_H) ty = TEX_H - 1;
          const tIdx = ty * TEX_W + tx;

          const pIdx = rowOff + gx;
          orU32[pIdx] = RELIEF_OCEAN_U32[tIdx];
          lrU32[pIdx] = RELIEF_LAND_U32[tIdx];
          oU32[pIdx] = oceanTex[tIdx];
          if (lU32) lU32[pIdx] = landTex[tIdx];
        }
      }

      orCtx.putImageData(orImg, 0, 0);
      lrCtx.putImageData(lrImg, 0, 0);
      oCtx.putImageData(oImg, 0, 0);
      if (lOffCtx && lImg) lOffCtx.putImageData(lImg, 0, 0);

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'low';

      // Draw sculpted bathymetric ocean relief base
      ctx.drawImage(oceanReliefOff, x0 * hs, y0 * hs, gw * hs, gh * hs);

      // Subtle spherical graticule over ocean
      const path = geoPath(proj, ctx);
      ctx.beginPath();
      path(GRATICULE);
      ctx.strokeStyle = 'rgba(200, 230, 245, 0.065)';
      ctx.lineWidth = 0.5;
      ctx.stroke();

      // Draw ocean pollution heatmap over bathymetry
      ctx.drawImage(oceanOff, x0 * hs, y0 * hs, gw * hs, gh * hs);
    }

    const path = geoPath(proj, ctx);

    // 4. Natural Earth Topographic Relief Landmasses (+ Clipped Land Pollution + High-Contrast Borders!)
    const geoData = geoDataRef.current;
    if (geoData) {
      ctx.save();
      ctx.beginPath();
      path(geoData.countries);
      ctx.clip();

      // Sculpted 3D mountain & highland relief texture clipped strictly to landmasses!
      ctx.drawImage(landReliefOff, x0 * hs, y0 * hs, gw * hs, gh * hs);

      // Optional land-based mismanaged plastic overlay (translucent so relief stays visible!)
      if (drawLandHeat && landOff) {
        ctx.save();
        ctx.globalAlpha = 0.68;
        ctx.drawImage(landOff, x0 * hs, y0 * hs, gw * hs, gh * hs);
        ctx.restore();
      }
      ctx.restore();

      // Subtle continental shelf glow around coastlines
      ctx.beginPath();
      path(geoData.coastlines);
      ctx.strokeStyle = 'rgba(110, 198, 224, 0.28)';
      ctx.lineWidth = 3.2;
      ctx.stroke();

      // Crisp high-contrast country borders (always visible)
      ctx.beginPath();
      path(geoData.borders);
      ctx.strokeStyle = 'rgba(248, 244, 236, 0.72)';
      ctx.lineWidth = 0.95;
      ctx.stroke();

      // Razor-sharp coastlines
      ctx.beginPath();
      path(geoData.coastlines);
      ctx.strokeStyle = 'rgba(248, 244, 236, 0.94)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    // 5. Ocean Gyres & Selected Zone Dashed Circle directly on Canvas
    ctx.save();
    ctx.setLineDash([5, 6]);
    ctx.strokeStyle = 'rgba(242, 236, 225, 0.14)';
    ctx.lineWidth = 1;
    for (let i = 0; i < GYRES.length; i++) {
      ctx.beginPath();
      path(GYRES[i] as unknown as Feature);
      ctx.stroke();
    }

    const selId = selectedZoneIdRef.current;
    if (selId) {
      const selZone = HOTSPOT_ZONES.find((z) => z.id === selId);
      if (selZone) {
        const hasReg = !areLeversZero(regionalLeversRef.current[selZone.id]);
        const idx = intensityAt(
          layerRef.current,
          selZone.lon,
          selZone.lat,
          yearRef.current,
          leversRef.current,
          regionalLeversRef.current
        );
        const col = hasReg ? '#34BFA6' : severity(idx).color;
        const circleGeo = geoCircle()
          .center([selZone.lon, selZone.lat])
          .radius(selZone.radiusDeg)
          .precision(6)();
        ctx.beginPath();
        path(circleGeo);
        ctx.fillStyle = hasReg ? 'rgba(52, 191, 166, 0.14)' : 'rgba(232, 106, 88, 0.12)';
        ctx.fill();
        ctx.setLineDash([7, 4]);
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }
    }
    ctx.restore();

    // Inspector Pin directly on Canvas
    const insp = inspectPointRef.current;
    if (insp) {
      const front: [number, number] = [-viewRef.current.rotLon, -viewRef.current.rotLat];
      if (geoDistance([insp.lon, insp.lat], front) < Math.PI / 2 - 0.04) {
        const p = proj([insp.lon, insp.lat]);
        if (p) {
          ctx.beginPath();
          ctx.arc(p[0], p[1], 8, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(242, 236, 225, 0.85)';
          ctx.lineWidth = 1.4;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(p[0], p[1], 3.5, 0, Math.PI * 2);
          ctx.fillStyle = insp.isLand ? '#E6AD47' : '#34BFA6';
          ctx.fill();
        }
      }
    }

    // 6. 3D Spherical Limb Shading
    const limbGrad = ctx.createRadialGradient(
      cx - r * 0.25,
      cy - r * 0.25,
      r * 0.3,
      cx,
      cy,
      r
    );
    limbGrad.addColorStop(0, 'rgba(242, 236, 225, 0.05)');
    limbGrad.addColorStop(0.68, 'rgba(11, 42, 54, 0)');
    limbGrad.addColorStop(1, 'rgba(4, 15, 21, 0.56)');
    ctx.fillStyle = limbGrad;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    ctx.restore();

    // 7. Crisp Atmospheric Rim Outline
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(52, 191, 166, 0.34)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // 8. Position HTML Markers strictly on the visible front sphere (never floating off into space!)
    const frontCenter: [number, number] = [-viewRef.current.rotLon, -viewRef.current.rotLat];
    const maxMarkerR = r * 0.93;
    for (let i = 0; i < HOTSPOT_ZONES.length; i++) {
      const z = HOTSPOT_ZONES[i];
      const btn = markerRefs.current[z.id];
      if (!btn) continue;
      const angularDist = geoDistance([z.lon, z.lat], frontCenter);
      const p = angularDist < Math.PI / 2 - 0.16 ? proj([z.lon, z.lat]) : null;
      const inBounds =
        p !== null &&
        Number.isFinite(p[0]) &&
        Number.isFinite(p[1]) &&
        Math.hypot(p[0] - cx, p[1] - cy) <= maxMarkerR &&
        p[0] > 48 &&
        p[0] < w - 48 &&
        p[1] > 64 &&
        p[1] < h - 120;

      if (!inBounds || !p) {
        btn.style.visibility = 'hidden';
        btn.style.opacity = '0';
        btn.style.pointerEvents = 'none';
        continue;
      }
      btn.style.visibility = 'visible';
      btn.style.opacity = '1';
      btn.style.pointerEvents = 'auto';
      btn.style.transform = `translate3d(${p[0]}px, ${p[1]}px, 0) translate(-50%, -50%)`;
    }

    if (layerRef.current === 'barrels') {
      for (let i = 0; i < KERNELS.barrels.length; i++) {
        const k = KERNELS.barrels[i];
        const btn = barrelRefs.current[i];
        if (!btn || !k.name) continue;
        const angularDist = geoDistance([k.lon, k.lat], frontCenter);
        const p = angularDist < Math.PI / 2 - 0.14 ? proj([k.lon, k.lat]) : null;
        const inBounds =
          p !== null &&
          Number.isFinite(p[0]) &&
          Number.isFinite(p[1]) &&
          Math.hypot(p[0] - cx, p[1] - cy) <= r * 0.95;

        if (!inBounds || !p) {
          btn.style.visibility = 'hidden';
          btn.style.opacity = '0';
          btn.style.pointerEvents = 'none';
          continue;
        }
        btn.style.visibility = 'visible';
        btn.style.opacity = '1';
        btn.style.pointerEvents = 'auto';
        btn.style.transform = `translate3d(${p[0]}px, ${p[1]}px, 0) translate(-50%, -50%)`;
      }
    }
  }, [getGeomAndProj]);

  const schedulePaint = useCallback(() => {
    if (paintRafRef.current !== null) return;
    paintRafRef.current = requestAnimationFrame(() => {
      paintRafRef.current = null;
      paintNow();
    });
  }, [paintNow]);

  // Lazy Land Hit-Test Canvas (rebuilt ONLY on click/hover when idle!)
  const isPixelLand = useCallback(
    (px: number, py: number): boolean => {
      const hitCanvas = landHitCanvasRef.current;
      const geoData = geoDataRef.current;
      const { w, h } = sizeRef.current;
      if (!hitCanvas || !geoData || w < 20 || h < 20) return false;

      if (hitDirtyRef.current) {
        if (hitCanvas.width !== w || hitCanvas.height !== h) {
          hitCanvas.width = w;
          hitCanvas.height = h;
        }
        const hCtx = hitCanvas.getContext('2d', { willReadFrequently: true });
        const { proj } = getGeomAndProj();
        if (hCtx && proj) {
          hCtx.clearRect(0, 0, w, h);
          const hitPath = geoPath(proj, hCtx);
          hCtx.beginPath();
          hitPath(geoData.countries);
          hCtx.fillStyle = '#ffffff';
          hCtx.fill();
        }
        hitDirtyRef.current = false;
      }

      const hCtx = hitCanvas.getContext('2d', { willReadFrequently: true });
      if (!hCtx) return false;
      const sx = Math.max(0, Math.min(w - 1, Math.round(px)));
      const sy = Math.max(0, Math.min(h - 1, Math.round(py)));
      return hCtx.getImageData(sx, sy, 1, 1).data[3] > 0;
    },
    [getGeomAndProj]
  );

  // Bake 360x181 RGBA textures whenever data parameters change (< 0.8ms!)
  useEffect(() => {
    bakeOceanTexture(oceanTexU32Ref.current, layer, year, levers, regionalLevers);
    bakeLandTexture(landTexU32Ref.current, year, levers);
    schedulePaint();
  }, [layer, year, levers, regionalLevers, schedulePaint]);

  // Repaint on layout / toggle / selection changes
  useEffect(() => {
    schedulePaint();
  }, [size, panel, selectedZoneId, inspectPoint, showLandPollution, geoLoaded, schedulePaint]);

  // Parse TopoJSON
  const parseTopology = useCallback((topo: WorldAtlasTopology): GeoDataBundle => {
    const countries = feature(topo, topo.objects.countries) as unknown as FeatureCollection;
    const borders = mesh(
      topo,
      topo.objects.countries,
      (a, b) => a !== b
    ) as unknown as MultiLineString;
    const coastlines = mesh(
      topo,
      topo.objects.countries,
      (a, b) => a === b
    ) as unknown as MultiLineString;
    return { countries, borders, coastlines };
  }, []);

  // Load 50m TopoJSON on mount
  useEffect(() => {
    let cancelled = false;
    fetch('./geo/countries-50m.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((topo: WorldAtlasTopology) => {
        if (cancelled) return;
        geoDataRef.current = parseTopology(topo);
        setGeoLoaded(true);
        schedulePaint();
      })
      .catch((err) => console.error('[AtlasMap] Failed to load countries-50m.json', err));
    return () => {
      cancelled = true;
    };
  }, [parseTopology, schedulePaint]);

  const maybeLoad10m = useCallback(
    (z: number) => {
      if (z < 2.2 || loaded10mRef.current || loading10mRef.current) return;
      loading10mRef.current = true;
      fetch('./geo/countries-10m.json')
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json();
        })
        .then((topo: WorldAtlasTopology) => {
          geoDataRef.current = parseTopology(topo);
          loaded10mRef.current = true;
          schedulePaint();
        })
        .catch(() => {})
        .finally(() => {
          loading10mRef.current = false;
        });
    },
    [parseTopology, schedulePaint]
  );

  // ResizeObserver
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.round(entry.contentRect.width);
      const h = Math.round(entry.contentRect.height);
      if (w > 0 && h > 0) {
        setSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const cancelAnim = useCallback(() => {
    if (animRafRef.current !== null) {
      cancelAnimationFrame(animRafRef.current);
      animRafRef.current = null;
      interactingRef.current = false;
    }
  }, []);

  const animateViewTo = useCallback(
    (target: Partial<GlobeView>, durationMs = 700) => {
      cancelAnim();
      const start = { ...viewRef.current };
      const end: GlobeView = {
        rotLon: target.rotLon !== undefined ? target.rotLon : start.rotLon,
        rotLat:
          target.rotLat !== undefined
            ? Math.max(-75, Math.min(75, target.rotLat))
            : start.rotLat,
        zoom: target.zoom !== undefined ? Math.max(1, Math.min(4.5, target.zoom)) : start.zoom,
      };
      const dLon = shortestAngleDelta(start.rotLon, end.rotLon);
      const dLat = end.rotLat - start.rotLat;
      const dZoom = end.zoom - start.zoom;

      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced || durationMs <= 0) {
        viewRef.current = end;
        onZoomChange?.(end.zoom);
        maybeLoad10m(end.zoom);
        window.SpheriumState?.saveView?.({
          lat: -end.rotLat,
          lon: -end.rotLon,
          zoom: koraZoomToSph(end.zoom),
          planet: 'earth',
        });
        paintNow();
        return;
      }

      interactingRef.current = true;
      const t0 = performance.now();
      const step = (now: number) => {
        const p = Math.min(1, (now - t0) / durationMs);
        const e = 1 - Math.pow(1 - p, 3);
        const curZoom = start.zoom + dZoom * e;
        viewRef.current = {
          rotLon: start.rotLon + dLon * e,
          rotLat: start.rotLat + dLat * e,
          zoom: curZoom,
        };
        paintNow();
        if (p < 1) {
          animRafRef.current = requestAnimationFrame(step);
        } else {
          animRafRef.current = null;
          interactingRef.current = false;
          onZoomChange?.(curZoom);
          maybeLoad10m(curZoom);
          window.SpheriumState?.saveView?.({
            lat: -viewRef.current.rotLat,
            lon: -viewRef.current.rotLon,
            zoom: koraZoomToSph(curZoom),
            planet: 'earth',
          });
          paintNow();
        }
      };
      animRafRef.current = requestAnimationFrame(step);
    },
    [cancelAnim, onZoomChange, maybeLoad10m, paintNow]
  );

  // Calm Auto-Spin (Zero React re-renders! ~30fps throttled for ultra-low CPU!)
  useEffect(() => {
    onSpinChange?.(autoSpin);
    if (!autoSpin) {
      if (spinRafRef.current !== null) {
        cancelAnimationFrame(spinRafRef.current);
        spinRafRef.current = null;
      }
      return;
    }
    let last = performance.now();
    const tick = (now: number) => {
      const dt = now - last;
      if (dt >= 30 && !dragRef.current.active && animRafRef.current === null) {
        last = now;
        const clampedDt = Math.min(60, dt);
        viewRef.current.rotLon =
          ((viewRef.current.rotLon - clampedDt * 0.0045 + 540) % 360) - 180;
        paintNow();
      }
      spinRafRef.current = requestAnimationFrame(tick);
    };
    spinRafRef.current = requestAnimationFrame(tick);
    return () => {
      if (spinRafRef.current !== null) {
        cancelAnimationFrame(spinRafRef.current);
        spinRafRef.current = null;
      }
    };
  }, [autoSpin, onSpinChange, paintNow]);

  useEffect(() => {
    return () => {
      cancelAnim();
      if (spinRafRef.current) cancelAnimationFrame(spinRafRef.current);
      if (paintRafRef.current) cancelAnimationFrame(paintRafRef.current);
      if (hoverRafRef.current) cancelAnimationFrame(hoverRafRef.current);
    };
  }, [cancelAnim]);

  useImperativeHandle(
    ref,
    () => ({
      zoomBy: (factor: number) => {
        setAutoSpin(false);
        const nextZ = Math.max(1, Math.min(4.5, viewRef.current.zoom * factor));
        animateViewTo({ zoom: nextZ }, 280);
      },
      reset: () => {
        setAutoSpin(false);
        animateViewTo(DEFAULT_VIEW, 600);
      },
      flyTo: (lon: number, lat: number, k = 1.65) => {
        setAutoSpin(false);
        animateViewTo(
          {
            rotLon: -lon,
            rotLat: -Math.max(-72, Math.min(72, lat)),
            zoom: Math.max(1, Math.min(4.5, k)),
          },
          700
        );
      },
      toggleSpin: () => {
        markInteracted();
        setAutoSpin((prev) => !prev);
      },
      getViewState: () => ({
        lat: -viewRef.current.rotLat,
        lon: -viewRef.current.rotLon,
        zoom: koraZoomToSph(viewRef.current.zoom),
      }),
    }),
    [animateViewTo, markInteracted]
  );

  // Sync with SPHERIUM Shell events (flyto & zoom)
  useEffect(() => {
    const onFly = (e: Event) => {
      const d = (e as CustomEvent<{ lat: number; lon: number; zoom?: number }>).detail;
      if (!d) return;
      setAutoSpin(false);
      animateViewTo(
        {
          rotLon: -d.lon,
          rotLat: -Math.max(-72, Math.min(72, d.lat)),
          zoom: sphZoomToKora(d.zoom ?? 4.8),
        },
        720
      );
    };
    const onZoom = (e: Event) => {
      const d = (e as CustomEvent<{ delta: number }>).detail;
      if (!d) return;
      setAutoSpin(false);
      const nextZ = Math.max(1, Math.min(4.5, viewRef.current.zoom * (d.delta > 0 ? 1.28 : 0.78)));
      animateViewTo({ zoom: nextZ }, 240);
    };
    window.addEventListener('spherium:flyto', onFly);
    window.addEventListener('spherium:zoom', onZoom);
    return () => {
      window.removeEventListener('spherium:flyto', onFly);
      window.removeEventListener('spherium:zoom', onZoom);
    };
  }, [animateViewTo]);

  // Wheel listener: direct vertical scroll / pinch zooms in & out; horizontal trackpad swipe rotates globe!
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.25 && Math.abs(e.deltaX) > 2 && !e.ctrlKey) {
        // Horizontal two-finger trackpad swipe smoothly rotates the 3D globe
        e.preventDefault();
        setAutoSpin(false);
        markInteracted();
        viewRef.current.rotLon =
          ((viewRef.current.rotLon - e.deltaX * 0.28 + 540) % 360) - 180;
        paintNow();
        return;
      }
      if (Math.abs(e.deltaY) > 0.5) {
        // Direct smooth zoom on scroll wheel or trackpad pinch/scroll
        e.preventDefault();
        setAutoSpin(false);
        markInteracted();
        const scale = e.ctrlKey ? 0.0085 : 0.0024;
        const factor = Math.exp(-e.deltaY * scale);
        const nextZ = Math.max(1, Math.min(4.8, viewRef.current.zoom * factor));
        viewRef.current.zoom = nextZ;
        onZoomChange?.(nextZ);
        maybeLoad10m(nextZ);
        paintNow();
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [onZoomChange, maybeLoad10m, markInteracted, paintNow]);

  const moveDrag = useCallback(
    (clientX: number, clientY: number) => {
      if (!dragRef.current.active) return;
      const dx = clientX - dragRef.current.startX;
      const dy = clientY - dragRef.current.startY;
      if (!dragRef.current.moved && Math.hypot(dx, dy) > 3) {
        dragRef.current.moved = true;
        setHoverInfo(null);
        markInteracted();
      }
      const sensitivity = 0.36 / Math.max(1, viewRef.current.zoom * 0.62);
      viewRef.current.rotLon =
        ((dragRef.current.startRotLon + dx * sensitivity + 540) % 360) - 180;
      viewRef.current.rotLat = Math.max(
        -75,
        Math.min(75, dragRef.current.startRotLat - dy * sensitivity)
      );
      paintNow();
    },
    [markInteracted, paintNow]
  );

  const endDrag = useCallback(
    (clientX: number, clientY: number) => {
      if (!dragRef.current.active) return;
      const wasDrag = dragRef.current.moved;
      dragRef.current.active = false;
      interactingRef.current = false;
      setAutoSpin(false);

      if (wasDrag) {
        window.SpheriumState?.saveView?.({
          lat: -viewRef.current.rotLat,
          lon: -viewRef.current.rotLon,
          zoom: koraZoomToSph(viewRef.current.zoom),
          planet: 'earth',
        });
        schedulePaint();
        return;
      }

      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const px = clientX - rect.left;
      const py = clientY - rect.top;
      const { cx, cy, r, proj } = getGeomAndProj();
      if (!proj || !proj.invert || Math.hypot(px - cx, py - cy) >= r - 1) return;

      const coords = proj.invert([px, py]);
      if (!coords || !Number.isFinite(coords[0]) || !Number.isFinite(coords[1])) return;
      const onLand = isPixelLand(px, py);
      inspect({ lon: coords[0], lat: coords[1], isLand: onLand });
    },
    [getGeomAndProj, inspect, isPixelLand, schedulePaint]
  );

  // Unified Pointer + Mouse + Touch window capture listeners (100% reliable in Chrome, Safari, Firefox & Webviews)
  useEffect(() => {
    const onPointerMoveWin = (e: PointerEvent) => {
      if (!dragRef.current.active) return;
      moveDrag(e.clientX, e.clientY);
    };
    const onPointerUpWin = (e: PointerEvent) => {
      if (!dragRef.current.active) return;
      endDrag(e.clientX, e.clientY);
    };
    const onMouseMoveWin = (e: MouseEvent) => {
      if (!dragRef.current.active) return;
      moveDrag(e.clientX, e.clientY);
    };
    const onMouseUpWin = (e: MouseEvent) => {
      if (!dragRef.current.active) return;
      endDrag(e.clientX, e.clientY);
    };
    const onTouchMoveWin = (e: TouchEvent) => {
      if (!dragRef.current.active || e.touches.length !== 1) return;
      e.preventDefault();
      moveDrag(e.touches[0].clientX, e.touches[0].clientY);
    };
    const onTouchEndWin = (e: TouchEvent) => {
      if (!dragRef.current.active) return;
      const t = e.changedTouches[0];
      if (t) endDrag(t.clientX, t.clientY);
      else {
        dragRef.current.active = false;
        interactingRef.current = false;
      }
    };

    window.addEventListener('pointermove', onPointerMoveWin, { capture: true });
    window.addEventListener('pointerup', onPointerUpWin, { capture: true });
    window.addEventListener('pointercancel', onPointerUpWin, { capture: true });
    window.addEventListener('mousemove', onMouseMoveWin, { capture: true });
    window.addEventListener('mouseup', onMouseUpWin, { capture: true });
    window.addEventListener('touchmove', onTouchMoveWin, { passive: false, capture: true });
    window.addEventListener('touchend', onTouchEndWin, { capture: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMoveWin, { capture: true });
      window.removeEventListener('pointerup', onPointerUpWin, { capture: true });
      window.removeEventListener('pointercancel', onPointerUpWin, { capture: true });
      window.removeEventListener('mousemove', onMouseMoveWin, { capture: true });
      window.removeEventListener('mouseup', onMouseUpWin, { capture: true });
      window.removeEventListener('touchmove', onTouchMoveWin, { capture: true });
      window.removeEventListener('touchend', onTouchEndWin, { capture: true });
    };
  }, [moveDrag, endDrag]);

  const startDrag = (clientX: number, clientY: number) => {
    if (dragRef.current.active) return;
    cancelAnim();
    interactingRef.current = true;
    dragRef.current = {
      active: true,
      moved: false,
      startX: clientX,
      startY: clientY,
      startRotLon: viewRef.current.rotLon,
      startRotLat: viewRef.current.rotLat,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unsupported in this webview
    }
    startDrag(e.clientX, e.clientY);
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    startDrag(e.clientX, e.clientY);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    startDrag(e.touches[0].clientX, e.touches[0].clientY);
  };

  const handleDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const { cx, cy, r, proj } = getGeomAndProj();
    if (!proj || !proj.invert || Math.hypot(px - cx, py - cy) >= r) return;
    const coords = proj.invert([px, py]);
    setAutoSpin(false);
    const nextZ = Math.min(4.8, viewRef.current.zoom * 1.48);
    if (coords && Number.isFinite(coords[0]) && Number.isFinite(coords[1])) {
      animateViewTo(
        {
          rotLon: -coords[0],
          rotLat: -Math.max(-72, Math.min(72, coords[1])),
          zoom: nextZ,
        },
        480
      );
    } else {
      animateViewTo({ zoom: nextZ }, 320);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current.active) {
      moveDrag(e.clientX, e.clientY);
      return;
    }
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    if (hoverRafRef.current) return;
    hoverRafRef.current = requestAnimationFrame(() => {
      hoverRafRef.current = null;
      if (dragRef.current.active) return;
      const { cx, cy, r, proj } = getGeomAndProj();
      if (!proj || !proj.invert || r <= 0 || Math.hypot(px - cx, py - cy) >= r - 1) {
        setHoverInfo(null);
        return;
      }

      const coords = proj.invert([px, py]);
      if (!coords || !Number.isFinite(coords[0]) || !Number.isFinite(coords[1])) {
        setHoverInfo(null);
        return;
      }
      const [lon, lat] = coords;
      const onLand = isPixelLand(px, py);

      if (onLand) {
        if (!showLandRef.current) {
          setHoverInfo(null);
          return;
        }
        const idx = landIntensityAt(lon, lat, yearRef.current, leversRef.current);
        const sev = severity(idx);
        setHoverInfo({
          x: px,
          y: py,
          lon,
          lat,
          title: t('Land-Eintrag (Abfall & Flüsse)', 'Land Source (Waste & Rivers)'),
          index: idx,
          severityLabel: sev.label[lang],
          severityColor: sev.color,
          isLand: true,
        });
      } else {
        const basinId = classifyBasin(lon, lat);
        const idx = intensityAt(
          layerRef.current,
          lon,
          lat,
          yearRef.current,
          leversRef.current,
          regionalLeversRef.current
        );
        const sev = severity(idx);
        setHoverInfo({
          x: px,
          y: py,
          lon,
          lat,
          title: BASINS[basinId].name[lang],
          index: idx,
          severityLabel: sev.label[lang],
          severityColor: sev.color,
          isLand: false,
        });
      }
    });
  };

  // Memoized marker metadata (re-renders ONLY when layer/year/levers/selection change — NEVER on spin!)
  const markerMeta = useMemo(() => {
    return HOTSPOT_ZONES.map((zone) => {
      const idx = intensityAt(layer, zone.lon, zone.lat, year, levers, regionalLevers);
      const hasRegional = !areLeversZero(regionalLevers[zone.id]);
      const sev = severity(idx);
      const ringColor = hasRegional ? '#34BFA6' : sev.color;
      const shortName = zone.name[lang].split(' ')[0].replace('–', '');
      return { zone, idx, hasRegional, sev, ringColor, shortName };
    });
  }, [layer, year, levers, regionalLevers, lang]);

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(e) => endDrag(e.clientX, e.clientY)}
      onPointerCancel={(e) => endDrag(e.clientX, e.clientY)}
      onMouseDown={handleMouseDown}
      onTouchStart={handleTouchStart}
      onDoubleClick={handleDoubleClick}
      onDragStart={(e) => e.preventDefault()}
      onPointerLeave={() => {
        if (!dragRef.current.active) {
          setHoverInfo(null);
        }
      }}
      style={{ touchAction: 'none' }}
      className="relative w-full h-full overflow-hidden select-none bg-[#050A10] cursor-grab active:cursor-grabbing"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 46% 48%, rgba(16, 42, 62, 0.35) 0%, rgba(7, 14, 22, 0.94) 60%, #04080E 100%)',
        }}
      />

      {!geoLoaded && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#071D26] animate-pulse">
          <span className="text-xs font-mono tracking-wider uppercase text-[#A8C0C7]">
            {t('3D-Globus wird geladen…', 'Loading 3D globe…')}
          </span>
        </div>
      )}

      <canvas
        ref={globeCanvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />
      <canvas ref={landHitCanvasRef} className="hidden" />

      {/* Direct-DOM-Positioned Hotspot & Barrel Markers (0 React re-renders during rotation!) */}
      <div className="absolute inset-0 pointer-events-none z-20">
        {markerMeta.map(({ zone, idx, hasRegional, sev, ringColor, shortName }) => {
          const isSelected = zone.id === selectedZoneId;
          return (
            <button
              key={zone.id}
              ref={(el) => {
                markerRefs.current[zone.id] = el;
              }}
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                openZone(zone.id);
                setAutoSpin(false);
                animateViewTo(
                  {
                    rotLon: -zone.lon,
                    rotLat: -Math.max(-72, Math.min(72, zone.lat)),
                    zoom: Math.max(viewRef.current.zoom, 1.55),
                  },
                  700
                );
              }}
              style={{
                left: 0,
                top: 0,
                opacity: 0,
                willChange: 'transform',
              }}
              aria-label={`${zone.name[lang]} · ${
                hasRegional ? t('Regional aktiv', 'Regional active') : sev.label[lang]
              } (Index ${idx})`}
              className="absolute group flex items-center gap-1.5 cursor-pointer focus:outline-none"
            >
              <span className="relative flex items-center justify-center w-4 h-4">
                <span
                  className={`w-[9px] h-[9px] rounded-full border border-[#0B2A36] transition-transform group-hover:scale-125 ${
                    isSelected ? 'scale-125' : ''
                  }`}
                  style={{
                    backgroundColor: isSelected ? ringColor : '#F2ECE1',
                    boxShadow: `0 0 10px ${ringColor}CC`,
                  }}
                />
              </span>

              <span
                className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold whitespace-nowrap border backdrop-blur-md transition-colors ${
                  isSelected
                    ? 'bg-[#0B2A36]/95 text-[#F2ECE1] border-[#34BFA6]'
                    : 'bg-[#0B2A36]/82 text-[#F2ECE1]/95 border-[#F2ECE1]/14 group-hover:border-[#34BFA6]/60'
                }`}
              >
                <span>{shortName}</span>
                <span className="mx-1 opacity-50">·</span>
                <span style={{ color: ringColor }}>
                  {hasRegional ? `${idx} (${t('aktiv', 'active')})` : sev.label[lang]}
                </span>
              </span>
            </button>
          );
        })}

        {layer === 'barrels' &&
          KERNELS.barrels.map((k, idx) =>
            k.name ? (
              <button
                key={`barrel-${idx}`}
                ref={(el) => {
                  barrelRefs.current[idx] = el;
                }}
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onMouseDown={(e) => e.stopPropagation()}
                onTouchStart={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  inspect({ lon: k.lon, lat: k.lat, isLand: false });
                }}
                onMouseEnter={(e) => {
                  const rect = containerRef.current?.getBoundingClientRect();
                  if (!rect) return;
                  setHoveredBarrel({
                    x: e.clientX - rect.left,
                    y: e.clientY - rect.top,
                    name: k.name![lang],
                    sourceIds: k.sourceIds ?? [],
                  });
                }}
                onMouseLeave={() => setHoveredBarrel(null)}
                style={{ left: 0, top: 0, opacity: 0, willChange: 'transform' }}
                aria-label={k.name[lang]}
                className="absolute w-2 h-2 bg-[#E6AD47] border border-[#0B2A36] rounded-[1px] shadow-[0_0_8px_rgba(230,173,71,0.75)] hover:scale-150 transition-transform cursor-pointer"
              />
            ) : null
          )}
      </div>

      {/* Barrel Hover Tooltip */}
      {hoveredBarrel && (
        <div
          style={{
            left: Math.min(size.w - 220, Math.max(12, hoveredBarrel.x + 12)),
            top: Math.max(12, hoveredBarrel.y - 36),
          }}
          className="bento-card-deep absolute z-40 px-3 py-2 text-xs pointer-events-none"
        >
          <span className="font-semibold text-[#F2ECE1]">{hoveredBarrel.name}</span>
          {hoveredBarrel.sourceIds.length > 0 && <Cite ids={hoveredBarrel.sourceIds} />}
        </div>
      )}

      {/* Ocean or Land Hover Tooltip */}
      {hoverInfo && !hoveredBarrel && (
        <div
          style={{
            left: Math.min(size.w - 230, Math.max(12, hoverInfo.x + 14)),
            top: Math.max(12, hoverInfo.y - 54),
          }}
          className="bento-card-deep absolute z-30 px-3 py-2 pointer-events-none shadow-xl"
        >
          <p className="font-mono text-[10px] text-[#A8C0C7] tabular-nums">
            {formatCoord(hoverInfo.lon, hoverInfo.lat)}
          </p>
          <p className="text-xs font-bold text-[#F2ECE1] leading-tight mt-0.5">
            {hoverInfo.title}
          </p>
          <div className="flex items-center gap-1.5 mt-1 text-[11px] tabular-nums">
            <span className="font-bold" style={{ color: hoverInfo.severityColor }}>
              Index {hoverInfo.index} · {hoverInfo.severityLabel}
            </span>
          </div>
        </div>
      )}
    </div>
  );
});

AtlasMap.displayName = 'AtlasMap';
