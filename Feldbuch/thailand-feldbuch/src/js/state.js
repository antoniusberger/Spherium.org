/* ============================================================================
   STATE, LOCALSTORAGE & BACKUP / THAILAND_PACK_V1 IMPORT
   ============================================================================ */
const STORAGE_KEY = 'thailand_feldbuch_komplett_v1';

const CAT_ALIASES = {
  butterflies: 'butterflies', lep: 'butterflies', falter: 'butterflies', moths: 'butterflies',
  beetles: 'beetles', col: 'beetles', kaefer: 'beetles',
  mantises: 'mantises', man: 'mantises', phasmids: 'mantises',
  odonata: 'odonata', odo: 'odonata', bugs: 'odonata', cicadas: 'odonata',
  hymenoptera: 'hymenoptera', hym: 'hymenoptera', ants: 'hymenoptera',
  arachnids: 'arachnids', ara: 'arachnids', spiders: 'arachnids', scorpions: 'arachnids',
  snakes: 'snakes', ser: 'snakes', schlangen: 'snakes',
  smallfauna: 'smallfauna', smf: 'smallfauna', frogs: 'smallfauna', reptiles: 'smallfauna',
};

const REGION_ALIASES = {
  north: 'north', chiangmai: 'north',
  isaan: 'isaan', northeast: 'isaan',
  west: 'west', kaengkrachan: 'west',
  central: 'central', khaoyai: 'central', bangkok: 'central',
  east: 'east', kohchang: 'east',
  andaman: 'andaman', khaosok: 'andaman', krabi: 'andaman', phuket: 'andaman',
  gulf: 'gulf', samui: 'gulf', khaoluang: 'gulf',
  deepsouth: 'deepsouth', halabala: 'deepsouth', south: 'deepsouth',
};

function defaultSaved() {
  return {
    lang: 'de', theme: 'day', photoTone: 'archival',
    stamps: {}, notes: {}, gps: {}, exif: {}, logbook: [], extraEntries: {},
  };
}

function loadSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...defaultSaved(), ...JSON.parse(raw) } : defaultSaved();
  } catch { return defaultSaved(); }
}

const saved = loadSaved();
function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(saved)); }
  catch { showToast(state.lang === 'de' ? 'Speicher voll — bitte Backup sichern.' : 'Storage full.'); }
}

function decodeWikiTitle(val) {
  if (!val) return '';
  let s = String(val).trim();
  try { s = decodeURIComponent(s); } catch {}
  return s.replace(/\s+/g, '_');
}

function normalizePackEntry(raw) {
  if (!raw || !raw.id) return null;
  const cat = CAT_ALIASES[String(raw.cat || '').toLowerCase()] || 'smallfauna';
  const regions = [];
  for (const r of (Array.isArray(raw.regions) ? raw.regions : [])) {
    const m = REGION_ALIASES[String(r).toLowerCase()];
    if (m && !regions.includes(m)) regions.push(m);
  }
  const months = Array.isArray(raw.months) && raw.months.length === 12
    ? raw.months.map(n => Math.max(0, Math.min(3, Number(n) || 0)))
    : [2,2,2,2,3,3,3,3,3,3,2,2];
  return {
    id: String(raw.id).trim(),
    cat,
    nameDe: String(raw.nameDe ?? raw.de ?? raw.id).trim(),
    nameEn: String(raw.nameEn ?? raw.en ?? raw.nameDe ?? raw.id).trim(),
    sci: String(raw.sci ?? '').trim(),
    wikiEn: decodeWikiTitle(raw.wikiEn ?? raw.wiki_en ?? raw.wiki),
    wikiDe: decodeWikiTitle(raw.wikiDe ?? raw.wiki_de),
    regions: regions.length ? regions : ['central'],
    months,
    iucn: String(raw.iucn ?? raw.status ?? 'NE').trim(),
    statusNote: String(raw.statusNote ?? '').trim(),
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
  uvOnly: false,
  endemicOnly: false,
  nightOnly: false,
  selectedMapRegion: 'andaman',
  climateStation: 'khaoyai',
  openDossierId: null,
  activePhenoMonth: new Date().getMonth(),
  lastStamped: null,
  wikiUrls: {},
  userPhotoUrls: {},
  cachedWikiIds: new Set(),
  studioEntryId: ENTRIES[0]?.id || '',
};

function getEntryById(id) { return ENTRIES.find(e => e.id === id) || null; }

function getFilteredEntries() {
  const q = state.search.trim().toLowerCase();
  return ENTRIES.filter(e => {
    if (state.catFilter !== 'all' && e.cat !== state.catFilter) return false;
    if (state.endemicOnly && !e.endemic) return false;
    if (state.uvOnly && !e.uv) return false;
    if (state.nightOnly && !(e.activity === 'night' || (e.activity === 'both' && e.cat !== 'geology' && e.cat !== 'flora'))) return false;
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
        e.regions.map(getRegionName).join(' '), e.regions.join(' ')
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
  const payload = { format: 'THAILAND_FELDBUCH_BACKUP_V1', exportedAt: new Date().toISOString(), data: saved };
  triggerDownload(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' }), `thailand_feldbuch_backup_${todayIso()}.json`);
  showToast(state.lang === 'de' ? 'JSON-Backup heruntergeladen.' : 'JSON backup downloaded.');
}

function importBackupJsonText(text) {
  const parsed = JSON.parse(text);
  const src = parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed;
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
  showToast(state.lang === 'de' ? 'Backup wiederhergestellt.' : 'Backup restored.');
}

function importPackV4Text(text) {
  const parsed = JSON.parse(text);
  const list = Array.isArray(parsed) ? parsed : (parsed.entries || []);
  if (!Array.isArray(list) || !list.length) throw new Error('Empty');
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
  showToast(state.lang === 'de' ? `Pack importiert: ${added} neu, ${updated} aktualisiert.` : `Pack imported: ${added} added, ${updated} updated.`);
}
