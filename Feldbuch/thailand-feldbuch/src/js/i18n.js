/* ============================================================================
   I18N (DE/EN), 7 INSEKTEN-/KLEINTIER-SVG-PLATZHALTER & HELPER (THAILAND)
   ============================================================================ */
const I18N = {
  de: {
    kicker: 'ENTOMOLOGIE & KLEINTIER-ARCHIV · SÜDOSTASIEN · OFFLINE',
    appTitle: 'Thailand Feldbuch',
    appSub: 'Insekten, Motten, Spinnen, Schlangen & Kleintiere — 160 Arten & 8 Naturräume',
    toneArc: 'Archiv', toneAna: 'Analog', toneNat: 'Natur',
    btnDarkroom: 'Dunkelkammer',
    tabCatalog: 'Feldbuch',
    tabMap: 'Karte, Klima & Bestimmung',
    tabLog: 'Reise-Logbuch',
    tabStudio: 'Foto-Labor & Export',
    searchPh: 'Suche nach Name, Taxon, Park, Merkmal...',
    regAll: 'Region: Alle (8)',
    stAll: 'Status: Alle', stSeen: 'Gesehen', stPhoto: 'Fotografiert', stOpen: 'Offen (ungestempelt)', stOwn: 'Eigene Fotos',
    btnNightOnly: 'Nachtaktiv', btnLoadWiki: 'Wiki-Fotos laden',
    catAll: 'Alle', btnEndemic: 'Endemisch', endemicBadge: 'ENDEMIT',
    miniMapTitle: 'THAILAND', filePrefix: 'thailand_feldbuch',
    legTitle: 'AKTIVITÄT (J–D):',
    leg3: '3 Peak', leg2: '2 Regelmäßig', leg1: '1 Vereinzelt', leg0: '0 Selten/Ruhe',
    seenWord: 'GESEHEN', photoWord: 'FOTOGRAFIERT',
    btnSeen: 'Gesehen', btnPhoto: 'Foto', btnOpen: 'Akte',
    btnClose: 'Schließen', btnSave: 'Speichern', btnCancel: 'Abbrechen', btnImport: 'Importieren',
    btnDelete: 'Löschen', btnEdit: 'Bearbeiten', btnGps: 'GPS',
    noResults: 'Keine Einträge passen zu den aktuellen Filtern.',
    btnResetFilters: 'Filter zurücksetzen',
    dDesc: 'Beschreibung', dDescMarks: 'Beschreibung & Merkmale', dMarks: 'Bestimmungsmerkmale',
    dTip: 'Makro- & Fototipp', dHab: 'Habitat, Größe & Status', dReg: 'Verbreitung (Regionen)',
    dPheno: '12-Monats-Aktivität (klicke einen Monat)',
    dDry: 'Trocken / Heiß', dWet: 'SW-Monsun (Hauptzeit)', dCool: 'Kühl / NO-Monsun',
    dUpload: 'Foto wählen', dResetPhoto: 'Archivbild',
    dDropHint: 'JPEG/PNG hier ablegen — EXIF & GPS werden automatisch ausgelesen.',
    dExif: 'Aufnahmedaten (EXIF — editierbar)',
    dGps: 'Fundort / GPS-Koordinaten', dNote: 'Persönliche Feldnotiz',
    dNotePh: 'Mikrohabitat, Pflanze, Uhrzeit, Makro-Setup...',
    dToStudio: 'Im Foto-Labor öffnen', dZoom: 'Vollbild',
    exCam: 'Kamera', exLens: 'Objektiv', exFocal: 'Brennweite', exAper: 'Blende',
    exShut: 'Belichtung', exIso: 'ISO', exDate: 'Aufnahmedatum',
    phenoLbl: ['0 = Selten / Ruhezeit', '1 = Vereinzelt', '2 = Regelmäßig / Gut', '3 = Peak / Hauptaktivität'],
    phenoAxis: ['3 Peak', '2 Gut', '1 Mod.', '0 Selten'],
    monthsS: ['J','F','M','A','M','J','J','A','S','O','N','D'],
    monthsF: ['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'],
    mapTitle: 'Übersichtskarte — 8 Naturräume Thailands',
    mapSub: 'Klicke eine Region auf der Karte oder in der Legende an, um Arten und beste Insekten-Saison anzuzeigen.',
    regBest: 'Beste Saison', regSpecies: 'Einträge in dieser Region', regFilterBtn: 'Im Feldbuch filtern',
    seasonTitle: 'Monsun- & Aktivitäts-Matrix',
    s3: 'Peak / Insekten-Saison', s2: 'Gut / Übergang', s1: 'Trockenzeit (ruhiger)', s0: 'Nebensaison',
    climTitle: 'Klimadiagramm (Temperatur °C & Niederschlag mm)',
    ordersTitle: 'Bestimmungstafel: 6 Hauptgruppen der Gliederfüßer',
    ordersSub: 'Schnelle Ansprache im Feld anhand von Beinzahl, Flügelbau und Fühlern.',
    safetyTitle: 'Nachtwanderung-, Gift- & UV-365nm-Schlüssel',
    safetySub: 'Wichtige Sicherheitsregeln für tropische Night-Walks, Leuchtturm und Makrofotografie.',
    endemicAction: 'Endemiten zeigen',
    nightAction: 'Nachtaktive zeigen',
    uvAction: 'UV-Arten zeigen',
    uvFilterAction: 'UV- & Leucht-Arten zeigen',
    nightFilterAction: 'Alle Nachtaktiven zeigen',
    logNew: 'Neuer Logbuch-Eintrag', logEdit: 'Logbuch-Eintrag bearbeiten',
    lblDate: 'Datum', lblRegion: 'Region', lblTitle: 'Titel / Exkursion', lblCamp: 'Park / Lodge / Ort',
    lblWeather: 'Wetter / Stimmung', lblGps: 'GPS-Koordinaten', lblSightings: 'Verknüpfte Sichtungen', lblNotes: 'Feldnotizen',
    logTitlePh: 'z. B. Night-Walk im Khao Sok nach Platzregen', logCampPh: 'z. B. Ban Krang Camp / Khao Sok',
    sightPh: 'Arten filtern...', logNotesPh: 'Mikrohabitat, UV-Funde, Luftfeuchte, Makro-Setup...',
    wHumid: 'Schwül & windstill (ideal)', wRain: 'Monsun / nach Starkregen', wClear: 'Sonnig & heiß',
    wMist: 'Nebelwald / kühl', wNight: 'Dunkle Nacht (Neumond)',
    logListTitle: 'Chronologische Einträge', logEmpty: 'Noch keine Logbuch-Einträge vorhanden. Erfasse links deine erste Exkursion.',
    studioTitle: 'Canvas-Export-Studio (3:2 & 16:9)',
    studioSub: 'Hochauflösende Fotokarten aus eigenen Makroaufnahmen oder Archivbildern erstellen.',
    stLblEntry: 'Eintrag wählen', stLblRatio: 'Format & Ausrichtung', stLblLayout: 'Layout',
    layField: 'Expeditions-Feldbuch', layContact: '35mm Kontaktabzug', layBaryta: 'Baryt-Postkarte',
    stLblTone: 'Foto-Look', stLblFile: 'Dateiformat', stLblCrop: 'Bildausschnitt (Fokus-Versatz)',
    stLblMeta: 'Metadaten einblenden',
    optStamp: 'Gummistempel', optExif: 'EXIF-Daten', optGps: 'GPS-Koordinaten',
    optNote: 'Feldnotiz', optPheno: 'Phänologie-Skala', optMap: 'Thailand-Mini-Karte',
    btnExportCard: 'Fotokarte exportieren', btnContactSheet: '3:2 Reise-Kontaktbogen',
    vaultTitle: 'Offline-Foto-Tresor (IndexedDB)',
    vaultDesc: 'Lädt Wikipedia-/Wikimedia-Vorschaubilder (EN → DE Fallback, gedrosselt) dauerhaft in den lokalen Browser-Speicher für den Offline-Einsatz.',
    btnVaultStart: 'Archivbilder herunterladen', btnStop: 'Stopp', btnVaultClear: 'Cache leeren',
    pdfTitle: 'Offline-PDF-1.4-Checkliste',
    pdfDesc: 'Reiner JS-PDF-Generator ohne Fremdbibliotheken. Erzeugt eine druckfertige A4-Artenliste mit anklickbaren PDF-Checkboxen für Gesehen & Fotografiert.',
    btnPdfAll: 'Komplette Liste (PDF)', btnPdfFiltered: 'Aktuelle Auswahl (PDF)',
    backupTitle: 'Backup & Wiederherstellung',
    backupDesc: 'Sichert alle Stempel, Feldnotizen, EXIF-Metadaten, GPS-Punkte, Logbuch-Einträge und nachimportierte Arten als JSON-Datei.',
    btnBackupExport: 'JSON-Backup exportieren', btnBackupImport: 'Backup importieren',
    packTitle: 'Arten-Pack Import (JSON)',
    packDesc: 'Importiert weitere Arten-Pakete im Format THAILAND_PACK_V1. Bestehende IDs werden aktualisiert, neue ergänzt.',
    btnPackFile: '+ Arten-Pack (.json)', btnPackPaste: 'JSON einfügen',
    packModalTitle: 'THAILAND_PACK_V1 JSON einfügen',
    ownBadge: 'EIGENES FOTO', nightBadge: 'NACHT',
    actDay: 'Tagaktiv', actNight: 'Nachtaktiv', actBoth: 'Tag- & Nachtaktiv',
    gpsUnavailable: 'Browser-GPS nicht verfügbar.',
    gpsError: 'GPS-Position konnte nicht ermittelt werden.',
    gpsOk: 'GPS-Koordinaten übernommen.',
    photoSaved: 'Eigenes Foto in IndexedDB gespeichert.',
    photoReset: 'Auf Archivbild zurückgesetzt.',
    noOwnPhotos: 'Noch keine eigenen Fotos hochgeladen — Kontaktbogen braucht mindestens 1 eigenes Foto.',
  },
  en: {
    kicker: 'ENTOMOLOGY & SMALL FAUNA ARCHIVE · SOUTHEAST ASIA · OFFLINE',
    appTitle: 'Thailand Fieldbook',
    appSub: 'Insects, Moths, Spiders, Snakes & Small Fauna — 160 Species & 8 Regions',
    toneArc: 'Archival', toneAna: 'Analog', toneNat: 'Natural',
    btnDarkroom: 'Darkroom',
    tabCatalog: 'Fieldbook',
    tabMap: 'Map, Climate & ID',
    tabLog: 'Trip Logbook',
    tabStudio: 'Photo Lab & Export',
    searchPh: 'Search name, taxon, park, field mark...',
    regAll: 'Region: All (8)',
    stAll: 'Status: All', stSeen: 'Seen', stPhoto: 'Photographed', stOpen: 'Open (unstamped)', stOwn: 'Own Photos',
    btnNightOnly: 'Nocturnal', btnLoadWiki: 'Load Wiki photos',
    catAll: 'All', btnEndemic: 'Endemic', endemicBadge: 'ENDEMIC',
    miniMapTitle: 'THAILAND', filePrefix: 'thailand_feldbuch',
    legTitle: 'ACTIVITY (J–D):',
    leg3: '3 Peak', leg2: '2 Regular', leg1: '1 Occasional', leg0: '0 Rare/Dormant',
    seenWord: 'SEEN', photoWord: 'PHOTOGRAPHED',
    btnSeen: 'Seen', btnPhoto: 'Photo', btnOpen: 'Dossier',
    btnClose: 'Close', btnSave: 'Save', btnCancel: 'Cancel', btnImport: 'Import',
    btnDelete: 'Delete', btnEdit: 'Edit', btnGps: 'GPS',
    noResults: 'No entries match the current filters.',
    btnResetFilters: 'Reset filters',
    dDesc: 'Description', dDescMarks: 'Description & Marks', dMarks: 'Diagnostic Field Marks',
    dTip: 'Macro & Photo Tip', dHab: 'Habitat, Size & Status', dReg: 'Distribution (Regions)',
    dPheno: '12-Month Activity (click a month)',
    dDry: 'Dry / Hot', dWet: 'SW Monsoon (Peak)', dCool: 'Cool / NE Monsoon',
    dUpload: 'Choose photo', dResetPhoto: 'Archive image',
    dDropHint: 'Drop JPEG/PNG here — EXIF & GPS metadata are extracted automatically.',
    dExif: 'Capture Metadata (EXIF — editable)',
    dGps: 'Location / GPS Coordinates', dNote: 'Personal Field Note',
    dNotePh: 'Microhabitat, host plant, time, macro rig...',
    dToStudio: 'Open in Photo Lab', dZoom: 'Fullscreen',
    exCam: 'Camera', exLens: 'Lens', exFocal: 'Focal length', exAper: 'Aperture',
    exShut: 'Shutter', exIso: 'ISO', exDate: 'Date taken',
    phenoLbl: ['0 = Rare / Dormant', '1 = Occasional', '2 = Regular / Good', '3 = Peak Activity'],
    phenoAxis: ['3 Peak', '2 Good', '1 Mod.', '0 Rare'],
    monthsS: ['J','F','M','A','M','J','J','A','S','O','N','D'],
    monthsF: ['January','February','March','April','May','June','July','August','September','October','November','December'],
    mapTitle: 'Overview Map — 8 Natural Regions of Thailand',
    mapSub: 'Click a region on the map or legend to view species and peak insect season.',
    regBest: 'Best season', regSpecies: 'Entries in this region', regFilterBtn: 'Filter in Fieldbook',
    seasonTitle: 'Monsoon & Activity Matrix',
    s3: 'Peak / Insect season', s2: 'Good / Shoulder', s1: 'Dry season (quieter)', s0: 'Off-season',
    climTitle: 'Climate Chart (Temperature °C & Rainfall mm)',
    ordersTitle: 'ID Plate: 6 Major Arthropod Groups',
    ordersSub: 'Rapid field recognition by leg count, wing structure, and antennae.',
    safetyTitle: 'Night-Walk, Venom & UV-365nm Key',
    safetySub: 'Essential safety guide for tropical night walks, light trapping, and macro photography.',
    endemicAction: 'Show endemics',
    nightAction: 'Show nocturnal',
    uvAction: 'Show UV species',
    uvFilterAction: 'Show UV & light species',
    nightFilterAction: 'Show all nocturnal',
    logNew: 'New Logbook Entry', logEdit: 'Edit Logbook Entry',
    lblDate: 'Date', lblRegion: 'Region', lblTitle: 'Title / Excursion', lblCamp: 'Park / Lodge / Site',
    lblWeather: 'Weather / Mood', lblGps: 'GPS Coordinates', lblSightings: 'Linked Sightings', lblNotes: 'Field Notes',
    logTitlePh: 'e.g. Night walk in Khao Sok after downpour', logCampPh: 'e.g. Ban Krang Camp / Khao Sok',
    sightPh: 'Filter species...', logNotesPh: 'Microhabitat, UV finds, humidity, macro setup...',
    wHumid: 'Humid & still (ideal)', wRain: 'Monsoon / post-rain', wClear: 'Sunny & hot',
    wMist: 'Cloud forest / cool', wNight: 'Dark night (new moon)',
    logListTitle: 'Chronological Entries', logEmpty: 'No logbook entries yet. Record your first excursion on the left.',
    studioTitle: 'Canvas Export Studio (3:2 & 16:9)',
    studioSub: 'Create high-resolution photo cards from your own macro shots or archive images.',
    stLblEntry: 'Select entry', stLblRatio: 'Aspect & orientation', stLblLayout: 'Layout',
    layField: 'Expedition Fieldbook', layContact: '35mm Contact Print', layBaryta: 'Baryta Postcard',
    stLblTone: 'Photo look', stLblFile: 'File format', stLblCrop: 'Crop framing (focus offset)',
    stLblMeta: 'Include metadata',
    optStamp: 'Rubber stamps', optExif: 'EXIF data', optGps: 'GPS coordinates',
    optNote: 'Field note', optPheno: 'Phenology strip', optMap: 'Thailand mini-map',
    btnExportCard: 'Export photo card', btnContactSheet: '3:2 Trip Contact Sheet',
    vaultTitle: 'Offline Photo Vault (IndexedDB)',
    vaultDesc: 'Downloads Wikipedia/Wikimedia preview images (EN → DE fallback, throttled) into persistent local browser storage for offline use.',
    btnVaultStart: 'Download archive images', btnStop: 'Stop', btnVaultClear: 'Clear cache',
    pdfTitle: 'Offline PDF 1.4 Checklist',
    pdfDesc: 'Pure JS PDF generator with zero dependencies. Creates a printable A4 checklist with clickable PDF checkboxes for Seen & Photographed.',
    btnPdfAll: 'Complete list (PDF)', btnPdfFiltered: 'Current filter (PDF)',
    backupTitle: 'Backup & Restore',
    backupDesc: 'Exports all stamps, field notes, EXIF edits, GPS points, logbook entries, and imported species as JSON.',
    btnBackupExport: 'Export JSON backup', btnBackupImport: 'Import backup',
    packTitle: 'Species Pack Import (JSON)',
    packDesc: 'Imports additional species packs in THAILAND_PACK_V1 format. Matching IDs update; new IDs append.',
    btnPackFile: '+ Species pack (.json)', btnPackPaste: 'Paste JSON',
    packModalTitle: 'Paste THAILAND_PACK_V1 JSON',
    ownBadge: 'OWN PHOTO', nightBadge: 'NIGHT',
    actDay: 'Diurnal', actNight: 'Nocturnal', actBoth: 'Diurnal & nocturnal',
    gpsUnavailable: 'Browser geolocation unavailable.',
    gpsError: 'Could not obtain GPS coordinates.',
    gpsOk: 'GPS coordinates captured.',
    photoSaved: 'Custom photo saved to IndexedDB.',
    photoReset: 'Reset to archive image.',
    noOwnPhotos: 'No custom photos uploaded yet — contact sheet requires at least 1 custom photo.',
  }
};

const PLACEHOLDER_SVG = {
  butterflies: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M32 20 V48"/><path d="M32 26 C22 10 8 14 10 28 C12 36 22 36 32 32 C42 36 52 36 54 28 C56 14 42 10 32 26 Z"/><path d="M32 34 C22 38 14 48 20 53 C25 56 30 48 32 42 C34 48 39 56 44 53 C50 48 42 38 32 34 Z"/><path d="M30 20 L26 12 M34 20 L38 12"/></svg>`,
  beetles: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="32" cy="39" rx="12" ry="15"/><line x1="32" y1="24" x2="32" y2="54"/><path d="M24 27 C24 20 40 20 40 27"/><path d="M29 21 C24 14 26 8 28 8 M35 21 C40 14 38 8 36 8"/><path d="M21 31 L11 26 M20 39 L9 40 M22 47 L13 54 M43 31 L53 26 M44 39 L55 40 M42 47 L51 54"/></svg>`,
  mantises: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M32 14 L32 38 L24 54"/><polygon points="32,10 27,16 37,16"/><path d="M32 22 L19 18 L15 29 L22 25 M32 22 L45 18 L49 29 L42 25"/><path d="M30 38 L14 44 L11 54 M32 38 L48 44 L51 54 M28 11 L22 4 M36 11 L42 4"/></svg>`,
  odonata: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="32" cy="14" r="3.5"/><path d="M32 18 V56"/><path d="M32 22 C18 16 6 18 6 23 C6 27 18 27 32 25 C46 27 58 27 58 23 C58 18 46 16 32 22 Z"/><path d="M32 27 C20 28 10 32 12 36 C14 39 24 35 32 31 C40 35 50 39 52 36 C54 32 44 28 32 27 Z"/></svg>`,
  hymenoptera: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="32" cy="17" r="4.5"/><ellipse cx="32" cy="27" rx="5.5" ry="6"/><ellipse cx="32" cy="43" rx="7" ry="10"/><path d="M26 40 H38 M25.5 45 H38.5"/><path d="M27 25 C14 14 10 24 22 30 M37 25 C50 14 54 24 42 30"/><path d="M29 13 L25 8 M35 13 L39 8"/></svg>`,
  arachnids: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="32" cy="40" rx="8.5" ry="11"/><circle cx="32" cy="25" r="5"/><path d="M27 22 L15 11 L10 16 M27 25 L11 22 L7 29 M27 28 L10 34 L7 43 M27 31 L14 45 L12 54 M37 22 L49 11 L54 16 M37 25 L53 22 L57 29 M37 28 L54 34 L57 43 M37 31 L50 45 L52 54"/></svg>`,
  snakes: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10 42 C18 42 22 22 32 22 C42 22 42 40 50 40 C55 40 57 35 54 31"/><path d="M10 42 L5 39 M10 42 L5 45"/><circle cx="13.5" cy="39.5" r="1.2" fill="currentColor"/><path d="M25 27 L29 24 M32 22 L35 27 M39 29 L42 34" opacity="0.55"/></svg>`,
  smallfauna: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="32" cy="36" rx="12" ry="11"/><circle cx="25" cy="25" r="3"/><circle cx="39" cy="25" r="3"/><path d="M21 36 L11 32 L9 38 M43 36 L53 32 L55 38 M22 44 L12 49 L16 54 M42 44 L52 49 L48 54"/></svg>`
};

function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function t(key) {
  const dict = I18N[state.lang] || I18N.de;
  return dict[key] !== undefined ? dict[key] : key;
}
function getEntryName(e) { return state.lang === 'en' ? e.nameEn : e.nameDe; }
function getCatLabel(catId) {
  const c = CATEGORIES.find(x => x.id === catId);
  return c ? (state.lang === 'en' ? c.labelEn : c.labelDe) : catId;
}
function getCatShort(catId) {
  const c = CATEGORIES.find(x => x.id === catId);
  return c ? (state.lang === 'en' ? c.shortEn : c.shortDe) : catId;
}
function getRegionShort(regId) {
  const r = REGIONS.find(x => x.id === regId);
  return r ? (state.lang === 'en' ? r.shortEn : r.shortDe) : regId;
}
function getRegionName(regId) {
  const r = REGIONS.find(x => x.id === regId);
  return r ? (state.lang === 'en' ? r.nameEn : r.nameDe) : regId;
}
function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function formatStampDate(iso) {
  if (!iso) return '';
  const p = iso.split('-');
  if (p.length !== 3) return iso;
  return state.lang === 'de' ? `${p[2]}.${p[1]}.${p[0]}` : iso;
}
function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.classList.remove('show'), 2800);
}
function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
function applyStaticI18n() {
  document.documentElement.lang = state.lang;
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.getAttribute('data-i18n')); });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => { el.setAttribute('placeholder', t(el.getAttribute('data-i18n-ph'))); });
}
function formatBytes(bytes) {
  if (!bytes) return '0 KB';
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
