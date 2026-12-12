import React, { useMemo } from 'react';
import { HOTSPOT_ZONES } from '../../data/oceanData';
import {
  areLeversZero,
  bauPlasticInflowMt,
  globalMeanIndex,
  intensityAt,
  plasticInflowMt,
  severity,
} from '../../model/pollutionModel';
import { useAtlas } from '../../state/AtlasContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { Cite, ModelBadge } from '../common/Cite';
import { AtlasMapHandle } from './AtlasMap';

interface GlobalKpiStripProps {
  mapRef: React.RefObject<AtlasMapHandle | null>;
}

interface KpiCardData {
  label: string;
  value: string;
  unit?: string;
  context: string;
  sourceIds: string[];
  badge: 'modell' | 'studie';
  sparkline?: { bau: number[]; scen: number[] };
}

const SPARK_YEARS = [1950, 1970, 1990, 2010, 2016, 2025, 2032, 2040];

export const GlobalKpiStrip: React.FC<GlobalKpiStripProps> = ({ mapRef }) => {
  const { lang, t } = useLanguage();
  const {
    layer,
    year,
    levers,
    regionalLevers,
    selectedZoneId,
    showLandPollution,
    openZone,
  } = useAtlas();

  const effectiveLayer = layer === 'total' ? 'plastic' : layer;

  const meanIdx = useMemo(() => {
    if (effectiveLayer === 'plastic') return 0;
    return globalMeanIndex(effectiveLayer, year, levers, regionalLevers);
  }, [effectiveLayer, year, levers, regionalLevers]);

  const fmt = (n: number, dec = 0) =>
    n.toLocaleString(lang === 'de' ? 'de-DE' : 'en-US', {
      minimumFractionDigits: dec,
      maximumFractionDigits: dec,
    });

  const cards: KpiCardData[] = useMemo(() => {
    if (effectiveLayer === 'plastic') {
      const inflow = plasticInflowMt(year, levers, regionalLevers);
      const bauSeries = SPARK_YEARS.map((y) => bauPlasticInflowMt(y));
      const scenSeries = SPARK_YEARS.map((y) => plasticInflowMt(y, levers, regionalLevers));

      return [
        {
          label: t(`Eintrag ins Meer ${year}`, `Ocean inflow ${year}`),
          value: fmt(inflow, 1),
          unit: t('Mio. t / J', 'Mt / yr'),
          context:
            year > 2026
              ? t('Szenario-Verlauf gegenüber BAU', 'Scenario trajectory vs. BAU')
              : t('skaliert mit Produktion / Pew-BAU', 'scaled by production / Pew BAU'),
          sourceIds: ['pew2020', 'geyer2017'],
          badge: 'modell',
          sparkline: { bau: bauSeries, scen: scenSeries },
        },
        {
          label: t('Schwimmende Teile (2019)', 'Floating pieces (2019)'),
          value: t('171 Bio.', '171 Trillion'),
          context: t('geschätzt an der Meeresoberfläche', 'estimated afloat at ocean surface'),
          sourceIds: ['eriksen2023'],
          badge: 'studie',
        },
        {
          label: t('Schwimmende Masse (2014)', 'Floating mass (2014)'),
          value: `≈ ${fmt(269000)} t`,
          context: t('5+ Billionen Teile im Inventar', '5+ trillion particles inventory'),
          sourceIds: ['eriksen2014'],
          badge: 'studie',
        },
        {
          label: showLandPollution
            ? t('Land-Anteil am Meeresplastik', 'Land-based ocean plastic share')
            : t('Arten mit Müllkontakt', 'Species affected'),
          value: showLandPollution ? '≈ 80 %' : '693',
          context: showLandPollution
            ? t('über > 1.000 Flüsse & Küstenstädte', 'via > 1,000 rivers & coastal cities')
            : t('dokumentierte marine Arten', 'documented marine species'),
          sourceIds: showLandPollution ? ['jambeck2015', 'meijer2021'] : ['gall2015'],
          badge: 'studie',
        },
      ];
    }

    if (effectiveLayer === 'ghost_nets') {
      return [
        {
          label: t('Verlorene Fanggeräte', 'Lost fishing gear'),
          value: `${fmt(640000)} t`,
          unit: t('/ Jahr', '/ year'),
          context: t('geschätzter globaler Eintrag', 'estimated annual global input'),
          sourceIds: ['macfadyen2009'],
          badge: 'studie',
        },
        {
          label: t('Jährliche Verlustrate', 'Annual gear loss rate'),
          value: '5,7 %',
          context: t('aller Fischereinetze weltweit (Meta-Analyse)', 'of all fishing nets globally'),
          sourceIds: ['richardson2019'],
          badge: 'studie',
        },
        {
          label: t('Anteil im Nordpazifik-Wirbel', 'Share in GPGP mass'),
          value: '46 %',
          context: t('der schwimmenden Plastikmasse', 'of floating plastic mass'),
          sourceIds: ['lebreton2018'],
          badge: 'studie',
        },
        {
          label: t(`Netz-Index ${year}`, `Ghost-Net Index ${year}`),
          value: `${meanIdx}`,
          unit: '/ 100',
          context: t('modellierter globaler Ozean-Mittelwert', 'modeled global ocean grid mean'),
          sourceIds: ['kroodsma2018', 'richardson2019'],
          badge: 'modell',
        },
      ];
    }

    if (effectiveLayer === 'chem_oil') {
      return [
        {
          label: t('Öl-Einträge ins Meer', 'Oil inputs to the sea'),
          value: t('≈ 1,3 Mio. t', '≈ 1.3 Mt'),
          unit: t('/ Jahr', '/ year'),
          context: t('natürliche & anthropogene Quellen gesamt', 'total natural & anthropogenic inputs'),
          sourceIds: ['nrc2003'],
          badge: 'studie',
        },
        {
          label: t('Sauerstoffarme Todeszonen', 'Hypoxic dead zones'),
          value: '> 400',
          context: t('Küsten-Systeme (~245.000 km²)', 'coastal systems (~245,000 km²)'),
          sourceIds: ['diaz2008'],
          badge: 'studie',
        },
        {
          label: t(`Chemie-Index ${year}`, `Chem & Oil Index ${year}`),
          value: `${meanIdx}`,
          unit: '/ 100',
          context: t('modellierter globaler Ozean-Mittelwert', 'modeled global ocean grid mean'),
          sourceIds: ['diaz2008', 'breitburg2018'],
          badge: 'modell',
        },
        {
          label: t('Sauerstoffverlust seit 1960', 'Oxygen loss since 1960'),
          value: '≈ 2 %',
          context: t('im gesamten offenen Ozean', 'across the global open ocean'),
          sourceIds: ['breitburg2018'],
          badge: 'studie',
        },
      ];
    }

    // barrels
    return [
      {
        label: t('Munitionsaltlasten (DE)', 'Munitions (German waters)'),
        value: t('≈ 1,6 Mio. t', '≈ 1.6 Mt'),
        context: t('in deutscher Nord- und Ostsee', 'in German North & Baltic Seas'),
        sourceIds: ['boettcher2011'],
        badge: 'studie',
      },
      {
        label: t('Chem. Kampfmittel (Ostsee)', 'Chemical munitions (Baltic)'),
        value: `≈ ${fmt(40000)} t`,
        context: t('versenkte Bestände nach 1945', 'post-1945 dumped stockpiles'),
        sourceIds: ['helcom2013'],
        badge: 'studie',
      },
      {
        label: t('Radioaktive Versenkung', 'Radioactive dumping'),
        value: '≈ 85 PBq',
        context: t('dokumentiert 1946–1993 weltweit', 'documented globally 1946–1993'),
        sourceIds: ['iaea1999'],
        badge: 'studie',
      },
      {
        label: t(`Altlasten-Index ${year}`, `Legacy Site Index ${year}`),
        value: `${meanIdx}`,
        unit: '/ 100',
        context: t('modellierter globaler Ozean-Mittelwert', 'modeled global ocean grid mean'),
        sourceIds: ['iaea1999', 'helcom2013'],
        badge: 'modell',
      },
    ];
  }, [effectiveLayer, year, levers, regionalLevers, meanIdx, showLandPollution, lang, t]);

  return (
    <section className="relative z-20 px-3 sm:px-6 pb-10">
      <div className="max-w-[1440px] mx-auto space-y-6">
        {/* 4 Layer-Specific KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {cards.map((card, i) => (
            <div key={i} className="bento-card p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[11px] font-medium text-[#A8C0C7]">
                    {card.label}
                    <Cite ids={card.sourceIds} />
                  </span>
                  <ModelBadge kind={card.badge} />
                </div>

                <div className="mt-2 flex items-baseline gap-1.5">
                  <span className="text-2xl font-extrabold text-[#F2ECE1] tabular-nums leading-none">
                    {card.value}
                  </span>
                  {card.unit && (
                    <span className="text-xs font-medium text-[#A8C0C7]">{card.unit}</span>
                  )}
                </div>
              </div>

              {card.sparkline ? (
                <div className="mt-3">
                  <SparklineDual
                    bau={card.sparkline.bau}
                    scen={card.sparkline.scen}
                    activeYear={year}
                  />
                  <p className="text-[10.5px] text-[#A8C0C7] mt-1">{card.context}</p>
                </div>
              ) : (
                <p className="mt-3 text-[11px] text-[#A8C0C7] leading-snug">{card.context}</p>
              )}
            </div>
          ))}
        </div>

        {/* 7 Hotspot Quick-Select Strip */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1">
          <p className="text-xs text-[#A8C0C7]">
            <span className="font-semibold text-[#F2ECE1]">
              {HOTSPOT_ZONES.length} {t('dokumentierte Belastungszonen:', 'documented hotspot zones:')}
            </span>{' '}
            {t(
              'Wähle eine Region für Studienwerte & lokale Projektion.',
              'Select a region for research data & local projection.'
            )}
          </p>

          <div className="flex flex-wrap items-center gap-1.5">
            {HOTSPOT_ZONES.map((zone) => {
              const active = selectedZoneId === zone.id;
              const sim = !areLeversZero(regionalLevers[zone.id]);
              const idx = intensityAt(layer, zone.lon, zone.lat, year, levers, regionalLevers);
              const sev = severity(idx);
              const dotColor = sim ? '#34BFA6' : sev.color;

              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => {
                    openZone(zone.id);
                    mapRef.current?.flyTo(zone.lon, zone.lat, 1.65);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold border transition-all cursor-pointer ${
                    active
                      ? 'bg-[#34BFA6] text-[#0B2A36] border-[#34BFA6] shadow-[0_0_16px_rgba(52,191,166,0.32)]'
                      : 'bg-[#123B4B]/80 text-[#A8C0C7] border-[#F2ECE1]/10 hover:text-[#F2ECE1] hover:border-[#F2ECE1]/25'
                  }`}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: active ? '#0B2A36' : dotColor }}
                  />
                  <span>{zone.name[lang]}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

const SparklineDual: React.FC<{
  bau: number[];
  scen: number[];
  activeYear: number;
}> = ({ bau, scen, activeYear }) => {
  const w = 180;
  const h = 34;
  const max = 30;
  const toX = (i: number) => (i / (bau.length - 1)) * w;
  const toY = (v: number) => h - 3 - (v / max) * (h - 6);

  const bauD = bau.map((v, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toY(v).toFixed(1)}`).join(' ');
  const scenD = scen.map((v, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toY(v).toFixed(1)}`).join(' ');
  const markerX = ((activeYear - 1950) / (2040 - 1950)) * w;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-8 overflow-visible">
      <line
        x1={markerX}
        y1={0}
        x2={markerX}
        y2={h}
        stroke="#F2ECE1"
        strokeOpacity={0.25}
        strokeDasharray="2 2"
      />
      <path d={bauD} fill="none" stroke="#E86A58" strokeWidth={1.3} strokeDasharray="3 3" strokeOpacity={0.75} />
      <path d={scenD} fill="none" stroke="#34BFA6" strokeWidth={2} strokeLinecap="round" />
    </svg>
  );
};
