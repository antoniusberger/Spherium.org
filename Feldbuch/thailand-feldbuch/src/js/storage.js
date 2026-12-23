/* ============================================================================
   INDEXEDDB MEDIENSPEICHER & REINER JS JPEG-EXIF-PARSER
   ============================================================================ */
const DB_NAME = 'ThailandFeldbuchMedia';
const DB_VERSION = 1;
let dbPromise = null;

function openMediaDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (!window.indexedDB) return resolve(null);
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('userPhotos')) db.createObjectStore('userPhotos');
      if (!db.objectStoreNames.contains('wikiCache')) db.createObjectStore('wikiCache');
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(null);
  });
  return dbPromise;
}

async function idbPut(storeName, key, blob) {
  const db = await openMediaDb();
  if (!db) return;
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).put(blob, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function idbDelete(storeName, key) {
  const db = await openMediaDb();
  if (!db) return;
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function idbClear(storeName) {
  const db = await openMediaDb();
  if (!db) return;
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function idbGetAllEntries(storeName) {
  const db = await openMediaDb();
  if (!db) return [];
  return new Promise((resolve) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const items = [];
    const req = store.openCursor();
    req.onsuccess = () => {
      const cur = req.result;
      if (cur) {
        items.push([String(cur.key), cur.value]);
        cur.continue();
      } else {
        resolve(items);
      }
    };
    req.onerror = () => resolve([]);
  });
}

async function hydrateMediaFromDb() {
  const userItems = await idbGetAllEntries('userPhotos');
  for (const [id, blob] of userItems) {
    if (blob instanceof Blob) {
      state.userPhotoUrls[id] = URL.createObjectURL(blob);
    }
  }
  const wikiItems = await idbGetAllEntries('wikiCache');
  for (const [id, blob] of wikiItems) {
    if (blob instanceof Blob) {
      state.wikiUrls[id] = URL.createObjectURL(blob);
      state.cachedWikiIds.add(id);
    }
  }
}

async function saveUserPhoto(id, file) {
  // EXIF vor dem Speichern auslesen (nur JPEG)
  let parsedExif = null;
  if (file.type === 'image/jpeg' || /\.jpe?g$/i.test(file.name)) {
    try {
      const buf = await file.arrayBuffer();
      parsedExif = parseJpegExif(buf);
    } catch {}
  }

  await idbPut('userPhotos', id, file);
  if (state.userPhotoUrls[id]) URL.revokeObjectURL(state.userPhotoUrls[id]);
  state.userPhotoUrls[id] = URL.createObjectURL(file);

  if (parsedExif) {
    const prev = saved.exif[id] || {};
    saved.exif[id] = {
      camera: parsedExif.camera || prev.camera || '',
      lens: parsedExif.lens || prev.lens || '',
      focal: parsedExif.focal || prev.focal || '',
      aperture: parsedExif.aperture || prev.aperture || '',
      shutter: parsedExif.shutter || prev.shutter || '',
      iso: parsedExif.iso || prev.iso || '',
      date: parsedExif.date || prev.date || '',
    };
    if (parsedExif.gps && !saved.gps[id]) {
      saved.gps[id] = parsedExif.gps;
    }
    saveState();
  }

  // Automatisch FOTOGRAFIERT stempeln, falls noch nicht gesetzt
  if (!saved.stamps[id]?.photo) {
    if (!saved.stamps[id]) saved.stamps[id] = {};
    saved.stamps[id].photo = todayIso();
    state.lastStamped = { id, kind: 'photo' };
    saveState();
  }

  renderCatalog();
  if (state.openDossierId === id) renderDossier(id);
  updateVaultStats();
  showToast(t('photoSaved'));
}

async function removeUserPhoto(id) {
  await idbDelete('userPhotos', id);
  if (state.userPhotoUrls[id]) {
    URL.revokeObjectURL(state.userPhotoUrls[id]);
    delete state.userPhotoUrls[id];
  }
  renderCatalog();
  if (state.openDossierId === id) renderDossier(id);
  updateVaultStats();
  showToast(t('photoReset'));
}

/* ----------------------------------------------------------------------------
   REINER JS JPEG-EXIF-PARSER (IFD0, ExifIFD, GPSIFD)
   ---------------------------------------------------------------------------- */
function parseJpegExif(arrayBuffer) {
  const view = new DataView(arrayBuffer);
  if (view.byteLength < 12 || view.getUint16(0, false) !== 0xFFD8) return null;

  let offset = 2;
  const max = view.byteLength;
  while (offset + 4 < max) {
    const marker = view.getUint16(offset, false);
    offset += 2;
    if (marker === 0xFFE1) { // APP1
      if (offset + 8 > max) return null;
      const sig = readAscii(view, offset + 2, 4);
      if (sig === 'Exif') {
        return readTiffExif(view, offset + 8);
      }
      offset += view.getUint16(offset, false);
    } else if ((marker & 0xFF00) !== 0xFF00) {
      break;
    } else if (marker === 0xFFDA || marker === 0xFFD9) {
      break;
    } else {
      const len = view.getUint16(offset, false);
      if (len < 2) break;
      offset += len;
    }
  }
  return null;
}

function readAscii(view, start, length) {
  let out = '';
  const end = Math.min(view.byteLength, start + length);
  for (let i = start; i < end; i++) {
    const c = view.getUint8(i);
    if (c === 0) break;
    out += String.fromCharCode(c);
  }
  return out.trim();
}

function readTiffExif(view, tiffStart) {
  if (tiffStart + 8 > view.byteLength) return null;
  const byteOrder = view.getUint16(tiffStart, false);
  const le = byteOrder === 0x4949;
  if (!le && byteOrder !== 0x4D4D) return null;
  if (view.getUint16(tiffStart + 2, le) !== 0x002A) return null;

  const firstIfd = view.getUint32(tiffStart + 4, le);
  const ifd0 = readIfd(view, tiffStart, tiffStart + firstIfd, le);
  const exifIfd = ifd0[0x8769] ? readIfd(view, tiffStart, tiffStart + ifd0[0x8769], le) : {};
  const gpsIfd = ifd0[0x8825] ? readIfd(view, tiffStart, tiffStart + ifd0[0x8825], le) : {};

  const make = String(ifd0[0x010F] || '').trim();
  const model = String(ifd0[0x0110] || '').trim();
  let camera = model;
  if (make && model && !model.toLowerCase().startsWith(make.toLowerCase())) {
    camera = `${make} ${model}`;
  } else if (!model) {
    camera = make;
  }

  const lens = String(exifIfd[0xA434] || '').trim();
  const focalRaw = exifIfd[0x920A];
  const focal = typeof focalRaw === 'number' && focalRaw > 0 ? `${Math.round(focalRaw)} mm` : '';

  const fRaw = exifIfd[0x829D];
  const aperture = typeof fRaw === 'number' && fRaw > 0
    ? `f/${Number.isInteger(fRaw) ? fRaw : fRaw.toFixed(1).replace(/\.0$/, '')}`
    : '';

  const expRaw = exifIfd[0x829A];
  let shutter = '';
  if (typeof expRaw === 'number' && expRaw > 0) {
    shutter = expRaw >= 1 ? `${expRaw.toFixed(1).replace(/\.0$/, '')} s` : `1/${Math.round(1 / expRaw)} s`;
  }

  const isoRaw = exifIfd[0x8827];
  const iso = Array.isArray(isoRaw) ? String(isoRaw[0]) : (isoRaw ? String(isoRaw) : '');

  const dtRaw = String(exifIfd[0x9003] || ifd0[0x0132] || '').trim();
  const date = dtRaw ? dtRaw.replace(/^(\d{4}):(\d{2}):(\d{2})/, '$1-$2-$3') : '';

  let gps = '';
  if (Array.isArray(gpsIfd[0x0002]) && Array.isArray(gpsIfd[0x0004])) {
    const lat = dmsToDec(gpsIfd[0x0002], gpsIfd[0x0001]);
    const lon = dmsToDec(gpsIfd[0x0004], gpsIfd[0x0003]);
    if (Number.isFinite(lat) && Number.isFinite(lon)) {
      gps = `${lat.toFixed(5)}, ${lon.toFixed(5)}`;
    }
  }

  return { camera, lens, focal, aperture, shutter, iso, date, gps };
}

function dmsToDec(dms, ref) {
  if (!dms || dms.length < 3) return NaN;
  let val = Number(dms[0]) + Number(dms[1]) / 60 + Number(dms[2]) / 3600;
  if (ref === 'S' || ref === 'W') val = -val;
  return val;
}

function readIfd(view, tiffStart, dirStart, le) {
  const tags = {};
  if (dirStart + 2 > view.byteLength) return tags;
  const count = view.getUint16(dirStart, le);
  const typeSizes = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 };

  for (let i = 0; i < count; i++) {
    const entry = dirStart + 2 + i * 12;
    if (entry + 12 > view.byteLength) break;
    const tag = view.getUint16(entry, le);
    const type = view.getUint16(entry + 2, le);
    const num = view.getUint32(entry + 4, le);
    const size = (typeSizes[type] || 1) * num;
    const valOff = size > 4 ? tiffStart + view.getUint32(entry + 8, le) : entry + 8;
    if (valOff + size > view.byteLength) continue;

    if (type === 2) {
      tags[tag] = readAscii(view, valOff, num);
    } else if (type === 3) {
      tags[tag] = num === 1 ? view.getUint16(valOff, le) : Array.from({ length: num }, (_, k) => view.getUint16(valOff + k * 2, le));
    } else if (type === 4) {
      tags[tag] = num === 1 ? view.getUint32(valOff, le) : Array.from({ length: num }, (_, k) => view.getUint32(valOff + k * 4, le));
    } else if (type === 5) {
      const readRat = (off) => {
        const n = view.getUint32(off, le);
        const d = view.getUint32(off + 4, le);
        return d ? n / d : 0;
      };
      tags[tag] = num === 1 ? readRat(valOff) : Array.from({ length: num }, (_, k) => readRat(valOff + k * 8));
    } else if (type === 10) {
      const readSRat = (off) => {
        const n = view.getInt32(off, le);
        const d = view.getInt32(off + 4, le);
        return d ? n / d : 0;
      };
      tags[tag] = num === 1 ? readSRat(valOff) : Array.from({ length: num }, (_, k) => readSRat(valOff + k * 8));
    }
  }
  return tags;
}

function captureBrowserGps(onSuccess) {
  if (!navigator.geolocation) {
    showToast(t('gpsUnavailable'));
    return;
  }
  navigator.geolocation.getCurrentPosition(
    pos => {
      const coord = `${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`;
      onSuccess(coord);
      showToast(t('gpsOk'));
    },
    () => showToast(t('gpsError')),
    { enableHighAccuracy: true, timeout: 9000 }
  );
}
