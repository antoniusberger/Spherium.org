import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, FileText, ArrowLeft } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

interface LegalPageProps {
  mode: 'impressum' | 'datenschutz';
}

export const LegalPage: React.FC<LegalPageProps> = ({ mode }) => {
  const { t } = useLanguage();
  const isImpressum = mode === 'impressum';

  return (
    <div className="ocean-editorial-bg min-h-screen py-12 sm:py-20 px-4 sm:px-6">
      <article className="max-w-3xl mx-auto">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#A8C0C7] hover:text-[#34BFA6] transition-colors mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{t('Zurück zum Belastungs-Atlas', 'Back to Pollution Atlas')}</span>
        </Link>

        <div className="bento-card p-6 sm:p-10 space-y-8">
          <header className="border-b border-[#F2ECE1]/10 pb-6">
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.24em] uppercase text-[#34BFA6]">
              {isImpressum ? <FileText className="w-3.5 h-3.5" /> : <ShieldCheck className="w-3.5 h-3.5" />}
              <span>{isImpressum ? t('RECHTLICHES', 'LEGAL NOTICE') : t('DATENSCHUTZ · DSGVO', 'PRIVACY · GDPR')}</span>
            </div>
            <h1 className="mt-2.5 text-3xl sm:text-4xl font-extrabold text-[#F2ECE1]">
              {isImpressum ? t('Impressum', 'Imprint') : t('Datenschutzerklärung', 'Privacy Policy')}
            </h1>
            <p className="mt-2 text-xs text-[#A8C0C7]">
              {t(
                'Strukturierte Vorlage mit klar gekennzeichneten Platzhaltern – bitte vor Veröffentlichung mit den finalen Anbieterangaben ausfüllen.',
                'Structured template with clearly marked placeholders—please replace with final publisher details before launch.'
              )}
            </p>
          </header>

          {isImpressum ? (
            <div className="space-y-6 text-sm text-[#A8C0C7] leading-relaxed">
              <section className="space-y-2">
                <h2 className="text-base font-bold text-[#F2ECE1]">
                  {t('Angaben gemäß § 5 DDG / TMG', 'Information pursuant to § 5 DDG')}
                </h2>
                <div className="bento-subtile p-4 font-mono text-xs text-[#F2ECE1]/90 space-y-1">
                  <p>[Vor- und Nachname / Projekt- oder Firmenname · Project Kora]</p>
                  <p>[Straße und Hausnummer]</p>
                  <p>[PLZ und Ort, Deutschland]</p>
                </div>
              </section>

              <section className="space-y-2">
                <h2 className="text-base font-bold text-[#F2ECE1]">{t('Kontakt', 'Contact')}</h2>
                <p>
                  {t('E-Mail:', 'Email:')} <span className="font-mono text-[#F2ECE1]">[kontakt@project-kora.de]</span>
                </p>
                <p>
                  {t('Telefon (optional):', 'Phone (optional):')} <span className="font-mono text-[#F2ECE1]">[+49 (0) ...]</span>
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-base font-bold text-[#F2ECE1]">
                  {t('Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV', 'Responsible for content')}
                </h2>
                <p>[Vor- und Nachname, Anschrift wie oben]</p>
              </section>

              <section className="space-y-2">
                <h2 className="text-base font-bold text-[#F2ECE1]">
                  {t('Wissenschaftliche Daten & Quellenhinweis', 'Scientific Data & Attribution')}
                </h2>
                <p>
                  {t(
                    'Die im Ocean Pollution Atlas dargestellten Kennzahlen, Mengenschätzungen und Projektionen dienen der naturwissenschaftlichen Bildung und Veranschaulichung globaler Zusammenhänge. Sie orientieren sich an veröffentlichten Schätzungen internationaler Meeresforschungs-Institutionen (u. a. UNEP, IUCN, Pew Charitable Trusts, AWI).',
                    'Figures, volume estimates, and projections shown in the Ocean Pollution Atlas serve educational visualization of global marine pollution dynamics, drawing on published ranges from international marine research institutions (including UNEP, IUCN, Pew Charitable Trusts, and AWI).'
                  )}
                </p>
              </section>
            </div>
          ) : (
            <div className="space-y-6 text-sm text-[#A8C0C7] leading-relaxed">
              <div className="p-4 rounded-2xl bg-[#34BFA6]/12 border border-[#34BFA6]/30 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-[#34BFA6] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-[#F2ECE1]">
                    {t('Kurzfassung: Kein Tracking, keine Cookies, lokale Schriften', 'Summary: No tracking, no cookies, local fonts')}
                  </p>
                  <p className="text-xs text-[#A8C0C7] mt-1">
                    {t(
                      'Diese Web-Plattform wurde nach dem Prinzip „Privacy by Design“ umgesetzt. Alle Schriftarten (@fontsource), Grafiken und 3D-Assets werden lokal ausgeliefert – es erfolgen keine Aufrufe externer CDNs (z. B. Google Fonts) und keine Reichweitenmessung.',
                      'This web platform is built with Privacy by Design. All fonts (@fontsource), graphics, and 3D assets are self-hosted—no external CDNs (such as Google Fonts) and no analytics trackers are loaded.'
                    )}
                  </p>
                </div>
              </div>

              <section className="space-y-2">
                <h2 className="text-base font-bold text-[#F2ECE1]">
                  1. {t('Verantwortliche Stelle', 'Data Controller')}
                </h2>
                <p>
                  [Vor- und Nachname / Organisation, Anschrift, E-Mail: kontakt@project-kora.de]
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-base font-bold text-[#F2ECE1]">
                  2. {t('Hosting & Server-Logfiles', 'Hosting & Server Logs')}
                </h2>
                <p>
                  {t(
                    'Beim Aufruf dieser statischen Website verarbeitet der Hosting-Anbieter [Name des EU-Hosters einfügen] technisch notwendige Verbindungsdaten (z. B. gekürzte IP-Adresse, Zeitpunkt, angeforderte Datei) ausschließlich zur sicheren Auslieferung gemäß Art. 6 Abs. 1 lit. f DSGVO.',
                    'When accessing this static website, the hosting provider [Insert EU hosting provider] processes technically necessary connection logs solely to deliver the site securely under Art. 6(1)(f) GDPR.'
                  )}
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-base font-bold text-[#F2ECE1]">
                  3. {t('Cookies, Local Storage & Externe Dienste', 'Cookies, Local Storage & Third Parties')}
                </h2>
                <p>
                  {t(
                    'Es werden weder Marketing- noch Analyse-Cookies gesetzt. Sämtliche Karten, Simulationen, Diagramme und Schriftarten laufen vollständig lokal im Browser ohne externe API-Aufrufe.',
                    'Neither marketing nor analytics cookies are set. All maps, simulations, charts, and fonts run entirely locally in your browser without external API calls.'
                  )}
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-base font-bold text-[#F2ECE1]">
                  4. {t('Betroffenenrechte', 'Your Rights')}
                </h2>
                <p>
                  {t(
                    'Sie haben jederzeit das Recht auf Auskunft, Berichtigung, Löschung oder Einschränkung der Verarbeitung etwaiger personenbezogener Daten (z. B. bei freiwilliger Kontaktaufnahme per E-Mail) sowie ein Beschwerderecht bei der zuständigen Datenschutz-Aufsichtsbehörde.',
                    'You have the right to request access, rectification, erasure, or restriction of processing of any personal data (e.g., if you contact us voluntarily via email), as well as the right to lodge a complaint with a supervisory authority.'
                  )}
                </p>
              </section>
            </div>
          )}

          <div className="pt-4 border-t border-[#F2ECE1]/10 flex items-center justify-between text-xs text-[#A8C0C7]">
            <Link
              to={isImpressum ? '/datenschutz' : '/impressum'}
              className="text-[#34BFA6] hover:underline font-semibold"
            >
              {isImpressum ? t('Zur Datenschutzerklärung →', 'Go to Privacy Policy →') : t('Zum Impressum →', 'Go to Imprint →')}
            </Link>
            <span className="font-mono text-[10px]">STAND · 2026</span>
          </div>
        </div>
      </article>
    </div>
  );
};
