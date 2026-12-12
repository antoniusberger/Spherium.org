import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ShieldAlert, ArrowRight, CheckCircle2 } from 'lucide-react';
import { TROPHIC_NODES } from '../../data/oceanData';
import { useLanguage } from '../../i18n/LanguageContext';
import { Cite, ModelBadge } from '../common/Cite';

export const EcosystemImpactSection: React.FC = () => {
  const { lang, t } = useLanguage();
  const [selectedNodeId, setSelectedNodeId] = useState<string>('turtle');
  const [plasticContactPct, setPlasticContactPct] = useState<number>(62);

  const activeNode = TROPHIC_NODES.find((n) => n.id === selectedNodeId) ?? TROPHIC_NODES[1];
  const diseaseRiskPct = (4 + (plasticContactPct / 100) * 85).toFixed(1).replace('.', lang === 'de' ? ',' : '.');

  return (
    <section
      id="sektion-oekosystem"
      className="relative py-16 sm:py-24 px-4 sm:px-6 border-t border-[#F2ECE1]/7 bg-[#08202A]/55"
    >
      <div className="max-w-[1440px] mx-auto">
        {/* Editorial Header + Gall & Thompson 2015 KPI */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold tracking-[0.26em] uppercase text-[#E86A58]">
              — {t('SEKTION 03 · ÖKOSYSTEM & MENSCH', 'SECTION 03 · ECOSYSTEMS & HUMANS')} —
            </p>
            <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-[#F2ECE1] leading-[1.12]">
              {t(
                'Auswirkungen entlang des marinen Nahrungsnetzes',
                'Impacts across the marine food web'
              )}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#A8C0C7] leading-relaxed">
              {t(
                'Von Korallenriffen über Meeresschildkröten, Seevögel und Wale bis in die tiefste Ozeanfauna und den Menschen sind Schäden durch Aufnahme, Verhedderung und Schadstoff-Anreicherung belegt.',
                'From coral reefs, sea turtles, seabirds, and whales down to deep-sea fauna and humans, impacts through ingestion, entanglement, and bioaccumulation are well documented.'
              )}
            </p>
          </div>

          <div className="bento-card px-4 py-3 shrink-0">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10px] font-mono uppercase tracking-wider text-[#A8C0C7]">
                {t('DOKUMENTIERTE BETROFFENHEIT', 'DOCUMENTED SPECIES')}
              </p>
              <ModelBadge kind="studie" />
            </div>
            <p className="text-lg font-bold text-[#F2ECE1] tabular-nums leading-tight mt-0.5">
              693 {t('Arten mit Müllkontakt', 'species affected')}
              <Cite ids={['gall2015']} />
            </p>
          </div>
        </div>

        {/* Interactive 5-Step Food Web */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
          {TROPHIC_NODES.map((node, index) => {
            const active = node.id === activeNode.id;
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => setSelectedNodeId(node.id)}
                className={`relative text-left p-4 rounded-[20px] border transition-all duration-300 cursor-pointer flex flex-col justify-between ${
                  active
                    ? 'bg-[#123B4B]/95 border-[#34BFA6]/60 shadow-[0_18px_36px_-14px_rgba(52,191,166,0.28)] -translate-y-0.5'
                    : 'bg-[#123B4B]/50 border-[#F2ECE1]/8 hover:border-[#F2ECE1]/22 hover:bg-[#123B4B]/75'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#A8C0C7]">
                    {t('Stufe', 'Tier')} 0{node.level}
                  </span>
                </div>

                <div className="my-3 h-24 flex items-center justify-center">
                  <img
                    src={node.modelImage}
                    alt={node.name[lang]}
                    className="h-22 w-auto object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.5)] transition-transform duration-300"
                  />
                </div>

                <div>
                  <p className="text-sm font-bold text-[#F2ECE1] leading-snug">{node.name[lang]}</p>
                  <p className="text-[11px] text-[#A8C0C7] mt-0.5 line-clamp-1">{node.role[lang]}</p>
                </div>

                {index < TROPHIC_NODES.length - 1 && (
                  <ArrowRight className="hidden lg:block w-4 h-4 text-[#A8C0C7]/40 absolute -right-3.5 top-1/2 -translate-y-1/2 z-10 pointer-events-none" />
                )}
              </button>
            );
          })}
        </div>

        {/* Lower Bento Pair: Selected Trophic Facts + Coral Reef Plastic Contact Comparator */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Active Species / Trophic Facts */}
          <div className="lg:col-span-7 bento-card p-5 sm:p-7 flex flex-col justify-between">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeNode.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className="flex flex-col h-full justify-between gap-5"
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
                  <div className="w-full sm:w-40 h-36 rounded-2xl bg-[#0B2A36]/90 border border-[#F2ECE1]/10 flex items-center justify-center shrink-0 relative overflow-hidden">
                    <div
                      className="absolute inset-0 opacity-25"
                      style={{
                        background: `radial-gradient(circle at 50% 60%, ${activeNode.accent}, transparent 70%)`,
                      }}
                    />
                    <img
                      src={activeNode.modelImage}
                      alt={activeNode.name[lang]}
                      className="relative z-10 h-28 w-auto object-contain drop-shadow-[0_14px_20px_rgba(0,0,0,0.6)]"
                    />
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#1A4B5C] text-[#F2ECE1]">
                        {t('Stufe', 'Tier')} 0{activeNode.level} · {activeNode.role[lang]}
                      </span>
                    </div>

                    <h3 className="mt-2.5 text-2xl font-bold text-[#F2ECE1]">
                      {activeNode.name[lang]}
                    </h3>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {activeNode.facts.map((f, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-2xl bg-[#0B2A36]/85 border border-[#F2ECE1]/10 flex items-start gap-3"
                    >
                      <CheckCircle2
                        className="w-4 h-4 shrink-0 mt-0.5"
                        style={{ color: activeNode.accent }}
                      />
                      <p className="text-xs sm:text-[13px] text-[#F2ECE1]/90 leading-relaxed">
                        {f.text[lang]}
                        <Cite ids={f.sourceIds} />
                      </p>
                    </div>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Interactive Coral Reef Plastic Contact Comparator (Lamb et al. 2018) */}
          <div className="lg:col-span-5 bento-card p-5 sm:p-7 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-[#E6AD47]" />
                  <h3 className="text-base font-bold text-[#F2ECE1]">
                    {t('Korallenriff · Plastikkontakt-Test', 'Coral Reef · Plastic Contact Test')}
                  </h3>
                </div>
                <span
                  className={`font-mono text-xs font-bold tabular-nums px-2.5 py-0.5 rounded-full ${
                    plasticContactPct > 55
                      ? 'bg-[#E86A58]/20 text-[#E86A58]'
                      : plasticContactPct > 25
                      ? 'bg-[#E6AD47]/20 text-[#E6AD47]'
                      : 'bg-[#34BFA6]/20 text-[#34BFA6]'
                  }`}
                >
                  {plasticContactPct}%
                </span>
              </div>
              <p className="text-xs text-[#A8C0C7] mt-1">
                {t(
                  'Anteil der Korallen mit Plastikkontakt (0 % = kein Kontakt, 100 % = voller Kontakt nach Lamb et al. 2018).',
                  'Share of corals in contact with plastic debris (0% = plastic-free, 100% = full contact per Lamb et al. 2018).'
                )}
                <Cite ids={['lamb2018']} />
              </p>

              {/* Cross-fading 3D Healthy vs Bleached Coral Stage */}
              <div className="mt-4 relative h-40 rounded-2xl bg-gradient-to-b from-[#0E3646] to-[#081F29] border border-[#F2ECE1]/10 overflow-hidden flex items-center justify-center">
                <img
                  src="./assets/models/CoralReefCluster.usdz.png"
                  alt={t('Korallenriff ohne Plastikkontakt', 'Coral reef without plastic contact')}
                  style={{ opacity: Math.max(0.08, 1 - plasticContactPct / 100) }}
                  className="absolute h-32 w-auto object-contain transition-opacity duration-200 drop-shadow-[0_14px_18px_rgba(0,0,0,0.55)]"
                />
                <img
                  src="./assets/models/BleachedCoral.usdz.png"
                  alt={t('Geschädigtes Korallenriff', 'Diseased / bleached coral reef')}
                  style={{ opacity: plasticContactPct / 100 }}
                  className="absolute h-32 w-auto object-contain transition-opacity duration-200 drop-shadow-[0_14px_18px_rgba(0,0,0,0.55)]"
                />
                <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between text-[10px] font-mono text-[#A8C0C7]">
                  <span>0 % (4 % Risiko)</span>
                  <span>100 % (89 % Risiko)</span>
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label
                  htmlFor="coral-contact-slider"
                  className="block text-[11px] font-semibold text-[#F2ECE1] mb-1.5"
                >
                  {t('Anteil der Korallen mit Plastikkontakt', 'Share of corals in plastic contact')}
                </label>
                <input
                  id="coral-contact-slider"
                  type="range"
                  min={0}
                  max={100}
                  value={plasticContactPct}
                  onChange={(e) => setPlasticContactPct(Number(e.target.value))}
                  className="w-full kora-slider"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="bento-subtile p-3">
                  <div className="flex items-center justify-between gap-1">
                    <p className="text-[10px] text-[#A8C0C7]">{t('Krankheitsrisiko', 'Disease risk')}</p>
                    <ModelBadge kind="modell" />
                  </div>
                  <p className="text-lg font-extrabold text-[#E86A58] tabular-nums mt-0.5">
                    {diseaseRiskPct} %
                    <Cite ids={['lamb2018']} />
                  </p>
                  <p className="text-[9.5px] text-[#A8C0C7] mt-0.5">
                    {t('lineare Mischung der Studienwerte', 'linear blend of study endpoints')}
                  </p>
                </div>

                <div className="bento-subtile p-3">
                  <div className="flex items-center justify-between gap-1">
                    <p className="text-[10px] text-[#A8C0C7]">{t('Asien-Pazifik-Riffe', 'APAC reef debris')}</p>
                    <ModelBadge kind="studie" />
                  </div>
                  <p className="text-sm font-bold text-[#F2ECE1] tabular-nums mt-1 leading-snug">
                    11,1 Mrd. {t('Teile', 'items')}
                    <Cite ids={['lamb2018']} />
                  </p>
                  <p className="text-[9.5px] text-[#A8C0C7] mt-0.5">
                    {t('Prognose 15,7 Mrd. bis 2025', 'projected 15.7B by 2025')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
