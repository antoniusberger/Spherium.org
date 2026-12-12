import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  SlidersHorizontal,
  RotateCcw,
  ArrowUpRight,
  Smartphone,
  GraduationCap,
  ShieldCheck,
} from 'lucide-react';
import {
  bauPlasticInflowMt,
  plasticInflowMt,
  ZERO_LEVERS,
} from '../../model/pollutionModel';
import { useAtlas } from '../../state/AtlasContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { Cite, ModelBadge } from '../common/Cite';
import { LeverControls } from '../atlas/LeverControls';
import { SemiCircleTachoGauge } from '../charts/OceanCharts';

const SIM_YEARS = [2016, 2020, 2025, 2030, 2035, 2040];

export const ProjectionSimulatorSection: React.FC = () => {
  const { lang, t } = useLanguage();
  const { levers, regionalLevers, setLever, applyPreset, resetAllRegional } = useAtlas();

  const bauCurve = useMemo(() => SIM_YEARS.map((y) => bauPlasticInflowMt(y)), []);
  const scenCurve = useMemo(
    () => SIM_YEARS.map((y) => Number(plasticInflowMt(y, levers, regionalLevers).toFixed(1))),
    [levers, regionalLevers]
  );

  const inflow2040 = scenCurve[scenCurve.length - 1];
  const bau2040 = bauCurve[bauCurve.length - 1];
  const reductionPct = Math.round(((bau2040 - inflow2040) / bau2040) * 100);

  // Sum of avoided inflow across 2026..2040
  const cumulativeAvoidedMt = useMemo(() => {
    let sum = 0;
    for (let y = 2026; y <= 2040; y++) {
      sum += bauPlasticInflowMt(y) - plasticInflowMt(y, levers, regionalLevers);
    }
    return Math.round(sum);
  }, [levers, regionalLevers]);

  const fmt = (n: number, dec = 1) =>
    n.toLocaleString(lang === 'de' ? 'de-DE' : 'en-US', {
      minimumFractionDigits: dec,
      maximumFractionDigits: dec,
    });

  // SVG chart geometry
  const W = 540;
  const H = 220;
  const padL = 36;
  const padR = 18;
  const padT = 18;
  const padB = 30;
  const maxY = 32;

  const toX = (idx: number) => padL + (idx / (SIM_YEARS.length - 1)) * (W - padL - padR);
  const toY = (val: number) => H - padB - (val / maxY) * (H - padT - padB);

  const bauPath = bauCurve.map((v, i) => `${i === 0 ? 'M' : 'L'} ${toX(i)} ${toY(v)}`).join(' ');
  const scenPath = scenCurve.map((v, i) => `${i === 0 ? 'M' : 'L'} ${toX(i)} ${toY(v)}`).join(' ');
  const scenArea = `${scenPath} L ${toX(SIM_YEARS.length - 1)} ${toY(0)} L ${toX(0)} ${toY(0)} Z`;

  return (
    <section id="sektion-simulator" className="relative py-16 sm:py-24 px-4 sm:px-6 border-t border-[#F2ECE1]/7">
      <div className="max-w-[1440px] mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold tracking-[0.26em] uppercase text-[#34BFA6]">
              — {t('SEKTION 04 · HANDLUNGS-SIMULATOR 2016–2040', 'SECTION 04 · 2016–2040 ACTION SIMULATOR')} —
            </p>
            <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-[#F2ECE1] leading-[1.12]">
              {t(
                'Wie stark können wir die Kurve bis 2040 senken?',
                'How sharply can we bend the curve by 2040?'
              )}
              <Cite ids={['pew2020']} />
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#A8C0C7] leading-relaxed">
              {t(
                'Die Regler sind direkt mit der Weltkarte oben gekoppelt: Jede Änderung aktualisiert sowohl dieses Kurven-Szenario als auch die globale Einfärbung (Pew-BAU steigt von 11 auf 29 Mt/Jahr bis 2040).',
                'These sliders are coupled directly to the world map above: every change updates both this trajectory chart and the ocean shading (Pew BAU grows from 11 to 29 Mt/yr by 2040).'
              )}
              <Cite ids={['pew2020']} />
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              applyPreset(ZERO_LEVERS);
              resetAllRegional();
            }}
            className="inline-flex items-center gap-2 self-start md:self-end px-4 py-2 rounded-full text-xs font-semibold bg-[#123B4B] border border-[#F2ECE1]/12 text-[#A8C0C7] hover:text-[#F2ECE1] hover:border-[#34BFA6]/50 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t('Auf Weiter-so (BAU) zurücksetzen', 'Reset to Business-as-Usual')}</span>
          </button>
        </div>

        {/* Interactive Simulator Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-14">
          {/* Left: Shared 6 Levers */}
          <div className="lg:col-span-5 bento-card p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#34BFA6]" />
                <h3 className="text-base font-bold text-[#F2ECE1]">
                  {t('Maßnahmen-Hebel', 'Intervention Levers')}
                </h3>
              </div>
              <ModelBadge kind="modell" />
            </div>

            <LeverControls levers={levers} onChange={setLever} />

            <div className="pt-4 border-t border-[#F2ECE1]/10 flex items-center gap-3">
              <img
                src="./assets/models/SolarTrashInterceptor.usdz.png"
                alt="Solar Trash Interceptor"
                className="w-16 h-16 object-contain shrink-0 drop-shadow-[0_10px_14px_rgba(0,0,0,0.5)]"
              />
              <p className="text-xs text-[#A8C0C7] leading-relaxed">
                {t(
                  'Nach Pew & SYSTEMIQ (2020) senkt erst ein Systemwandel aus Reduktion, Recycling und Ersatzmaterialien den jährlichen Ozean-Eintrag bis 2040 um rund 80 %.',
                  'According to Pew & SYSTEMIQ (2020), only a system-change combination of reduction, recycling, and substitution cuts annual ocean inflows by ~80% by 2040.'
                )}
                <Cite ids={['pew2020']} />
              </p>
            </div>
          </div>

          {/* Right: Live 2016-2040 Curve + Cumulative Avoided + Reduction Gauge */}
          <div className="lg:col-span-7 bento-card p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base sm:text-lg font-bold text-[#F2ECE1]">
                    {t('Jährlicher Plastik-Eintrag (Mio. t / Jahr)', 'Annual Plastic Inflow (Mt / year)')}
                  </h3>
                  <ModelBadge kind="modell" />
                </div>
                <p className="text-xs text-[#A8C0C7] mt-0.5">
                  {t(
                    'Gestrichelte Linie: Weiter-so-Trend (BAU, 11 → 29 Mt) · Türkis: Dein Szenario',
                    'Dashed line: Business-as-Usual (BAU, 11 → 29 Mt) · Teal: Your Scenario'
                  )}
                  <Cite ids={['pew2020']} />
                </p>
              </div>

              <div className="text-right">
                <p className="text-[10px] font-mono uppercase text-[#A8C0C7]">
                  {t('Eintrag 2040', '2040 Inflow')}
                </p>
                <p className="text-2xl font-extrabold text-[#34BFA6] tabular-nums leading-none mt-0.5">
                  {fmt(inflow2040, 1)}{' '}
                  <span className="text-xs font-medium text-[#A8C0C7]">Mt</span>
                </p>
              </div>
            </div>

            {/* Dual-Curve SVG Chart */}
            <div className="rounded-2xl bg-[#0B2A36]/80 border border-[#F2ECE1]/8 p-3 sm:p-4">
              <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto overflow-visible">
                <defs>
                  <linearGradient id="sim-area-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#34BFA6" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#34BFA6" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {[0, 10, 20, 30].map((v) => (
                  <g key={v}>
                    <line
                      x1={padL}
                      y1={toY(v)}
                      x2={W - padR}
                      y2={toY(v)}
                      stroke="#F2ECE1"
                      strokeOpacity="0.08"
                      strokeDasharray={v === 0 ? undefined : '3 5'}
                    />
                    <text
                      x={padL - 8}
                      y={toY(v) + 3}
                      textAnchor="end"
                      fill="#A8C0C7"
                      fontSize="10"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {v}
                    </text>
                  </g>
                ))}

                <path
                  d={bauPath}
                  fill="none"
                  stroke="#E86A58"
                  strokeWidth="2"
                  strokeDasharray="6 5"
                  strokeOpacity="0.8"
                />

                <motion.path d={scenArea} fill="url(#sim-area-grad)" />
                <motion.path
                  d={scenPath}
                  fill="none"
                  stroke="#34BFA6"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ filter: 'drop-shadow(0 0 8px rgba(52,191,166,0.45))' }}
                />

                {SIM_YEARS.map((yr, idx) => (
                  <g key={yr}>
                    <circle
                      cx={toX(idx)}
                      cy={toY(scenCurve[idx])}
                      r={4}
                      fill="#34BFA6"
                      stroke="#0B2A36"
                      strokeWidth={2}
                    />
                    <text
                      x={toX(idx)}
                      y={H - 8}
                      textAnchor="middle"
                      fill="#A8C0C7"
                      fontSize="10.5"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {yr}
                    </text>
                  </g>
                ))}
              </svg>
            </div>

            {/* Bottom Summary KPIs + 180° Reduction Gauge */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bento-subtile p-3.5 flex flex-col justify-between">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] text-[#A8C0C7]">
                    {t('Eintrag 2040', '2040 Inflow')}
                  </span>
                  <ModelBadge kind="modell" />
                </div>
                <p className="text-2xl font-extrabold text-[#F2ECE1] tabular-nums mt-2">
                  {fmt(inflow2040, 1)} Mt
                </p>
                <span className="text-[10.5px] text-[#A8C0C7] mt-1">
                  {t('BAU 2040: 29,0 Mt / Jahr', 'BAU 2040: 29.0 Mt / yr')}
                </span>
              </div>

              <div className="bento-subtile p-3.5 flex flex-col justify-between">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] text-[#A8C0C7]">
                    {t('Vermieden 2026–2040', 'Avoided 2026–2040')}
                  </span>
                  <ModelBadge kind="modell" />
                </div>
                <p className="text-2xl font-extrabold text-[#34BFA6] tabular-nums mt-2">
                  {cumulativeAvoidedMt.toLocaleString(lang === 'de' ? 'de-DE' : 'en-US')} Mt
                </p>
                <span className="text-[10.5px] text-[#A8C0C7] mt-1">
                  {t('kumuliert gegenüber BAU', 'cumulative vs. BAU')}
                </span>
              </div>

              <SemiCircleTachoGauge
                title={t('Reduktion ggü. BAU', 'Reduction vs. BAU')}
                value={reductionPct}
                caption={t('PEW-MAXIMUM ≈ 80 %', 'PEW MAX ≈ 80%')}
                accentColor={
                  reductionPct >= 60 ? '#34BFA6' : reductionPct >= 25 ? '#E6AD47' : '#E86A58'
                }
              />
            </div>
          </div>
        </div>

        {/* Bridge Cards to Multi-Page Ecosystem (/app & /schule) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Link
            to="/app"
            className="group bento-card p-6 flex items-center justify-between gap-5 hover:border-[#34BFA6]/55 transition-all duration-300"
          >
            <div className="flex-1">
              <div className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#34BFA6]">
                <Smartphone className="w-3.5 h-3.5" />
                <span>iOS & iPadOS</span>
              </div>
              <h3 className="mt-2 text-xl font-bold text-[#F2ECE1] group-hover:text-[#34BFA6] transition-colors">
                {t('Erlebe die Meere in Expedition Kora', 'Explore the oceans in Expedition Kora')}
              </h3>
              <p className="mt-1.5 text-xs sm:text-sm text-[#A8C0C7] leading-relaxed">
                {t(
                  'Steuere dein Forschungsschiff über 3 Ozeane mit echtem 960-m-Satelliten-Relief, birg Geisternetze und fülle dein 3D-Arten-Lexikon.',
                  'Pilot your research vessel across 3 oceans with real 960 m satellite relief, recover ghost nets, and build your 3D species lexicon.'
                )}
              </p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#34BFA6]">
                {t('Zur App-Übersicht', 'View App Overview')}
                <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </div>
            <img
              src="./assets/models/Kora_Tier3.usdz.png"
              alt="Expedition Kora Schiff"
              className="hidden sm:block w-32 h-32 object-contain shrink-0 drop-shadow-[0_14px_18px_rgba(0,0,0,0.55)] transition-transform duration-300 group-hover:scale-105"
            />
          </Link>

          <Link
            to="/schule"
            className="group bento-card p-6 flex items-center justify-between gap-5 hover:border-[#E6AD47]/55 transition-all duration-300"
          >
            <div className="flex-1">
              <div className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E6AD47]">
                <GraduationCap className="w-3.5 h-3.5" />
                <span>{t('BIOLOGIE & GEOGRAFIE', 'BIOLOGY & GEOGRAPHY')}</span>
              </div>
              <h3 className="mt-2 text-xl font-bold text-[#F2ECE1] group-hover:text-[#E6AD47] transition-colors">
                {t('100 % Offline-Unterrichtsmodus für Schulen', '100% Offline Classroom Mode for Schools')}
              </h3>
              <p className="mt-1.5 text-xs sm:text-sm text-[#A8C0C7] leading-relaxed">
                {t(
                  'Ohne Tracking, ohne Konto und direkt iPad-Klassen-tauglich – inklusive didaktischer Schwerpunkte für Sekundarstufe I & II.',
                  'Zero tracking, no accounts, and ready for iPad classrooms—complete with curriculum units for middle and high school.'
                )}
              </p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#E6AD47]">
                <ShieldCheck className="w-3.5 h-3.5" />
                {t('Informationen für Lehrkräfte', 'Information for Educators')}
                <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </div>
            <img
              src="./assets/models/OceaniaCoralBase.usdz.png"
              alt="Kora Forschungsbasis"
              className="hidden sm:block w-32 h-32 object-contain shrink-0 drop-shadow-[0_14px_18px_rgba(0,0,0,0.55)] transition-transform duration-300 group-hover:scale-105"
            />
          </Link>
        </div>
      </div>
    </section>
  );
};
