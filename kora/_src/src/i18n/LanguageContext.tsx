import React, { createContext, useContext, useEffect, useState } from 'react';

export type Language = 'de' | 'en';

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (de: string, en: string) => string;
}

declare global {
  interface Window {
    SpheriumState?: any;
    SpheriumShell?: any;
    SpheriumBridge?: any;
  }
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(() => {
    const initial = window.SpheriumState?.getLang?.();
    return initial === 'en' ? 'en' : 'de';
  });

  const setLang = (next: Language) => {
    setLangState(next);
    window.SpheriumState?.setLang?.(next, true);
  };

  useEffect(() => {
    const onLang = (e: Event) => {
      const custom = e as CustomEvent<{ lang?: Language }>;
      if (custom.detail?.lang === 'de' || custom.detail?.lang === 'en') {
        setLangState(custom.detail.lang);
      }
    };
    window.addEventListener('spherium:langchange', onLang);
    return () => window.removeEventListener('spherium:langchange', onLang);
  }, []);

  const t = (de: string, en: string) => (lang === 'de' ? de : en);

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
