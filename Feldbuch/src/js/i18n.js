/* ============================================================================
   I18N, KATEGORIE-SVG-PLATZHALTER & ALLGEMEINE HELPER
   ============================================================================ */
const I18N = {
  de: {
    kicker: 'EXPEDITIONS-ARCHIV · KOMPLETT-EDITION · OFFLINE',
    appTitle: 'Namibia Feldbuch',
    appSub: 'Naturkundliches Feld- & Fotoarchiv — 150 Arten, Landschaften & 10 Naturräume',
    toneArc: 'Archiv', toneAna: 'Analog', toneNat: 'Natur',
    btnDarkroom: 'Dunkelkammer',
    tabCatalog: 'Feldbuch',
    tabMap: 'Karte, Klima & Bestimmung',
    tabLog: 'Reise-Logbuch',
    tabStudio: 'Foto-Labor & Export',
    searchPh: 'Suche nach Name, Taxon, Region, Merkmal...',
    regAll: 'Region: Alle (10)',
    stAll: 'Status: Alle', stSeen: 'Gesehen', stPhoto: 'Fotografiert', stOpen: 'Offen (ungestempelt)', stOwn: 'Eigene Fotos',
    catAll: 'Alle', btnEndemic: 'Endemisch', btnNightOnly: 'Nachtaktiv',
    endemicBadge: 'ENDEMIT', nightBadge: 'NACHT',
    actDay: 'Tagaktiv', actNight: 'Nachtaktiv', actBoth: 'Tag- & Nachtaktiv',
    miniMapTitle: 'NAMIBIA', filePrefix: 'namibia_feldbuch',
    legTitle: 'PHÄNOLOGIE (J–D):',
    leg3: '3 Optimal', leg2: '2 Gut', leg1: '1 Mäßig', leg0: '0 Selten/Ruhe',
    seenWord: 'GESEHEN', photoWord: 'FOTOGRAFIERT',
    btnSeen: 'Gesehen', btnPhoto: 'Foto', btnOpen: 'Akte',
    btnClose: 'Schließen', btnSave: 'Speichern', btnCancel: 'Abbrechen', btnImport: 'Importieren', btnLoadWiki: 'Wiki-Fotos laden',
    btnDelete: 'Löschen', btnEdit: 'Bearbeiten', btnGps: 'GPS',
    noResults: 'Keine Einträge passen zu den aktuellen Filtern.',
    btnResetFilters: 'Filter zurücksetzen',
    dDesc: 'Beschreibung', dDescMarks: 'Beschreibung & Merkmale', dMarks: 'Bestimmungsmerkmale',
    dTip: 'Feld- & Fototipp', dHab: 'Habitat & Status', dReg: 'Verbreitung (Regionen)',
    dPheno: '12-Monats-Phänologie (klicke einen Monat)',
    dWet: 'Regenzeit', dDry: 'Trockenzeit (Hauptsaison)',
    dOwnPhoto: 'Eigenes Foto (IndexedDB)', dUpload: 'Foto wählen', dResetPhoto: 'Archivbild',
    dDropHint: 'JPEG/PNG hier ablegen — EXIF & GPS werden automatisch ausgelesen.',
    dExif: 'Aufnahmedaten (EXIF — editierbar)',
    dGps: 'Fundort / GPS-Koordinaten', dNote: 'Persönliche Feldnotiz',
    dNotePh: 'Datum, Verhalten, Licht, Besonderheiten...',
    dToStudio: 'Im Foto-Labor öffnen',
    dZoom: 'Vollbild',
    exCam: 'Kamera', exLens: 'Objektiv', exFocal: 'Brennweite', exAper: 'Blende',
    exShut: 'Belichtung', exIso: 'ISO', exDate: 'Aufnahmedatum',
    phenoLbl: ['0 = Selten / Ruhezeit', '1 = Mäßig / Vereinzelt', '2 = Gut / Regelmäßig', '3 = Optimal / Hauptsaison'],
    phenoAxis: ['3 Peak', '2 Gut', '1 Mäßig', '0 Selten'],
    monthsS: ['J','F','M','A','M','J','J','A','S','O','N','D'],
    monthsF: ['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'],
    mapTitle: 'Handgezeichnete Übersichtskarte — 10 Naturräume Namibias',
    mapSub: 'Klicke eine Region auf der Karte oder in der Legende an, um Arten und Reisezeit anzuzeigen.',
    regBest: 'Beste Reisezeit', regSpecies: 'Einträge in dieser Region', regFilterBtn: 'Im Feldbuch filtern',
    seasonTitle: 'Jahreszeiten-Matrix & Klimadiagramm',
    s3: 'Optimal / Hauptsaison', s2: 'Gut / Übergangszeit', s1: 'Regen- & Grünzeit', s0: 'Nebensaison',
    climTitle: 'Klimadiagramm (Temperatur °C & Niederschlag mm)', stCoast: 'Swakopmund',
    hornsTitle: 'Bestimmungstafel: 8 Antilopen-Hornformen Namibias',
    hornsSub: 'Schematische Frontalansicht auf Millimeterpapier zur schnellen Feldansprache.',
    scorpTitle: 'Skorpion- & UV-365nm-Bestimmungsschlüssel',
    scorpSub: 'Faustregel für das südliche Afrika: Verhältnis von Scheren (Pedipalpen) zu Schwanz (Metasoma).',
    endemicAction: 'Endemiten zeigen',
    nightAction: 'Nachtaktive zeigen',
    uvAction: 'UV-Arten zeigen',
    uvFilterAction: 'UV-Arten im Feldbuch zeigen',
    logNew: 'Neuer Logbuch-Eintrag', logEdit: 'Logbuch-Eintrag bearbeiten',
    lblDate: 'Datum', lblRegion: 'Region', lblTitle: 'Titel / Etappe', lblCamp: 'Camp / Ort',
    lblWeather: 'Wetter / Stimmung', lblGps: 'GPS-Koordinaten', lblSightings: 'Verknüpfte Sichtungen', lblNotes: 'Feldnotizen',
    logTitlePh: 'z. B. Morgendämmerung am Okaukuejo-Wasserloch', logCampPh: 'z. B. Okaukuejo Rest Camp',
    sightPh: 'Arten filtern...', logNotesPh: 'Beobachtungen, Lichtstimmung, Ausrüstung, Route...',
    wClear: 'Klar & trocken', wHot: 'Heiß & staubig', wFog: 'Küstennebel',
    wWind: 'Windig / Sandsturm', wRain: 'Gewitter / Regen', wCold: 'Kühle Nacht / Sternenklar',
    logListTitle: 'Chronologische Einträge', logEmpty: 'Noch keine Logbuch-Einträge vorhanden. Erfasse links deinen ersten Reisetag.',
    studioTitle: 'Canvas-Export-Studio (3:2 & 16:9)',
    studioSub: 'Hochauflösende Fotokarten aus eigenen Aufnahmen oder Archivbildern erstellen.',
    stLblEntry: 'Eintrag wählen', stLblRatio: 'Format & Ausrichtung', stLblLayout: 'Layout',
    layField: 'Expeditions-Feldbuch', layContact: '35mm Kontaktabzug', layBaryta: 'Baryt-Postkarte',
    stLblTone: 'Foto-Look', stLblFile: 'Dateiformat', stLblCrop: 'Bildausschnitt (Fokus-Versatz)',
    stLblMeta: 'Metadaten einblenden',
    optStamp: 'Gummistempel', optExif: 'EXIF-Daten', optGps: 'GPS-Koordinaten',
    optNote: 'Feldnotiz', optPheno: 'Phänologie-Skala', optMap: 'Namibia-Mini-Karte',
    btnExportCard: 'Fotokarte exportieren', btnContactSheet: '3:2 Reise-Kontaktbogen',
    vaultTitle: 'Offline-Foto-Tresor (IndexedDB)',
    vaultDesc: 'Lädt Wikipedia-/Wikimedia-Vorschaubilder (EN → DE Fallback, gedrosselt) dauerhaft in den lokalen Browser-Speicher für den Offline-Einsatz.',
    btnVaultStart: 'Archivbilder herunterladen', btnStop: 'Stopp', btnVaultClear: 'Cache leeren',
    pdfTitle: 'Offline-PDF-1.4-Checkliste',
    pdfDesc: 'Reiner JS-PDF-Generator ohne Fremdbibliotheken. Erzeugt eine druckfertige A4-Artenliste mit anklickbaren PDF-Checkboxen für Gesehen & Fotografiert.',
    btnPdfAll: 'Komplette Liste (PDF)', btnPdfFiltered: 'Aktuelle Auswahl (PDF)',
    backupTitle: 'Backup & Wiederherstellung',
    backupDesc: 'Sichert alle Stempel, Feldnotizen, EXIF-Metadaten, GPS-Punkte, Logbuch-Einträge und nachimportierte Arten als JSON-Datei (ohne Bilddateien aus IndexedDB).',
    btnBackupExport: 'JSON-Backup exportieren', btnBackupImport: 'Backup importieren',
    packTitle: 'Arten-Pack Import (NAMIBIA_PACK_V4)',
    packDesc: 'Importiert weitere Arten-Pakete oder originale Schritt-2-Kerneinträge im Format NAMIBIA_PACK_V4. Bestehende IDs werden aktualisiert, neue ergänzt.',
    btnPackFile: '+ Arten-Pack (.json)', btnPackPaste: 'JSON einfügen',
    packModalTitle: 'NAMIBIA_PACK_V4 JSON einfügen',
    ownBadge: 'EIGENES FOTO',
    gpsUnavailable: 'Browser-GPS nicht verfügbar.',
    gpsError: 'GPS-Position konnte nicht ermittelt werden.',
    gpsOk: 'GPS-Koordinaten übernommen.',
    photoSaved: 'Eigenes Foto in IndexedDB gespeichert.',
    photoReset: 'Auf Archivbild zurückgesetzt.',
    noOwnPhotos: 'Noch keine eigenen Fotos hochgeladen — Kontaktbogen braucht mindestens 1 eigenes Foto.',
  },
  en: {
    kicker: 'EXPEDITION ARCHIVE · COMPLETE EDITION · OFFLINE',
    appTitle: 'Namibia Fieldbook',
    appSub: 'Natural History Field & Photo Archive — 150 Species, Landmarks & 10 Biomes',
    toneArc: 'Archival', toneAna: 'Analog', toneNat: 'Natural',
    btnDarkroom: 'Darkroom',
    tabCatalog: 'Fieldbook',
    tabMap: 'Map, Climate & ID',
    tabLog: 'Trip Logbook',
    tabStudio: 'Photo Lab & Export',
    searchPh: 'Search by name, taxon, region, field mark...',
    regAll: 'Region: All (10)',
    stAll: 'Status: All', stSeen: 'Seen', stPhoto: 'Photographed', stOpen: 'Open (unstamped)', stOwn: 'Own Photos',
    catAll: 'All', btnEndemic: 'Endemic', btnNightOnly: 'Nocturnal',
    endemicBadge: 'ENDEMIC', nightBadge: 'NIGHT',
    actDay: 'Diurnal', actNight: 'Nocturnal', actBoth: 'Diurnal & nocturnal',
    miniMapTitle: 'NAMIBIA', filePrefix: 'namibia_feldbuch',
    legTitle: 'PHENOLOGY (J–D):',
    leg3: '3 Optimal', leg2: '2 Good', leg1: '1 Moderate', leg0: '0 Rare/Dormant',
    seenWord: 'SEEN', photoWord: 'PHOTOGRAPHED',
    btnSeen: 'Seen', btnPhoto: 'Photo', btnOpen: 'Dossier',
    btnClose: 'Close', btnSave: 'Save', btnCancel: 'Cancel', btnImport: 'Import', btnLoadWiki: 'Load Wiki photos',
    btnDelete: 'Delete', btnEdit: 'Edit', btnGps: 'GPS',
    noResults: 'No entries match the current filters.',
    btnResetFilters: 'Reset filters',
    dDesc: 'Description', dDescMarks: 'Description & Field Marks', dMarks: 'Diagnostic Field Marks',
    dTip: 'Field & Photo Tip', dHab: 'Habitat & Status', dReg: 'Distribution (Regions)',
    dPheno: '12-Month Phenology (click a month)',
    dWet: 'Wet season', dDry: 'Dry season (peak)',
    dOwnPhoto: 'Custom Photo (IndexedDB)', dUpload: 'Choose photo', dResetPhoto: 'Archive image',
    dDropHint: 'Drop JPEG/PNG here — EXIF & GPS metadata are extracted automatically.',
    dExif: 'Capture Metadata (EXIF — editable)',
    dGps: 'Location / GPS Coordinates', dNote: 'Personal Field Note',
    dNotePh: 'Date, behavior, light, observations...',
    dToStudio: 'Open in Photo Lab',
    dZoom: 'Fullscreen',
    exCam: 'Camera', exLens: 'Lens', exFocal: 'Focal length', exAper: 'Aperture',
    exShut: 'Shutter', exIso: 'ISO', exDate: 'Date taken',
    phenoLbl: ['0 = Rare / Dormant', '1 = Moderate / Occasional', '2 = Good / Regular', '3 = Optimal / Peak'],
    phenoAxis: ['3 Peak', '2 Good', '1 Mod.', '0 Rare'],
    monthsS: ['J','F','M','A','M','J','J','A','S','O','N','D'],
    monthsF: ['January','February','March','April','May','June','July','August','September','October','November','December'],
    mapTitle: 'Hand-Drawn Overview Map — 10 Natural Regions of Namibia',
    mapSub: 'Click a region on the map or legend to inspect species and best travel season.',
    regBest: 'Best season', regSpecies: 'Entries in this region', regFilterBtn: 'Filter in Fieldbook',
    seasonTitle: 'Seasonal Matrix & Climate Chart',
    s3: 'Optimal / Peak season', s2: 'Good / Shoulder', s1: 'Rain & green season', s0: 'Off-season',
    climTitle: 'Climate Chart (Temperature °C & Rainfall mm)', stCoast: 'Swakopmund',
    hornsTitle: 'ID Plate: 8 Antelope Horn Shapes of Namibia',
    hornsSub: 'Schematic frontal silhouettes on graph paper for rapid field identification.',
    scorpTitle: 'Scorpion & UV-365nm Identification Key',
    scorpSub: 'Rule of thumb in southern Africa: ratio of pincers (pedipalps) to tail (metasoma).',
    endemicAction: 'Show endemics',
    nightAction: 'Show nocturnal',
    uvAction: 'Show UV species',
    uvFilterAction: 'Show UV species in Fieldbook',
    logNew: 'New Logbook Entry', logEdit: 'Edit Logbook Entry',
    lblDate: 'Date', lblRegion: 'Region', lblTitle: 'Title / Stage', lblCamp: 'Camp / Location',
    lblWeather: 'Weather / Mood', lblGps: 'GPS Coordinates', lblSightings: 'Linked Sightings', lblNotes: 'Field Notes',
    logTitlePh: 'e.g. Dawn at Okaukuejo waterhole', logCampPh: 'e.g. Okaukuejo Rest Camp',
    sightPh: 'Filter species...', logNotesPh: 'Observations, light, gear, route...',
    wClear: 'Clear & dry', wHot: 'Hot & dusty', wFog: 'Coastal fog',
    wWind: 'Windy / dust storm', wRain: 'Thunderstorm / rain', wCold: 'Crisp night / starry',
    logListTitle: 'Chronological Entries', logEmpty: 'No logbook entries yet. Record your first expedition day on the left.',
    studioTitle: 'Canvas Export Studio (3:2 & 16:9)',
    studioSub: 'Create high-resolution photo cards from your own captures or archive images.',
    stLblEntry: 'Select entry', stLblRatio: 'Aspect & orientation', stLblLayout: 'Layout',
    layField: 'Expedition Fieldbook', layContact: '35mm Contact Print', layBaryta: 'Baryta Postcard',
    stLblTone: 'Photo look', stLblFile: 'File format', stLblCrop: 'Crop framing (focus offset)',
    stLblMeta: 'Include metadata',
    optStamp: 'Rubber stamps', optExif: 'EXIF data', optGps: 'GPS coordinates',
    optNote: 'Field note', optPheno: 'Phenology strip', optMap: 'Namibia mini-map',
    btnExportCard: 'Export photo card', btnContactSheet: '3:2 Trip Contact Sheet',
    vaultTitle: 'Offline Photo Vault (IndexedDB)',
    vaultDesc: 'Downloads Wikipedia/Wikimedia preview images (EN → DE fallback, throttled) into persistent local browser storage for offline field use.',
    btnVaultStart: 'Download archive images', btnStop: 'Stop', btnVaultClear: 'Clear cache',
    pdfTitle: 'Offline PDF 1.4 Checklist',
    pdfDesc: 'Pure JS PDF generator with zero dependencies. Creates a printable A4 checklist with clickable PDF checkboxes for Seen & Photographed.',
    btnPdfAll: 'Complete list (PDF)', btnPdfFiltered: 'Current filter (PDF)',
    backupTitle: 'Backup & Restore',
    backupDesc: 'Exports all stamps, field notes, EXIF edits, GPS points, logbook entries, and imported species as JSON (excluding IndexedDB image blobs).',
    btnBackupExport: 'Export JSON backup', btnBackupImport: 'Import backup',
    packTitle: 'Species Pack Import (NAMIBIA_PACK_V4)',
    packDesc: 'Imports additional species packs or original Step-2 core entries in NAMIBIA_PACK_V4 format. Matching IDs update; new IDs append.',
    btnPackFile: '+ Species pack (.json)', btnPackPaste: 'Paste JSON',
    packModalTitle: 'Paste NAMIBIA_PACK_V4 JSON',
    ownBadge: 'OWN PHOTO',
    gpsUnavailable: 'Browser geolocation unavailable.',
    gpsError: 'Could not obtain GPS coordinates.',
    gpsOk: 'GPS coordinates captured.',
    photoSaved: 'Custom photo saved to IndexedDB.',
    photoReset: 'Reset to archive image.',
    noOwnPhotos: 'No custom photos uploaded yet — contact sheet requires at least 1 custom photo.',
  }
};

const PLACEHOLDER_SVG = {
  mammals: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M18 46 V34 C18 26 24 23 32 23 H42 C47 23 50 26 50 32 V46 M24 46 V36 M44 46 V36"/><path d="M18 29 L12 24 L10 15 M15 26 L18 14 M12 24 L9 28"/><path d="M50 29 C53 31 54 36 53 40"/></svg>`,
  marine: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M8 38 C16 26 30 22 44 27 C49 29 53 26 56 22 C54 29 52 33 56 38 C50 35 45 36 40 39 C29 44 17 44 8 38 Z"/><path d="M29 24 L34 15 L36 25"/><path d="M6 48 Q16 44 26 48 T46 48 T58 48" stroke-dasharray="3 2"/></svg>`,
  birds: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M10 38 C20 26 34 22 48 24 L56 22 L50 28 C44 38 30 44 16 44 L10 38 Z"/><path d="M26 29 C22 18 15 12 10 10 C19 13 28 19 34 25"/><path d="M26 43 L24 52 M31 42 L33 52"/></svg>`,
  reptiles: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M10 42 C18 42 22 24 32 24 C42 24 42 40 50 40 C54 40 56 36 54 32"/><path d="M10 42 L6 40 M10 42 L6 44"/><circle cx="13" cy="40" r="1" fill="currentColor"/><path d="M26 28 L29 25 M32 24 L35 28 M39 30 L42 34"/></svg>`,
  invertebrates: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="32" cy="38" rx="9" ry="12"/><circle cx="32" cy="22" r="5.5"/><path d="M26 21 L13 13 L8 18 M25 25 L10 26 L6 33 M25 30 L12 39 L9 48 M38 21 L51 13 L56 18 M39 25 L54 26 L58 33 M39 30 L52 39 L55 48"/></svg>`,
  flora: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M32 54 L32 24 M32 35 L20 22 M32 31 L44 19 M20 22 L14 14 M20 22 L24 12 M44 19 L40 10 M44 19 L52 13"/><path d="M16 54 L48 54" stroke-dasharray="3 2"/></svg>`,
  geology: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 48 L22 22 L34 36 L44 18 L58 48 Z"/><path d="M22 22 L28 48 M44 18 L48 48" opacity="0.45"/><path d="M6 54 Q22 49 38 54 T58 52" stroke-dasharray="3 2"/></svg>`
};

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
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
  document.querySelectorAll('[data-i18n]').forEach(el => {
    el.textContent = t(el.getAttribute('data-i18n'));
  });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => {
    el.setAttribute('placeholder', t(el.getAttribute('data-i18n-ph')));
  });
}

function formatBytes(bytes) {
  if (!bytes) return '0 KB';
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
