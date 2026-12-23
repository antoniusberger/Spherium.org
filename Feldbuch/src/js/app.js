/* ============================================================================
   APP-INITIALISIERUNG & GLOBALE EVENTS (EINHEITLICH FÜR ALLE 3 FELDBÜCHER)
   ============================================================================ */

function switchTab(tabId) {
  state.activeTab = tabId;
  document.querySelectorAll('.folder-tab').forEach(btn => {
    const on = btn.getAttribute('data-tab') === tabId;
    btn.classList.toggle('active', on);
    btn.setAttribute('aria-selected', String(on));
  });
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.toggle('active', p.id === `panel-${tabId}`));
  if (tabId === 'map') renderMapTab();
  else if (tabId === 'logbook') renderLogbook();
  else if (tabId === 'studio') { renderStudioControls(); renderStudioPreview(); }
}

function applyThemeAndTone() {
  document.documentElement.setAttribute('data-theme', state.theme);
  document.documentElement.setAttribute('data-photo-tone', state.photoTone);
  const nb = document.getElementById('nightBtn');
  if (nb) { nb.classList.toggle('active', state.theme === 'night'); nb.setAttribute('aria-pressed', String(state.theme === 'night')); }
  document.querySelectorAll('[data-tone]').forEach(b => b.classList.toggle('active', b.getAttribute('data-tone') === state.photoTone));
  document.querySelectorAll('[data-lang]').forEach(b => b.classList.toggle('active', b.getAttribute('data-lang') === state.lang));
}

function refreshAllViews() {
  applyThemeAndTone();
  applyStaticI18n();
  renderCatalog();
  if (state.openDossierId) renderDossier(state.openDossierId);
  if (state.activeTab === 'map') renderMapTab();
  renderLogbook();
  if (state.activeTab === 'studio') { renderStudioControls(); renderStudioPreview(); }
  updateVaultStats();
}

function bindGlobalEvents() {
  document.querySelectorAll('.folder-tab').forEach(btn => btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab'))));
  document.querySelectorAll('[data-tone]').forEach(btn => btn.addEventListener('click', () => {
    state.photoTone = btn.getAttribute('data-tone'); saved.photoTone = state.photoTone; saveState(); applyThemeAndTone();
  }));
  document.getElementById('nightBtn')?.addEventListener('click', () => {
    state.theme = state.theme === 'night' ? 'day' : 'night'; saved.theme = state.theme; saveState(); applyThemeAndTone();
  });
  document.querySelectorAll('[data-lang]').forEach(btn => btn.addEventListener('click', () => {
    state.lang = btn.getAttribute('data-lang'); saved.lang = state.lang; saveState(); refreshAllViews();
  }));

  document.getElementById('searchInput')?.addEventListener('input', ev => { state.search = ev.target.value; renderCatalog(); });
  document.getElementById('regionSelect')?.addEventListener('change', ev => { state.regionFilter = ev.target.value; renderCatalog(); });
  document.getElementById('statusSelect')?.addEventListener('change', ev => { state.statusFilter = ev.target.value; renderCatalog(); });

  const bindToggle = (btnId, prop) => {
    document.getElementById(btnId)?.addEventListener('click', ev => {
      state[prop] = !state[prop];
      ev.currentTarget.classList.toggle('active', state[prop]);
      ev.currentTarget.setAttribute('aria-pressed', String(state[prop]));
      renderCatalog();
    });
  };
  bindToggle('endemicFilterBtn', 'endemicOnly');
  bindToggle('nightFilterBtn', 'nightOnly');
  bindToggle('uvFilterBtn', 'uvOnly');

  document.getElementById('closeDrawerBtn')?.addEventListener('click', closeDossier);
  document.getElementById('dossierBackdrop')?.addEventListener('click', ev => { if (ev.target.id === 'dossierBackdrop') closeDossier(); });
  document.getElementById('lbCloseBtn')?.addEventListener('click', closeLightbox);
  document.getElementById('lightbox')?.addEventListener('click', ev => { if (ev.target.id === 'lightbox') closeLightbox(); });
  document.addEventListener('keydown', ev => {
    if (ev.key === 'Escape') {
      if (document.getElementById('lightbox')?.classList.contains('open')) closeLightbox();
      else if (document.getElementById('packModal')?.classList.contains('open')) document.getElementById('packModal').classList.remove('open');
      else if (state.openDossierId) closeDossier();
    }
  });

  document.querySelectorAll('#climateStationGroup [data-station]').forEach(btn => btn.addEventListener('click', () => {
    state.climateStation = btn.getAttribute('data-station');
    document.querySelectorAll('#climateStationGroup [data-station]').forEach(b => b.classList.toggle('active', b === btn));
    renderClimateChart();
  }));

  document.getElementById('vaultStartBtn')?.addEventListener('click', startVaultDownload);
  document.getElementById('quickWikiBtn')?.addEventListener('click', () => { switchTab('studio'); startVaultDownload(); });
  document.getElementById('vaultStopBtn')?.addEventListener('click', stopVaultDownload);
  document.getElementById('vaultClearBtn')?.addEventListener('click', clearVaultCache);

  document.getElementById('pdfAllBtn')?.addEventListener('click', () => {
    triggerDownload(generateChecklistPdf(ENTRIES, state.lang === 'de' ? 'Komplett' : 'Complete'), `${t('filePrefix')}_komplett_${todayIso()}.pdf`);
    showToast(state.lang === 'de' ? 'PDF-Checkliste erstellt.' : 'PDF checklist generated.');
  });
  document.getElementById('pdfFilteredBtn')?.addEventListener('click', () => {
    const l = getFilteredEntries();
    triggerDownload(generateChecklistPdf(l, state.lang === 'de' ? 'Auswahl' : 'Filtered'), `${t('filePrefix')}_auswahl_${todayIso()}.pdf`);
    showToast(state.lang === 'de' ? `PDF-Checkliste (${l.length}) erstellt.` : `PDF checklist (${l.length}) generated.`);
  });

  document.getElementById('backupExportBtn')?.addEventListener('click', exportBackupJson);
  document.getElementById('backupImportInput')?.addEventListener('change', async ev => {
    const f = ev.target.files?.[0]; if (!f) return;
    try { importBackupJsonText(await f.text()); } catch { showToast(state.lang === 'de' ? 'Ungültige Datei.' : 'Invalid file.'); }
    ev.target.value = '';
  });
  document.getElementById('packImportInput')?.addEventListener('change', async ev => {
    const f = ev.target.files?.[0]; if (!f) return;
    try { importPackV4Text(await f.text()); } catch { showToast(state.lang === 'de' ? 'Ungültiges JSON.' : 'Invalid JSON.'); }
    ev.target.value = '';
  });
  document.getElementById('packPasteBtn')?.addEventListener('click', () => {
    document.getElementById('packPasteArea').value = '';
    document.getElementById('packModal').classList.add('open');
  });
  document.getElementById('packModalCancel')?.addEventListener('click', () => document.getElementById('packModal').classList.remove('open'));
  document.getElementById('packModalApply')?.addEventListener('click', () => {
    try { importPackV4Text(document.getElementById('packPasteArea').value); document.getElementById('packModal').classList.remove('open'); }
    catch { showToast(state.lang === 'de' ? 'Ungültiges JSON.' : 'Invalid JSON.'); }
  });

  bindLogbookEvents();
  bindStudioEvents();
}

async function initApp() {
  bindGlobalEvents();
  await hydrateMediaFromDb();
  refreshAllViews();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initApp);
else initApp();
