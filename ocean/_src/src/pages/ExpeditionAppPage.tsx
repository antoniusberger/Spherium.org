import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Compass,
  Mountain,
  BookOpen,
  Smartphone,
  Tablet,
  ArrowUpRight,
  Layers,
  ShieldCheck,
  Navigation,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

const LEXICON_MODELS = [
  {
    id: 'whaleshark',
    name: { de: 'Walhai', en: 'Whale Shark' },
    latin: 'Rhincodon typus',
    ocean: { de: 'Ozeanien', en: 'Oceania' },
    status: { de: 'Stark gefährdet', en: 'Endangered' },
    length: '12 – 18 m',
    image: './assets/models/WhaleShark.usdz.png',
    fact: {
      de: 'Der größte Fisch der Erde filtert bis zu 6.000 Liter Wasser pro Stunde – und ist dadurch besonders sensibel für Mikroplastik.',
      en: 'Earth’s largest fish filters up to 6,000 liters of seawater per hour, making it highly sensitive to microplastics.',
    },
  },
  {
    id: 'orca',
    name: { de: 'Schwertwal (Orca)', en: 'Orca' },
    latin: 'Orcinus orca',
    ocean: { de: 'Arktis', en: 'Arctic' },
    status: { de: 'Spitzenprädator', en: 'Apex Predator' },
    length: '6 – 9 m',
    image: './assets/models/Orca.usdz.png',
    fact: {
      de: 'Als Spitzenprädator akkumulieren Orcas besonders hohe Konzentrationen langlebiger Industriechemikalien (PCB).',
      en: 'As apex predators, orcas accumulate some of the highest concentrations of persistent organic pollutants (PCBs).',
    },
  },
  {
    id: 'manta',
    name: { de: 'Riesenmanta', en: 'Giant Manta Ray' },
    latin: 'Mobula birostris',
    ocean: { de: 'Ozeanien', en: 'Oceania' },
    status: { de: 'Gefährdet', en: 'Vulnerable' },
    length: '5 – 7 m',
    image: './assets/models/MantaRay.usdz.png',
    fact: {
      de: 'Riesenmantas gleiten durch nährstoffreiche Riff-Kanäle und verheddern sich häufig in treibenden Geisternetzen.',
      en: 'Giant manta rays glide through nutrient-rich reef channels and frequently become entangled in drifting ghost nets.',
    },
  },
  {
    id: 'turtle',
    name: { de: 'Meeresschildkröte', en: 'Green Sea Turtle' },
    latin: 'Chelonia mydas',
    ocean: { de: 'Mittelmeer & Ozeanien', en: 'Mediterranean & Oceania' },
    status: { de: 'Gefährdet', en: 'Endangered' },
    length: '1,0 – 1,4 m',
    image: './assets/models/Turtle.usdz.png',
    fact: {
      de: 'Gesunde Seegraswiesen und plastikfreie Küsten sind lebenswichtig für Brutstrände und Jungtiere.',
      en: 'Healthy seagrass meadows and plastic-free coastlines are vital for nesting beaches and hatchlings.',
    },
  },
];

export const ExpeditionAppPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const [activeSpeciesIdx, setActiveSpeciesIdx] = useState(0);
  const activeSpecies = LEXICON_MODELS[activeSpeciesIdx];

  const oceans = [
    {
      name: { de: 'Ozeanien · Korallen-Atolle', en: 'Oceania · Coral Atolls' },
      coords: '16°S · 179°E',
      desc: {
        de: 'Tropische Lagunen, Biorock-Aufzuchtstationen, Korallenbleiche-Hotspots und pazifische Strömungs-Treibgut-Felder.',
        en: 'Tropical lagoons, Biorock coral nurseries, bleaching hotspots, and Pacific gyre debris fields.',
      },
      image: './assets/models/OceaniaCoralBase.usdz.png',
      accent: '#34BFA6',
    },
    {
      name: { de: 'Mittelmeer · Küsten & Wracks', en: 'Mediterranean · Coasts & Wrecks' },
      coords: '37°N · 16°E',
      desc: {
        de: 'Posidonia-Seegraswiesen, historische Amphoren, Geisternetz-Bergung an Steilküsten und dichter Fährverkehr.',
        en: 'Posidonia seagrass meadows, ancient amphorae, ghost-net recovery along cliffs, and busy shipping lanes.',
      },
      image: './assets/models/MedBaseHarbor.usdz.png',
      accent: '#E6AD47',
    },
    {
      name: { de: 'Arktis · Packeis & Fjorde', en: 'Arctic · Sea Ice & Fjords' },
      coords: '78°N · 11°E',
      desc: {
        de: 'Kalte Tiefsee-Korallen, schmelzende Meereis-Senken, Eisbrecher-Routen und sensible polare Nahrungsnetze.',
        en: 'Cold-water corals, melting sea-ice plastic sinks, icebreaker routes, and fragile polar food webs.',
      },
      image: './assets/models/ArcticPolarBase.usdz.png',
      accent: '#A8C0C7',
    },
  ];

  return (
    <div className="ocean-editorial-bg min-h-screen py-10 sm:py-16 px-4 sm:px-6">
      <div className="max-w-[1440px] mx-auto space-y-12">
        {/* Hero Bento Showcase */}
        <div className="bento-card p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-3">
              <img
                src="./assets/app-icon.png"
                alt="Expedition Kora App Icon"
                className="w-14 h-14 rounded-[16px] ring-1 ring-[#F2ECE1]/18 shadow-xl"
              />
              <div>
                <p className="text-[11px] font-semibold tracking-[0.24em] uppercase text-[#34BFA6]">
                  — iOS & iPadOS · 60 FPS —
                </p>
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#F2ECE1]">
                  Expedition Kora
                </h1>
              </div>
            </div>

            <p className="text-base sm:text-lg text-[#F2ECE1]/90 leading-relaxed">
              {t(
                'Das interaktive 3D-Meeresforschungs-Spiel für iPhone und iPad: Steuere dein eigenes Forschungsschiff durch reale Satelliten-Topografie, reinige bedrohte Ozean-Zonen und entdecke über 40 liebevoll modellierte Meeresarten.',
                'The interactive 3D marine research game for iPhone and iPad: pilot your research vessel across real satellite topography, restore threatened ocean zones, and catalog over 40 crafted marine species.'
              )}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#app-store-cta"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#34BFA6] text-[#0B2A36] text-xs sm:text-sm font-bold hover:bg-[#41D1B7] transition-colors shadow-[0_10px_28px_rgba(52,191,166,0.34)]"
              >
                <Smartphone className="w-4 h-4" />
                <span>{t('App Store · Vorschau & Release', 'App Store · Preview & Release')}</span>
              </a>
              <Link
                to="/schule"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#1A4B5C]/75 border border-[#F2ECE1]/14 text-[#F2ECE1] text-xs sm:text-sm font-semibold hover:border-[#34BFA6]/50 transition-colors"
              >
                <ShieldCheck className="w-4 h-4 text-[#34BFA6]" />
                <span>{t('Schul- & iPad-Modus', 'School & iPad Mode')}</span>
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="bento-subtile p-3">
                <p className="text-xl font-extrabold text-[#F2ECE1] tabular-nums">3</p>
                <p className="text-[11px] text-[#A8C0C7]">{t('Ozean-Regionen', 'Ocean Regions')}</p>
              </div>
              <div className="bento-subtile p-3">
                <p className="text-xl font-extrabold text-[#34BFA6] tabular-nums">960 m</p>
                <p className="text-[11px] text-[#A8C0C7]">{t('Satelliten-Relief', 'Satellite Relief')}</p>
              </div>
              <div className="bento-subtile p-3">
                <p className="text-xl font-extrabold text-[#E6AD47] tabular-nums">100%</p>
                <p className="text-[11px] text-[#A8C0C7]">{t('Offline spielbar', 'Offline playable')}</p>
              </div>
            </div>
          </div>

          {/* Right: Structured iPad / iPhone Screenshot Placeholder + Live 3D Ship Render */}
          <div className="lg:col-span-6">
            <div className="relative rounded-[26px] border-2 border-[#F2ECE1]/14 bg-gradient-to-br from-[#0F3949] via-[#0B2A36] to-[#071D26] p-5 sm:p-7 shadow-2xl overflow-hidden">
              <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-[#A8C0C7] mb-4">
                <span className="inline-flex items-center gap-1.5">
                  <Tablet className="w-3.5 h-3.5 text-[#34BFA6]" />
                  {t('iPadOS / iOS IN-GAME VORSCHAU', 'iPadOS / iOS IN-GAME PREVIEW')}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#34BFA6]/18 text-[#34BFA6]">
                  60 FPS METAL 3D
                </span>
              </div>

              <div className="relative h-64 sm:h-72 rounded-2xl bg-[#071E27]/85 border border-[#F2ECE1]/10 flex flex-col items-center justify-center overflow-hidden">
                {/* Bathymetric background rings */}
                <div className="absolute inset-0 opacity-30 bg-[radial-gradient(circle_at_50%_55%,rgba(52,191,166,0.35),transparent_62%)]" />
                <motion.img
                  src="./assets/models/Kora_Tier3.usdz.png"
                  alt="Forschungsschiff Kora Tier 3"
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="relative z-10 h-44 sm:h-52 w-auto object-contain drop-shadow-[0_24px_30px_rgba(0,0,0,0.75)]"
                />
                <div className="relative z-10 mt-2 px-3 py-1 rounded-full bg-[#123B4B]/90 border border-[#F2ECE1]/12 text-[11px] font-mono text-[#A8C0C7]">
                  {t('Platzhalter für finale iPad-/iPhone-App-Screenshots · Kora Tier 3', 'Placeholder for final iPad/iPhone screenshots · Kora Tier 3')}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3 Oceans Bento Grid */}
        <div>
          <div className="mb-6">
            <p className="text-[11px] font-semibold tracking-[0.24em] uppercase text-[#34BFA6]">
              — {t('3 EXPEDITIONS-OZEANE', '3 EXPEDITION OCEANS')} —
            </p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-[#F2ECE1]">
              {t('Drei einzigartige Ökosysteme mit echten 960-m-Satellitendaten', 'Three distinct ecosystems built on 960 m satellite relief')}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {oceans.map((ocean) => (
              <div key={ocean.coords} className="bento-card p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-[10px] font-mono text-[#A8C0C7]">
                    <span className="inline-flex items-center gap-1.5">
                      <Compass className="w-3.5 h-3.5" style={{ color: ocean.accent }} />
                      {ocean.coords}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#0B2A36] border border-[#F2ECE1]/10">
                      960 m DEM
                    </span>
                  </div>

                  <div className="my-4 h-40 rounded-2xl bg-[#0B2A36]/80 border border-[#F2ECE1]/8 flex items-center justify-center">
                    <img
                      src={ocean.image}
                      alt={ocean.name[lang]}
                      className="h-32 w-auto object-contain drop-shadow-[0_14px_20px_rgba(0,0,0,0.65)]"
                    />
                  </div>

                  <h3 className="text-lg font-bold text-[#F2ECE1]">{ocean.name[lang]}</h3>
                  <p className="mt-1.5 text-xs sm:text-[13px] text-[#A8C0C7] leading-relaxed">
                    {ocean.desc[lang]}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Feature Highlights: 960-m Satellite Relief + Interactive 3D Species Lexicon */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* 960-m Satellite Relief Feature Card */}
          <div className="lg:col-span-5 bento-card p-6 flex flex-col justify-between gap-5">
            <div>
              <div className="w-10 h-10 rounded-xl bg-[#34BFA6]/16 border border-[#34BFA6]/30 text-[#34BFA6] flex items-center justify-center">
                <Mountain className="w-5 h-5" />
              </div>
              <h3 className="mt-4 text-xl font-bold text-[#F2ECE1]">
                {t('960-m-Satelliten-Relief & Bathymetrie', '960 m Satellite Relief & Bathymetry')}
              </h3>
              <p className="mt-2 text-sm text-[#A8C0C7] leading-relaxed">
                {t(
                  'Jede Küstenlinie, Inselgruppe und unterseeische Tiefenstufe in Expedition Kora basiert auf realen Höhen- und Bathymetrie-Daten im 960-Meter-Raster – optimiert für flüssige 60 FPS auf iPhone und iPad.',
                  'Every coastline, archipelago, and bathymetric trench in Expedition Kora is derived from real 960-meter elevation and seafloor datasets—optimized for fluid 60 FPS on iPhone and iPad.'
                )}
              </p>
            </div>

            <div className="space-y-2.5">
              {[
                {
                  icon: Layers,
                  text: t('Echte Kontinentalschelfe, Tiefseegräben & Atolle', 'Real continental shelves, trenches & atolls'),
                },
                {
                  icon: Navigation,
                  text: t('Dynamische Strömungen & modulare Schiffs-Upgrades', 'Dynamic ocean currents & modular vessel upgrades'),
                },
                {
                  icon: ShieldCheck,
                  text: t('Kein Pay-to-Win, keine Werbung, volle Offline-Funktion', 'No pay-to-win, zero ads, full offline capability'),
                },
              ].map((feat, idx) => {
                const Icon = feat.icon;
                return (
                  <div key={idx} className="bento-subtile px-3.5 py-2.5 flex items-center gap-2.5 text-xs text-[#F2ECE1]">
                    <Icon className="w-4 h-4 text-[#34BFA6] shrink-0" />
                    <span>{feat.text}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Interactive 3D Species Lexicon Preview */}
          <div className="lg:col-span-7 bento-card p-6 flex flex-col justify-between gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <BookOpen className="w-5 h-5 text-[#E6AD47]" />
                <div>
                  <h3 className="text-lg font-bold text-[#F2ECE1]">
                    {t('3D-Arten-Lexikon (Interaktive Vorschau)', '3D Species Lexicon (Interactive Preview)')}
                  </h3>
                  <p className="text-xs text-[#A8C0C7]">
                    {t('Original-3D-Modelle aus Expedition Kora', 'Original 3D models from Expedition Kora')}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {LEXICON_MODELS.map((m, idx) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setActiveSpeciesIdx(idx)}
                    className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                      idx === activeSpeciesIdx
                        ? 'bg-[#34BFA6] text-[#0B2A36]'
                        : 'bg-[#0B2A36]/70 text-[#A8C0C7] hover:text-[#F2ECE1]'
                    }`}
                  >
                    {m.name[lang].split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeSpecies.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
                className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center"
              >
                <div className="sm:col-span-5 h-48 rounded-2xl bg-[#0B2A36]/85 border border-[#F2ECE1]/10 flex items-center justify-center">
                  <img
                    src={activeSpecies.image}
                    alt={activeSpecies.name[lang]}
                    className="h-38 w-auto object-contain drop-shadow-[0_14px_20px_rgba(0,0,0,0.65)]"
                  />
                </div>
                <div className="sm:col-span-7 space-y-3">
                  <div>
                    <span className="text-[11px] font-mono italic text-[#34BFA6]">
                      {activeSpecies.latin}
                    </span>
                    <h4 className="text-2xl font-bold text-[#F2ECE1]">
                      {activeSpecies.name[lang]}
                    </h4>
                  </div>
                  <p className="text-xs sm:text-sm text-[#A8C0C7] leading-relaxed">
                    {activeSpecies.fact[lang]}
                  </p>
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <div className="bento-subtile p-2.5">
                      <p className="text-[9.5px] text-[#A8C0C7]">{t('Lebensraum', 'Region')}</p>
                      <p className="text-[11px] font-semibold text-[#F2ECE1] mt-0.5">
                        {activeSpecies.ocean[lang]}
                      </p>
                    </div>
                    <div className="bento-subtile p-2.5">
                      <p className="text-[9.5px] text-[#A8C0C7]">{t('Größe', 'Length')}</p>
                      <p className="text-[11px] font-semibold text-[#F2ECE1] tabular-nums mt-0.5">
                        {activeSpecies.length}
                      </p>
                    </div>
                    <div className="bento-subtile p-2.5">
                      <p className="text-[9.5px] text-[#A8C0C7]">{t('Status', 'Status')}</p>
                      <p className="text-[11px] font-semibold text-[#E86A58] mt-0.5">
                        {activeSpecies.status[lang]}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* App Store CTA Band */}
        <div
          id="app-store-cta"
          className="bento-card p-7 sm:p-9 flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
        >
          <div className="flex items-center gap-4">
            <img
              src="./assets/app-icon.png"
              alt="Expedition Kora"
              className="w-16 h-16 rounded-[18px] ring-1 ring-[#F2ECE1]/18 shadow-xl shrink-0"
            />
            <div>
              <p className="text-[10.5px] font-mono uppercase tracking-[0.22em] text-[#34BFA6]">
                {t('VERFÜGBAR FÜR iPHONE & iPAD', 'AVAILABLE FOR iPHONE & iPAD')}
              </p>
              <h3 className="text-xl sm:text-2xl font-bold text-[#F2ECE1] mt-1">
                {t('Bereit für deine erste Expedition?', 'Ready for your first expedition?')}
              </h3>
              <p className="text-xs sm:text-sm text-[#A8C0C7] mt-1">
                {t(
                  'Platzhalter für den offiziellen App-Store-Download-Link und TestFlight-Zugang.',
                  'Placeholder for the official App Store download link and TestFlight preview.'
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#F2ECE1] text-[#0B2A36] text-xs sm:text-sm font-extrabold hover:bg-white transition-colors cursor-pointer"
            >
              <span>{t('Im App Store ansehen (Bald verfügbar)', 'View on App Store (Coming Soon)')}</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
