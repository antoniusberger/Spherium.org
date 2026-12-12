import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { getSource, sourceNumber } from '../../data/sources';
import { useLanguage } from '../../i18n/LanguageContext';

interface CiteProps {
  ids: string[];
  className?: string;
}

export const Cite: React.FC<CiteProps> = ({ ids, className = '' }) => {
  const navigate = useNavigate();
  const [openId, setOpenId] = useState<string | null>(null);
  const closeTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (closeTimer.current) window.clearTimeout(closeTimer.current);
    };
  }, []);

  const validItems = ids
    .map((id) => {
      const src = getSource(id);
      const num = sourceNumber(id);
      if (!src || num === 0) {
        console.warn(`[Cite] Unknown source id: "${id}"`);
        return null;
      }
      return { id, src, num };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  if (validItems.length === 0) return null;

  const scheduleClose = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpenId(null), 140);
  };

  const cancelClose = () => {
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  const handleClick = (id: string) => {
    const target = document.getElementById(`quelle-${id}`);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      target.classList.remove('source-flash');
      void target.offsetWidth;
      target.classList.add('source-flash');
      window.setTimeout(() => {
        target.classList.remove('source-flash');
      }, 1650);
    } else {
      navigate('/#quellen');
    }
    setOpenId(null);
  };

  return (
    <span className={`inline-flex items-baseline gap-0.5 align-super ml-0.5 ${className}`}>
      {validItems.map(({ id, src, num }) => {
        const isOpen = openId === id;
        return (
          <span
            key={id}
            className="relative inline-block"
            onMouseEnter={() => {
              cancelClose();
              setOpenId(id);
            }}
            onMouseLeave={scheduleClose}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleClick(id);
              }}
              onFocus={() => {
                cancelClose();
                setOpenId(id);
              }}
              onBlur={scheduleClose}
              aria-label={`${src.authors} (${src.year}): ${src.title}`}
              className="px-1 py-[1px] rounded font-mono text-[9.5px] leading-none bg-[#1A4B5C]/70 text-[#A8C0C7] hover:text-[#34BFA6] hover:bg-[#1A4B5C] transition-colors cursor-pointer"
            >
              [{num}]
            </button>

            {isOpen && (
              <span
                role="tooltip"
                onMouseEnter={cancelClose}
                onMouseLeave={scheduleClose}
                className="bento-card-deep block absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 w-[264px] max-w-[280px] p-3 z-50 text-left shadow-2xl pointer-events-auto whitespace-normal"
              >
                <span className="block text-[10.5px] font-semibold text-[#34BFA6] leading-tight">
                  [{num}] {src.authors} ({src.year})
                </span>
                <span className="block mt-1 text-[11px] italic text-[#F2ECE1] line-clamp-2 leading-snug">
                  {src.title}
                </span>
                <span className="block mt-1 text-[10px] text-[#A8C0C7] leading-snug">
                  {src.venue}
                </span>
                {src.doi && (
                  <a
                    href={`https://doi.org/${src.doi}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-mono text-[#34BFA6] hover:underline"
                  >
                    <span>DOI</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                )}
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
};

interface ModelBadgeProps {
  kind: 'modell' | 'studie';
  className?: string;
}

export const ModelBadge: React.FC<ModelBadgeProps> = ({ kind, className = '' }) => {
  const { t } = useLanguage();
  const isModel = kind === 'modell';
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9.5px] font-mono font-semibold uppercase tracking-wider border ${
        isModel
          ? 'text-[#E6AD47] border-[#E6AD47]/45 bg-[#E6AD47]/10'
          : 'text-[#34BFA6] border-[#34BFA6]/45 bg-[#34BFA6]/10'
      } ${className}`}
    >
      {isModel ? t('Modell', 'Model') : t('Studie', 'Study')}
    </span>
  );
};
