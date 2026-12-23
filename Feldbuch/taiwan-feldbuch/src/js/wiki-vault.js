/* ============================================================================
   WIKIPEDIA / WIKIMEDIA BATCH-LOADER (EN -> DE FALLBACK) & OFFLINE-TRESOR
   ============================================================================ */
let vaultRunning = false;
let vaultAbort = false;

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function fetchWikiThumbMap(list, domain, thumbSize = 640) {
  const titleMap = {};
  for (const e of list) {
    const raw = domain === 'de' ? (e.wikiDe || e.wikiEn) : (e.wikiEn || e.wikiDe);
    if (!raw) continue;
    const key = raw.replace(/_/g, ' ');
    if (!titleMap[key]) titleMap[key] = [];
    titleMap[key].push(e.id);
  }
  const keys = Object.keys(titleMap);
  if (!keys.length) return {};

  const url = `https://${domain}.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=pageimages&piprop=thumbnail&pithumbsize=${thumbSize}&titles=${encodeURIComponent(keys.join('|'))}`;
  const found = {};
  try {
    const res = await fetch(url);
    if (!res.ok) return found;
    const data = await res.json();
    const q = data.query || {};
    const normMap = {};
    for (const n of (q.normalized || [])) normMap[n.to] = n.from;
    const redirMap = {};
    for (const r of (q.redirects || [])) redirMap[r.to] = r.from;

    const resolveOriginal = (title) => {
      let cur = title;
      for (let i = 0; i < 4; i++) {
        if (redirMap[cur]) cur = redirMap[cur];
        else if (normMap[cur]) cur = normMap[cur];
        else break;
      }
      return cur;
    };

    for (const page of Object.values(q.pages || {})) {
      const src = page?.thumbnail?.source;
      if (!src) continue;
      const orig = resolveOriginal(page.title);
      const ids = titleMap[orig] || titleMap[page.title] || [];
      for (const id of ids) found[id] = src;
    }
  } catch {
    // Offline oder Netzwerkfehler — still abfangen
  }
  return found;
}

async function resolveMissingWikiUrls(entries) {
  const missingEn = entries.filter(e => !state.cachedWikiIds.has(e.id) && !state.wikiUrls[e.id]);
  const urls = {};
  for (let i = 0; i < missingEn.length; i += 20) {
    if (vaultAbort) break;
    const batch = missingEn.slice(i, i + 20);
    const map = await fetchWikiThumbMap(batch, 'en', 640);
    Object.assign(urls, map);
    await sleep(180);
  }
  const missingDe = missingEn.filter(e => !urls[e.id]);
  for (let i = 0; i < missingDe.length; i += 20) {
    if (vaultAbort) break;
    const batch = missingDe.slice(i, i + 20);
    const map = await fetchWikiThumbMap(batch, 'de', 640);
    Object.assign(urls, map);
    await sleep(180);
  }
  return urls;
}

async function startVaultDownload() {
  if (vaultRunning) return;
  if (!navigator.onLine) {
    showToast(state.lang === 'de' ? 'Offline — keine Verbindung zu Wikipedia.' : 'Offline — no connection to Wikipedia.');
    return;
  }
  vaultRunning = true;
  vaultAbort = false;
  const startBtn = document.getElementById('vaultStartBtn');
  const stopBtn = document.getElementById('vaultStopBtn');
  if (startBtn) startBtn.disabled = true;
  if (stopBtn) stopBtn.style.display = 'inline-flex';

  const statusEl = document.getElementById('vaultStatus');
  if (statusEl) {
    statusEl.textContent = state.lang === 'de' ? 'Ermittle Wikipedia-Bild-URLs (EN → DE)...' : 'Resolving Wikipedia image URLs (EN → DE)...';
  }

  const todo = ENTRIES.filter(e => !state.cachedWikiIds.has(e.id));
  const resolved = await resolveMissingWikiUrls(todo);
  let done = state.cachedWikiIds.size;
  let downloaded = 0;
  let failed = 0;

  for (const e of todo) {
    if (vaultAbort) break;
    const imgUrl = resolved[e.id] || state.wikiUrls[e.id];
    if (!imgUrl || imgUrl.startsWith('blob:')) {
      failed++;
      continue;
    }
    try {
      const res = await fetch(imgUrl, { mode: 'cors' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const blob = await res.blob();
      await idbPut('wikiCache', e.id, blob);
      if (state.wikiUrls[e.id] && state.wikiUrls[e.id].startsWith('blob:')) {
        URL.revokeObjectURL(state.wikiUrls[e.id]);
      }
      state.wikiUrls[e.id] = URL.createObjectURL(blob);
      state.cachedWikiIds.add(e.id);
      downloaded++;
      done++;
    } catch {
      failed++;
    }
    updateVaultProgress(done, ENTRIES.length);
    if (downloaded % 6 === 0) renderCatalog();
    await sleep(160);
  }

  vaultRunning = false;
  if (startBtn) startBtn.disabled = false;
  if (stopBtn) stopBtn.style.display = 'none';
  await updateVaultStats();
  renderCatalog();
  if (state.openDossierId) renderDossier(state.openDossierId);
  showToast(
    vaultAbort
      ? (state.lang === 'de' ? `Download gestoppt (${downloaded} neu gespeichert).` : `Download stopped (${downloaded} saved).`)
      : (state.lang === 'de' ? `Tresor aktualisiert: ${downloaded} neu, ${failed} übersprungen.` : `Vault updated: ${downloaded} saved, ${failed} skipped.`)
  );
}

function stopVaultDownload() {
  vaultAbort = true;
}

async function clearVaultCache() {
  await idbClear('wikiCache');
  for (const id of state.cachedWikiIds) {
    if (state.wikiUrls[id] && state.wikiUrls[id].startsWith('blob:')) {
      URL.revokeObjectURL(state.wikiUrls[id]);
    }
    delete state.wikiUrls[id];
  }
  state.cachedWikiIds.clear();
  await updateVaultStats();
  renderCatalog();
  if (state.openDossierId) renderDossier(state.openDossierId);
  showToast(state.lang === 'de' ? 'Offline-Bildcache geleert.' : 'Offline image cache cleared.');
}

function updateVaultProgress(cached, total) {
  const fill = document.getElementById('vaultProgress');
  const statusEl = document.getElementById('vaultStatus');
  const pct = total ? Math.round((cached / total) * 100) : 0;
  if (fill) fill.style.width = `${pct}%`;
  if (statusEl) {
    statusEl.textContent = `${cached} / ${total} (${pct}%)`;
  }
}

async function updateVaultStats() {
  const cached = state.cachedWikiIds.size;
  updateVaultProgress(cached, ENTRIES.length);
  const storageEl = document.getElementById('vaultStorage');
  if (!storageEl) return;
  const ownCount = Object.keys(state.userPhotoUrls).length;
  let sizeStr = '';
  try {
    const items = await idbGetAllEntries('wikiCache');
    const uItems = await idbGetAllEntries('userPhotos');
    const totalBytes = [...items, ...uItems].reduce((s, [, b]) => s + (b?.size || 0), 0);
    sizeStr = formatBytes(totalBytes);
  } catch {
    sizeStr = '—';
  }
  storageEl.textContent = state.lang === 'de'
    ? `${sizeStr} · ${ownCount} eigene Fotos`
    : `${sizeStr} · ${ownCount} custom photos`;

  const ownNote = document.getElementById('stOwnCountNote');
  if (ownNote) {
    ownNote.textContent = state.lang === 'de'
      ? `Eigene hochgeladene Fotos für Kontaktbogen: ${ownCount}`
      : `Custom uploaded photos for contact sheet: ${ownCount}`;
  }
}
