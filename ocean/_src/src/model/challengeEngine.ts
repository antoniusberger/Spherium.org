import { BilingualText, HOTSPOT_ZONES } from '../data/oceanData';
import {
  bauPlasticInflowMt,
  globalMeanIndex,
  intensityAt,
  Levers,
  plasticInflowMt,
  RegionalLeversMap,
  ZERO_LEVERS,
} from './pollutionModel';

export type LeverKey = keyof Levers;

export const CHALLENGE_BUDGET_MAX = 290;

export interface MissionDef {
  id: 'global-2040' | 'north-baltic' | 'coral-shield';
  title: BilingualText;
  subtitle: BilingualText;
  focusLon: number;
  focusLat: number;
  focusZoom: number;
  startLevers: Levers;
}

export const CHALLENGE_MISSIONS: MissionDef[] = [
  {
    id: 'global-2040',
    title: { de: 'Globaler Durchbruch', en: 'Global Breakthrough' },
    subtitle: {
      de: 'Halbiere den Plastik-Eintrag bis 2040 und halte alle Weltmeere im Gleichgewicht.',
      en: 'Halve plastic inflow by 2040 while keeping all ocean burdens balanced.',
    },
    focusLon: -30,
    focusLat: 24,
    focusZoom: 1,
    startLevers: { reduce: 15, collect: 15, intercept: 10, gear: 10, control: 10, salvage: 5 },
  },
  {
    id: 'north-baltic',
    title: { de: 'Nord- & Ostsee retten', en: 'Rescue North & Baltic' },
    subtitle: {
      de: 'Drücke Chemie & Altlasten in Nord- und Ostsee stark herunter, ohne global den Fokus zu verlieren.',
      en: 'Bring down chemistry & legacy munitions in the North/Baltic Seas without neglecting global oceans.',
    },
    focusLon: 12,
    focusLat: 56.5,
    focusZoom: 1.85,
    startLevers: { reduce: 10, collect: 10, intercept: 10, gear: 15, control: 15, salvage: 10 },
  },
  {
    id: 'coral-shield',
    title: { de: 'Korallen-Schutzschild', en: 'Coral Reef Shield' },
    subtitle: {
      de: 'Entlaste Korallendreieck und Mittelmeer gleichzeitig unter engem Ressourcen-Budget.',
      en: 'Relieve the Coral Triangle and Mediterranean simultaneously under a tight resource budget.',
    },
    focusLon: 122,
    focusLat: 4,
    focusZoom: 1.55,
    startLevers: { reduce: 15, collect: 15, intercept: 15, gear: 10, control: 10, salvage: 0 },
  },
];

/**
 * Systemic couplings between levers:
 * Positive = synergy (moving source UP helps target slightly),
 * Negative = competition for fleet/funding/capacity (moving source UP pulls target DOWN).
 */
const COUPLINGS: Record<LeverKey, Partial<Record<LeverKey, number>>> = {
  reduce: {
    collect: 0.22, // less waste makes collection easier (synergy!)
    intercept: -0.28, // upstream policy budget shifts away from end-of-pipe cleanup
    salvage: -0.15,
  },
  collect: {
    reduce: 0.14,
    control: -0.24, // municipal infrastructure budget competes with wastewater/ag control
    intercept: -0.18,
  },
  intercept: {
    salvage: -0.38, // marine cleanup vessels compete directly with munitions salvage ships
    gear: -0.2,
    reduce: -0.14,
  },
  gear: {
    intercept: -0.22,
    control: 0.15, // stronger maritime monitoring helps shipping compliance (synergy!)
    salvage: -0.16,
  },
  control: {
    collect: -0.22,
    salvage: 0.16, // coastal monitoring aids legacy site tracking (synergy!)
    reduce: -0.15,
  },
  salvage: {
    intercept: -0.42, // specialized ROV/salvage fleets heavily pull from sea cleanup
    control: -0.18,
    collect: -0.14,
  },
};

const ALL_KEYS: LeverKey[] = ['reduce', 'collect', 'intercept', 'gear', 'control', 'salvage'];

export interface CoupledChangeResult {
  nextLevers: Levers;
  deltas: Partial<Record<LeverKey, number>>;
  effectSummary: BilingualText | null;
}

const LEVER_SHORT: Record<LeverKey, BilingualText> = {
  reduce: { de: 'Reduktion', en: 'Reduction' },
  collect: { de: 'Sammlung', en: 'Collection' },
  intercept: { de: 'Fluss-/See-Bergung', en: 'River/Sea Cleanup' },
  gear: { de: 'Fanggeräte', en: 'Fishing Gear' },
  control: { de: 'Chemie-Kontrolle', en: 'Chem Control' },
  salvage: { de: 'Altlastenbergung', en: 'Munitions Salvage' },
};

export function sumLevers(levers: Levers): number {
  return (
    levers.reduce +
    levers.collect +
    levers.intercept +
    levers.gear +
    levers.control +
    levers.salvage
  );
}

/**
 * Applies a player's slider move with realistic systemic trade-offs & finite budget pressure.
 * Other sliders physically shift in response, creating a strategic balancing puzzle!
 */
export function applyCoupledLeverChange(
  prev: Levers,
  changedKey: LeverKey,
  rawNextVal: number,
  budgetMax = CHALLENGE_BUDGET_MAX
): CoupledChangeResult {
  const nextVal = Math.max(0, Math.min(100, Math.round(rawNextVal)));
  const delta = nextVal - prev[changedKey];
  if (delta === 0) {
    return { nextLevers: prev, deltas: {}, effectSummary: null };
  }

  const next: Levers = { ...prev, [changedKey]: nextVal };
  const rules = COUPLINGS[changedKey];

  // 1. Direct systemic couplings (synergies & fleet/funding trade-offs)
  for (const targetKey of ALL_KEYS) {
    if (targetKey === changedKey) continue;
    const factor = rules[targetKey];
    if (!factor) continue;
    const shift = Math.round(delta * factor);
    if (shift !== 0) {
      next[targetKey] = Math.max(0, Math.min(100, next[targetKey] + shift));
    }
  }

  // 2. Finite Global Budget Cap: if total exceeds budgetMax, trim other non-zero levers proportionally
  let overflow = sumLevers(next) - budgetMax;
  if (overflow > 0) {
    const others = ALL_KEYS.filter((k) => k !== changedKey && next[k] > 0);
    const othersSum = others.reduce((acc, k) => acc + next[k], 0);
    if (othersSum > 0) {
      for (const k of others) {
        const cut = Math.ceil((next[k] / othersSum) * overflow);
        const actualCut = Math.min(next[k], cut);
        next[k] -= actualCut;
        overflow -= actualCut;
        if (overflow <= 0) break;
      }
    }
  }

  // Compute exact deltas for UI highlights
  const deltas: Partial<Record<LeverKey, number>> = {};
  let biggestOtherKey: LeverKey | null = null;
  let biggestOtherAbs = 0;

  for (const k of ALL_KEYS) {
    const d = next[k] - prev[k];
    if (d !== 0) {
      deltas[k] = d;
      if (k !== changedKey && Math.abs(d) > biggestOtherAbs) {
        biggestOtherAbs = Math.abs(d);
        biggestOtherKey = k;
      }
    }
  }

  let effectSummary: BilingualText | null = null;
  if (biggestOtherKey && deltas[biggestOtherKey]) {
    const d = deltas[biggestOtherKey]!;
    const sign = d > 0 ? '+' : '−';
    const abs = Math.abs(d);
    if (d > 0) {
      effectSummary = {
        de: `Synergie: ${LEVER_SHORT[biggestOtherKey].de} steigt mit (${sign}${abs} %)`,
        en: `Synergy: ${LEVER_SHORT[biggestOtherKey].en} boosted (${sign}${abs}%)`,
      };
    } else {
      effectSummary = {
        de: `Budget/Flotte umgeleitet: ${LEVER_SHORT[biggestOtherKey].de} (${sign}${abs} %)`,
        en: `Budget/Fleet shifted: ${LEVER_SHORT[biggestOtherKey].en} (${sign}${abs}%)`,
      };
    }
  }

  return { nextLevers: next, deltas, effectSummary };
}

export interface GoalCheck {
  label: BilingualText;
  currentText: string;
  met: boolean;
}

export interface ChallengeEvaluation {
  totalScore: number; // 0 .. 1000
  rank: BilingualText;
  rankColor: string;
  budgetUsed: number;
  budgetMax: number;
  plasticInflow2040: number;
  globalTotalIndex2040: number;
  goalChecks: GoalCheck[];
  missionComplete: boolean;
}

export function evaluateChallenge(
  levers: Levers,
  regionalLevers: RegionalLeversMap,
  missionId: MissionDef['id']
): ChallengeEvaluation {
  const year = 2040;
  const inflow = plasticInflowMt(year, levers, regionalLevers);
  const bau = bauPlasticInflowMt(year); // 29 Mt
  const plasticRedRatio = Math.max(0, Math.min(1, (bau - inflow) / (bau * 0.8)));

  const meanTotal = globalMeanIndex('total', year, levers, regionalLevers);
  const meanBauTotal = globalMeanIndex('total', year, ZERO_LEVERS, {});
  const coolingRatio = Math.max(0, Math.min(1, (meanBauTotal - meanTotal) / Math.max(1, meanBauTotal * 0.45)));

  // Check regional hotspots for mission goals
  const nbZone = HOTSPOT_ZONES.find((z) => z.id === 'north-baltic')!;
  const ctZone = HOTSPOT_ZONES.find((z) => z.id === 'coral-triangle')!;
  const medZone = HOTSPOT_ZONES.find((z) => z.id === 'mediterranean')!;

  const nbTotal = intensityAt('total', nbZone.lon, nbZone.lat, year, levers, regionalLevers);
  const nbBarrels = intensityAt('barrels', nbZone.lon, nbZone.lat, year, levers, regionalLevers);
  const ctTotal = intensityAt('total', ctZone.lon, ctZone.lat, year, levers, regionalLevers);
  const medTotal = intensityAt('total', medZone.lon, medZone.lat, year, levers, regionalLevers);

  const budgetUsed = sumLevers(levers);

  // Balance bonus: reward keeping all 4 pollutant categories addressed (min lever > 15)
  const minCategoryCoverage = Math.min(
    (levers.reduce + levers.collect) / 2,
    levers.gear,
    levers.control,
    levers.salvage
  );
  const balanceRatio = Math.min(1, minCategoryCoverage / 42);

  // Mission-specific goals
  let goalChecks: GoalCheck[];
  if (missionId === 'north-baltic') {
    goalChecks = [
      {
        label: { de: 'Nord-/Ostsee Gesamt-Index ≤ 72', en: 'North/Baltic total index ≤ 72' },
        currentText: `${nbTotal}`,
        met: nbTotal <= 72,
      },
      {
        label: { de: 'Altlasten-Index Nord-/Ostsee ≤ 36', en: 'North/Baltic legacy index ≤ 36' },
        currentText: `${nbBarrels}`,
        met: nbBarrels <= 36,
      },
      {
        label: { de: 'Globaler Plastik-Eintrag ≤ 19 Mt/J', en: 'Global plastic inflow ≤ 19 Mt/yr' },
        currentText: `${inflow.toFixed(1).replace('.', ',')} Mt`,
        met: inflow <= 19,
      },
    ];
  } else if (missionId === 'coral-shield') {
    goalChecks = [
      {
        label: { de: 'Korallendreieck Index ≤ 70', en: 'Coral Triangle index ≤ 70' },
        currentText: `${ctTotal}`,
        met: ctTotal <= 70,
      },
      {
        label: { de: 'Mittelmeer Index ≤ 80', en: 'Mediterranean index ≤ 80' },
        currentText: `${medTotal}`,
        met: medTotal <= 80,
      },
      {
        label: { de: 'Plastik-Eintrag ≤ 14,5 Mt/J', en: 'Plastic inflow ≤ 14.5 Mt/yr' },
        currentText: `${inflow.toFixed(1).replace('.', ',')} Mt`,
        met: inflow <= 14.5,
      },
    ];
  } else {
    goalChecks = [
      {
        label: { de: 'Plastik-Eintrag 2040 ≤ 14,5 Mt/J', en: '2040 plastic inflow ≤ 14.5 Mt/yr' },
        currentText: `${inflow.toFixed(1).replace('.', ',')} Mt`,
        met: inflow <= 14.5,
      },
      {
        label: { de: 'Globaler Ozean-Index spürbar gekühlt', en: 'Global ocean index cooled' },
        currentText: `${meanTotal} (${meanTotal - meanBauTotal})`,
        met: meanBauTotal - meanTotal >= 7,
      },
      {
        label: { de: 'Alle 4 Belastungsarten adressiert', en: 'All 4 pollutant classes addressed' },
        currentText: `${Math.round(balanceRatio * 100)}%`,
        met: balanceRatio >= 0.7,
      },
    ];
  }

  const metCount = goalChecks.filter((g) => g.met).length;
  const missionComplete = metCount === goalChecks.length;

  const scorePlastic = Math.round(plasticRedRatio * 360);
  const scoreCooling = Math.round(coolingRatio * 340);
  const scoreBalance = Math.round(balanceRatio * 180);
  const scoreGoals = metCount * 40;
  const totalScore = Math.min(1000, scorePlastic + scoreCooling + scoreBalance + scoreGoals);

  let rank: BilingualText;
  let rankColor: string;
  if (totalScore >= 760 || missionComplete) {
    rank = { de: 'Kora-Ozean-Balance', en: 'Kora Ocean Balance' };
    rankColor = '#34BFA6';
  } else if (totalScore >= 560) {
    rank = { de: 'Meeres-Strategie', en: 'Ocean Strategist' };
    rankColor = '#66D1BE';
  } else if (totalScore >= 340) {
    rank = { de: 'Erste Entlastung', en: 'Early Relief' };
    rankColor = '#E6AD47';
  } else {
    rank = { de: 'Krisen-Kurs', en: 'Crisis Trajectory' };
    rankColor = '#E86A58';
  }

  return {
    totalScore,
    rank,
    rankColor,
    budgetUsed,
    budgetMax: CHALLENGE_BUDGET_MAX,
    plasticInflow2040: inflow,
    globalTotalIndex2040: meanTotal,
    goalChecks,
    missionComplete,
  };
}
