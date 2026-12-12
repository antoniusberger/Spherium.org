import React from 'react';
import { BookOpen, Compass, ExternalLink, Info } from 'lucide-react';
import { SOURCES } from '../../data/sources';
import { useLanguage } from '../../i18n/LanguageContext';

export const SourcesSection: React.FC = () => {
  const { t } = useLanguage();

  const kindLabel = (kind: 'peer-reviewed' | 'report' | 'data') => {
    if (kind === 'peer-reviewed') return t('Peer-Review', 'Peer-Reviewed');
    if (kind === 'report') return t('Bericht', 'Report');
    return t('Daten', 'Data');
  };

  const kindBadgeClass = (kind: 'peer-reviewed' | 'report' | 'data') => {
    if (kind === 'peer-reviewed') {
      return 'text-[#34BFA6] border-[#34BFA6]/40 bg-[#34BFA6]/10';
    }
    if (kind === 'report') {
      return 'text-[#E6AD47] border-[#E6AD47]/40 bg-[#E6AD47]/10';
    }
    return 'text-[#A8C0C7] border-[#A8C0C7]/40 bg-[#A8C0C7]/10';
  };

  return (
    <section
      id="quellen"
      className="relative py-16 sm:py-24 px-4 sm:px-6 border-t border-[#F2ECE1]/7 bg-[#071E27]/65"
    >
      <div className="max-w-[1440px] mx-auto space-y-10">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.26em] uppercase text-[#34BFA6]">
            — {t('SEKTION 05 · METHODIK, GRENZEN & QUELLEN', 'SECTION 05 · METHODOLOGY, LIMITS & SOURCES')} —
          </p>
          <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-[#F2ECE1] leading-[1.12]">
            {t('Wissenschaftliche Grundlage & Transparenz', 'Scientific Basis & Transparency')}
          </h2>
        </div>

        {/* 3 Methodology & Limits Bento Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bento-card p-5 space-y-2.5">
            <div className="flex items-center gap-2 text-[#E6AD47]">
              <Compass className="w-4 h-4" />
              <h3 className="text-sm font-bold text-[#F2ECE1]">
                {t('Was die Karte zeigt (Modell)', 'What the map shows (Model)')}
              </h3>
            </div>
            <p className="text-xs sm:text-[13px] text-[#A8C0C7] leading-relaxed">
              {t(
                'Die Einfärbung zeigt einen relativen Belastungs-Index (0–100) aus Gauß-Kernen um dokumentierte Akkumulations-, Fischerei-, Hypoxie- und Altlastengebiete – sowie bei aktivem Land-Schalter die wichtigsten landseitigen Abfall- und Fluss-Quellregionen (Jambeck 2015, Meijer 2021, OECD 2022), skaliert über Zeitfaktoren (1950–2040) und Szenario-Hebel.',
                'The shading displays a relative burden index (0–100) computed from Gaussian kernels around documented accumulation, fishing, hypoxia, and dumping regions—plus land-based mismanaged waste and river source hotspots (Jambeck 2015, Meijer 2021, OECD 2022) when the Land switch is enabled, scaled over 1950–2040 and policy levers.'
              )}
            </p>
          </div>

          <div className="bento-card p-5 space-y-2.5">
            <div className="flex items-center gap-2 text-[#34BFA6]">
              <BookOpen className="w-4 h-4" />
              <h3 className="text-sm font-bold text-[#F2ECE1]">
                {t('Was gemessen / veröffentlicht ist', 'What is measured / published')}
              </h3>
            </div>
            <p className="text-xs sm:text-[13px] text-[#A8C0C7] leading-relaxed">
              {t(
                'Alle direkt zitierten Kennzahlen – etwa Beckenmassen, Partikelzahlen, jährliche Einträge, Verlustraten oder Erkrankungsrisiken – stammen aus begutachteten Fachartikeln und Berichten und tragen hochgestellte Zitat-Chips [n].',
                'Every directly cited metric—such as basin plastic mass, particle counts, annual inflows, gear loss rates, or disease risk—comes directly from peer-reviewed studies and institutional reports marked with citation chips [n].'
              )}
            </p>
          </div>

          <div className="bento-card p-5 space-y-2.5">
            <div className="flex items-center gap-2 text-[#E86A58]">
              <Info className="w-4 h-4" />
              <h3 className="text-sm font-bold text-[#F2ECE1]">
                {t('Methodische Grenzen', 'Methodological limits')}
              </h3>
            </div>
            <p className="text-xs sm:text-[13px] text-[#A8C0C7] leading-relaxed">
              {t(
                'Die Kugel ist kein hydrodynamisches Partikel-Strömungsmodell; Absinken, Fragmentierung und Langzeit-Akkumulation werden nicht physikalisch simuliert. Der Gesamt-Index kombiniert die stärkste Einzelbelastung mit einem Mitbelastungs-Zuschlag (nie kleiner als eine Einzelebene); regionale Hebel-Effekte sind illustrative Szenario-Annahmen. Zudem bestehen reale Datenlücken in der Südhemisphäre und in der Tiefsee.',
                'The globe is not a hydrodynamic Lagrangian drift solver; sinking, degradation, and cumulative stocks are not physically simulated. The combined index combines the maximum single burden with a co-burden surcharge (never below any single layer); regional lever reductions are illustrative scenario assumptions. Observation gaps remain in the Southern Hemisphere and deep ocean.'
              )}
            </p>
          </div>
        </div>

        {/* Full Numbered Reference List */}
        <div className="bento-card p-5 sm:p-7">
          <div className="flex items-center justify-between gap-2 pb-4 mb-5 border-b border-[#F2ECE1]/10">
            <h3 className="text-base sm:text-lg font-bold text-[#F2ECE1]">
              {t('Quellenverzeichnis', 'References')} ({SOURCES.length})
            </h3>
            <span className="text-[11px] font-mono text-[#A8C0C7]">
              {t('Klick auf [n] im Text springt direkt hierher', 'Click any [n] badge above to jump here')}
            </span>
          </div>

          <ol className="grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-3">
            {SOURCES.map((src, idx) => (
              <li
                key={src.id}
                id={`quelle-${src.id}`}
                className="p-2.5 transition-colors flex items-start gap-3 text-xs leading-relaxed"
              >
                <span className="font-mono text-[11px] font-bold text-[#34BFA6] shrink-0 w-7 pt-0.5 tabular-nums">
                  [{idx + 1}]
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-[#F2ECE1]">
                    <span className="font-semibold">{src.authors}</span> ({src.year}).{' '}
                    <span className="italic">{src.title}</span>.{' '}
                    <span className="text-[#A8C0C7]">{src.venue}.</span>
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9.5px] font-mono border ${kindBadgeClass(
                        src.kind
                      )}`}
                    >
                      {kindLabel(src.kind)}
                    </span>
                    {src.doi && (
                      <a
                        href={`https://doi.org/${src.doi}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[10.5px] text-[#34BFA6] hover:underline"
                      >
                        <span>doi:{src.doi}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    {!src.doi && src.url && (
                      <a
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[10.5px] text-[#34BFA6] hover:underline"
                      >
                        <span>{src.url}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};
