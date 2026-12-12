import React, { useState } from 'react';
import { ArrowDown, Globe, MapPin, SlidersHorizontal, X } from 'lucide-react';
import { HOTSPOT_ZONES } from '../../data/oceanData';
import {
  areLeversZero,
  bauPlasticInflowMt,
  getRegionalLevers,
  intensityAt,
  plasticInflowMt,
  PRESET_PARTIAL,
  PRESET_SYSTEM,
  ZERO_LEVERS,
} from '../../model/pollutionModel';
import { useAtlas } from '../../state/AtlasContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { Cite, ModelBadge } from '../common/Cite';
import { LeverControls } from './LeverControls';

interface ScenarioLabProps {
  onFlyToZone?: (lon: number, lat: number) => void;
}

export const ScenarioLab: React.FC<ScenarioLabProps> = ({ onFlyToZone }) => {
  const { lang, t } = useLanguage();
  const {
    layer,
    year,
    levers,
    regionalLevers,
    setLever,
    applyPreset,
    setRegionalLever,
    applyRegionalPreset,
    resetAllRegional,
    closePanel,
  } = useAtlas();

  const [scope, setScope] = useState<'global' | string>('global');

  const isGlobal = scope === 'global';
  const activeZone = isGlobal ? null : HOTSPOT_ZONES.find((z) => z.id === scope) ?? null;
  const activeLevers = isGlobal ? levers : getRegionalLevers(regionalLevers, scope);

  const inflow2040 = plasticInflowMt(2040, levers, regionalLevers);
  const bau2040 = bauPlasticInflowMt(2040);
  const reductionPct = Math.round(((bau2040 - inflow2040) / bau2040) * 100);

  const regionalIdx2040 = activeZone
    ? intensityAt(layer, activeZone.lon, activeZone.lat, 2040, levers, regionalLevers)
    : 0;
  const regionalBau2040 = activeZone
    ? intensityAt(layer, activeZone.lon, activeZone.lat, 2040, ZERO_LEVERS, {})
    : 0;

  const isZero = areLeversZero(activeLevers);
  const isPartial = Object.values(activeLevers).every((v) => v === 50);
  const isSystem = Object.values(activeLevers).every((v) => v === 100);

  const handlePreset = (preset: typeof ZERO_LEVERS) => {
    if (isGlobal) {
      applyPreset(preset);
      if (areLeversZero(preset)) resetAllRegional();
    } else {
      applyRegionalPreset(scope, preset);
    }
  };

  const handleChange = (key: keyof typeof ZERO_LEVERS, val: number) => {
    if (isGlobal) {
      setLever(key, val);
    } else {
      setRegionalLever(scope, key, val);
    }
  };

  return (
    <div className="p-4 sm:p-5 space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[10.5px] font-mono uppercase tracking-wider text-[#34BFA6]">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{t('PARAMETER & REGIONEN', 'PARAMETERS & REGIONS')}</span>
          </div>
          <h2 className="mt-1 text-lg font-bold text-[#F2ECE1]">
            {t('Szenario-Labor', 'Scenario Lab')}
          </h2>
          <p className="text-[11px] text-[#A8C0C7] mt-0.5">
            {t('Global oder gezielt pro Region steuern', 'Tune globally or per ocean region')}
            <Cite ids={['pew2020']} />
          </p>
        </div>

        <button
          type="button"
          onClick={closePanel}
          aria-label={t('Szenario-Labor schließen', 'Close Scenario Lab')}
          className="w-8 h-8 rounded-full bg-[#1A4B5C]/70 border border-[#F2ECE1]/12 text-[#A8C0C7] hover:text-[#F2ECE1] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scope Selector: Global + 7 Regions */}
      <div className="space-y-1.5">
        <p className="text-[10px] font-mono uppercase tracking-wider text-[#A8C0C7]">
          {t('Wirkungsbereich wählen', 'Select scope')}
        </p>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setScope('global')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-semibold border transition-colors cursor-pointer ${
              isGlobal
                ? 'bg-[#34BFA6] text-[#0B2A36] border-[#34BFA6]'
                : 'bg-[#0B2A36]/75 text-[#A8C0C7] border-[#F2ECE1]/12 hover:text-[#F2ECE1]'
            }`}
          >
            <Globe className="w-3 h-3" />
            <span>{t('Global', 'Global')}</span>
          </button>

          {HOTSPOT_ZONES.map((z) => {
            const active = scope === z.id;
            const modified = !areLeversZero(regionalLevers[z.id]);
            const shortName = z.name[lang].split(' ')[0].replace('–', '');
            return (
              <button
                key={z.id}
                type="button"
                onClick={() => {
                  setScope(z.id);
                  onFlyToZone?.(z.lon, z.lat);
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#34BFA6] text-[#0B2A36] border-[#34BFA6]'
                    : modified
                    ? 'bg-[#34BFA6]/18 text-[#34BFA6] border-[#34BFA6]/45'
                    : 'bg-[#0B2A36]/75 text-[#A8C0C7] border-[#F2ECE1]/12 hover:text-[#F2ECE1]'
                }`}
              >
                <MapPin className="w-2.5 h-2.5" />
                <span>{shortName}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Preset Segmented Buttons */}
      <div className="grid grid-cols-3 gap-1 p-1 rounded-full bg-[#0B2A36]/90 border border-[#F2ECE1]/10 text-[10.5px] font-semibold">
        <button
          type="button"
          onClick={() => handlePreset(ZERO_LEVERS)}
          className={`py-1.5 px-2 rounded-full transition-colors cursor-pointer ${
            isZero
              ? 'bg-[#E86A58] text-[#0B2A36] font-bold'
              : 'text-[#A8C0C7] hover:text-[#F2ECE1]'
          }`}
        >
          {t('Weiter so (BAU)', 'BAU')}
        </button>
        <button
          type="button"
          onClick={() => handlePreset(PRESET_PARTIAL)}
          className={`py-1.5 px-2 rounded-full transition-colors cursor-pointer ${
            isPartial
              ? 'bg-[#E6AD47] text-[#0B2A36] font-bold'
              : 'text-[#A8C0C7] hover:text-[#F2ECE1]'
          }`}
        >
          {t('Teilumsetzung', 'Partial')}
        </button>
        <button
          type="button"
          onClick={() => handlePreset(PRESET_SYSTEM)}
          className={`py-1.5 px-2 rounded-full transition-colors cursor-pointer ${
            isSystem
              ? 'bg-[#34BFA6] text-[#0B2A36] font-bold'
              : 'text-[#A8C0C7] hover:text-[#F2ECE1]'
          }`}
        >
          {t('Systemwandel', 'System Change')}
        </button>
      </div>

      {/* Live 2040 Result Card (adapts to Global vs Selected Region) */}
      <div className="bento-subtile p-3.5 space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] text-[#A8C0C7]">
            {isGlobal
              ? t('Globaler Plastik-Eintrag 2040', 'Global plastic inflow 2040')
              : `${activeZone?.name[lang]} · Index ${year}`}
          </span>
          <ModelBadge kind="modell" />
        </div>
        {isGlobal ? (
          <>
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-2xl font-extrabold text-[#F2ECE1] tabular-nums">
                {inflow2040.toFixed(1).replace('.', lang === 'de' ? ',' : '.')}{' '}
                <span className="text-xs font-medium text-[#A8C0C7]">Mt / {t('Jahr', 'yr')}</span>
              </p>
              <span
                className={`text-xs font-mono font-bold tabular-nums ${
                  reductionPct > 0 ? 'text-[#34BFA6]' : 'text-[#E86A58]'
                }`}
              >
                −{reductionPct}% {t('ggü. BAU', 'vs. BAU')}
              </span>
            </div>
            <p className="text-[10px] text-[#A8C0C7]">
              {t('Pew-Maximum bei Systemwandel: −80 % (≈ 5,8 Mt)', 'Pew System Change cap: −80% (≈ 5.8 Mt)')}
            </p>
          </>
        ) : (
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-2xl font-extrabold text-[#F2ECE1] tabular-nums">
              {regionalIdx2040}{' '}
              <span className="text-xs font-medium text-[#A8C0C7]">/ 100 (2040)</span>
            </p>
            <span className="text-xs font-mono font-bold text-[#34BFA6] tabular-nums">
              {regionalIdx2040 - regionalBau2040} {t('vs. BAU', 'vs. BAU')} ({regionalBau2040})
            </span>
          </div>
        )}
      </div>

      {/* 6 Reusable Sliders */}
      <LeverControls levers={activeLevers} onChange={handleChange} compact />

      <button
        type="button"
        onClick={() => {
          document.getElementById('sektion-simulator')?.scrollIntoView({ behavior: 'smooth' });
        }}
        className="w-full py-2.5 px-4 rounded-full bg-[#1A4B5C]/70 border border-[#F2ECE1]/14 text-xs font-semibold text-[#F2ECE1] hover:border-[#34BFA6]/50 hover:text-[#34BFA6] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
      >
        <span>{t('Ausführlicher Simulator', 'Detailed Simulator')}</span>
        <ArrowDown className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
