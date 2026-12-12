import React from 'react';
import { Link } from 'react-router-dom';
import {
  WifiOff,
  ShieldCheck,
  Tablet,
  BookOpen,
  FileText,
  Compass,
  CheckCircle2,
  ArrowUpRight,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export const EducationPage: React.FC = () => {
  const { t } = useLanguage();

  const pillars = [
    {
      icon: WifiOff,
      title: t('100 % Offline-Unterrichtsmodus', '100% Offline Classroom Mode'),
      desc: t(
        'Funktioniert vollständig ohne WLAN oder Internetverbindung – ideal für Schul-iPads, Exkursionen und Klassenzimmer mit eingeschränkter Netzabdeckung.',
        'Operates completely without Wi-Fi or cellular access—ideal for school iPads, field trips, and classrooms with restricted connectivity.'
      ),
      accent: '#34BFA6',
    },
    {
      icon: ShieldCheck,
      title: t('DSGVO-sicher · Null Tracking', 'GDPR-Safe · Zero Tracking'),
      desc: t(
        'Keine Schülerkonten, keine Cloud-Profile, keine Werbung, keine externen Analyse-Skripte. Alle Daten bleiben lokal auf dem Gerät.',
        'No student accounts, no cloud profiles, zero ads, and no third-party analytics. All progress stays strictly local on the device.'
      ),
      accent: '#E6AD47',
    },
    {
      icon: Tablet,
      title: t('iPad-Klassen & MDM-tauglich', 'iPad Classroom & MDM Ready'),
      desc: t(
        'Über Apple School Manager (Volumenlizenzen) zentral ausrollbar. Kurze 15-Minuten-Missions-Blöcke passen nahtlos in eine 45-Minuten-Stunde.',
        'Centrally deployable via Apple School Manager (volume licensing). Focused 15-minute mission blocks fit smoothly into 45-minute lessons.'
      ),
      accent: '#34BFA6',
    },
  ];

  const modules = [
    {
      grade: t('Sekundarstufe I · Kl. 6–8', 'Middle School · Grades 6–8'),
      subject: t('Biologie & Naturwissenschaften', 'Biology & Life Sciences'),
      title: t('Nahrungsnetze & Bioakkumulation im Meer', 'Marine Food Webs & Bioaccumulation'),
      points: [
        t('Wie Mikroplastik über Zooplankton bis zu Walen und Menschen wandert', 'How microplastics travel from zooplankton to whales and humans'),
        t('Verhedderungs- und Verwechslungsgefahren für Meeresschildkröten & Seevögel', 'Entanglement and ingestion hazards for sea turtles and seabirds'),
        t('Vergleich gesunder und gebleichter Korallenriffe im interaktiven Atlas', 'Comparing healthy vs. bleached reefs inside the interactive atlas'),
      ],
    },
    {
      grade: t('Sekundarstufe I & II · Kl. 8–12', 'Middle & High School · Grades 8–12'),
      subject: t('Geografie & Erdkunde', 'Geography & Earth Systems'),
      title: t('Globale Meeresströmungen, Gyres & Altlasten', 'Ocean Currents, Gyres & Legacy Sites'),
      points: [
        t('Warum sich Müll in den fünf subtropischen Wirbeln sammelt', 'Why marine debris concentrates inside the five subtropical gyres'),
        t('Thermohaline Zirkulation und Plastik-Transport bis in die Arktis', 'Thermohaline drift carrying microplastics all the way to the Arctic'),
        t('Handlungsszenarien 2025–2050: Kreislaufwirtschaft vs. End-of-Pipe-Bergung', '2025–2050 scenarios: circular economy vs. end-of-pipe extraction'),
      ],
    },
  ];

  const handouts = [
    {
      title: t('Arbeitsblatt 01 · Die 5 großen Müllwirbel (PDF-Platzhalter)', 'Worksheet 01 · The 5 Great Garbage Patches (PDF Placeholder)'),
      meta: t('Geografie · Kl. 7–10 · 2 Seiten', 'Geography · Grades 7–10 · 2 pages'),
    },
    {
      title: t('Arbeitsblatt 02 · Nahrungskette & Mikroplastik (PDF-Platzhalter)', 'Worksheet 02 · Food Chain & Microplastics (PDF Placeholder)'),
      meta: t('Biologie · Kl. 6–9 · 2 Seiten', 'Biology · Grades 6–9 · 2 pages'),
    },
    {
      title: t('Handreichung für Lehrkräfte · iPad-Einsatz im Offline-Modus', 'Teacher Guide · Running iPad Sessions Offline'),
      meta: t('Didaktik-Leitfaden · 45 & 90 Min. Entwürfe', 'Didactic Guide · 45 & 90 min lesson plans'),
    },
  ];

  return (
    <div className="ocean-editorial-bg min-h-screen py-10 sm:py-16 px-4 sm:px-6">
      <div className="max-w-[1280px] mx-auto space-y-12">
        {/* Hero Header */}
        <div className="bento-card p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <p className="text-[11px] font-semibold tracking-[0.26em] uppercase text-[#E6AD47]">
              — {t('SCHULE & LEHRKRÄFTE · BILDUNG', 'SCHOOLS & EDUCATORS · EDUCATION')} —
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#F2ECE1] leading-[1.12]">
              {t(
                'Meeresforschung für den Biologie- und Geografie-Unterricht – 100 % offline & datensparsam.',
                'Marine science for Biology and Geography classrooms—100% offline & privacy-first.'
              )}
            </h1>
            <p className="text-sm sm:text-base text-[#A8C0C7] leading-relaxed max-w-2xl">
              {t(
                'Sowohl dieser interaktive Belastungs-Atlas als auch die iPad-App Expedition Kora wurden gezielt für einen ruhigen, ablenkungsfreien Unterricht entwickelt – ohne Anmeldepflicht, ohne Tracker und mit klaren naturwissenschaftlichen Daten.',
                'Both this interactive pollution atlas and the Expedition Kora iPad app are crafted for calm, distraction-free lessons—without logins, trackers, or ads.'
              )}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#34BFA6] text-[#0B2A36] text-xs font-bold hover:bg-[#41D1B7] transition-colors"
              >
                <Compass className="w-4 h-4" />
                <span>{t('Atlas im Unterricht öffnen', 'Open Atlas for Class')}</span>
              </Link>
              <Link
                to="/app"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1A4B5C]/75 border border-[#F2ECE1]/12 text-[#F2ECE1] text-xs font-semibold hover:border-[#34BFA6]/50 transition-colors"
              >
                <span>{t('Expedition Kora iPad-App', 'Expedition Kora iPad App')}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-4 flex justify-center">
            <div className="w-full max-w-[260px] h-56 rounded-2xl bg-[#0B2A36]/85 border border-[#F2ECE1]/10 flex flex-col items-center justify-center p-4">
              <img
                src="./assets/models/SolarTrashInterceptor.usdz.png"
                alt="Unterrichtsmodell"
                className="h-36 w-auto object-contain drop-shadow-[0_14px_20px_rgba(0,0,0,0.6)]"
              />
              <span className="mt-2 font-mono text-[10px] text-[#34BFA6] uppercase tracking-wider">
                {t('OFFLINE KLASSENMODUS', 'OFFLINE CLASSROOM MODE')}
              </span>
            </div>
          </div>
        </div>

        {/* 3 Core Classroom Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div key={pillar.title} className="bento-card p-6 space-y-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center border"
                  style={{
                    backgroundColor: `${pillar.accent}18`,
                    borderColor: `${pillar.accent}35`,
                    color: pillar.accent,
                  }}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-bold text-[#F2ECE1]">{pillar.title}</h2>
                <p className="text-xs sm:text-sm text-[#A8C0C7] leading-relaxed">{pillar.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Didactic Modules (Biology & Geography) */}
        <div className="space-y-5">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.24em] uppercase text-[#34BFA6]">
              — {t('DIDAKTISCHE SCHWERPUNKTE', 'CURRICULUM FOCUS AREAS')} —
            </p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-[#F2ECE1]">
              {t('Direkt anschlussfähig an Biologie- & Geografie-Lehrpläne', 'Aligned with Biology & Geography curricula')}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {modules.map((mod) => (
              <div key={mod.title} className="bento-card p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[10.5px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#34BFA6]/16 text-[#34BFA6]">
                    {mod.subject}
                  </span>
                  <span className="text-xs text-[#A8C0C7]">{mod.grade}</span>
                </div>

                <h3 className="text-xl font-bold text-[#F2ECE1]">{mod.title}</h3>

                <ul className="space-y-2.5">
                  {mod.points.map((pt, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#A8C0C7]">
                      <CheckCircle2 className="w-4 h-4 text-[#34BFA6] shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Teacher Materials Placeholder Bento */}
        <div className="bento-card p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#E6AD47]/16 border border-[#E6AD47]/35 text-[#E6AD47] flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-[#F2ECE1]">
                  {t('Materialien für Lehrkräfte (Vorbereitet)', 'Educator Materials (Prepared)')}
                </h2>
                <p className="text-xs text-[#A8C0C7]">
                  {t(
                    'Strukturierte Platzhalter für kostenfreie Arbeitsblätter und Unterrichtsentwürfe.',
                    'Structured placeholders for free printable worksheets and lesson plans.'
                  )}
                </p>
              </div>
            </div>
            <span className="font-mono text-[10.5px] px-3 py-1 rounded-full bg-[#0B2A36] border border-[#F2ECE1]/10 text-[#A8C0C7]">
              CC BY-NC-SA · OPEN EDUCATION
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {handouts.map((doc) => (
              <div
                key={doc.title}
                className="bento-subtile p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex items-start gap-2.5">
                  <FileText className="w-4 h-4 text-[#34BFA6] shrink-0 mt-0.5" />
                  <p className="text-sm font-semibold text-[#F2ECE1] leading-snug">{doc.title}</p>
                </div>
                <div className="flex items-center justify-between text-[11px] text-[#A8C0C7] pt-2 border-t border-[#F2ECE1]/8">
                  <span>{doc.meta}</span>
                  <span className="font-mono text-[#E6AD47]">{t('Entwurf', 'Draft')}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
