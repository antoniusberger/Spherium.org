import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Globe,
  Layers,
  Minus,
  Mountain,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Trophy,
  Waves,
  X,
} from 'lucide-react';
import { HOTSPOT_ZONES, POLLUTANT_LAYERS } from '../../data/oceanData';
import { SOURCES } from '../../data/sources';
import {
  areLeversZero,
  countActiveRegionalZones,
  globalMeanIndex,
  globalMeanLandIndex,
  intensityAt,
  LayerId,
  plasticInflowMt,
  severity,
  ZERO_LEVERS,
} from '../../model/pollutionModel';
import { useAtlas } from '../../state/AtlasContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { AtlasMap, AtlasMapHandle } from './AtlasMap';
import { TimelineControl } from './TimelineControl';
import { OceanInspector } from './OceanInspector';
import { ZoneDrawer } from './ZoneDrawer';
import { ScenarioLab } from './ScenarioLab';
import { BalanceChallenge } from './BalanceChallenge';

interface AtlasHeroProps {
  mapRef: React.RefObject<AtlasMapHandle | null>;
}

export const AtlasHero: React.FC<AtlasHeroProps> = ({ mapRef }) => {
  const { lang, t } = useLanguage();
  const {
    layer,
    year,
    levers,
    regionalLevers,
    selectedZoneId,
    panel,
    toast,
    showLandPollution,
    setLayer,
    toggleLandPollution,
    applyPreset,
    resetAllRegional,
    openZone,
    openLab,
    openChallenge,
    closePanel,
    inspect,
  } = useAtlas();

  const [zoomLevel, setZoomLevel] = useState(1);
  const [spinning, setSpinning] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const regionalActiveCount = countActiveRegionalZones(regionalLevers);
  const anyParamsActive = !areLeversZero(levers) || regionalActiveCount > 0;

  // Esc closes drawers & inspector
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closePanel();
        inspect(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closePanel, inspect]);

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return HOTSPOT_ZONES.filter(
      (z) =>
        z.name.de.toLowerCase().includes(q) ||
        z.name.en.toLowerCase().includes(q) ||
        z.region.de.toLowerCase().includes(q) ||
        z.code.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  // Live telemetry for Bottom 3-Card Dock (Biosphäre-OS style)
  const regionStats = useMemo(() => {
    return HOTSPOT_ZONES.map((z) => {
      const idx = intensityAt(layer, z.lon, z.lat, year, levers, regionalLevers);
      const sev = severity(idx);
      const regActive = !areLeversZero(regionalLevers[z.id]);
      return {
        zone: z,
        idx,
        color: regActive ? '#34BFA6' : sev.color,
        regActive,
        shortLabel: z.name[lang].slice(0, 5),
      };
    });
  }, [layer, year, levers, regionalLevers, lang]);

  const layerAverages = useMemo(() => {
    const p = globalMeanIndex('plastic', year, levers, regionalLevers);
    const g = globalMeanIndex('ghost_nets', year, levers, regionalLevers);
    const c = globalMeanIndex('chem_oil', year, levers, regionalLevers);
    const b = globalMeanIndex('barrels', year, levers, regionalLevers);
    const total = globalMeanIndex('total', year, levers, regionalLevers);
    const land = globalMeanLandIndex(year, levers);
    return { p, g, c, b, total, land };
  }, [year, levers, regionalLevers]);

  // Ocean stability ring (inverse of global burden index, 0..100%)
  const stabilityPct = Math.max(8, Math.min(100, 100 - layerAverages.total));
  const inflowMt = plasticInflowMt(year, levers, regionalLevers);

  const layerChips: { id: LayerId; label: string; color: string; stat: string }[] = [
    {
      id: 'total',
      label: t('Alle', 'All'),
      color: '#34BFA6',
      stat: `${layerAverages.total}`,
    },
    {
      id: 'plastic',
      label: t('Plastik', 'Plastics'),
      color: '#34BFA6',
      stat: `${inflowMt.toFixed(1).replace('.', lang === 'de' ? ',' : '.')} Mt`,
    },
    {
      id: 'ghost_nets',
      label: t('Geisternetze', 'Ghost Nets'),
      color: '#E86A58',
      stat: '640 kt',
    },
    {
      id: 'chem_oil',
      label: t('Chemie & Öl', 'Chem & Oil'),
      color: '#E6AD47',
      stat: '1,3 Mt',
    },
    {
      id: 'barrels',
      label: t('Altlasten', 'Legacy'),
      color: '#F2ECE1',
      stat: '1,6 Mt',
    },
  ];

  const leftDockItems = [
    {
      id: 'globe',
      icon: Globe,
      label: t('Globus', 'Globe'),
      active: panel === 'none',
      onClick: () => {
        closePanel();
        inspect(null);
      },
    },
    {
      id: 'challenge',
      icon: Trophy,
      label: t('Spiel', 'Game'),
      active: panel === 'challenge',
      onClick: () => (panel === 'challenge' ? closePanel() : openChallenge()),
    },
    {
      id: 'lab',
      icon: SlidersHorizontal,
      label: t('Regler', 'Levers'),
      active: panel === 'lab',
      onClick: () => (panel === 'lab' ? closePanel() : openLab()),
    },
    {
      id: 'depth',
      icon: Layers,
      label: t('Tiefe', 'Depth'),
      active: false,
      onClick: () =>
        document.getElementById('sektion-tiefe')?.scrollIntoView({ behavior: 'smooth' }),
    },
    {
      id: 'ecosystem',
      icon: Waves,
      label: t('Netz', 'Web'),
      active: false,
      onClick: () =>
        document.getElementById('sektion-oekosystem')?.scrollIntoView({ behavior: 'smooth' }),
    },
  ];

  // Multi-segment donut geometry for bottom-left BELASTUNGS-MIX card (adapts when Land switch is ON!)
  const donutSegments = showLandPollution
    ? [
        { label: t('Plastik', 'Plastics'), val: layerAverages.p, color: '#34BFA6' },
        { label: t('Netze', 'Nets'), val: layerAverages.g, color: '#E86A58' },
        { label: t('Chemie', 'Chem'), val: layerAverages.c, color: '#E6AD47' },
        { label: t('Land', 'Land'), val: layerAverages.land, color: '#D98A4E' },
      ]
    : [
        { label: t('Plastik', 'Plastics'), val: layerAverages.p, color: '#34BFA6' },
        { label: t('Netze', 'Nets'), val: layerAverages.g, color: '#E86A58' },
        { label: t('Chemie', 'Chem'), val: layerAverages.c, color: '#E6AD47' },
        { label: t('Altlasten', 'Legacy'), val: layerAverages.b, color: '#F2ECE1' },
      ];
  const donutTotal = Math.max(
    1,
    donutSegments.reduce((s, d) => s + Math.max(4, d.val), 0)
  );
  const ringR = 22;
  const ringC = 2 * Math.PI * ringR;

  const stabilityR = 23;
  const stabilityC = 2 * Math.PI * stabilityR;
  const stabilityColor =
    stabilityPct >= 75 ? '#34BFA6' : stabilityPct >= 55 ? '#E6AD47' : '#E86A58';

  const handleGlobalReset = () => {
    applyPreset(ZERO_LEVERS);
    resetAllRegional();
    closePanel();
    inspect(null);
    mapRef.current?.reset();
  };

  // Mount SPHERIUM Unified Shell & Ocean-Zones Relief Bridge
  useEffect(() => {
    if (!window.SpheriumShell || !window.SpheriumState) return;
    const shell = window.SpheriumShell.mount({
      module: 'kora',
      title: 'PROJECT KORA',
      metricLabel: t('OZEAN-INDEX', 'OCEAN INDEX'),
      initialMetric: `${layerAverages.total} / 100`,
      onSendToRelief: () => {
        if (!window.SpheriumBridge || !window.SpheriumState) return;
        const vs = mapRef.current?.getViewState?.() || window.SpheriumState.getCurrentView();
        const spanKm = window.SpheriumState.zoomToSpanKm(vs.zoom);
        const cosLat = Math.max(0.2, Math.cos((vs.lat * Math.PI) / 180));
        const dLat = spanKm / 1.5 / 111.32;
        const dLon = spanKm / (111.32 * cosLat);
        const north = Math.min(84, vs.lat + dLat * 0.5);
        const south = Math.max(-84, vs.lat - dLat * 0.5);
        const west = vs.lon - dLon * 0.5;
        const east = vs.lon + dLon * 0.5;

        const GW = 64;
        const GH = 64;
        const gridData = new Array(GW * GH);
        const colorZones = new Array(GW * GH);
        for (let r = 0; r < GH; r++) {
          const sLat = north - (r / (GH - 1)) * (north - south);
          for (let c = 0; c < GW; c++) {
            let sLon = west + (c / (GW - 1)) * (east - west);
            if (sLon > 180) sLon -= 360;
            if (sLon < -180) sLon += 360;
            const oceanIdx = intensityAt(layer, sLon, sLat, year, levers, regionalLevers);
            const norm = Math.max(0, Math.min(1, oceanIdx / 100));
            gridData[r * GW + c] = norm;
            colorZones[r * GW + c] =
              oceanIdx >= 70 ? 4 : oceanIdx >= 48 ? 3 : oceanIdx >= 26 ? 2 : oceanIdx >= 10 ? 1 : 0;
          }
        }

        const regionName =
          window.SpheriumState.getCurrentView().regionName ||
          window.SpheriumState.formatCoords(vs.lat, vs.lon);

        window.SpheriumBridge.sendToRelief({
          origin: 'kora',
          moduleTitle: 'Project Kora',
          accentColor: '#06B6D4',
          regionName,
          lat: vs.lat,
          lon: vs.lon,
          zoom: vs.zoom,
          spanKm,
          planet: 'earth',
          reliefMode: 'color-zones',
          gridWidth: GW,
          gridHeight: GH,
          gridData,
          colorZones,
          colorPalette: [
            { name: 'Kora_Clean_Sea', hex: '#134E6F' },
            { name: 'Kora_Coastal_Low', hex: '#06B6D4' },
            { name: 'Kora_Moderate_Stress', hex: '#E6AD47' },
            { name: 'Kora_High_Stress', hex: '#E86A58' },
            { name: 'Kora_Critical_Gyre', hex: '#C83E37' },
          ],
          meta: {
            layer,
            year,
            globalIndex: layerAverages.total,
            stabilityPct,
          },
        });
      },
    });
    return () => {
      shell?.root?.remove?.();
    };
  }, [layer, year, levers, regionalLevers, layerAverages.total, stabilityPct, mapRef, t]);

  return (
    <section className="relative px-2 sm:px-4 pt-1 pb-6">
      <div className="max-w-[1480px] mx-auto">
        {/* Full-Viewport Interactive 3D Relief Globe HUD Stage (Deep Obsidian Backdrop) */}
        <div className="relative rounded-[26px] border border-[#F2ECE1]/14 bg-[#050A10] shadow-[0_32px_96px_-24px_rgba(0,0,0,0.96)] overflow-hidden h-[calc(100vh-5.4rem)] min-h-[600px] max-h-[920px]">
          {/* Unobstructed Rotating 3D Globe */}
          <AtlasMap
            ref={mapRef}
            onZoomChange={setZoomLevel}
            onSpinChange={setSpinning}
          />

          {/* =================================================================
              TOP PERIMETER: Left Status Pill · Center Search + Filter Chips · Right Controls
          ================================================================= */}
          <div className="absolute top-3 left-3 right-3 z-30 flex items-start justify-between gap-2 pointer-events-none">
            {/* Top-Left OS Status Pill (adapts to OZEAN & LAND OS vs OZEAN OS) */}
            <div className="hidden lg:flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-[#0B2A36]/84 backdrop-blur-xl border border-[#F2ECE1]/12 pointer-events-auto shrink-0">
              <span
                className="w-2.5 h-2.5 rounded-full transition-colors"
                style={{
                  backgroundColor: showLandPollution ? '#E6AD47' : '#34BFA6',
                  boxShadow: showLandPollution ? '0 0 10px #E6AD47' : '0 0 10px #34BFA6',
                }}
              />
              <div className="leading-tight">
                <p className="text-[11px] font-bold tracking-[0.16em] uppercase text-[#F2ECE1]">
                  {showLandPollution ? t('OZEAN & LAND OS', 'OCEAN & LAND OS') : t('OZEAN OS', 'OCEAN OS')}
                </p>
                <p className="text-[10px] font-mono text-[#34BFA6] mt-0.5 tabular-nums">
                  {HOTSPOT_ZONES.length} {t('Regionen', 'Regions')} · {SOURCES.length}{' '}
                  {t('Quellen', 'Sources')}
                </p>
              </div>
            </div>

            {/* Top-Center Search Bar + Centered Pollutant Chips */}
            <div className="flex-1 flex flex-col items-center gap-2 max-w-xl mx-auto pointer-events-none">
              {/* Search Pill */}
              <div className="relative w-full max-w-[440px] pointer-events-auto">
                <div className="flex items-center gap-2 pl-3.5 pr-1.5 h-9 rounded-full bg-[#0B2A36]/86 backdrop-blur-xl border border-[#F2ECE1]/14 focus-within:border-[#34BFA6]/60 transition-colors">
                  <Search className="w-3.5 h-3.5 text-[#A8C0C7] shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t(
                      'Region oder Meer suchen (z. B. Nordpazifik, Ostsee)…',
                      'Search region or sea (e.g. North Pacific, Baltic)…'
                    )}
                    className="w-full bg-transparent text-xs text-[#F2ECE1] placeholder:text-[#A8C0C7]/70 focus:outline-none"
                  />
                  {searchQuery ? (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="p-1 text-[#A8C0C7] hover:text-[#F2ECE1] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <span className="hidden sm:inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#34BFA6]/16 text-[#34BFA6] border border-[#34BFA6]/30 shrink-0">
                      {t('Live-Suche', 'Live Search')}
                    </span>
                  )}
                </div>

                {/* Search Results Dropdown */}
                <AnimatePresence>
                  {searchMatches.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      className="absolute left-0 right-0 mt-1.5 bento-card-deep p-1.5 z-50"
                    >
                      {searchMatches.map((z) => (
                        <button
                          key={z.id}
                          type="button"
                          onClick={() => {
                            openZone(z.id);
                            mapRef.current?.flyTo(z.lon, z.lat, 1.65);
                            setSearchQuery('');
                          }}
                          className="w-full text-left px-3 py-2 rounded-xl hover:bg-[#1A4B5C]/70 flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer"
                        >
                          <span className="font-semibold text-[#F2ECE1]">{z.name[lang]}</span>
                          <span className="font-mono text-[10px] text-[#34BFA6]">{z.code}</span>
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Centered Filter Chips Row (matches "Alle · Ozeane · Wälder · ...") */}
              <div className="pointer-events-auto max-w-full overflow-x-auto flex items-center gap-1.5 no-scrollbar">
                {layerChips.map((chip) => {
                  const active = layer === chip.id;
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => setLayer(chip.id)}
                      className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap border transition-all cursor-pointer shrink-0 ${
                        active
                          ? 'text-[#0B2A36] border-transparent shadow-md'
                          : 'bg-[#0B2A36]/78 text-[#F2ECE1]/85 border-[#F2ECE1]/12 hover:border-[#F2ECE1]/30 backdrop-blur-md'
                      }`}
                      style={
                        active
                          ? {
                              backgroundColor: chip.color,
                              boxShadow: `0 0 16px ${chip.color}55`,
                            }
                          : undefined
                      }
                    >
                      {chip.label}
                    </button>
                  );
                })}

                {/* Tactile Master Switch: Land-Verschmutzung AN / AUS */}
                <button
                  type="button"
                  role="switch"
                  aria-checked={showLandPollution}
                  onClick={toggleLandPollution}
                  className={`inline-flex items-center gap-2 pl-2.5 pr-1.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap border transition-all cursor-pointer shrink-0 ${
                    showLandPollution
                      ? 'bg-[#E6AD47]/20 text-[#E6AD47] border-[#E6AD47]/60 shadow-[0_0_16px_rgba(230,173,71,0.22)]'
                      : 'bg-[#0B2A36]/82 text-[#A8C0C7] border-[#F2ECE1]/14 hover:text-[#F2ECE1]'
                  }`}
                >
                  <Mountain className="w-3 h-3 shrink-0" />
                  <span>{t('Land', 'Land')}</span>
                  <span
                    className={`relative inline-flex items-center w-7 h-4 rounded-full transition-colors ${
                      showLandPollution ? 'bg-[#E6AD47]' : 'bg-[#1A4B5C]'
                    }`}
                  >
                    <span
                      className={`inline-block w-3 h-3 rounded-full bg-[#0B2A36] transition-transform duration-200 ${
                        showLandPollution ? 'translate-x-3.5' : 'translate-x-0.5'
                      }`}
                    />
                  </span>
                </button>
              </div>
            </div>

            {/* Top-Right Compact Controls (Auto-Spin + Zoom + Reset) */}
            <div className="pointer-events-auto flex items-center gap-1.5 shrink-0">
              <div className="flex items-center p-0.5 rounded-full bg-[#0B2A36]/84 backdrop-blur-xl border border-[#F2ECE1]/14">
                <button
                  type="button"
                  onClick={() => mapRef.current?.toggleSpin()}
                  aria-label={t('Auto-Rotation umschalten', 'Toggle auto-rotation')}
                  title={t('Auto-Rotation', 'Auto-rotate')}
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                    spinning
                      ? 'bg-[#34BFA6] text-[#0B2A36]'
                      : 'text-[#A8C0C7] hover:text-[#F2ECE1]'
                  }`}
                >
                  <Globe className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => mapRef.current?.zoomBy(1.35)}
                  aria-label={t('Hineinzoomen', 'Zoom in')}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[#A8C0C7] hover:text-[#F2ECE1] transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => mapRef.current?.zoomBy(1 / 1.35)}
                  aria-label={t('Herauszoomen', 'Zoom out')}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[#A8C0C7] hover:text-[#F2ECE1] transition-colors cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                {(zoomLevel > 1.05 || anyParamsActive) && (
                  <button
                    type="button"
                    onClick={handleGlobalReset}
                    aria-label={t('Alles zurücksetzen', 'Reset all')}
                    title={t('Zurücksetzen', 'Reset')}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[#34BFA6] hover:bg-[#1A4B5C]/70 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* =================================================================
              LEFT VERTICAL FLOATING DOCK (5 Icon+Label Pills like Biosphäre OS)
          ================================================================= */}
          <nav
            aria-label={t('Atlas-Steuerung', 'Atlas Controls')}
            className="hidden md:flex flex-col gap-1.5 p-1.5 rounded-[22px] bg-[#0B2A36]/86 backdrop-blur-xl border border-[#F2ECE1]/12 shadow-2xl absolute left-3 top-1/2 -translate-y-1/2 z-30"
          >
            {leftDockItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onClick}
                  className={`w-[58px] py-2.5 rounded-[16px] flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                    item.active
                      ? 'bg-[#34BFA6] text-[#0B2A36] font-bold shadow-[0_0_20px_rgba(52,191,166,0.4)]'
                      : 'text-[#A8C0C7] hover:text-[#F2ECE1] hover:bg-[#1A4B5C]/55'
                  }`}
                >
                  <Icon className="w-4 h-4" strokeWidth={2.1} />
                  <span className="text-[9.5px] leading-none">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Optional Floating OceanInspector (left-top below search when ocean clicked) */}
          <div className="absolute top-24 left-3 md:left-[84px] z-30 pointer-events-none">
            <OceanInspector
              onFlyToZone={(lon, lat) => mapRef.current?.flyTo(lon, lat, 1.65)}
            />
          </div>

          {/* =================================================================
              RIGHT FLOATING LAYER PILLS (matches Nahrungsnetze/Symbiosen/Zugrouten)
          ================================================================= */}
          {panel === 'none' && (
            <div className="hidden lg:flex flex-col items-end gap-1.5 absolute right-3 top-1/2 -translate-y-1/2 z-30">
              {POLLUTANT_LAYERS.map((pl) => {
                const active = layer === pl.id;
                const statVal =
                  pl.id === 'plastic'
                    ? `${inflowMt.toFixed(1).replace('.', lang === 'de' ? ',' : '.')} Mt`
                    : pl.id === 'ghost_nets'
                    ? '640 kt'
                    : pl.id === 'chem_oil'
                    ? '1,3 Mt'
                    : '1,6 Mt';
                return (
                  <button
                    key={pl.id}
                    type="button"
                    onClick={() => setLayer(active ? 'total' : pl.id)}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[11px] font-medium border backdrop-blur-xl transition-all cursor-pointer ${
                      active
                        ? 'bg-[#123B4B]/95 text-[#F2ECE1] border-[#34BFA6]/65 shadow-lg'
                        : 'bg-[#0B2A36]/80 text-[#A8C0C7] border-[#F2ECE1]/11 hover:text-[#F2ECE1] hover:border-[#F2ECE1]/25'
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{
                        backgroundColor: pl.color,
                        boxShadow: active ? `0 0 8px ${pl.color}` : 'none',
                      }}
                    />
                    <span>{pl.shortLabel[lang]}</span>
                    <span className="font-mono text-[10px] text-[#A8C0C7] tabular-nums">
                      {statVal}
                    </span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={openChallenge}
                className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-bold bg-[#E6AD47]/16 text-[#E6AD47] border border-[#E6AD47]/45 hover:bg-[#E6AD47] hover:text-[#0B2A36] transition-colors cursor-pointer backdrop-blur-xl"
              >
                <Trophy className="w-3.5 h-3.5" />
                <span>{t('Balance-Spiel', 'Balance Game')}</span>
              </button>
            </div>
          )}

          {/* TOP-CENTER TOAST */}
          <AnimatePresence>
            {toast && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="absolute top-24 left-1/2 -translate-x-1/2 z-40 px-4 py-1.5 rounded-full bg-[#0B2A36]/95 border border-[#34BFA6]/55 text-xs font-semibold text-[#F2ECE1] shadow-xl pointer-events-none whitespace-nowrap"
              >
                {toast}
              </motion.div>
            )}
          </AnimatePresence>

          {/* =================================================================
              BOTTOM PERIMETER: Compact Timeline Pill + 3-Card Telemetry Dock
          ================================================================= */}
          <div
            className={`absolute bottom-3 left-3 z-30 flex flex-col gap-2 pointer-events-none transition-all duration-300 ${
              panel !== 'none' ? 'right-3 lg:right-[404px]' : 'right-3'
            }`}
          >
            {/* Compact Centered Timeline Pill + Mobile Quick Actions */}
            <div className="flex items-center justify-center gap-2">
              <TimelineControl compact />
              <button
                type="button"
                onClick={() => (panel === 'challenge' ? closePanel() : openChallenge())}
                className="md:hidden pointer-events-auto px-3 h-9 rounded-full bg-[#E6AD47] text-[#0B2A36] text-[11px] font-bold flex items-center gap-1 shrink-0 cursor-pointer"
              >
                <Trophy className="w-3.5 h-3.5" />
                <span>{t('Spiel', 'Game')}</span>
              </button>
            </div>

            {/* 3-Card Telemetry Dock (matching Biosphäre OS bottom bar!) */}
            <div className="hidden md:grid grid-cols-12 gap-2.5 pointer-events-auto">
              {/* Card 1: BELASTUNGS-MIX (Multi-Segment Ring + Compact Legend) */}
              <div className="col-span-4 bento-card-deep px-3.5 py-2.5 flex items-center gap-3">
                <svg viewBox="0 0 56 56" className="w-12 h-12 shrink-0 -rotate-90">
                  <circle
                    cx="28"
                    cy="28"
                    r={ringR}
                    fill="none"
                    stroke="#1A4B5C"
                    strokeWidth="5"
                  />
                  {(() => {
                    let offset = 0;
                    return donutSegments.map((seg) => {
                      const frac = Math.max(4, seg.val) / donutTotal;
                      const len = Math.max(0, frac * ringC - 2);
                      const dashArray = `${len} ${ringC}`;
                      const dashOffset = -offset;
                      offset += frac * ringC;
                      return (
                        <circle
                          key={seg.label}
                          cx="28"
                          cy="28"
                          r={ringR}
                          fill="none"
                          stroke={seg.color}
                          strokeWidth="5"
                          strokeDasharray={dashArray}
                          strokeDashoffset={dashOffset}
                        />
                      );
                    });
                  })()}
                </svg>

                <div className="flex-1 min-w-0">
                  <p className="text-[9.5px] font-mono uppercase tracking-[0.16em] text-[#A8C0C7]">
                    {t('BELASTUNGS-MIX', 'BURDEN MIX')} · {year}
                  </p>
                  <div className="mt-1 grid grid-cols-2 gap-x-3 gap-y-0.5 text-[10.5px]">
                    {donutSegments.map((seg) => (
                      <div key={seg.label} className="flex items-center justify-between gap-1">
                        <span className="inline-flex items-center gap-1 text-[#A8C0C7] truncate">
                          <span
                            className="w-1.5 h-1.5 rounded-full shrink-0"
                            style={{ backgroundColor: seg.color }}
                          />
                          {seg.label}
                        </span>
                        <span className="font-mono font-bold text-[#F2ECE1] tabular-nums">
                          {seg.val}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Card 2: REGIONS-BELASTUNG (7 Clickable Vertical Capsule Bars!) */}
              <div className="col-span-5 bento-card-deep px-3.5 py-2.5 flex flex-col justify-between">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[9.5px] font-mono uppercase tracking-[0.16em] text-[#A8C0C7]">
                    {t('REGIONS-BELASTUNG', 'REGIONAL BURDEN')}
                  </p>
                  <p className="text-[10px] font-mono text-[#34BFA6] tabular-nums">
                    {HOTSPOT_ZONES.length} {t('Zonen', 'zones')} ·{' '}
                    {regionalActiveCount > 0
                      ? `${regionalActiveCount} ${t('aktiv', 'active')}`
                      : `${t('Klick = Fokus', 'Click = Focus')}`}
                  </p>
                </div>

                <div className="mt-1.5 grid grid-cols-7 gap-2 items-end h-[46px]">
                  {regionStats.map(({ zone, idx, color, shortLabel }) => {
                    const isSel = selectedZoneId === zone.id;
                    return (
                      <button
                        key={zone.id}
                        type="button"
                        onClick={() => {
                          openZone(zone.id);
                          mapRef.current?.flyTo(zone.lon, zone.lat, 1.65);
                        }}
                        title={`${zone.name[lang]}: Index ${idx}`}
                        className="group flex flex-col items-center justify-end h-full cursor-pointer focus:outline-none"
                      >
                        <div className="w-2.5 h-[30px] rounded-full bg-[#1A4B5C]/55 flex items-end overflow-hidden p-[1px]">
                          <div
                            className="w-full rounded-full transition-all duration-300"
                            style={{
                              height: `${Math.max(14, idx)}%`,
                              backgroundColor: color,
                              boxShadow: isSel ? `0 0 10px ${color}` : 'none',
                            }}
                          />
                        </div>
                        <span
                          className={`mt-1 text-[9px] font-mono truncate max-w-full transition-colors ${
                            isSel
                              ? 'text-[#34BFA6] font-bold'
                              : 'text-[#A8C0C7]/80 group-hover:text-[#F2ECE1]'
                          }`}
                        >
                          {shortLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Card 3: OZEAN-STABILITÄT (Circular Ring + Reset Button) */}
              <div className="col-span-3 bento-card-deep px-3.5 py-2.5 flex items-center gap-3">
                <div className="relative w-12 h-12 shrink-0 flex items-center justify-center">
                  <svg viewBox="0 0 56 56" className="w-full h-full -rotate-90">
                    <circle
                      cx="28"
                      cy="28"
                      r={stabilityR}
                      fill="none"
                      stroke="#1A4B5C"
                      strokeWidth="4.5"
                    />
                    <circle
                      cx="28"
                      cy="28"
                      r={stabilityR}
                      fill="none"
                      stroke={stabilityColor}
                      strokeWidth="4.5"
                      strokeLinecap="round"
                      strokeDasharray={stabilityC}
                      strokeDashoffset={stabilityC * (1 - stabilityPct / 100)}
                      style={{ transition: 'stroke-dashoffset 0.4s ease, stroke 0.3s ease' }}
                    />
                  </svg>
                  <span className="absolute text-[11px] font-extrabold text-[#F2ECE1] tabular-nums">
                    {stabilityPct}%
                  </span>
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-[9.5px] font-mono uppercase tracking-[0.14em] text-[#A8C0C7] truncate">
                    {t('OZEAN-STABILITÄT', 'OCEAN STABILITY')}
                  </p>
                  <p className="text-[10.5px] text-[#F2ECE1] tabular-nums mt-0.5 truncate">
                    {inflowMt.toFixed(1).replace('.', lang === 'de' ? ',' : '.')} Mt/J ·{' '}
                    <a
                      href="#quellen"
                      onClick={(e) => {
                        e.preventDefault();
                        document.getElementById('quellen')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="text-[#34BFA6] hover:underline"
                    >
                      {SOURCES.length} {t('Quellen', 'Sources')}
                    </a>
                  </p>
                  <button
                    type="button"
                    onClick={handleGlobalReset}
                    className="mt-1.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#1A4B5C]/75 border border-[#F2ECE1]/12 text-[10px] font-semibold text-[#F2ECE1] hover:border-[#34BFA6]/55 hover:text-[#34BFA6] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-2.5 h-2.5" />
                    <span>{t('Szenario zurücksetzen', 'Reset scenario')}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* =================================================================
              RIGHT DESKTOP PANEL SLOT (>= 1024px)
          ================================================================= */}
          <AnimatePresence>
            {panel !== 'none' && (
              <motion.aside
                key={panel}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 24 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="hidden lg:block absolute top-14 right-3 bottom-3 w-[380px] z-[35] bento-card-deep overflow-y-auto shadow-2xl"
              >
                {panel === 'zone' ? (
                  <ZoneDrawer />
                ) : panel === 'challenge' ? (
                  <BalanceChallenge
                    onFlyTo={(lon, lat, z) => mapRef.current?.flyTo(lon, lat, z ?? 1.5)}
                  />
                ) : (
                  <ScenarioLab onFlyToZone={(lon, lat) => mapRef.current?.flyTo(lon, lat, 1.65)} />
                )}
              </motion.aside>
            )}
          </AnimatePresence>
        </div>

        {/* MOBILE / TABLET BOTTOM-SHEET (< 1024px) */}
        <AnimatePresence>
          {panel !== 'none' && (
            <motion.div
              key={`mobile-${panel}`}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="lg:hidden fixed inset-x-0 bottom-0 max-h-[78vh] rounded-t-[24px] z-50 bento-card-deep overflow-y-auto shadow-2xl border-t border-[#F2ECE1]/18"
            >
              <div className="sticky top-2 flex justify-center pointer-events-none">
                <div className="w-10 h-1 rounded-full bg-[#F2ECE1]/25" />
              </div>
              {panel === 'zone' ? (
                <ZoneDrawer />
              ) : panel === 'challenge' ? (
                <BalanceChallenge
                  onFlyTo={(lon, lat, z) => mapRef.current?.flyTo(lon, lat, z ?? 1.5)}
                />
              ) : (
                <ScenarioLab onFlyToZone={(lon, lat) => mapRef.current?.flyTo(lon, lat, 1.65)} />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
