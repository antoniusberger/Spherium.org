import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

/* ============================================================================
   Animated Number Counter (tabular-nums smooth interpolation)
============================================================================ */
export function useAnimatedNumber(target: number, duration = 680): number {
  const [value, setValue] = useState(target);

  useEffect(() => {
    const startVal = value;
    const diff = target - startVal;
    if (Math.abs(diff) < 0.01) {
      setValue(target);
      return;
    }
    let rafId = 0;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Cubic ease out
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(startVal + diff * eased);
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setValue(target);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, duration]);

  return value;
}

/* ============================================================================
   1. 240° Multi-Segment Arc Gauge (Silvae "Forest Mix" -> "Schadstoff-Mix")
============================================================================ */
interface ArcSegment {
  label: string;
  pct: number;
  color: string;
}

interface MultiSegmentArcGaugeProps {
  title: string;
  subtitle: string;
  centerValue: string;
  centerUnit: string;
  segments: ArcSegment[];
}

export const MultiSegmentArcGauge: React.FC<MultiSegmentArcGaugeProps> = ({
  title,
  subtitle,
  centerValue,
  centerUnit,
  segments,
}) => {
  // Concentric 240° arcs with clean gaps & rounded caps (faithful to Silvae clip)
  const radii = [54, 42, 30];
  const sweepDeg = 252;
  const startAngleDeg = 144;

  const describeArc = (r: number, startDeg: number, endDeg: number) => {
    const rad = (d: number) => (d * Math.PI) / 180;
    const cx = 64;
    const cy = 64;
    const x1 = cx + r * Math.cos(rad(startDeg));
    const y1 = cy + r * Math.sin(rad(startDeg));
    const x2 = cx + r * Math.cos(rad(endDeg));
    const y2 = cy + r * Math.sin(rad(endDeg));
    const largeArc = endDeg - startDeg > 180 ? 1 : 0;
    return `M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2}`;
  };

  return (
    <div className="bento-card p-4 flex flex-col justify-between h-full">
      <div>
        <h3 className="text-[13px] font-semibold text-[#F2ECE1] leading-tight">{title}</h3>
        <p className="text-[11px] text-[#A8C0C7] mt-0.5">{subtitle}</p>
      </div>

      <div className="mt-3 flex items-center gap-3.5">
        <div className="relative w-[124px] h-[124px] shrink-0">
          <svg viewBox="0 0 128 128" className="w-full h-full overflow-visible">
            {segments.slice(0, 3).map((seg, idx) => {
              const r = radii[idx];
              const trackPath = describeArc(r, startAngleDeg, startAngleDeg + sweepDeg);
              const clamped = Math.max(6, Math.min(100, seg.pct));
              const endAngle = startAngleDeg + (sweepDeg * clamped) / 100;
              const activePath = describeArc(r, startAngleDeg, endAngle);

              return (
                <g key={seg.label}>
                  {/* Muted track */}
                  <path
                    d={trackPath}
                    fill="none"
                    stroke="#1A4B5C"
                    strokeOpacity={0.62}
                    strokeWidth={6.5}
                    strokeLinecap="round"
                  />
                  {/* Glowing active arc */}
                  <motion.path
                    d={activePath}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={6.5}
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.75, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                    style={{
                      filter: `drop-shadow(0 0 5px ${seg.color}55)`,
                    }}
                  />
                </g>
              );
            })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
            <span className="text-base font-bold text-[#F2ECE1] tabular-nums leading-none">
              {centerValue}
            </span>
            <span className="text-[8.5px] uppercase tracking-wider text-[#A8C0C7] mt-1 font-semibold">
              {centerUnit}
            </span>
          </div>
        </div>

        {/* 3-line Legend */}
        <div className="flex-1 min-w-0 space-y-2.5">
          {segments.slice(0, 3).map((seg) => (
            <div key={seg.label} className="leading-tight">
              <div className="flex items-center gap-1.5">
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: seg.color }}
                />
                <span className="text-[10.5px] text-[#A8C0C7] truncate">{seg.label}</span>
              </div>
              <div className="text-[15px] font-bold text-[#F2ECE1] tabular-nums pl-3 mt-0.5">
                {seg.pct}%
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   2. Rounded Capsule Bar Chart with Dashed Forecast Caps (Silvae "Carbon Credits")
============================================================================ */
interface ForecastCapsuleBarChartProps {
  title: string;
  subtitle: string;
  badgeText: string;
  values: number[]; // 12 values (0-100)
  baselineCaps: number[]; // 12 forecast/target cap values (0-100)
  labels: string[];
  activeIndex: number;
  simulated: boolean;
  onSelectBar?: (idx: number) => void;
}

export const ForecastCapsuleBarChart: React.FC<ForecastCapsuleBarChartProps> = ({
  title,
  subtitle,
  badgeText,
  values,
  baselineCaps,
  labels,
  activeIndex,
  simulated,
  onSelectBar,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const highlightIdx = hoveredIdx !== null ? hoveredIdx : activeIndex;

  return (
    <div className="bento-card p-4 flex flex-col justify-between h-full">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-[13px] font-semibold text-[#F2ECE1] leading-tight">{title}</h3>
          <p className="text-[11px] text-[#A8C0C7] mt-0.5">{subtitle}</p>
        </div>
        <span
          className={`px-2.5 py-1 rounded-full text-[10px] font-semibold border shrink-0 transition-colors ${
            simulated
              ? 'bg-[#34BFA6]/18 text-[#34BFA6] border-[#34BFA6]/35'
              : 'bg-[#1A4B5C]/70 text-[#A8C0C7] border-[#F2ECE1]/10'
          }`}
        >
          {badgeText}
        </span>
      </div>

      <div className="mt-3 flex items-end gap-2 h-[126px]">
        {/* Y-Axis ticks */}
        <div className="flex flex-col justify-between h-[106px] text-[9px] font-mono text-[#A8C0C7]/70 pr-1 pb-0.5 tabular-nums select-none">
          <span>100</span>
          <span>75</span>
          <span>50</span>
          <span>25</span>
          <span>0</span>
        </div>

        {/* 12 Capsule Bars */}
        <div className="flex-1 grid grid-cols-12 gap-1.5 items-end h-full">
          {values.map((val, idx) => {
            const isHighlighted = idx === highlightIdx;
            const capHeight = Math.max(val, baselineCaps[idx] ?? val);
            const activeColor = simulated ? '#34BFA6' : '#E86A58';

            return (
              <button
                key={labels[idx] || idx}
                type="button"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={() => onSelectBar?.(idx)}
                className="group flex flex-col items-center justify-end h-full focus:outline-none cursor-pointer"
                aria-label={`${labels[idx]}: ${val}`}
              >
                <div className="relative w-full max-w-[14px] h-[104px] flex items-end justify-center">
                  {/* Full muted capsule track */}
                  <div className="absolute inset-0 rounded-full bg-[#1A4B5C]/35" />

                  {/* Dashed forecast/target cap marker */}
                  <div
                    className="absolute left-0 right-0 border-t border-dashed border-[#A8C0C7]/55 transition-all duration-500"
                    style={{ bottom: `${Math.min(98, capHeight)}%` }}
                  />

                  {/* Rising rounded bar */}
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${Math.max(8, Math.min(100, val))}%` }}
                    transition={{ duration: 0.55, delay: idx * 0.025, ease: [0.22, 1, 0.36, 1] }}
                    className="relative w-full rounded-full transition-shadow duration-300"
                    style={{
                      background: isHighlighted
                        ? `linear-gradient(180deg, ${activeColor} 0%, ${activeColor}99 100%)`
                        : 'linear-gradient(180deg, #F2ECE1 0%, rgba(168, 192, 199, 0.42) 100%)',
                      boxShadow: isHighlighted ? `0 0 16px ${activeColor}66` : 'none',
                    }}
                  />
                </div>
                <span
                  className={`mt-1.5 text-[9px] font-mono tabular-nums transition-colors ${
                    isHighlighted ? 'text-[#F2ECE1] font-semibold' : 'text-[#A8C0C7]/65'
                  }`}
                >
                  {labels[idx]}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   3. 180° Semi-Circle Tacho Gauge with Radial Inner/Outer Scale (Silvae "Survival rate")
============================================================================ */
interface SemiCircleTachoGaugeProps {
  title: string;
  value: number; // 0 - 100
  caption: string;
  accentColor?: string;
}

export const SemiCircleTachoGauge: React.FC<SemiCircleTachoGaugeProps> = ({
  title,
  value,
  caption,
  accentColor = '#34BFA6',
}) => {
  const animatedVal = useAnimatedNumber(value, 800);
  const clamped = Math.max(0, Math.min(100, animatedVal));

  // Arc from 180deg (left) to 360deg (right)
  const cx = 80;
  const cy = 76;
  const r = 52;
  const circumferenceHalf = Math.PI * r;
  const dashOffset = circumferenceHalf * (1 - clamped / 100);

  // 25 radial tick marks around 180°
  const ticks = Array.from({ length: 25 }, (_, i) => {
    const angle = Math.PI + (i / 24) * Math.PI;
    const isMajor = i % 4 === 0;
    const innerR = r + 7;
    const outerR = r + (isMajor ? 14 : 11);
    const tickPct = (i / 24) * 100;
    const lit = tickPct <= clamped;
    return {
      x1: cx + innerR * Math.cos(angle),
      y1: cy + innerR * Math.sin(angle),
      x2: cx + outerR * Math.cos(angle),
      y2: cy + outerR * Math.sin(angle),
      lit,
      isMajor,
    };
  });

  return (
    <div className="bento-subtile p-3 flex flex-col justify-between">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-medium text-[#A8C0C7]">{title}</span>
        <span
          className="w-2 h-2 rounded-full"
          style={{
            backgroundColor: accentColor,
            boxShadow: `0 0 8px ${accentColor}`,
          }}
        />
      </div>

      <div className="relative mt-1 flex flex-col items-center">
        <svg viewBox="0 0 160 90" className="w-full max-w-[152px] overflow-visible">
          {/* Radial scale ticks */}
          {ticks.map((tk, i) => (
            <line
              key={i}
              x1={tk.x1}
              y1={tk.y1}
              x2={tk.x2}
              y2={tk.y2}
              stroke={tk.lit ? accentColor : '#A8C0C7'}
              strokeOpacity={tk.lit ? 0.9 : tk.isMajor ? 0.35 : 0.2}
              strokeWidth={tk.isMajor ? 1.5 : 1}
              strokeLinecap="round"
            />
          ))}

          {/* Base semicircular track */}
          <path
            d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
            fill="none"
            stroke="#1A4B5C"
            strokeWidth={9}
            strokeLinecap="round"
          />

          {/* Active animated semicircular arc */}
          <path
            d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
            fill="none"
            stroke={accentColor}
            strokeWidth={9}
            strokeLinecap="round"
            strokeDasharray={circumferenceHalf}
            strokeDashoffset={dashOffset}
            style={{
              filter: `drop-shadow(0 0 7px ${accentColor}77)`,
              transition: 'stroke 0.35s ease',
            }}
          />
        </svg>

        <div className="absolute bottom-1 flex flex-col items-center pointer-events-none">
          <span className="text-[22px] font-bold text-[#F2ECE1] tabular-nums leading-none">
            {Math.round(clamped)}%
          </span>
          <span className="text-[8.5px] uppercase tracking-[0.14em] text-[#A8C0C7] mt-1">
            {caption}
          </span>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   4A. KPI Sparkline Area Tile (Silvae "CO2 captured")
============================================================================ */
interface SparklineAreaCardProps {
  label: string;
  value: number;
  decimals?: number;
  unit: string;
  badge: string;
  badgeTone: 'teal' | 'coral' | 'ochre';
  points: number[];
}

export const SparklineAreaCard: React.FC<SparklineAreaCardProps> = ({
  label,
  value,
  decimals = 1,
  unit,
  badge,
  badgeTone,
  points,
}) => {
  const animated = useAnimatedNumber(value, 650);
  const strokeColor =
    badgeTone === 'teal' ? '#34BFA6' : badgeTone === 'coral' ? '#E86A58' : '#E6AD47';

  const max = Math.max(...points, 1);
  const min = Math.min(...points, 0);
  const range = Math.max(1, max - min);
  const w = 140;
  const h = 38;

  const coords = points.map((p, i) => {
    const x = (i / Math.max(1, points.length - 1)) * w;
    const y = h - 4 - ((p - min) / range) * (h - 10);
    return { x, y };
  });

  const lineD = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ');
  const areaD = `${lineD} L ${w} ${h} L 0 ${h} Z`;

  const badgeClasses =
    badgeTone === 'teal'
      ? 'bg-[#34BFA6]/18 text-[#34BFA6] border-[#34BFA6]/30'
      : badgeTone === 'coral'
      ? 'bg-[#E86A58]/18 text-[#E86A58] border-[#E86A58]/30'
      : 'bg-[#E6AD47]/18 text-[#E6AD47] border-[#E6AD47]/30';

  return (
    <div className="bento-subtile p-3 flex flex-col justify-between overflow-hidden">
      <div className="flex items-center justify-between gap-1">
        <span className="text-[11px] font-medium text-[#A8C0C7] truncate">{label}</span>
        <span className={`px-2 py-0.5 rounded-full text-[9.5px] font-semibold border ${badgeClasses}`}>
          {badge}
        </span>
      </div>
      <div className="mt-1.5 flex items-baseline gap-1">
        <span className="text-xl font-bold text-[#F2ECE1] tabular-nums">
          {animated.toFixed(decimals).replace('.', ',')}
        </span>
        <span className="text-[11px] text-[#A8C0C7]">{unit}</span>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-9 mt-2 overflow-visible">
        <defs>
          <linearGradient id={`spark-${badgeTone}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={strokeColor} stopOpacity="0.4" />
            <stop offset="100%" stopColor={strokeColor} stopOpacity="0.0" />
          </linearGradient>
        </defs>
        <path d={areaD} fill={`url(#spark-${badgeTone})`} />
        <motion.path
          d={lineD}
          fill="none"
          stroke={strokeColor}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0.2 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.65 }}
        />
      </svg>
    </div>
  );
};

/* ============================================================================
   4B. KPI Lollipop Slots Tile (Silvae "Teams in the field" with Max dashed line)
============================================================================ */
interface LollipopSlotsCardProps {
  label: string;
  count: number;
  badge: string;
  maxLabel: string;
  stems: number[]; // 7 stems (0-100)
  activeStemIndex: number;
  accentColor: string;
}

export const LollipopSlotsCard: React.FC<LollipopSlotsCardProps> = ({
  label,
  count,
  badge,
  maxLabel,
  stems,
  activeStemIndex,
  accentColor,
}) => {
  return (
    <div className="bento-subtile p-3 flex flex-col justify-between">
      <div className="flex items-center justify-between gap-1">
        <span className="text-[11px] font-medium text-[#A8C0C7] truncate">{label}</span>
        <span className="px-2 py-0.5 rounded-full text-[9.5px] font-semibold bg-[#1A4B5C] text-[#F2ECE1] border border-[#F2ECE1]/10">
          {badge}
        </span>
      </div>

      <div className="mt-1 flex items-baseline gap-1.5">
        <span className="text-xl font-bold text-[#F2ECE1] tabular-nums">{count}</span>
        <span className="text-[10px] text-[#A8C0C7]">/ 7</span>
      </div>

      <div className="relative mt-2 pt-3 h-[48px] flex items-end justify-between px-1">
        {/* Dashed Max reference line */}
        <div className="absolute left-0 right-0 top-2.5 border-t border-dashed border-[#A8C0C7]/35 flex items-center">
          <span className="-mt-3.5 px-1.5 py-0.5 rounded bg-[#F2ECE1] text-[#0B2A36] text-[8.5px] font-bold leading-none">
            {maxLabel}
          </span>
        </div>

        {stems.map((val, idx) => {
          const active = idx === activeStemIndex;
          const heightPx = Math.max(10, Math.round((val / 100) * 34));
          return (
            <div key={idx} className="flex flex-col items-center justify-end h-[36px]">
              <motion.div
                animate={{ scale: active ? 1.25 : 1 }}
                className="w-2 h-2 rounded-full mb-0.5"
                style={{
                  backgroundColor: active ? accentColor : '#F2ECE1',
                  boxShadow: active ? `0 0 8px ${accentColor}` : 'none',
                }}
              />
              <motion.div
                animate={{ height: heightPx }}
                transition={{ duration: 0.45 }}
                className="w-[2px] rounded-full"
                style={{
                  backgroundColor: active ? accentColor : 'rgba(242, 236, 225, 0.5)',
                }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ============================================================================
   4C. KPI Dotted-Matrix Trend Card (Silvae "Planted today")
============================================================================ */
interface DottedTrendCardProps {
  label: string;
  value: number;
  unit: string;
  badge: string;
  badgeTone: 'teal' | 'coral' | 'ochre';
  points: number[];
}

export const DottedTrendCard: React.FC<DottedTrendCardProps> = ({
  label,
  value,
  unit,
  badge,
  badgeTone,
  points,
}) => {
  const animated = useAnimatedNumber(value, 700);
  const strokeColor =
    badgeTone === 'teal' ? '#34BFA6' : badgeTone === 'coral' ? '#E86A58' : '#E6AD47';
  const max = Math.max(...points, 1);
  const min = Math.min(...points, 0);
  const range = Math.max(1, max - min);
  const w = 136;
  const h = 38;

  const coords = points.map((p, i) => ({
    x: 4 + (i / Math.max(1, points.length - 1)) * (w - 8),
    y: h - 6 - ((p - min) / range) * (h - 12),
  }));

  const d = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ');
  const focusNode = coords[Math.floor(coords.length * 0.65)] ?? coords[coords.length - 1];

  const badgeClasses =
    badgeTone === 'teal'
      ? 'bg-[#34BFA6]/18 text-[#34BFA6] border-[#34BFA6]/30'
      : badgeTone === 'coral'
      ? 'bg-[#E86A58]/18 text-[#E86A58] border-[#E86A58]/30'
      : 'bg-[#E6AD47]/18 text-[#E6AD47] border-[#E6AD47]/30';

  return (
    <div className="bento-subtile p-3 flex flex-col justify-between">
      <div className="flex items-center justify-between gap-1">
        <span className="text-[11px] font-medium text-[#A8C0C7] truncate">{label}</span>
        <span className={`px-2 py-0.5 rounded-full text-[9.5px] font-semibold border ${badgeClasses}`}>
          {badge}
        </span>
      </div>
      <div className="mt-1.5 flex items-baseline gap-1">
        <span className="text-xl font-bold text-[#F2ECE1] tabular-nums">
          {Math.round(animated).toLocaleString('de-DE')}
        </span>
        <span className="text-[10.5px] text-[#A8C0C7]">{unit}</span>
      </div>
      <div className="mt-2 rounded-lg dot-matrix-bg p-1">
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-9 overflow-visible">
          <path
            d={d}
            fill="none"
            stroke={strokeColor}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {focusNode && (
            <circle
              cx={focusNode.x}
              cy={focusNode.y}
              r={3.5}
              fill={strokeColor}
              stroke="#0B2A36"
              strokeWidth={1.6}
            />
          )}
        </svg>
      </div>
    </div>
  );
};

/* ============================================================================
   4D. 4-Segment Progress Card (Silvae "Field order / Lines running 3/4")
============================================================================ */
interface SegmentedOrderProgressProps {
  orderCode: string;
  title: string;
  leadLabel: string;
  leadName: string;
  leadInitials: string;
  progressLabel: string;
  progressPct: number; // 0-100
  active: boolean;
}

export const SegmentedOrderProgress: React.FC<SegmentedOrderProgressProps> = ({
  orderCode,
  title,
  leadLabel,
  leadName,
  leadInitials,
  progressLabel,
  progressPct,
  active,
}) => {
  const animatedPct = useAnimatedNumber(progressPct, 750);

  return (
    <div className="bento-card p-3.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[10px] font-mono uppercase tracking-wider text-[#A8C0C7]">
            {orderCode}
          </p>
          <p className="text-xs font-semibold text-[#F2ECE1] truncate mt-0.5">{title}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="w-7 h-7 rounded-full bg-[#34BFA6]/20 border border-[#34BFA6]/40 text-[#F2ECE1] text-[10px] font-bold flex items-center justify-center">
            {leadInitials}
          </div>
          <div className="hidden sm:block leading-tight">
            <p className="text-[9.5px] text-[#A8C0C7]">{leadLabel}</p>
            <p className="text-[11px] font-semibold text-[#F2ECE1]">{leadName}</p>
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between text-[10.5px]">
        <span className="text-[#A8C0C7]">{progressLabel}</span>
        <span
          className={`font-mono font-semibold tabular-nums ${
            active ? 'text-[#34BFA6]' : 'text-[#E6AD47]'
          }`}
        >
          {Math.round(animatedPct)}%
        </span>
      </div>

      {/* 4 Rounded Progress Segments */}
      <div className="mt-2 grid grid-cols-4 gap-1.5">
        {[0, 1, 2, 3].map((segIdx) => {
          const segStart = segIdx * 25;
          const fill = Math.max(0, Math.min(100, ((animatedPct - segStart) / 25) * 100));
          return (
            <div
              key={segIdx}
              className="h-3.5 rounded-[7px] bg-[#1A4B5C]/75 overflow-hidden border border-[#F2ECE1]/6"
            >
              <div
                className="h-full rounded-[6px] transition-all duration-500"
                style={{
                  width: `${fill}%`,
                  background: active
                    ? 'linear-gradient(90deg, #1E9C86 0%, #34BFA6 100%)'
                    : 'linear-gradient(90deg, #C7892E 0%, #E6AD47 100%)',
                }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};
