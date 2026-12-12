import React from 'react';
import { motion } from 'framer-motion';
import { Activity, AlertTriangle, RotateCcw, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import { HOTSPOT_ZONES, POLLUTANT_LAYERS } from '../../data/oceanData';
import {
  areLeversZero,
  getRegionalLevers,
  intensityAt,
  severity,
  ZERO_LEVERS,
} from '../../model/pollutionModel';
import { useAtlas } from '../../state/AtlasContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { Cite, ModelBadge } from '../common/Cite';
import { ForecastCapsuleBarChart, SemiCircleTachoGauge } from '../charts/OceanCharts';
import { LeverControls } from './LeverControls';

const PROJECTION_YEARS = [2018, 2020, 2022, 2024, 2026, 2028, 2030, 2032, 2034, 2036, 2038, 2040];
const PROJECTION_LABELS = ['18', '20', '22', '24', '26', '28', '30', '32', '34', '36', '38', '40'];

export const ZoneDrawer: React.FC = () => {
  const { lang, t } = useLanguage();
  const {
    selectedZoneId,
    layer,
    year,
    levers,
    regionalLevers,
    setRegionalLever,
    applyRegionalPreset,
    toggleZoneSimulation,
    closePanel,
  } = useAtlas();

  const zone = HOTSPOT_ZONES.find((z) => z.id === selectedZoneId);
  if (!zone) return null;

  const zoneLevers = getRegionalLevers(regionalLevers, zone.id);
  const isSim = !areLeversZero(zoneLevers);
  const anyGlobal = !areLeversZero(levers);

  const centerIdx = intensityAt(layer, zone.lon, zone.lat, year, levers, regionalLevers);
  const bau2040Idx = intensityAt(layer, zone.lon, zone.lat, 2040, ZERO_LEVERS, {});
  const scen2040Idx = intensityAt(layer, zone.lon, zone.lat, 2040, levers, regionalLevers);
  const regionalReductionPct =
    bau2040Idx > 0 ? Math.max(0, Math.round(((bau2040Idx - scen2040Idx) / bau2040Idx) * 100)) : 0;

  const sev = severity(centerIdx);

  const coordText = `${Math.abs(zone.lat).toFixed(1).replace('.', ',')}° ${
    zone.lat >= 0 ? 'N' : 'S'
  } · ${Math.abs(zone.lon).toFixed(1).replace('.', ',')}° ${zone.lon >= 0 ? 'E' : 'W'}`;

  const scenarioSeries = PROJECTION_YEARS.map((y) =>
    intensityAt(layer, zone.lon, zone.lat, y, levers, regionalLevers)
  );
  const bauCaps = PROJECTION_YEARS.map((y) =>
    intensityAt(layer, zone.lon, zone.lat, y, ZERO_LEVERS, {})
  );

  let activeBarIdx = 0;
  let minDiff = Infinity;
  PROJECTION_YEARS.forEach((y, i) => {
    const d = Math.abs(y - year);
    if (d < minDiff) {
      minDiff = d;
      activeBarIdx = i;
    }
  });

  return (
    <div className="p-4 sm:p-5 space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <span
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold text-[#0B2A36]"
              style={{ backgroundColor: isSim ? '#34BFA6' : sev.color }}
            >
              {isSim ? (
                <ShieldCheck className="w-3 h-3" />
              ) : (
                <AlertTriangle className="w-3 h-3" />
              )}
              {isSim
                ? `${t('Regional aktiv', 'Regional active')} · ${centerIdx}`
                : `${sev.label[lang]} · ${centerIdx}`}
            </span>
            <span className="font-mono text-[10px] text-[#A8C0C7]">{zone.code}</span>
          </div>
          <h2 className="mt-1.5 text-lg font-bold text-[#F2ECE1] leading-tight">
            {zone.name[lang]}
          </h2>
          <p className="text-[11px] font-mono text-[#A8C0C7] mt-0.5">{coordText}</p>
        </div>

        <button
          type="button"
          onClick={closePanel}
          aria-label={t('Panel schließen', 'Close panel')}
          className="w-8 h-8 rounded-full bg-[#1A4B5C]/70 border border-[#F2ECE1]/12 text-[#A8C0C7] hover:text-[#F2ECE1] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* 3D Asset Studio Stage */}
      <div className="relative h-28 rounded-2xl bg-gradient-to-br from-[#123B4B] via-[#0D303E] to-[#08202A] border border-[#F2ECE1]/10 flex items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 opacity-30"
          style={{
            background: `radial-gradient(circle at 50% 60%, ${
              isSim ? '#34BFA6' : sev.color
            }, transparent 70%)`,
          }}
        />
        <img
          src={zone.modelImage}
          alt={zone.name[lang]}
          className="relative z-10 h-24 w-auto object-contain drop-shadow-[0_12px_18px_rgba(0,0,0,0.65)]"
        />
      </div>

      {/* Summary */}
      <p className="text-xs text-[#A8C0C7] leading-relaxed">{zone.summary[lang]}</p>

      {/* Regional Parameter Controls (Live-linked to 3D Globe & Charts!) */}
      <div className="bento-subtile p-3.5 space-y-3 border border-[#34BFA6]/30">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[#34BFA6]">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#F2ECE1]">
              {t('Regionale Parameter', 'Regional Parameters')}
            </span>
          </div>
          {isSim && (
            <button
              type="button"
              onClick={() => applyRegionalPreset(zone.id, ZERO_LEVERS)}
              className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#A8C0C7] hover:text-[#F2ECE1] cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{t('Reset', 'Reset')}</span>
            </button>
          )}
        </div>

        {/* Quick-Action Morph Button */}
        <motion.button
          type="button"
          layout
          whileTap={{ scale: 0.97 }}
          onClick={() => toggleZoneSimulation(zone.id)}
          className={`w-full h-9 rounded-full text-xs font-bold flex items-center justify-center gap-2 transition-all duration-300 cursor-pointer ${
            isSim
              ? 'bg-[#34BFA6]/20 text-[#34BFA6] border border-[#34BFA6]/55 shadow-[0_0_20px_rgba(52,191,166,0.24)]'
              : 'bg-[#34BFA6] text-[#0B2A36] hover:bg-[#41D1B7] shadow-[0_6px_18px_rgba(52,191,166,0.3)]'
          }`}
        >
          {isSim ? (
            <>
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#34BFA6] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#34BFA6]" />
              </span>
              <span>
                {t('Maßnahme aktiv · Projektion 2040', 'Measure active · 2040 Projection')}
              </span>
            </>
          ) : (
            <>
              <Activity className="w-3.5 h-3.5" />
              <span>{t('Schutzpaket für Region aktivieren', 'Activate Regional Protection')}</span>
            </>
          )}
        </motion.button>

        {/* Fine-Grained Regional Sliders */}
        <LeverControls
          levers={zoneLevers}
          onChange={(k, v) => setRegionalLever(zone.id, k, v)}
          compact
        />
      </div>

      {/* Live Regional Index Breakdown + 2040 Reduction Gauge */}
      <div className="grid grid-cols-1 gap-3">
        <div className="bento-subtile p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10.5px] font-semibold text-[#F2ECE1]">
              {t('Index nach Belastungsart', 'Index by Pollutant Class')} ({year})
            </span>
            <ModelBadge kind="modell" />
          </div>
          {POLLUTANT_LAYERS.map((pl) => {
            const val = intensityAt(pl.id, zone.lon, zone.lat, year, levers, regionalLevers);
            const bauVal = intensityAt(pl.id, zone.lon, zone.lat, year, ZERO_LEVERS, {});
            const delta = val - bauVal;
            return (
              <div key={pl.id} className="space-y-0.5">
                <div className="flex items-center justify-between text-[10.5px]">
                  <span className="text-[#A8C0C7]">{pl.shortLabel[lang]}</span>
                  <span className="font-mono font-bold text-[#F2ECE1] tabular-nums">
                    {val}
                    {delta < 0 && (
                      <span className="ml-1 text-[9.5px] text-[#34BFA6]">({delta})</span>
                    )}
                  </span>
                </div>
                <div className="relative h-1.5 rounded-full bg-[#1A4B5C]/70 overflow-hidden">
                  {bauVal > val && (
                    <div
                      className="absolute inset-y-0 left-0 rounded-full opacity-25"
                      style={{ width: `${bauVal}%`, backgroundColor: pl.color }}
                    />
                  )}
                  <div
                    className="relative h-full rounded-full transition-all duration-300"
                    style={{ width: `${val}%`, backgroundColor: pl.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <SemiCircleTachoGauge
          title={t('Regionale Entlastung bis 2040', 'Regional Relief by 2040')}
          value={regionalReductionPct}
          caption={`${scen2040Idx} vs ${bau2040Idx} BAU`}
          accentColor={
            regionalReductionPct >= 35
              ? '#34BFA6'
              : regionalReductionPct >= 15
              ? '#E6AD47'
              : '#E86A58'
          }
        />
      </div>

      {/* Capsule Bar Projection 2018-2040 */}
      <ForecastCapsuleBarChart
        title={t('Index-Projektion 2018–2040 (Modell)', 'Index Projection 2018–2040 (Model)')}
        subtitle={t(
          'Gestrichelte Kappen: Verlauf ohne Maßnahmen (BAU)',
          'Dashed caps: baseline trajectory without measures (BAU)'
        )}
        badgeText={isSim || anyGlobal ? t('Szenario aktiv', 'Scenario active') : `${year}`}
        values={scenarioSeries}
        baselineCaps={bauCaps}
        labels={PROJECTION_LABELS}
        activeIndex={activeBarIdx}
        simulated={isSim || anyGlobal}
      />

      {/* Study Facts */}
      <div className="bento-subtile p-3 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#A8C0C7]">
            {t('Belegte Mess- & Schätzwerte', 'Published Research Figures')}
          </span>
          <ModelBadge kind="studie" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {zone.facts.map((fact, idx) => (
            <div key={idx} className="bg-[#0B2A36]/75 rounded-xl p-2.5 border border-[#F2ECE1]/7">
              <p className="text-sm font-bold text-[#F2ECE1] tabular-nums leading-snug">
                {fact.value[lang]}
                <Cite ids={fact.sourceIds} />
              </p>
              <p className="text-[10px] text-[#A8C0C7] mt-0.5">{fact.label[lang]}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Findings List */}
      <div className="space-y-2">
        <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#A8C0C7]">
          {t('Wissenschaftliche Befunde', 'Key Research Findings')}
        </p>
        <ul className="space-y-1.5">
          {zone.findings.map((f, i) => (
            <li key={i} className="text-xs text-[#F2ECE1]/90 leading-relaxed pl-3 relative">
              <span className="absolute left-0 top-1.5 w-1.5 h-1.5 rounded-full bg-[#34BFA6]" />
              {f.text[lang]}
              <Cite ids={f.sourceIds} />
            </li>
          ))}
        </ul>
      </div>

      {/* Measure Background */}
      <div className="bento-subtile p-3 text-[11px] text-[#A8C0C7] leading-relaxed">
        <p className="font-semibold text-[#F2ECE1]">
          {zone.measure.title[lang]}
          <Cite ids={zone.measure.sourceIds} />
        </p>
        <p className="mt-1">{zone.measure.description[lang]}</p>
      </div>
    </div>
  );
};
