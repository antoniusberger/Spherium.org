import React from 'react';
import { geoDistance } from 'd3-geo';
import { MapPin, Mountain, Navigation, X } from 'lucide-react';
import { HOTSPOT_ZONES, POLLUTANT_LAYERS } from '../../data/oceanData';
import {
  BASINS,
  classifyBasin,
  intensityAt,
  landIntensityAt,
  severity,
} from '../../model/pollutionModel';
import { useAtlas } from '../../state/AtlasContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { Cite, ModelBadge } from '../common/Cite';

interface OceanInspectorProps {
  onFlyToZone?: (lon: number, lat: number) => void;
}

function formatCoord(lon: number, lat: number): string {
  const ns = lat >= 0 ? 'N' : 'S';
  const ew = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(1).replace('.', ',')}° ${ns} · ${Math.abs(lon)
    .toFixed(1)
    .replace('.', ',')}° ${ew}`;
}

export const OceanInspector: React.FC<OceanInspectorProps> = ({ onFlyToZone }) => {
  const { lang, t } = useLanguage();
  const {
    inspectPoint,
    inspect,
    layer,
    year,
    levers,
    regionalLevers,
    openZone,
  } = useAtlas();

  if (!inspectPoint) return null;

  const { lon, lat, isLand } = inspectPoint;

  // Nearest marine hotspot distance (in km)
  let nearestZone = HOTSPOT_ZONES[0];
  let nearestKm = Infinity;
  for (const z of HOTSPOT_ZONES) {
    const km = geoDistance([lon, lat], [z.lon, z.lat]) * 6371;
    if (km < nearestKm) {
      nearestKm = km;
      nearestZone = z;
    }
  }

  // LAND INSPECTION MODE (Mismanaged Plastic Waste & Riverine Emissions)
  if (isLand) {
    const landIdx = landIntensityAt(lon, lat, year, levers);
    const sev = severity(landIdx);

    return (
      <div className="bento-card-deep p-3.5 w-[280px] pointer-events-auto shadow-2xl">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="inline-flex items-center gap-1 font-mono text-[10px] text-[#E6AD47] tabular-nums">
              <Mountain className="w-3 h-3" />
              <span>{formatCoord(lon, lat)}</span>
            </p>
            <h3 className="text-sm font-bold text-[#F2ECE1] mt-0.5">
              {t('Land-Eintrag (Quellregion)', 'Land Source Region')}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => inspect(null)}
            aria-label={t('Inspektor schließen', 'Close inspector')}
            className="w-6 h-6 rounded-full bg-[#1A4B5C]/70 text-[#A8C0C7] hover:text-[#F2ECE1] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-extrabold text-[#F2ECE1] tabular-nums leading-none">
              {landIdx}
            </span>
            <span className="text-[10px] font-mono text-[#A8C0C7]">/ 100</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span
              className="px-2 py-0.5 rounded-full text-[10px] font-bold text-[#0B2A36]"
              style={{ backgroundColor: sev.color }}
            >
              {sev.label[lang]}
            </span>
            <ModelBadge kind="modell" />
          </div>
        </div>

        <p className="mt-2.5 text-[11px] text-[#A8C0C7] leading-relaxed">
          {t(
            'Zeigt das modellierte Potenzial für unkontrollierten Plastikabfall an Land & Flusseinträge ins Meer (~80 % des Meeresplastiks stammt von Land, über 1.000 Flüsse liefern 80 % der Fluss-Emissionen).',
            'Shows modeled mismanaged coastal plastic & riverine emission intensity (~80% of ocean plastic originates on land; >1,000 rivers account for 80% of river emissions).'
          )}
          <Cite ids={['jambeck2015', 'meijer2021', 'oecd2022']} />
        </p>

        {nearestKm < 3200 && (
          <button
            type="button"
            onClick={() => {
              openZone(nearestZone.id);
              onFlyToZone?.(nearestZone.lon, nearestZone.lat);
            }}
            className="mt-3 w-full py-1.5 px-3 rounded-full bg-[#34BFA6]/18 border border-[#34BFA6]/40 text-[#34BFA6] text-[11px] font-semibold flex items-center justify-center gap-1.5 hover:bg-[#34BFA6]/28 transition-colors cursor-pointer"
          >
            <Navigation className="w-3 h-3" />
            <span>
              {nearestZone.name[lang]} ({Math.round(nearestKm).toLocaleString(lang === 'de' ? 'de-DE' : 'en-US')} km)
            </span>
          </button>
        )}
      </div>
    );
  }

  // OCEAN INSPECTION MODE
  const basinId = classifyBasin(lon, lat);
  const basin = BASINS[basinId];
  const currentIdx = intensityAt(layer, lon, lat, year, levers, regionalLevers);
  const sev = severity(currentIdx);

  return (
    <div className="bento-card-deep p-3.5 w-[280px] pointer-events-auto shadow-2xl">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="inline-flex items-center gap-1 font-mono text-[10px] text-[#34BFA6] tabular-nums">
            <MapPin className="w-3 h-3" />
            <span>{formatCoord(lon, lat)}</span>
          </p>
          <h3 className="text-sm font-bold text-[#F2ECE1] mt-0.5">{basin.name[lang]}</h3>
        </div>
        <button
          type="button"
          onClick={() => inspect(null)}
          aria-label={t('Inspektor schließen', 'Close inspector')}
          className="w-6 h-6 rounded-full bg-[#1A4B5C]/70 text-[#A8C0C7] hover:text-[#F2ECE1] flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-2">
        <div className="flex items-baseline gap-1.5">
          <span className="text-2xl font-extrabold text-[#F2ECE1] tabular-nums leading-none">
            {currentIdx}
          </span>
          <span className="text-[10px] font-mono text-[#A8C0C7]">/ 100</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span
            className="px-2 py-0.5 rounded-full text-[10px] font-bold text-[#0B2A36]"
            style={{ backgroundColor: sev.color }}
          >
            {sev.label[lang]}
          </span>
          <ModelBadge kind="modell" />
        </div>
      </div>

      <div className="mt-3 space-y-1.5">
        {POLLUTANT_LAYERS.map((pl) => {
          const val = intensityAt(pl.id, lon, lat, year, levers, regionalLevers);
          return (
            <div key={pl.id} className="space-y-0.5">
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-[#A8C0C7]">{pl.shortLabel[lang]}</span>
                <span className="font-mono font-semibold text-[#F2ECE1] tabular-nums">
                  {val}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-[#1A4B5C]/65 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${val}%`, backgroundColor: pl.color }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-3 pt-2.5 border-t border-[#F2ECE1]/10 flex items-center justify-between gap-2 text-[11px]">
        <span className="text-[#A8C0C7]">
          {t('Beckenmasse (2014):', 'Basin mass (2014):')}
          <Cite ids={['eriksen2014']} />
        </span>
        <span className="font-semibold text-[#F2ECE1] tabular-nums">
          {basin.eriksenMassTonnes !== null
            ? `${basin.eriksenMassTonnes.toLocaleString(lang === 'de' ? 'de-DE' : 'en-US')} t`
            : t('keine Eriksen-Schätzung', 'no Eriksen estimate')}
        </span>
      </div>

      {nearestKm < 2500 && (
        <button
          type="button"
          onClick={() => {
            openZone(nearestZone.id);
            onFlyToZone?.(nearestZone.lon, nearestZone.lat);
          }}
          className="mt-2.5 w-full py-1.5 px-3 rounded-full bg-[#34BFA6]/18 border border-[#34BFA6]/40 text-[#34BFA6] text-[11px] font-semibold flex items-center justify-center gap-1.5 hover:bg-[#34BFA6]/28 transition-colors cursor-pointer"
        >
          <Navigation className="w-3 h-3" />
          <span>
            {nearestZone.name[lang]} {t('öffnen', 'open')} (
            {Math.round(nearestKm).toLocaleString(lang === 'de' ? 'de-DE' : 'en-US')} km)
          </span>
        </button>
      )}

      <p className="mt-2.5 text-[9.5px] text-[#A8C0C7]/85 leading-snug">
        {t(
          'Modellierter Index – keine direkte Messung an diesem Punkt.',
          'Modeled index — not a direct field measurement at this coordinate.'
        )}
        <Cite ids={['vansebille2015']} />
      </p>
    </div>
  );
};
