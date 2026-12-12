import React from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LanguageProvider } from './i18n/LanguageContext';
import { AppLayout } from './components/layout/AppLayout';
import { AtlasHomePage } from './pages/AtlasHomePage';
import { ExpeditionAppPage } from './pages/ExpeditionAppPage';
import { EducationPage } from './pages/EducationPage';
import { LegalPage } from './pages/LegalPage';

export const App: React.FC = () => {
  return (
    <LanguageProvider>
      <HashRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<AtlasHomePage />} />
            <Route path="/app" element={<ExpeditionAppPage />} />
            <Route path="/schule" element={<EducationPage />} />
            <Route path="/impressum" element={<LegalPage mode="impressum" />} />
            <Route path="/datenschutz" element={<LegalPage mode="datenschutz" />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </HashRouter>
    </LanguageProvider>
  );
};

export default App;
