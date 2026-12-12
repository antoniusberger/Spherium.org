import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  CheckCircle2,
  Circle,
  GitCompareArrows,
  RotateCcw,
  Trophy,
  X,
} from 'lucide-react';
import {
  applyCoupledLeverChange,
  CHALLENGE_BUDGET_MAX,
  CHALLENGE_MISSIONS,
  evaluateChallenge,
  LeverKey,
  MissionDef,
} from '../../model/challengeEngine';
import { useAtlas } from '../../state/AtlasContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { ModelBadge } from '../common/Cite';
import { useAnimatedNumber } from '../charts/OceanCharts';

interface BalanceChallengeProps {
  onFlyTo?: (lon: number, lat: number, zoom?: number) => void;
}

export const BalanceChallenge: React.FC<BalanceChallengeProps> = ({ onFlyTo }) => {
  const { lang, t } = useLanguage();
  const {
    levers,
    regionalLevers,
    applyPreset,
    resetAllRegional,
    closePanel,
  } = useAtlas();

  const [missionId, setMissionId] = useState<MissionDef['id']>('global-2040');
  const [moves, setMoves] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [lastDeltas, setLastDeltas] = useState<Partial<Record<LeverKey, number>>>({});
  const [lastEffect, setLastEffect] = useState<{ de: string; en: string } | null>(null);
  const deltaTimerRef = useRef<number | null>(null);

  const mission = CHALLENGE_MISSIONS.find((m) => m.id === missionId) ?? CHALLENGE_MISSIONS[0];

  // Seed starting levers on initial open if all zero
  useEffect(() => {
    const sum = Object.values(levers).reduce((a, b) => a + b, 0);
    if (sum === 0) {
      applyPreset(mission.startLevers);
    }
    return () => {
      if (deltaTimerRef.current) window.clearTimeout(deltaTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const evalRes = useMemo(
    () => evaluateChallenge(levers, regionalLevers, missionId),
    [levers, regionalLevers, missionId]
  );

  useEffect(() => {
    if (evalRes.totalScore > bestScore) {
      setBestScore(evalRes.totalScore);
    }
  }, [evalRes.totalScore, bestScore]);

  const animatedScore = useAnimatedNumber(evalRes.totalScore, 420);

  const handleSelectMission = (m: MissionDef) => {
    setMissionId(m.id);
    setMoves(0);
    setLastDeltas({});
    setLastEffect(null);
    resetAllRegional();
    applyPreset(m.startLevers);
    onFlyTo?.(m.focusLon, m.focusLat, m.focusZoom);
  };

  const handleRestart = () => {
    setMoves(0);
    setLastDeltas({});
    setLastEffect(null);
    resetAllRegional();
    applyPreset(mission.startLevers);
  };

  const handleCoupledSlide = (key: LeverKey, rawVal: number) => {
    const res = applyCoupledLeverChange(levers, key, rawVal, CHALLENGE_BUDGET_MAX);
    applyPreset(res.nextLevers);
    setMoves((m) => m + 1);
    setLastDeltas(res.deltas);
    if (res.effectSummary) {
      setLastEffect(res.effectSummary);
    }
    if (deltaTimerRef.current) window.clearTimeout(deltaTimerRef.current);
    deltaTimerRef.current = window.setTimeout(() => {
      setLastDeltas({});
    }, 1400);
  };

  const sliderDefs: {
    key: LeverKey;
    label: string;
    tradeoffHint: string;
  }[] = [
    {
      key: 'reduce',
      label: t('Reduktion & Mehrweg', 'Reduction & Reuse'),
      tradeoffHint: t('+ Sammlung · − Bergungsbudget', '+ Collection · − Cleanup budget'),
    },
    {
      key: 'collect',
      label: t('Sammlung & Recycling', 'Collection & Recycling'),
      tradeoffHint: t('+ Reduktion · − Chemie-Kontrolle', '+ Reduction · − Chem control'),
    },
    {
      key: 'intercept',
      label: t('Fluss- & See-Bergung', 'River & Sea Cleanup'),
      tradeoffHint: t('− bindet Flotten von Altlasten & Netzen', '− pulls fleet from salvage & nets'),
    },
    {
      key: 'gear',
      label: t('Fanggeräte & Netz-Pfand', 'Fishing Gear & Deposits'),
      tradeoffHint: t('+ Kontrolle · − See-Bergung', '+ Monitoring · − Sea cleanup'),
    },
    {
      key: 'control',
      label: t('Abwasser, Dünger & Schiffe', 'Wastewater, Nutrients & Ships'),
      tradeoffHint: t('+ Altlasten-Tracking · − Sammlung', '+ Legacy tracking · − Collection'),
    },
    {
      key: 'salvage',
      label: t('Munitions- & Altlastenbergung', 'Munitions & Legacy Salvage'),
      tradeoffHint: t('− Spezialschiffe fehlen bei See-Bergung', '− ROV fleet pulls from sea cleanup'),
    },
  ];

  const budgetPct = Math.min(100, Math.round((evalRes.budgetUsed / evalRes.budgetMax) * 100));

  return (
    <div className="p-4 sm:p-5 space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[10.5px] font-mono uppercase tracking-wider text-[#E6AD47]">
            <Trophy className="w-3.5 h-3.5" />
            <span>{t('MINI-SPIEL · OZEAN-BALANCE 2040', 'MINI-GAME · OCEAN BALANCE 2040')}</span>
          </div>
          <h2 className="mt-1 text-lg font-bold text-[#F2ECE1]">
            {t('Balance-Challenge', 'Balance Challenge')}
          </h2>
          <p className="text-[11px] text-[#A8C0C7] mt-0.5 leading-snug">
            {t(
              'Jeder Regler beeinflusst andere Hebel über Budget, Flotten & Synergien. Finde das Gleichgewicht!',
              'Every slider shifts other levers via budget, fleets & synergies. Find the ocean balance!'
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={closePanel}
          aria-label={t('Challenge schließen', 'Close Challenge')}
          className="w-8 h-8 rounded-full bg-[#1A4B5C]/70 border border-[#F2ECE1]/12 text-[#A8C0C7] hover:text-[#F2ECE1] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Mission Selector Pills */}
      <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-[#0B2A36]/90 border border-[#F2ECE1]/10">
        {CHALLENGE_MISSIONS.map((m) => {
          const active = m.id === missionId;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => handleSelectMission(m)}
              className={`py-1.5 px-2 rounded-xl text-[10px] font-semibold leading-tight transition-colors cursor-pointer ${
                active
                  ? 'bg-[#34BFA6] text-[#0B2A36] font-bold'
                  : 'text-[#A8C0C7] hover:text-[#F2ECE1]'
              }`}
            >
              {m.title[lang]}
            </button>
          );
        })}
      </div>

      {/* Live Score & Budget Dashboard Card */}
      <div className="bento-subtile p-3.5 space-y-3 border border-[#F2ECE1]/10">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-wider text-[#A8C0C7]">
              {t('Ozean-Score', 'Ocean Score')}
            </p>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span
                className="text-3xl font-extrabold tabular-nums leading-none"
                style={{ color: evalRes.rankColor }}
              >
                {Math.round(animatedScore)}
              </span>
              <span className="text-xs font-mono text-[#A8C0C7]">/ 1.000</span>
            </div>
          </div>

          <div className="text-right space-y-1">
            <span
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold text-[#0B2A36]"
              style={{ backgroundColor: evalRes.rankColor }}
            >
              <Award className="w-3 h-3" />
              {evalRes.rank[lang]}
            </span>
            <p className="text-[10px] font-mono text-[#A8C0C7] tabular-nums">
              {t('Best:', 'Best:')} {bestScore} · {t('Züge:', 'Moves:')} {moves}
            </p>
          </div>
        </div>

        {/* Finite Budget Bar */}
        <div>
          <div className="flex items-center justify-between text-[10px] font-mono">
            <span className="text-[#A8C0C7]">
              {t('Globales Maßnahmen-Budget', 'Global Policy Budget')}
            </span>
            <span
              className={`font-bold tabular-nums ${
                budgetPct >= 95 ? 'text-[#E86A58]' : 'text-[#34BFA6]'
              }`}
            >
              {evalRes.budgetUsed} / {evalRes.budgetMax}
            </span>
          </div>
          <div className="mt-1 h-2 rounded-full bg-[#1A4B5C]/75 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${budgetPct}%`,
                background:
                  budgetPct >= 95
                    ? 'linear-gradient(90deg, #E6AD47, #E86A58)'
                    : 'linear-gradient(90deg, #1E9C86, #34BFA6)',
              }}
            />
          </div>
        </div>

        {/* 3 Mission Goals */}
        <div className="pt-2 border-t border-[#F2ECE1]/8 space-y-1.5">
          {evalRes.goalChecks.map((g, idx) => (
            <div key={idx} className="flex items-center justify-between gap-2 text-[11px]">
              <span
                className={`inline-flex items-center gap-1.5 ${
                  g.met ? 'text-[#34BFA6] font-semibold' : 'text-[#A8C0C7]'
                }`}
              >
                {g.met ? (
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-[#34BFA6]" />
                ) : (
                  <Circle className="w-3.5 h-3.5 shrink-0 text-[#A8C0C7]/50" />
                )}
                <span>{g.label[lang]}</span>
              </span>
              <span className="font-mono text-[10.5px] font-bold text-[#F2ECE1] tabular-nums shrink-0">
                {g.currentText}
              </span>
            </div>
          ))}
        </div>

        {/* Mission Complete Celebration Banner */}
        <AnimatePresence>
          {evalRes.missionComplete && (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="p-2.5 rounded-xl bg-[#34BFA6]/18 border border-[#34BFA6]/50 flex items-center justify-between gap-2 text-xs font-bold text-[#34BFA6]"
            >
              <span className="inline-flex items-center gap-1.5">
                <Trophy className="w-4 h-4" />
                {t('Mission gemeistert! Ozean-Balance erreicht.', 'Mission complete! Ocean balance achieved.')}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Live Trade-off Feedback Ticker */}
      <div className="min-h-[34px] flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0B2A36]/85 border border-[#F2ECE1]/10 text-[11px]">
        <GitCompareArrows className="w-3.5 h-3.5 text-[#E6AD47] shrink-0" />
        <span className="text-[#F2ECE1]/90 leading-snug">
          {lastEffect
            ? lastEffect[lang]
            : t(
                'Schiebe einen Regler und beobachte, wie verbundene Hebel reagieren.',
                'Move any slider and watch connected levers react.'
              )}
        </span>
      </div>

      {/* 6 Coupled Interactive Sliders with Animated Delta Badges */}
      <div className="space-y-3">
        {sliderDefs.map((s) => {
          const val = levers[s.key];
          const delta = lastDeltas[s.key];
          return (
            <div key={s.key}>
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor={`challenge-${s.key}`}
                  className="text-xs font-semibold text-[#F2ECE1]"
                >
                  {s.label}
                </label>
                <div className="flex items-center gap-1.5 shrink-0">
                  {delta !== undefined && delta !== 0 && (
                    <motion.span
                      key={`${s.key}-${delta}-${moves}`}
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`px-1.5 py-0.5 rounded-full font-mono text-[9.5px] font-bold tabular-nums ${
                        delta > 0
                          ? 'bg-[#34BFA6]/22 text-[#34BFA6]'
                          : 'bg-[#E86A58]/22 text-[#E86A58]'
                      }`}
                    >
                      {delta > 0 ? `+${delta}%` : `${delta}%`}
                    </motion.span>
                  )}
                  <span className="font-mono text-xs font-bold text-[#34BFA6] tabular-nums w-8 text-right">
                    {val}%
                  </span>
                </div>
              </div>
              <p className="text-[10px] text-[#A8C0C7]/85 mt-0.5 mb-1">{s.tradeoffHint}</p>
              <input
                id={`challenge-${s.key}`}
                type="range"
                min={0}
                max={100}
                value={val}
                onChange={(e) => handleCoupledSlide(s.key, Number(e.target.value))}
                className="w-full kora-slider"
              />
            </div>
          );
        })}
      </div>

      {/* Footer Actions + Model Transparency Note */}
      <div className="pt-2 border-t border-[#F2ECE1]/10 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={handleRestart}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1A4B5C]/70 border border-[#F2ECE1]/12 text-[11px] font-semibold text-[#A8C0C7] hover:text-[#F2ECE1] transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          <span>{t('Neu starten', 'Restart')}</span>
        </button>
        <ModelBadge kind="modell" />
      </div>

      <p className="text-[9.5px] text-[#A8C0C7]/80 leading-snug">
        {t(
          'Didaktisches Mini-Spiel: Die Kopplungen zwischen den Reglern illustrieren reale Zielkonflikte bei Budget- und Flottenkapazität.',
          'Educational mini-game: Slider couplings illustrate real-world budget and fleet capacity trade-offs.'
        )}
      </p>
    </div>
  );
};
