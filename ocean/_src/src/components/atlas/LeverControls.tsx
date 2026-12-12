import React from 'react';
import { Levers } from '../../model/pollutionModel';
import { useLanguage } from '../../i18n/LanguageContext';
import { Cite } from '../common/Cite';

interface LeverControlsProps {
  levers: Levers;
  onChange: (key: keyof Levers, value: number) => void;
  compact?: boolean;
}

export const LeverControls: React.FC<LeverControlsProps> = ({
  levers,
  onChange,
  compact = false,
}) => {
  const { t } = useLanguage();

  const items: {
    key: keyof Levers;
    label: string;
    affects: string;
    sourceIds: string[];
  }[] = [
    {
      key: 'reduce',
      label: t('Reduktion & Mehrweg', 'Reduction & Reuse'),
      affects: t('wirkt auf: Plastik', 'affects: Plastics'),
      sourceIds: ['pew2020'],
    },
    {
      key: 'collect',
      label: t('Sammlung, Recycling & Entsorgung', 'Collection, Recycling & Disposal'),
      affects: t('wirkt auf: Plastik', 'affects: Plastics'),
      sourceIds: ['pew2020'],
    },
    {
      key: 'intercept',
      label: t('Fluss-Abfang & Bergung auf See', 'River Interception & Sea Recovery'),
      affects: t('wirkt auf: Plastik, Geisternetze', 'affects: Plastics, Ghost Nets'),
      sourceIds: ['meijer2021'],
    },
    {
      key: 'gear',
      label: t('Fanggeräte-Kennzeichnung & Netz-Pfand', 'Gear Marking & Net Deposit'),
      affects: t('wirkt auf: Geisternetze', 'affects: Ghost Nets'),
      sourceIds: ['fao2019gear', 'richardson2019'],
    },
    {
      key: 'control',
      label: t('Abwasser-, Dünger- & Schiffskontrolle', 'Wastewater, Nutrient & Shipping Control'),
      affects: t('wirkt auf: Chemie & Öl', 'affects: Chem & Oil'),
      sourceIds: ['diaz2008'],
    },
    {
      key: 'salvage',
      label: t('Munitions- & Altlastenbergung', 'Munitions & Legacy Site Salvage'),
      affects: t('wirkt auf: Fässer & Altlasten', 'affects: Barrels & Legacy'),
      sourceIds: ['bmuv2023'],
    },
  ];

  return (
    <div className={compact ? 'space-y-3' : 'space-y-4'}>
      {items.map((item) => {
        const val = levers[item.key];
        return (
          <div key={item.key}>
            <div className="flex items-baseline justify-between gap-2">
              <label
                htmlFor={`lever-${compact ? 'c-' : ''}${item.key}`}
                className="text-xs font-semibold text-[#F2ECE1] leading-snug"
              >
                {item.label}
                <Cite ids={item.sourceIds} />
              </label>
              <span className="font-mono text-xs font-bold text-[#34BFA6] tabular-nums shrink-0">
                {val}%
              </span>
            </div>
            <p className="text-[10.5px] text-[#A8C0C7] mt-0.5 mb-1.5">{item.affects}</p>
            <input
              id={`lever-${compact ? 'c-' : ''}${item.key}`}
              type="range"
              min={0}
              max={100}
              value={val}
              onChange={(e) => onChange(item.key, Number(e.target.value))}
              className="w-full kora-slider"
            />
          </div>
        );
      })}
    </div>
  );
};
