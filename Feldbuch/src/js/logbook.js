/* ============================================================================
   TAB 3: CHRONOLOGISCHES REISE-LOGBUCH (LOCALSTORAGE)
   ============================================================================ */
let logSelectedSightings = new Set();

function renderLogRegionSelect() {
  const sel = document.getElementById('logRegion');
  if (!sel) return;
  const cur = sel.value;
  sel.innerHTML = REGIONS.map(r => `<option value="${r.id}">${r.num}. ${esc(getRegionShort(r.id))}</option>`).join('');
  if (cur && REGIONS.some(r => r.id === cur)) sel.value = cur;
}

function renderSightingPicker() {
  const picker = document.getElementById('logSightPicker');
  const search = (document.getElementById('logSightSearch')?.value || '').trim().toLowerCase();
  if (!picker) return;

  const list = ENTRIES.filter(e => {
    if (!search) return true;
    return `${e.nameDe} ${e.nameEn} ${e.sci} ${e.id}`.toLowerCase().includes(search);
  });

  picker.innerHTML = list.map(e => `
    <label class="sighting-opt">
      <input type="checkbox" value="${esc(e.id)}" ${logSelectedSightings.has(e.id) ? 'checked' : ''}>
      <span>${esc(getEntryName(e))} <span style="color:var(--ink-muted);font-style:italic;font-size:0.74rem;">(${esc(e.id)})</span></span>
    </label>`).join('');

  picker.querySelectorAll('input[type="checkbox"]').forEach(cb => {
    cb.addEventListener('change', () => {
      if (cb.checked) logSelectedSightings.add(cb.value);
      else logSelectedSightings.delete(cb.value);
    });
  });
}

function weatherLabel(code) {
  const map = { clear: 'wClear', hot: 'wHot', fog: 'wFog', wind: 'wWind', rain: 'wRain', cold: 'wCold' };
  return t(map[code] || 'wClear');
}

function renderLogbook() {
  renderLogRegionSelect();
  renderSightingPicker();
  const dateInp = document.getElementById('logDate');
  if (dateInp && !dateInp.value) dateInp.value = todayIso();

  const items = [...(saved.logbook || [])].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const badge = document.getElementById('tabLogCount');
  if (badge) badge.textContent = String(items.length);
  const sum = document.getElementById('logSummary');
  if (sum) sum.textContent = state.lang === 'de' ? `${items.length} Einträge` : `${items.length} entries`;

  const listEl = document.getElementById('logEntriesList');
  if (!listEl) return;
  if (!items.length) {
    listEl.innerHTML = `<div class="empty-state"><p class="type" style="margin:0;">${esc(t('logEmpty'))}</p></div>`;
    return;
  }

  listEl.innerHTML = items.map(item => {
    const sightings = (item.sightings || []).map(id => {
      const e = getEntryById(id);
      return e ? `<button type="button" class="reg-sp-chip" data-log-open="${esc(id)}">${esc(getEntryName(e))}</button>` : '';
    }).filter(Boolean).join('');

    return `
      <article class="log-card">
        <div class="log-card-head">
          <div>
            <span class="cat-code">${esc(formatStampDate(item.date))} · ${esc(getRegionShort(item.region))}</span>
            <h3 class="type" style="margin:0.12rem 0 0;font-size:1.02rem;font-weight:400;">${esc(item.title)}</h3>
          </div>
          <div style="display:flex;gap:0.35rem;">
            <button type="button" class="btn btn-sm" data-log-edit="${esc(item.id)}">${esc(t('btnEdit'))}</button>
            <button type="button" class="btn btn-sm" data-log-del="${esc(item.id)}">${esc(t('btnDelete'))}</button>
          </div>
        </div>
        <div class="log-meta">
          ${item.camp ? `<span>Camp: ${esc(item.camp)}</span>` : ''}
          <span>${esc(weatherLabel(item.weather))}</span>
          ${item.gps ? `<span>GPS: ${esc(item.gps)}</span>` : ''}
        </div>
        ${item.notes ? `<p style="margin:0.2rem 0 0;font-size:0.9rem;white-space:pre-wrap;">${esc(item.notes)}</p>` : ''}
        ${sightings ? `<div class="reg-tags" style="margin-top:0.35rem;">${sightings}</div>` : ''}
      </article>`;
  }).join('');

  listEl.querySelectorAll('[data-log-open]').forEach(btn => {
    btn.addEventListener('click', () => openDossier(btn.getAttribute('data-log-open')));
  });
  listEl.querySelectorAll('[data-log-edit]').forEach(btn => {
    btn.addEventListener('click', () => startEditLog(btn.getAttribute('data-log-edit')));
  });
  listEl.querySelectorAll('[data-log-del]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-log-del');
      saved.logbook = (saved.logbook || []).filter(x => x.id !== id);
      saveState();
      renderLogbook();
      showToast(state.lang === 'de' ? 'Logbuch-Eintrag gelöscht.' : 'Logbook entry deleted.');
    });
  });
}

function startEditLog(id) {
  const item = (saved.logbook || []).find(x => x.id === id);
  if (!item) return;
  document.getElementById('logEditId').value = item.id;
  document.getElementById('logDate').value = item.date || todayIso();
  document.getElementById('logRegion').value = item.region || 'etosha';
  document.getElementById('logTitle').value = item.title || '';
  document.getElementById('logCamp').value = item.camp || '';
  document.getElementById('logWeather').value = item.weather || 'clear';
  document.getElementById('logGps').value = item.gps || '';
  document.getElementById('logNotes').value = item.notes || '';
  logSelectedSightings = new Set(item.sightings || []);
  renderSightingPicker();
  document.getElementById('logFormTitle').textContent = t('logEdit');
  document.getElementById('logCancelBtn').style.display = 'inline-flex';
}

function resetLogForm() {
  document.getElementById('logForm').reset();
  document.getElementById('logEditId').value = '';
  document.getElementById('logDate').value = todayIso();
  logSelectedSightings.clear();
  renderSightingPicker();
  document.getElementById('logFormTitle').textContent = t('logNew');
  document.getElementById('logCancelBtn').style.display = 'none';
}

function bindLogbookEvents() {
  document.getElementById('logSightSearch')?.addEventListener('input', renderSightingPicker);
  document.getElementById('logGpsBtn')?.addEventListener('click', () => {
    captureBrowserGps(coord => {
      document.getElementById('logGps').value = coord;
    });
  });
  document.getElementById('logCancelBtn')?.addEventListener('click', resetLogForm);
  document.getElementById('logForm')?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const editId = document.getElementById('logEditId').value;
    const rec = {
      id: editId || `LOG-${Date.now()}`,
      date: document.getElementById('logDate').value,
      region: document.getElementById('logRegion').value,
      title: document.getElementById('logTitle').value.trim(),
      camp: document.getElementById('logCamp').value.trim(),
      weather: document.getElementById('logWeather').value,
      gps: document.getElementById('logGps').value.trim(),
      sightings: [...logSelectedSightings],
      notes: document.getElementById('logNotes').value.trim(),
    };
    if (!rec.title) return;
    if (editId) {
      saved.logbook = saved.logbook.map(x => x.id === editId ? rec : x);
    } else {
      saved.logbook.push(rec);
    }
    saveState();
    resetLogForm();
    renderLogbook();
    showToast(state.lang === 'de' ? 'Logbuch-Eintrag gespeichert.' : 'Logbook entry saved.');
  });
}
