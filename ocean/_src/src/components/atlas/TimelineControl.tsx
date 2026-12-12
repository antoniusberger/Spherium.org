import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { useAtlas } from '../../state/AtlasContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { Cite } from '../common/Cite';

const TICKS = [1950, 1970, 1990, 2010, 2026, 2040];

interface TimelineControlProps {
  compact?: boolean;
}

export const TimelineControl: React.FC<TimelineControlProps> = ({ compact = false }) => {
  const { t } = useLanguage();
  const { year, setYear, markInteracted } = useAtlas();
  const [playing, setPlaying] = useState(false);

  const yearRef = useRef(year);
  yearRef.current = year;
  const rafRef = useRef<number | null>(null);
  const lastStepRef = useRef<number>(0);

  useEffect(() => {
    if (!playing) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      return;
    }

    lastStepRef.current = performance.now();
    const tick = (now: number) => {
      if (now - lastStepRef.current >= 90) {
        lastStepRef.current = now;
        const next = yearRef.current + 1;
        if (next >= 2040) {
          setYear(2040);
          setPlaying(false);
          return;
        }
        setYear(next);
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
  }, [playing, setYear]);

  const togglePlay = () => {
    markInteracted();
    if (playing) {
      setPlaying(false);
    } else {
      if (year >= 2040) {
        setYear(1950);
      }
      setPlaying(true);
    }
  };

  // Percentage position of 2026 on 1950..2040
  const todayPct = ((2026 - 1950) / (2040 - 1950)) * 100;

  if (compact) {
    return (
      <div className="bento-card-deep !rounded-full px-3 py-1.5 flex items-center gap-3 pointer-events-auto shadow-lg">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={playing ? t('Zeitachse pausieren', 'Pause timeline') : t('Zeitachse abspielen', 'Play timeline')}
          className="w-7 h-7 rounded-full bg-[#34BFA6] text-[#0B2A36] flex items-center justify-center shrink-0 hover:bg-[#41D1B7] transition-colors cursor-pointer"
        >
          {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
        </button>

        <span className="font-mono text-xs font-extrabold text-[#F2ECE1] tabular-nums w-10 shrink-0">
          {year}
        </span>

        <div className="relative flex-1 min-w-[120px] sm:min-w-[200px] flex items-center">
          <div
            aria-hidden="true"
            style={{
              left: `${todayPct}%`,
              right: 0,
              backgroundImage:
                'repeating-linear-gradient(135deg, rgba(230,173,71,0.22) 0px, rgba(230,173,71,0.22) 3px, transparent 3px, transparent 6px)',
            }}
            className="absolute h-2 rounded-r-full pointer-events-none border-l border-[#E6AD47]/65"
          />
          <input
            type="range"
            min={1950}
            max={2040}
            step={1}
            value={year}
            onChange={(e) => {
              if (playing) setPlaying(false);
              setYear(Number(e.target.value));
            }}
            aria-label={t('Jahr auswählen', 'Select year')}
            className="relative z-10 w-full kora-slider"
          />
        </div>

        <span
          className={`hidden sm:inline font-mono text-[9.5px] uppercase tracking-wider shrink-0 ${
            year > 2026 ? 'text-[#E6AD47]' : 'text-[#A8C0C7]'
          }`}
        >
          {year > 2026 ? t('Projektion', 'Projection') : '1950–2040'}
        </span>
      </div>
    );
  }

  return (
    <div className="bento-card-deep px-3.5 sm:px-5 py-2.5 w-full pointer-events-auto">
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Play / Pause Button */}
        <button
          type="button"
          onClick={togglePlay}
          aria-label={playing ? t('Zeitachse pausieren', 'Pause timeline') : t('Zeitachse abspielen', 'Play timeline')}
          className="w-9 h-9 rounded-full bg-[#34BFA6] text-[#0B2A36] flex items-center justify-center shrink-0 hover:bg-[#41D1B7] transition-colors shadow-[0_0_16px_rgba(52,191,166,0.35)] cursor-pointer"
        >
          {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
        </button>

        {/* Big Tabular Year */}
        <div className="shrink-0 w-14 sm:w-16">
          <p className="text-lg sm:text-xl font-extrabold text-[#F2ECE1] tabular-nums leading-none">
            {year}
          </p>
          <p
            className={`text-[9.5px] font-mono uppercase mt-0.5 ${
              year > 2026 ? 'text-[#E6AD47]' : 'text-[#34BFA6]'
            }`}
          >
            {year > 2026 ? t('Projektion', 'Projection') : t('Historisch', 'Historical')}
          </p>
        </div>

        {/* Range Slider with hatched projection zone > 2026 */}
        <div className="flex-1 min-w-0">
          <div className="relative pt-1 pb-1">
            {/* Hatched overlay for > 2026 */}
            <div
              aria-hidden="true"
              style={{
                left: `${todayPct}%`,
                right: 0,
                backgroundImage:
                  'repeating-linear-gradient(135deg, rgba(230,173,71,0.18) 0px, rgba(230,173,71,0.18) 4px, transparent 4px, transparent 8px)',
              }}
              className="absolute top-1.5 h-3 rounded-r-full pointer-events-none border-l border-[#E6AD47]/60"
            />
            <span
              style={{ left: `${todayPct + (100 - todayPct) / 2}%` }}
              className="hidden md:block absolute -top-2.5 -translate-x-1/2 text-[9px] font-mono uppercase tracking-wider text-[#E6AD47] pointer-events-none"
            >
              {t('Projektion', 'Projection')}
            </span>

            <input
              type="range"
              min={1950}
              max={2040}
              step={1}
              value={year}
              onChange={(e) => {
                if (playing) setPlaying(false);
                setYear(Number(e.target.value));
              }}
              aria-label={t('Jahr auswählen', 'Select year')}
              className="relative z-10 w-full kora-slider"
            />
          </div>

          {/* Ticks */}
          <div className="relative h-4 text-[9.5px] font-mono text-[#A8C0C7] tabular-nums">
            {TICKS.map((tk) => {
              const pct = ((tk - 1950) / (2040 - 1950)) * 100;
              const isToday = tk === 2026;
              return (
                <button
                  key={tk}
                  type="button"
                  onClick={() => {
                    if (playing) setPlaying(false);
                    setYear(tk);
                  }}
                  style={{ left: `${pct}%` }}
                  className={`absolute -translate-x-1/2 hover:text-[#34BFA6] transition-colors cursor-pointer ${
                    isToday ? 'text-[#34BFA6] font-bold' : ''
                  }`}
                >
                  {isToday ? t('heute', 'today') : tk}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Explanatory mini-line with scientific citations */}
      <p className="mt-1 text-[10px] text-[#A8C0C7]/90 leading-snug">
        {t(
          'bis 2016 skaliert mit globaler Kunststoffproduktion',
          'until 2016 scaled by global plastics production'
        )}
        <Cite ids={['geyer2017']} />
        {t('; danach Pew-BAU/Szenario', '; thereafter Pew BAU/scenario')}
        <Cite ids={['pew2020']} />
      </p>
    </div>
  );
};
