import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X, Compass, Smartphone, GraduationCap, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

export const AppLayout: React.FC = () => {
  const { lang, setLang, t } = useLanguage();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Scroll cleanly to hash anchor or top on route/hash change
  useEffect(() => {
    setMobileOpen(false);
    if (location.hash) {
      const targetId = location.hash.slice(1);
      const timer = window.setTimeout(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
      }, 350);
      return () => window.clearTimeout(timer);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [location.pathname, location.hash]);

  const navItems = [
    {
      to: '/',
      label: t('Belastungs-Atlas', 'Pollution Atlas'),
      icon: Compass,
    },
    {
      to: '/app',
      label: t('Expedition Kora App', 'Expedition Kora App'),
      icon: Smartphone,
    },
    {
      to: '/schule',
      label: t('Schule & Lehrkräfte', 'Schools & Teachers'),
      icon: GraduationCap,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#0B2A36] text-[#F2ECE1]">
      {/* Secondary Kora Navigation tucked cleanly beneath SPHERIUM Topbar */}
      <header className="relative z-40 px-3 sm:px-6 pt-[104px] pb-2 pointer-events-none">
        <div className="max-w-[920px] mx-auto pointer-events-auto">
          <div className="bento-card-deep !rounded-full px-3.5 sm:px-4 h-11 flex items-center justify-between gap-3">
            {/* Left Brand */}
            <Link
              to="/"
              className="flex items-center gap-2.5 group shrink-0 focus:outline-none"
            >
              <img
                src="./assets/app-icon.png"
                alt="Expedition Kora"
                className="w-8 h-8 rounded-[9px] ring-1 ring-[#F2ECE1]/15 shadow-sm transition-transform duration-300 group-hover:scale-105"
              />
              <div className="flex flex-col leading-none">
                <span className="text-[11px] sm:text-xs font-bold tracking-[0.18em] text-[#F2ECE1] uppercase">
                  EXPEDITION KORA <span className="text-[#34BFA6]">·</span> ATLAS
                </span>
                <span className="text-[10px] text-[#A8C0C7] tracking-wider hidden sm:inline mt-0.5">
                  {t('Ozean-Forschungsplattform', 'Ocean Research Platform')}
                </span>
              </div>
            </Link>

            {/* Center Pill Navigation with layoutId highlight */}
            <nav
              aria-label="Hauptnavigation"
              className="hidden md:flex items-center gap-1 p-1 rounded-full bg-[#071E27]/75 border border-[#F2ECE1]/8"
            >
              {navItems.map((item) => {
                const isActive =
                  item.to === '/'
                    ? location.pathname === '/'
                    : location.pathname.startsWith(item.to);
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={`relative px-4 py-1.5 rounded-full text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                      isActive
                        ? 'text-[#0B2A36]'
                        : 'text-[#A8C0C7] hover:text-[#F2ECE1]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="top-nav-active-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-full bg-[#34BFA6] shadow-[0_0_20px_rgba(52,191,166,0.35)]"
                      />
                    )}
                    <Icon className="w-3.5 h-3.5 relative z-10" strokeWidth={2.2} />
                    <span className="relative z-10">{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>

            {/* Right: Language Toggle & Mobile Menu Trigger */}
            <div className="flex items-center gap-2 shrink-0">
              <div
                role="group"
                aria-label={t('Sprache wählen', 'Select language')}
                className="flex items-center p-0.5 rounded-full bg-[#071E27]/80 border border-[#F2ECE1]/10 text-[11px] font-semibold"
              >
                <button
                  type="button"
                  onClick={() => setLang('de')}
                  className={`relative px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                    lang === 'de' ? 'text-[#0B2A36]' : 'text-[#A8C0C7] hover:text-[#F2ECE1]'
                  }`}
                >
                  {lang === 'de' && (
                    <motion.span
                      layoutId="lang-toggle-pill"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[#F2ECE1]"
                    />
                  )}
                  <span className="relative z-10">DE</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`relative px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                    lang === 'en' ? 'text-[#0B2A36]' : 'text-[#A8C0C7] hover:text-[#F2ECE1]'
                  }`}
                >
                  {lang === 'en' && (
                    <motion.span
                      layoutId="lang-toggle-pill"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[#F2ECE1]"
                    />
                  )}
                  <span className="relative z-10">EN</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-label={t('Menü öffnen', 'Toggle menu')}
                className="md:hidden w-9 h-9 rounded-full bg-[#1A4B5C]/70 border border-[#F2ECE1]/10 flex items-center justify-center text-[#F2ECE1] hover:bg-[#1A4B5C] transition-colors cursor-pointer"
              >
                {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Mobile Drawer */}
          <AnimatePresence>
            {mobileOpen && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="md:hidden mt-2 bento-card-deep p-3 flex flex-col gap-1.5"
              >
                {navItems.map((item) => {
                  const isActive =
                    item.to === '/'
                      ? location.pathname === '/'
                      : location.pathname.startsWith(item.to);
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-colors ${
                        isActive
                          ? 'bg-[#34BFA6] text-[#0B2A36]'
                          : 'text-[#F2ECE1] hover:bg-[#1A4B5C]/60'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
                <div className="mt-1 pt-2 border-t border-[#F2ECE1]/10 flex items-center justify-between px-3 text-xs text-[#A8C0C7]">
                  <Link to="/impressum" className="hover:text-[#F2ECE1]">
                    {t('Impressum', 'Imprint')}
                  </Link>
                  <Link to="/datenschutz" className="hover:text-[#F2ECE1]">
                    {t('Datenschutz', 'Privacy')}
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Main Content with Soft Page Transitions */}
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Calm Global Footer */}
      <footer className="mt-20 border-t border-[#F2ECE1]/10 bg-[#08202A]/85">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <img
                src="./assets/app-icon.png"
                alt="Expedition Kora"
                className="w-9 h-9 rounded-[10px] ring-1 ring-[#F2ECE1]/12"
              />
              <div>
                <p className="text-xs font-bold tracking-[0.18em] text-[#F2ECE1] uppercase">
                  PROJECT KORA · OCEAN POLLUTION ATLAS
                </p>
                <p className="text-xs text-[#A8C0C7] mt-0.5">
                  {t(
                    'Wissenschaftlich fundierte Bildungs- & Datenplattform begleitend zu Expedition Kora.',
                    'Science-grounded educational & data platform accompanying Expedition Kora.'
                  )}
                </p>
              </div>
            </div>

            <nav
              aria-label="Footer-Navigation"
              className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[#A8C0C7]"
            >
              <Link to="/" className="hover:text-[#34BFA6] transition-colors">
                {t('Atlas', 'Atlas')}
              </Link>
              <span className="text-[#1A4B5C]">·</span>
              <Link to="/#quellen" className="hover:text-[#34BFA6] transition-colors">
                {t('Quellen', 'Sources')}
              </Link>
              <span className="text-[#1A4B5C]">·</span>
              <Link to="/app" className="hover:text-[#34BFA6] transition-colors">
                {t('App', 'App')}
              </Link>
              <span className="text-[#1A4B5C]">·</span>
              <Link to="/schule" className="hover:text-[#34BFA6] transition-colors">
                {t('Schule', 'Schools')}
              </Link>
              <span className="text-[#1A4B5C]">·</span>
              <Link to="/impressum" className="hover:text-[#34BFA6] transition-colors">
                {t('Impressum', 'Imprint')}
              </Link>
              <span className="text-[#1A4B5C]">·</span>
              <Link to="/datenschutz" className="hover:text-[#34BFA6] transition-colors">
                {t('Datenschutz', 'Privacy')}
              </Link>
            </nav>
          </div>

          <div className="mt-7 pt-5 border-t border-[#F2ECE1]/6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px] text-[#A8C0C7]/80">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-3.5 h-3.5 text-[#34BFA6]" />
              <span>
                {t(
                  'DSGVO-konform · Lokale Schriften · Keine Cookies · Kein Tracking',
                  'GDPR compliant · Local fonts · Zero cookies · No tracking'
                )}
              </span>
            </div>
            <p className="font-mono text-[10px] tracking-wider uppercase text-[#A8C0C7]/65">
              © {new Date().getFullYear()} PROJECT KORA · EXPEDITION ATLAS
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};
