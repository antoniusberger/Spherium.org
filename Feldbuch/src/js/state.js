/* ============================================================================
   STATE, LOCALSTORAGE, SCHEMA-NORMALISIERUNG & BACKUP / NAMIBIA_PACK_V4
   ============================================================================ */
const STORAGE_KEY = 'namibia_feldbuch_komplett_v1';

const CAT_ALIASES = {
  mammals: 'mammals', mam: 'mammals', saeugetiere: 'mammals',
  marine: 'marine', mar: 'marine', meeressaeuger: 'marine',
  birds: 'birds', voegel: 'birds', ave: 'birds',
  reptiles: 'reptiles', reptilien: 'reptiles', rep: 'reptiles',
  invertebrates: 'invertebrates', inv: 'invertebrates', wirbellose: 'invertebrates',
  flora: 'flora', flo: 'flora',
  geology: 'geology', geo: 'geology', geographie: 'geology',
};

const REGION_ALIASES = {
  kaokoland: 'kaokoland', etosha: 'etosha', caprivi: 'caprivi',
  damaraland: 'damaraland', waterberg: 'waterberg', spitzkoppe: 'spitzkoppe',
  coast: 'coast', swakop: 'coast', skeleton: 'coast',
  namib: 'namib', sossusvlei: 'namib',
  kalahari: 'kalahari', fishriver: 'fishriver',
};

function defaultSaved() {
  return {
    lang: 'de',
    theme: 'day',
    photoTone: 'archival',
    stamps: {},       // { [id]: { seen?: 'YYYY-MM-DD', photo?: 'YYYY-MM-DD' } }
    notes: {},        // { [id]: string }
    gps: {},          // { [id]: string }
    exif: {},         // { [id]: { camera, lens, focal, aperture, shutter, iso, date } }
    logbook: [],      // [{ id, date, title, camp, region, weather, gps, sightings:[], notes }]
    extraEntries: {}, // { [id]: normalizedEntry } from NAMIBIA_PACK_V4 imports
  };
}

function loadSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultSaved();
    const parsed = JSON.parse(raw);
    return { ...defaultSaved(), ...parsed };
  } catch {
    return defaultSaved();
  }
}

const saved = loadSaved();

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  } catch (err) {
    showToast(state.lang === 'de' ? 'Speicher voll — bitte Backup sichern.' : 'Storage full — please export backup.');
  }
}

function decodeWikiTitle(val) {
  if (!val) return '';
  let s = String(val).trim();
  try { s = decodeURIComponent(s); } catch {}
  return s.replace(/\s+/g, '_');
}

function normalizePackEntry(raw) {
  if (!raw || !raw.id) return null;
  const cat = CAT_ALIASES[String(raw.cat || '').toLowerCase()] || 'geology';
  const regions = [];
  for (const r of (Array.isArray(raw.regions) ? raw.regions : [])) {
    const m = REGION_ALIASES[String(r).toLowerCase()];
    if (m && !regions.includes(m)) regions.push(m);
  }
  const months = Array.isArray(raw.months) && raw.months.length === 12
    ? raw.months.map(n => Math.max(0, Math.min(3, Number(n) || 0)))
    : [2,2,2,2,2,2,2,2,2,2,2,2];

  const statusRaw = String(raw.iucn ?? raw.status ?? 'LC').trim();
  let iucn = statusRaw, statusNote = raw.statusNote || '';
  if (statusRaw.includes('·') && !statusNote) {
    const [h, ...rest] = statusRaw.split('·');
    iucn = h.trim();
    statusNote = rest.join('·').trim();
  }

  return {
    id: String(raw.id).trim(),
    cat,
    nameDe: String(raw.nameDe ?? raw.de ?? raw.id).trim(),
    nameEn: String(raw.nameEn ?? raw.en ?? raw.nameDe ?? raw.de ?? raw.id).trim(),
    sci: String(raw.sci ?? '').trim(),
    wikiEn: decodeWikiTitle(raw.wikiEn ?? raw.wiki_en ?? raw.wiki),
    wikiDe: decodeWikiTitle(raw.wikiDe ?? raw.wiki_de),
    regions: regions.length ? regions : ['namib'],
    months,
    iucn,
    statusNote: String(statusNote).trim(),
    uv: Boolean(raw.uv),
    endemic: Boolean(raw.endemic),
    activity: ['day', 'night', 'both'].includes(raw.activity) ? raw.activity : 'day',
    size: String(raw.size ?? '').trim(),
    habitatDe: String(raw.habitatDe ?? raw.habitat_de ?? '').trim(),
    habitatEn: String(raw.habitatEn ?? raw.habitat_en ?? '').trim(),
    descDe: String(raw.descDe ?? raw.desc_de ?? '').trim(),
    descEn: String(raw.descEn ?? raw.desc_en ?? '').trim(),
    idMarksDe: String(raw.idMarksDe ?? raw.id_de ?? '').trim(),
    idMarksEn: String(raw.idMarksEn ?? raw.id_en ?? '').trim(),
    photoTipDe: String(raw.photoTipDe ?? raw.photo_de ?? raw.tipDe ?? '').trim(),
    photoTipEn: String(raw.photoTipEn ?? raw.photo_en ?? raw.tipEn ?? '').trim(),
    phenoNoteDe: String(raw.phenoNoteDe ?? '').trim(),
    phenoNoteEn: String(raw.phenoNoteEn ?? '').trim(),
    source: 'pack-import',
  };
}

function buildActiveEntries() {
  const map = new Map();
  for (const e of BASE_ENTRIES) map.set(e.id, e);
  for (const e of Object.values(saved.extraEntries || {})) {
    const norm = normalizePackEntry(e);
    if (norm) map.set(norm.id, norm);
  }
  const catOrder = new Map(CATEGORIES.map((c, i) => [c.id, i]));
  return [...map.values()].sort((a, b) => {
    const co = (catOrder.get(a.cat) ?? 99) - (catOrder.get(b.cat) ?? 99);
    return co !== 0 ? co : a.id.localeCompare(b.id);
  });
}

let ENTRIES = buildActiveEntries();

const state = {
  lang: saved.lang || 'de',
  theme: saved.theme || 'day',
  photoTone: saved.photoTone || 'archival',
  activeTab: 'catalog',
  search: '',
  catFilter: 'all',
  regionFilter: 'all',
  statusFilter: 'all',
  endemicOnly: false,
  nightOnly: false,
  uvOnly: false,
  selectedMapRegion: 'etosha',
  climateStation: 'windhoek',
  openDossierId: null,
  activePhenoMonth: new Date().getMonth(),
  lastStamped: null, // { id, kind }
  wikiUrls: {},      // runtime URLs from API or cached objectURLs
  userPhotoUrls: {}, // objectURLs for IndexedDB user photos
  cachedWikiIds: new Set(),
  studioEntryId: ENTRIES[0]?.id || '',
};

function getEntryById(id) {
  return ENTRIES.find(e => e.id === id) || null;
}

function getFilteredEntries() {
  const q = state.search.trim().toLowerCase();
  return ENTRIES.filter(e => {
    if (state.catFilter !== 'all' && e.cat !== state.catFilter) return false;
    if (state.endemicOnly && !e.endemic) return false;
    if (state.nightOnly && !(e.activity === 'night' || (e.activity === 'both' && e.cat !== 'geology' && e.cat !== 'flora'))) return false;
    if (state.uvOnly && !e.uv) return false;
    if (state.regionFilter !== 'all' && !e.regions.includes(state.regionFilter)) return false;
    const st = saved.stamps[e.id] || {};
    if (state.statusFilter === 'seen' && !st.seen) return false;
    if (state.statusFilter === 'photo' && !st.photo) return false;
    if (state.statusFilter === 'open' && (st.seen || st.photo)) return false;
    if (state.statusFilter === 'own' && !state.userPhotoUrls[e.id]) return false;
    if (q) {
      const hay = [
        e.id, e.nameDe, e.nameEn, e.sci, e.habitatDe, e.habitatEn,
        e.descDe, e.descEn, e.idMarksDe, e.idMarksEn, e.statusNote,
        e.regions.map(getRegionName).join(' '),
        e.regions.join(' ')
      ].join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function toggleStamp(id, kind) {
  if (!saved.stamps[id]) saved.stamps[id] = {};
  if (saved.stamps[id][kind]) {
    delete saved.stamps[id][kind];
    if (!Object.keys(saved.stamps[id]).length) delete saved.stamps[id];
    state.lastStamped = null;
  } else {
    saved.stamps[id][kind] = todayIso();
    state.lastStamped = { id, kind };
  }
  saveState();
  renderCatalog();
  if (state.openDossierId === id) renderDossier(id);
  if (state.activeTab === 'studio' && state.studioEntryId === id) renderStudioPreview();
}

function exportBackupJson() {
  const payload = {
    format: 'NAMIBIA_FELDBUCH_BACKUP_V1',
    exportedAt: new Date().toISOString(),
    data: saved,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
  triggerDownload(blob, `namibia_feldbuch_backup_${todayIso()}.json`);
  showToast(state.lang === 'de' ? 'JSON-Backup heruntergeladen.' : 'JSON backup downloaded.');
}

function importBackupJsonText(text) {
  const parsed = JSON.parse(text);
  const src = parsed.format === 'NAMIBIA_FELDBUCH_BACKUP_V1' && parsed.data ? parsed.data : parsed;
  if (!src || typeof src !== 'object') throw new Error('Invalid backup');
  saved.stamps = { ...(src.stamps || {}) };
  saved.notes = { ...(src.notes || {}) };
  saved.gps = { ...(src.gps || {}) };
  saved.exif = { ...(src.exif || {}) };
  saved.logbook = Array.isArray(src.logbook) ? src.logbook : [];
  saved.extraEntries = { ...(src.extraEntries || {}) };
  if (src.lang) saved.lang = state.lang = src.lang;
  if (src.theme) saved.theme = state.theme = src.theme;
  if (src.photoTone) saved.photoTone = state.photoTone = src.photoTone;
  saveState();
  ENTRIES = buildActiveEntries();
  refreshAllViews();
  showToast(state.lang === 'de' ? 'Backup erfolgreich wiederhergestellt.' : 'Backup restored successfully.');
}

function importPackV4Text(text) {
  const parsed = JSON.parse(text);
  const list = Array.isArray(parsed) ? parsed : (parsed.entries || []);
  if (!Array.isArray(list) || !list.length) throw new Error('No entries found');
  let added = 0, updated = 0;
  const existing = new Set(ENTRIES.map(e => e.id));
  for (const raw of list) {
    const norm = normalizePackEntry(raw);
    if (!norm) continue;
    if (existing.has(norm.id)) updated++; else added++;
    saved.extraEntries[norm.id] = norm;
  }
  saveState();
  ENTRIES = buildActiveEntries();
  refreshAllViews();
  showToast(
    state.lang === 'de'
      ? `Pack importiert: ${added} neu, ${updated} aktualisiert (Gesamt: ${ENTRIES.length}).`
      : `Pack imported: ${added} added, ${updated} updated (Total: ${ENTRIES.length}).`
  );
}
