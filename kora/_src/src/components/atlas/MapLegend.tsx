import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { LayerId, LEGEND_GRADIENT_CSS } from '../../model/pollutionModel';
import { useAtlas } from '../../state/AtlasContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { Cite, ModelBadge } from '../common/Cite';

const LAYER_CITES: Record<LayerId, string[]> = {
  plastic: ['vansebille2015', 'eriksen2014', 'meijer2021'],
  ghost_nets: ['kroodsma2018', 'macfadyen2009', 'lebreton2018'],
  chem_oil: ['diaz2008', 'breitburg2018', 'nrc2003'],
  barrels: ['iaea1999', 'helcom2013', 'boettcher2011', 'kivenson2019'],
  total: ['vansebille2015', 'kroodsma2018', 'diaz2008', 'iaea1999'],
};

export const MapLegend: React.FC = () => {
  const { t } = useLanguage();
  const { layer, year } = useAtlas();
  const [mobileExpanded, setMobileExpanded] = useState(false);

  const layerName =
    layer === 'total'
      ? t('Gesamt-Index', 'Combined Index')
      : layer === 'plastic'
      ? t('Plastik', 'Plastics')
      : layer === 'ghost_nets'
      ? t('Geisternetze', 'Ghost Nets')
      : layer === 'chem_oil'
      ? t('Chemie & Öl', 'Chem & Oil')
      : t('Fässer & Altlasten', 'Barrels & Legacy');

  const isProjection = year > 2026;

  return (
    <div className="bento-card-deep p-2.5 sm:p-3 w-[235px] sm:w-[272px] pointer-events-auto">
      {/* Mobile toggle header */}
      <button
        type="button"
        onClick={() => setMobileExpanded((prev) => !prev)}
        className="w-full flex sm:hidden items-center justify-between text-[11px] font-semibold text-[#F2ECE1] cursor-pointer"
      >
        <span>{t('Legende', 'Legend')} · {layerName}</span>
        {mobileExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
      </button>

      <div className={`${mobileExpanded ? 'block mt-2' : 'hidden'} sm:block space-y-2`}>
        <div className="flex items-center justify-between gap-1.5">
          <p className="text-[11px] font-semibold text-[#F2ECE1] leading-tight">
            {t('Relativer Belastungs-Index', 'Relative Burden Index')} · {layerName}
          </p>
        </div>

        {/* Sequential LUT gradient bar */}
        <div>
          <div
            className="h-2 rounded-full border border-[#F2ECE1]/12"
            style={{ background: LEGEND_GRADIENT_CSS }}
          />
          <div className="mt-1 flex items-center justify-between text-[9px] font-mono text-[#A8C0C7] tabular-nums">
            <span>0</span>
            <span>20</span>
            <span>40</span>
            <span>60</span>
            <span>80</span>
            <span>100</span>
          </div>
          <div className="flex items-center justify-between text-[9px] text-[#A8C0C7]/85">
            <span>{t('gering', 'low')}</span>
            <span>{t('kritisch', 'critical')}</span>
          </div>
        </div>

        <div className="pt-1.5 border-t border-[#F2ECE1]/8 flex items-center justify-between gap-2 text-[10px]">
          <span className="text-[#F2ECE1] font-mono tabular-nums">
            {t('Jahr', 'Year')} {year} ·{' '}
            <span className={isProjection ? 'text-[#E6AD47]' : 'text-[#34BFA6]'}>
              {isProjection ? t('Projektion', 'Projection') : t('Studienbasis', 'Study baseline')}
            </span>
          </span>
          <ModelBadge kind="modell" />
        </div>

        <div className="text-[10px] text-[#A8C0C7] leading-snug">
          <span>{t('Räumliches Muster nach:', 'Spatial pattern after:')}</span>
          <Cite ids={LAYER_CITES[layer]} />
          {layer === 'total' && (
            <span className="block text-[9.5px] text-[#E6AD47]/90 mt-0.5">
              {t('Maximal-Belastung + Mitbelastungs-Zuschlag (nie kleiner als Einzel-Ebene)', 'Max single burden + co-burden surcharge (never below any layer)')}
            </span>
          )}
        </div>

        <div className="text-[9.5px] text-[#A8C0C7]/80">
          {t('Kartendaten:', 'Map data:')}
          <Cite ids={['naturalearth']} />
        </div>
      </div>
    </div>
  );
};
