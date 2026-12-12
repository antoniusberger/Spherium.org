import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  areLeversZero,
  LayerId,
  Levers,
  RegionalLeversMap,
  ZERO_LEVERS,
  ZONE_ACTION_PRESETS,
} from '../model/pollutionModel';
import { useLanguage } from '../i18n/LanguageContext';

export type PanelMode = 'none' | 'zone' | 'lab' | 'challenge';

export interface InspectPoint {
  lon: number;
  lat: number;
  isLand?: boolean;
}

interface AtlasContextValue {
  layer: LayerId;
  year: number;
  levers: Levers;
  regionalLevers: RegionalLeversMap;
  selectedZoneId: string | null;
  panel: PanelMode;
  inspectPoint: InspectPoint | null;
  toast: string | null;
  hasInteracted: boolean;
  showLandPollution: boolean;
  setLayer: (layer: LayerId) => void;
  toggleLandPollution: () => void;
  setYear: (year: number) => void;
  animateYearTo: (target: number, ms?: number) => void;
  setLever: (key: keyof Levers, value: number) => void;
  applyPreset: (preset: Levers) => void;
  setRegionalLever: (zoneId: string, key: keyof Levers, value: number) => void;
  applyRegionalPreset: (zoneId: string, preset: Levers) => void;
  toggleZoneSimulation: (zoneId: string) => void;
  resetAllRegional: () => void;
  openZone: (zoneId: string) => void;
  openLab: () => void;
  openChallenge: () => void;
  closePanel: () => void;
  inspect: (point: InspectPoint | null) => void;
  markInteracted: () => void;
  clearToast: () => void;
}

const AtlasContext = createContext<AtlasContextValue | undefined>(undefined);

export const AtlasProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { t } = useLanguage();
  const [layer, setLayerState] = useState<LayerId>('total');
  const [year, setYearState] = useState<number>(2025);
  const [levers, setLevers] = useState<Levers>(ZERO_LEVERS);
  const [regionalLevers, setRegionalLevers] = useState<RegionalLeversMap>({});
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(null);
  const [panel, setPanel] = useState<PanelMode>('none');
  const [inspectPoint, setInspectPoint] = useState<InspectPoint | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [hasInteracted, setHasInteracted] = useState<boolean>(false);
  const [showLandPollution, setShowLandPollution] = useState<boolean>(true);

  const yearRef = useRef<number>(year);
  yearRef.current = year;
  const tweenRafRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3200);
  }, []);

  const clearToast = useCallback(() => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast(null);
  }, []);

  useEffect(() => {
    return () => {
      if (tweenRafRef.current) cancelAnimationFrame(tweenRafRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const cancelYearTween = useCallback(() => {
    if (tweenRafRef.current !== null) {
      cancelAnimationFrame(tweenRafRef.current);
      tweenRafRef.current = null;
    }
  }, []);

  const animateYearTo = useCallback(
    (target: number, ms = 750) => {
      cancelYearTween();
      const startYear = yearRef.current;
      const clampedTarget = Math.max(1950, Math.min(2040, Math.round(target)));
      if (startYear === clampedTarget) return;

      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced || ms <= 0) {
        setYearState(clampedTarget);
        return;
      }

      const startTime = performance.now();
      const step = (now: number) => {
        const progress = Math.min(1, (now - startTime) / ms);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(startYear + (clampedTarget - startYear) * eased);
        setYearState(current);
        if (progress < 1) {
          tweenRafRef.current = requestAnimationFrame(step);
        } else {
          setYearState(clampedTarget);
          tweenRafRef.current = null;
        }
      };
      tweenRafRef.current = requestAnimationFrame(step);
    },
    [cancelYearTween]
  );

  const jumpTo2040IfNeeded = useCallback(() => {
    if (yearRef.current < 2030) {
      animateYearTo(2040, 750);
      showToast(
        t(
          'Szenario wirkt ab 2026 – Ansicht springt auf 2040',
          'Scenario starts in 2026 — view jumps to 2040'
        )
      );
    }
  }, [animateYearTo, showToast, t]);

  const setLayer = useCallback((next: LayerId) => {
    setLayerState(next);
    setHasInteracted(true);
  }, []);

  const toggleLandPollution = useCallback(() => {
    setShowLandPollution((prev) => !prev);
    setHasInteracted(true);
  }, []);

  const setYear = useCallback(
    (next: number) => {
      cancelYearTween();
      const clamped = Math.max(1950, Math.min(2040, Math.round(next)));
      setYearState(clamped);
      setHasInteracted(true);
    },
    [cancelYearTween]
  );

  const setLever = useCallback(
    (key: keyof Levers, value: number) => {
      const clamped = Math.max(0, Math.min(100, Math.round(value)));
      setLevers((prev) => ({ ...prev, [key]: clamped }));
      setHasInteracted(true);
      if (clamped > 0) {
        jumpTo2040IfNeeded();
      }
    },
    [jumpTo2040IfNeeded]
  );

  const applyPreset = useCallback(
    (preset: Levers) => {
      setLevers(preset);
      setHasInteracted(true);
      if (!areLeversZero(preset)) {
        jumpTo2040IfNeeded();
      }
    },
    [jumpTo2040IfNeeded]
  );

  const setRegionalLever = useCallback(
    (zoneId: string, key: keyof Levers, value: number) => {
      const clamped = Math.max(0, Math.min(100, Math.round(value)));
      setRegionalLevers((prev) => {
        const current = prev[zoneId] ?? ZERO_LEVERS;
        return {
          ...prev,
          [zoneId]: { ...current, [key]: clamped },
        };
      });
      setHasInteracted(true);
      if (clamped > 0) {
        jumpTo2040IfNeeded();
      }
    },
    [jumpTo2040IfNeeded]
  );

  const applyRegionalPreset = useCallback(
    (zoneId: string, preset: Levers) => {
      setRegionalLevers((prev) => ({
        ...prev,
        [zoneId]: { ...preset },
      }));
      setHasInteracted(true);
      if (!areLeversZero(preset)) {
        jumpTo2040IfNeeded();
      }
    },
    [jumpTo2040IfNeeded]
  );

  const toggleZoneSimulation = useCallback(
    (zoneId: string) => {
      setHasInteracted(true);
      setRegionalLevers((prev) => {
        const isCurrentlyActive = !areLeversZero(prev[zoneId]);
        if (isCurrentlyActive) {
          const next = { ...prev };
          delete next[zoneId];
          return next;
        }
        jumpTo2040IfNeeded();
        return {
          ...prev,
          [zoneId]: { ...(ZONE_ACTION_PRESETS[zoneId] ?? ZONE_ACTION_PRESETS['north-pacific']) },
        };
      });
    },
    [jumpTo2040IfNeeded]
  );

  const resetAllRegional = useCallback(() => {
    setRegionalLevers({});
  }, []);

  const openZone = useCallback((zoneId: string) => {
    setSelectedZoneId(zoneId);
    setPanel('zone');
    setHasInteracted(true);
  }, []);

  const openLab = useCallback(() => {
    setPanel('lab');
    setHasInteracted(true);
  }, []);

  const openChallenge = useCallback(() => {
    setPanel('challenge');
    setHasInteracted(true);
    jumpTo2040IfNeeded();
  }, [jumpTo2040IfNeeded]);

  const closePanel = useCallback(() => {
    setPanel('none');
    setSelectedZoneId(null);
  }, []);

  const inspect = useCallback((point: InspectPoint | null) => {
    setInspectPoint(point);
    if (point) setHasInteracted(true);
  }, []);

  const markInteracted = useCallback(() => {
    setHasInteracted(true);
  }, []);

  return (
    <AtlasContext.Provider
      value={{
        layer,
        year,
        levers,
        regionalLevers,
        selectedZoneId,
        panel,
        inspectPoint,
        toast,
        hasInteracted,
        showLandPollution,
        setLayer,
        toggleLandPollution,
        setYear,
        animateYearTo,
        setLever,
        applyPreset,
        setRegionalLever,
        applyRegionalPreset,
        toggleZoneSimulation,
        resetAllRegional,
        openZone,
        openLab,
        openChallenge,
        closePanel,
        inspect,
        markInteracted,
        clearToast,
      }}
    >
      {children}
    </AtlasContext.Provider>
  );
};

export function useAtlas(): AtlasContextValue {
  const ctx = useContext(AtlasContext);
  if (!ctx) {
    throw new Error('useAtlas must be used within an AtlasProvider');
  }
  return ctx;
}
