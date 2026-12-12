import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Layers, Clock, ArrowDownToLine, Anchor } from 'lucide-react';
import { DEPTH_ZONES, POLLUTANT_LAYERS, PollutantId } from '../../data/oceanData';
import { useLanguage } from '../../i18n/LanguageContext';
import { Cite, ModelBadge } from '../common/Cite';

export const DepthInventorySection: React.FC = () => {
  const { lang, t } = useLanguage();
  const [selectedDepthId, setSelectedDepthId] = useState<string>(DEPTH_ZONES[0].id);
  const [selectedPollutantId, setSelectedPollutantId] = useState<PollutantId>('plastic');

  const activeDepth = DEPTH_ZONES.find((d) => d.id === selectedDepthId) ?? DEPTH_ZONES[0];
  const activePollutant =
    POLLUTANT_LAYERS.find((p) => p.id === selectedPollutantId) ?? POLLUTANT_LAYERS[0];

  return (
    <section id="sektion-tiefe" className="relative py-16 sm:py-24 px-4 sm:px-6 border-t border-[#F2ECE1]/7">
      <div className="max-w-[1440px] mx-auto">
        {/* Section Editorial Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold tracking-[0.26em] uppercase text-[#34BFA6]">
              — {t('SEKTION 02 · VORKOMMEN & WASSERSÄULE', 'SECTION 02 · INVENTORY & WATER COLUMN')} —
            </p>
            <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-[#F2ECE1] leading-[1.12]">
              {t(
                'Wohin verschwinden Millionen Tonnen Meeresmüll?',
                'Where do millions of tonnes of marine pollution go?'
              )}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#A8C0C7] leading-relaxed">
              {t(
                'Nur ein winziger Bruchteil treibt sichtbar an der Oberfläche. Erkunde die vier Haupt-Belastungsarten sowie belegte Funde von der Sonnenlichtzone bis in den 10.900 m tiefen Meeresboden.',
                'Only a tiny fraction remains visible at the surface. Explore the four pollutant classes and documented findings from sunlit surface waters down to 10,900 m trenches.'
              )}
            </p>
          </div>

          <div className="bento-card px-4 py-3 flex items-center gap-3 shrink-0">
            <ArrowDownToLine className="w-5 h-5 text-[#34BFA6]" />
            <div>
              <div className="flex items-center gap-2">
                <p className="text-[10px] font-mono uppercase tracking-wider text-[#A8C0C7]">
                  {t('OBERFLÄCHEN-ANTEIL', 'SURFACE SHARE')}
                </p>
                <ModelBadge kind="studie" />
              </div>
              <p className="text-lg font-bold text-[#F2ECE1] tabular-nums leading-tight mt-0.5">
                ≈ 1 %{' '}
                <span className="text-xs font-normal text-[#A8C0C7]">
                  {t('treibt an der Oberfläche', 'floats at the surface')}
                  <Cite ids={['vansebille2015']} />
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* PART A: 4 Pollutant Categories Bento Selector + 3D Studio Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-8">
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {POLLUTANT_LAYERS.map((item) => {
              const active = item.id === selectedPollutantId;
              return (
                <div
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedPollutantId(item.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedPollutantId(item.id);
                    }
                  }}
                  className={`text-left p-4 rounded-[20px] border transition-all duration-300 cursor-pointer flex flex-col justify-between focus:outline-none focus:ring-2 focus:ring-[#34BFA6]/50 ${
                    active
                      ? 'bg-[#123B4B]/95 border-[#34BFA6]/55 shadow-[0_18px_40px_-14px_rgba(52,191,166,0.25)]'
                      : 'bg-[#123B4B]/55 border-[#F2ECE1]/9 hover:border-[#F2ECE1]/22 hover:bg-[#123B4B]/78'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span
                        className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full border"
                        style={{
                          color: item.color,
                          borderColor: `${item.color}44`,
                          backgroundColor: `${item.color}16`,
                        }}
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        {item.riskTag[lang]}
                      </span>
                      <h3 className="mt-2.5 text-lg font-bold text-[#F2ECE1]">{item.label[lang]}</h3>
                    </div>
                    <img
                      src={item.modelImage}
                      alt={item.label[lang]}
                      className="w-16 h-16 object-contain shrink-0 drop-shadow-[0_8px_12px_rgba(0,0,0,0.45)]"
                    />
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#F2ECE1]/8 flex items-end justify-between gap-2">
                    <div>
                      <p className="text-[10px] text-[#A8C0C7] uppercase tracking-wider">
                        {t('Belegter Wert', 'Published Estimate')}
                      </p>
                      <p className="text-sm font-bold text-[#F2ECE1] tabular-nums mt-0.5">
                        {item.annualEstimate[lang]}
                        <Cite ids={item.annualSourceIds} />
                      </p>
                    </div>
                    <ModelBadge kind="studie" />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Selected Pollutant Deep-Dive Spotlight */}
          <div className="lg:col-span-5 bento-card p-5 sm:p-6 flex flex-col justify-between overflow-hidden relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={activePollutant.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className="flex flex-col h-full justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#A8C0C7]">
                      {t('3D-REFERENZMODELL · EXPEDITION KORA', '3D REFERENCE MODEL · EXPEDITION KORA')}
                    </span>
                    <ModelBadge kind="studie" />
                  </div>

                  <div className="my-4 h-44 rounded-2xl bg-gradient-to-b from-[#0D313F] to-[#08202A] border border-[#F2ECE1]/8 flex items-center justify-center relative overflow-hidden">
                    <div
                      className="absolute inset-0 opacity-25"
                      style={{
                        background: `radial-gradient(circle at 50% 62%, ${activePollutant.color}, transparent 68%)`,
                      }}
                    />
                    <motion.img
                      src={activePollutant.modelImage}
                      alt={activePollutant.label[lang]}
                      initial={{ scale: 0.9, rotate: -2 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                      className="relative z-10 h-36 w-auto object-contain drop-shadow-[0_18px_24px_rgba(3,12,17,0.75)]"
                    />
                  </div>

                  <h3 className="text-xl font-bold text-[#F2ECE1]">{activePollutant.label[lang]}</h3>
                  <p className="mt-2 text-xs sm:text-[13px] text-[#A8C0C7] leading-relaxed">
                    {activePollutant.summary[lang]}
                    <Cite ids={activePollutant.summarySourceIds} />
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#F2ECE1]/10 grid grid-cols-2 gap-3">
                  <div className="bento-subtile p-3">
                    <div className="flex items-center gap-1.5 text-[#A8C0C7] text-[10px] uppercase tracking-wider">
                      <Clock className="w-3.5 h-3.5 text-[#E6AD47]" />
                      <span>{t('Verweildauer / Befund', 'Persistence / Record')}</span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-[#F2ECE1] leading-snug">
                      {activePollutant.persistence[lang]}
                      <Cite ids={activePollutant.persistenceSourceIds} />
                    </p>
                  </div>

                  <div className="bento-subtile p-3">
                    <div className="flex items-center gap-1.5 text-[#A8C0C7] text-[10px] uppercase tracking-wider">
                      <Anchor className="w-3.5 h-3.5 text-[#34BFA6]" />
                      <span>{t('Hauptquelle', 'Primary Source')}</span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-[#F2ECE1] leading-snug">
                      {activePollutant.primarySource[lang]}
                    </p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* PART B: Interactive Bathymetric Water Column (0 m -> 10.900 m) */}
        <div className="bento-card p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#34BFA6]/15 border border-[#34BFA6]/30 flex items-center justify-center text-[#34BFA6]">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-[#F2ECE1]">
                  {t('Tiefenprofil der Wassersäule', 'Water Column Depth Profile')}
                </h3>
                <p className="text-xs text-[#A8C0C7]">
                  {t(
                    'Wähle eine Tiefenschicht, um dokumentierte Messungen und Tiefsee-Funde zu vergleichen.',
                    'Select a depth stratum to compare documented measurements and deep-sea records.'
                  )}
                </p>
              </div>
            </div>
            <span className="font-mono text-[11px] text-[#A8C0C7] bg-[#0B2A36]/80 px-3 py-1.5 rounded-full border border-[#F2ECE1]/10">
              0 m ⟶ 10.900 m
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-7 space-y-2.5">
              {DEPTH_ZONES.map((zone) => {
                const active = zone.id === activeDepth.id;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => setSelectedDepthId(zone.id)}
                    className={`w-full text-left p-3.5 sm:p-4 rounded-2xl border transition-all duration-300 cursor-pointer flex items-center justify-between gap-4 ${
                      active
                        ? 'bg-[#0B2A36]/95 border-[#34BFA6]/60 shadow-lg'
                        : 'bg-[#0B2A36]/45 border-[#F2ECE1]/8 hover:bg-[#0B2A36]/75'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div
                        className="w-2.5 h-11 rounded-full shrink-0 transition-opacity"
                        style={{
                          backgroundColor: zone.accentColor,
                          opacity: active ? 1 : 0.45,
                        }}
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] font-semibold text-[#34BFA6] tabular-nums">
                            {zone.depthLabel}
                          </span>
                          <span className="text-[10px] text-[#A8C0C7] hidden sm:inline">
                            · {zone.lightLevel[lang]}
                          </span>
                        </div>
                        <p className="text-sm font-bold text-[#F2ECE1] truncate mt-0.5">
                          {zone.name[lang]}
                        </p>
                      </div>
                    </div>

                    <span className="text-[11px] font-medium text-[#A8C0C7] hidden sm:inline text-right max-w-[200px] truncate">
                      {zone.dominantThreat[lang]}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-5 bento-subtile p-5 flex flex-col justify-between">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeDepth.id}
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -6 }}
                  transition={{ duration: 0.22 }}
                  className="flex flex-col h-full justify-between space-y-4"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className="font-mono text-xs font-bold px-2.5 py-1 rounded-full"
                        style={{
                          backgroundColor: `${activeDepth.accentColor}20`,
                          color: activeDepth.accentColor,
                        }}
                      >
                        {activeDepth.depthLabel}
                      </span>
                      <ModelBadge kind="studie" />
                    </div>

                    <h4 className="mt-3 text-lg font-bold text-[#F2ECE1]">
                      {activeDepth.name[lang]}
                    </h4>
                    <p className="text-xs font-semibold text-[#34BFA6] mt-1">
                      {activeDepth.dominantThreat[lang]}
                    </p>
                    <p className="mt-3 text-xs sm:text-[13px] text-[#A8C0C7] leading-relaxed">
                      {activeDepth.summary[lang]}
                    </p>
                  </div>

                  <div className="space-y-2">
                    {activeDepth.keyFacts.map((kf, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-xl bg-[#0B2A36]/85 border border-[#F2ECE1]/10 text-xs text-[#F2ECE1]/90 leading-relaxed"
                      >
                        {kf.text[lang]}
                        <Cite ids={kf.sourceIds} />
                      </div>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
