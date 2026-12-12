import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Factory, MapPin, Mountain, Trash2, Waves } from 'lucide-react';
import { landIntensityAt, severity } from '../../model/pollutionModel';
import { useAtlas } from '../../state/AtlasContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { Cite, ModelBadge } from '../common/Cite';
import { AtlasMapHandle } from '../atlas/AtlasMap';

interface LandPollutionSectionProps {
  mapRef: React.RefObject<AtlasMapHandle | null>;
}

const LAND_REGIONS = [
  {
    id: 'se-asia',
    name: { de: 'Philippinen & Südostasien', en: 'Philippines & SE Asia' },
    lon: 121.0,
    lat: 14.5,
    fact: {
      de: 'Allein die Philippinen stellen rund 36 % der globalen Fluss-Plastikemissionen (viele kurze Küstenflüsse & Archipel-Geografie).',
      en: 'The Philippines alone account for ~36% of global riverine plastic emissions due to dense coastal watersheds and island geography.',
    },
    sourceIds: ['meijer2021'],
  },
  {
    id: 'south-asia',
    name: { de: 'Südasien · Ganges-Delta', en: 'South Asia · Ganges Delta' },
    lon: 88.5,
    lat: 23.5,
    fact: {
      de: 'Dicht besiedelte Flusseinzugsgebiete in Indien und Bangladesch tragen während des Monsuns große Abfallmengen in den Indik.',
      en: 'Densely populated river basins across India and Bangladesh carry large waste loads into the Indian Ocean during monsoon seasons.',
    },
    sourceIds: ['meijer2021', 'jambeck2015'],
  },
  {
    id: 'west-africa',
    name: { de: 'Westafrika · Küstengürtel', en: 'West Africa · Coastal Belt' },
    lon: 5.5,
    lat: 6.8,
    fact: {
      de: 'Schnelles Städtewachstum an der Küste trifft auf Lücken in der kommunalen Abfallsammlung – steigender Handlungsbedarf bis 2040.',
      en: 'Rapid coastal urbanization outpaces municipal collection infrastructure—a key focus area through 2040.',
    },
    sourceIds: ['jambeck2015', 'oecd2022'],
  },
  {
    id: 'europe-na',
    name: { de: 'Europa & Nordamerika', en: 'Europe & North America' },
    lon: 10.0,
    lat: 50.0,
    fact: {
      de: 'Sehr hoher Pro-Kopf-Plastikverbrauch, aber ausgebaute Sammelsysteme halten den direkten Küsteneintrag deutlich niedriger; Exporte & Abrieb bleiben relevant.',
      en: 'Very high per-capita plastic generation, while mature collection keeps direct coastal leakage lower; exports and abrasion remain relevant.',
    },
    sourceIds: ['oecd2022', 'geyer2017'],
  },
];

export const LandPollutionSection: React.FC<LandPollutionSectionProps> = ({ mapRef }) => {
  const { lang, t } = useLanguage();
  const { showLandPollution, year, levers, inspect } = useAtlas();

  const stages = [
    {
      step: '01',
      icon: Factory,
      title: { de: 'Produktion & Verbrauch', en: 'Production & Consumption' },
      stat: { de: '460 Mio. t / Jahr (2019)', en: '460 Mt / year (2019)' },
      desc: {
        de: 'Weltweit wurden bisher nur rund 9 % aller jemals produzierten Kunststoffe recycelt; der größte Teil landet auf Deponien, in der Verbrennung oder in der Umwelt.',
        en: 'Only ~9% of all plastics ever produced globally have been recycled; most end up landfilled, incinerated, or leaked into the environment.',
      },
      sourceIds: ['geyer2017', 'oecd2022'],
      color: '#E6AD47',
    },
    {
      step: '02',
      icon: Trash2,
      title: { de: 'Unkontrollierter Abfall an Land', en: 'Mismanaged Land Waste' },
      stat: { de: '≈ 80 % Ursprung an Land', en: '≈ 80% land-based origin' },
      desc: {
        de: 'Fehlende Abfallsammlung in dicht besiedelten 50-km-Küstenstreifen und offenen Deponien lässt Wind und Starkregen Kunststoffe in Gewässer spülen.',
        en: 'Insufficient collection within densely populated 50 km coastal zones and open dumps allows wind and runoff to carry plastics into waterways.',
      },
      sourceIds: ['jambeck2015', 'pew2020'],
      color: '#E86A58',
    },
    {
      step: '03',
      icon: Waves,
      title: { de: 'Flüsse als Förderbänder', en: 'Rivers as Conveyors' },
      stat: { de: '> 1.000 Flüsse = 80 %', en: '> 1,000 rivers = 80%' },
      desc: {
        de: 'Nicht nur die zehn größten Ströme, sondern über 1.000 vorwiegend kleine bis mittlere urbane Flüsse liefern zusammen 80 % der weltweiten Flusseinträge ins Meer.',
        en: 'Rather than just ten mega-rivers, over 1,000 mostly small-to-medium urban rivers deliver 80% of global riverine plastic into the ocean.',
      },
      sourceIds: ['meijer2021'],
      color: '#34BFA6',
    },
  ];

  return (
    <AnimatePresence initial={false}>
      {showLandPollution && (
        <motion.section
          id="sektion-land"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="overflow-hidden border-t border-[#E6AD47]/15 bg-gradient-to-b from-[#133642]/55 to-[#0B2A36]"
        >
          <div className="max-w-[1440px] mx-auto py-16 sm:py-20 px-4 sm:px-6 space-y-10">
            {/* Section Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="max-w-2xl">
                <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.26em] uppercase text-[#E6AD47]">
                  <Mountain className="w-3.5 h-3.5" />
                  <span>
                    {t('LAND-QUELLE · VOM LAND INS MEER', 'LAND SOURCES · FROM LAND TO SEA')}
                  </span>
                </p>
                <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-[#F2ECE1] leading-[1.12]">
                  {t(
                    'Meeresverschmutzung beginnt fast immer an Land',
                    'Ocean pollution almost always begins on land'
                  )}
                </h2>
                <p className="mt-3 text-sm sm:text-base text-[#A8C0C7] leading-relaxed">
                  {t(
                    'Da der Schalter „Land-Quellen“ aktiv ist, zeigt der 3D-Globus auch unkontrollierte Abfall-Hotspots auf den Kontinenten. Klicke unten auf eine Landregion, um die Kugel direkt dorthin zu drehen.',
                    'With the "Land Sources" switch enabled, the 3D globe also highlights mismanaged waste hotspots across continents. Click any land region below to focus the globe.'
                  )}
                </p>
              </div>

              <div className="bento-card px-4 py-3 border-[#E6AD47]/30 shrink-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#E6AD47]">
                    {t('LAND-SCHALTER AKTIV', 'LAND LAYER ACTIVE')}
                  </span>
                  <ModelBadge kind="studie" />
                </div>
                <p className="text-sm font-bold text-[#F2ECE1] mt-0.5">
                  {t('≈ 80 % landbasierter Eintrag', '≈ 80% land-based origin')}
                  <Cite ids={['jambeck2015']} />
                </p>
              </div>
            </div>

            {/* 3-Stage Land-to-Sea Chain */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {stages.map((st, idx) => {
                const Icon = st.icon;
                return (
                  <div key={st.step} className="relative bento-card p-5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div
                          className="w-9 h-9 rounded-xl flex items-center justify-center border"
                          style={{
                            backgroundColor: `${st.color}18`,
                            borderColor: `${st.color}40`,
                            color: st.color,
                          }}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className="font-mono text-[10.5px] text-[#A8C0C7]">
                          {t('SCHRITT', 'STEP')} {st.step}
                        </span>
                      </div>

                      <h3 className="mt-3.5 text-lg font-bold text-[#F2ECE1]">{st.title[lang]}</h3>
                      <p
                        className="mt-1 text-sm font-extrabold tabular-nums"
                        style={{ color: st.color }}
                      >
                        {st.stat[lang]}
                        <Cite ids={st.sourceIds} />
                      </p>
                      <p className="mt-2 text-xs sm:text-[13px] text-[#A8C0C7] leading-relaxed">
                        {st.desc[lang]}
                      </p>
                    </div>

                    {idx < stages.length - 1 && (
                      <ArrowRight className="hidden md:block w-4 h-4 text-[#A8C0C7]/45 absolute -right-3 top-1/2 -translate-y-1/2 z-10 pointer-events-none" />
                    )}
                  </div>
                );
              })}
            </div>

            {/* 4 Clickable Land Focus Regions (rotates 3D Globe + opens Land Inspector) */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#A8C0C7]">
                  {t(
                    'Wichtige Land-Quellregionen auf dem Globus erkunden',
                    'Explore key land source regions on the 3D globe'
                  )}
                </p>
                <ModelBadge kind="modell" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {LAND_REGIONS.map((reg) => {
                  const idx = landIntensityAt(reg.lon, reg.lat, year, levers);
                  const sev = severity(idx);
                  return (
                    <div
                      key={reg.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        mapRef.current?.flyTo(reg.lon, reg.lat, 1.7);
                        inspect({ lon: reg.lon, lat: reg.lat, isLand: true });
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          mapRef.current?.flyTo(reg.lon, reg.lat, 1.7);
                          inspect({ lon: reg.lon, lat: reg.lat, isLand: true });
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }
                      }}
                      className="bento-subtile p-4 hover:border-[#E6AD47]/55 transition-all cursor-pointer flex flex-col justify-between gap-3 group"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#F2ECE1] group-hover:text-[#E6AD47] transition-colors">
                            <MapPin className="w-3.5 h-3.5 text-[#E6AD47]" />
                            {reg.name[lang]}
                          </span>
                          <span
                            className="font-mono text-xs font-bold tabular-nums"
                            style={{ color: sev.color }}
                          >
                            {idx}
                          </span>
                        </div>
                        <p className="mt-2 text-[11.5px] text-[#A8C0C7] leading-relaxed">
                          {reg.fact[lang]}
                          <Cite ids={reg.sourceIds} />
                        </p>
                      </div>

                      <div className="h-1.5 rounded-full bg-[#1A4B5C]/70 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{ width: `${idx}%`, backgroundColor: sev.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
};
