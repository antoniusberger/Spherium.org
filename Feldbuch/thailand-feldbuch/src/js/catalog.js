/* ============================================================================
   TAB 1: FELDBUCH-KATALOG, 5 FOTO-BEFESTIGUNGEN, SLIDE-OVER-DOSSIER & LIGHTBOX
   ============================================================================ */

function getEntryPhotoUrl(id) { return state.userPhotoUrls[id] || state.wikiUrls[id] || ''; }

function renderFilterControls() {
  const pills = document.getElementById('catPills');
  if (pills) {
    const counts = { all: ENTRIES.length };
    for (const c of CATEGORIES) counts[c.id] = 0;
    for (const e of ENTRIES) counts[e.cat] = (counts[e.cat] || 0) + 1;
    pills.innerHTML = [
      `<button type="button" class="filter-pill ${state.catFilter === 'all' ? 'active' : ''}" data-cat="all">${esc(t('catAll'))} <span class="p-cnt">(${counts.all})</span></button>`,
      ...CATEGORIES.map(c => `<button type="button" class="filter-pill ${state.catFilter === c.id ? 'active' : ''}" data-cat="${c.id}">${esc(getCatShort(c.id))} <span class="p-cnt">(${counts[c.id] || 0})</span></button>`)
    ].join('');
    pills.querySelectorAll('[data-cat]').forEach(btn => btn.addEventListener('click', () => { state.catFilter = btn.getAttribute('data-cat'); renderCatalog(); }));
  }

  const regSel = document.getElementById('regionSelect');
  if (regSel) {
    regSel.innerHTML = [
      `<option value="all">${esc(t('regAll'))}</option>`,
      ...REGIONS.map(r => `<option value="${r.id}">${r.num}. ${esc(getRegionShort(r.id))} (${ENTRIES.filter(e => e.regions.includes(r.id)).length})</option>`)
    ].join('');
    regSel.value = state.regionFilter;
  }

  const badge = document.getElementById('tabCatalogCount');
  if (badge) badge.textContent = String(ENTRIES.length);
  const foot = document.getElementById('footerStats');
  if (foot) foot.textContent = state.lang === 'de' ? `${ENTRIES.length} Einträge · ${REGIONS.length} Regionen` : `${ENTRIES.length} entries · ${REGIONS.length} regions`;
}

function buildPhotoMountHtml(entry, idx, opts = {}) {
  const url = getEntryPhotoUrl(entry.id);
  const mountIdx = opts.mountIdx !== undefined ? opts.mountIdx : (idx % 5);
  const tilts = ['-0.7deg', '0.5deg', '-0.4deg', '0.35deg', '-0.55deg'];
  const tilt = opts.flat ? '0deg' : tilts[idx % tilts.length];
  const st = saved.stamps[entry.id] || {};
  const slamSeen = state.lastStamped?.id === entry.id && state.lastStamped?.kind === 'seen' ? 'slam' : '';
  const slamPhoto = state.lastStamped?.id === entry.id && state.lastStamped?.kind === 'photo' ? 'slam' : '';

  let decor = '';
  if (mountIdx === 1) decor = '<span class="p-corner tl"></span><span class="p-corner tr"></span><span class="p-corner bl"></span><span class="p-corner br"></span>';
  else if (mountIdx === 2) decor = '<svg class="paperclip-svg" viewBox="0 0 24 44" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M16 12 V34 A5 5 0 0 1 6 34 V9 A7 7 0 0 1 20 9 V29 A3 3 0 0 1 14 29 V13"/></svg>';
  else if (mountIdx === 3) decor = '<span class="sprockets-h top"></span><span class="sprockets-h bot"></span>';

  const fallbackSvg = PLACEHOLDER_SVG[entry.cat] || Object.values(PLACEHOLDER_SVG)[0];
  const media = url
    ? `<img class="photo-img" src="${esc(url)}" alt="${esc(getEntryName(entry))}" loading="lazy">`
    : `<div class="photo-fallback">${fallbackSvg}<span class="mono" style="font-size:0.6rem;">${esc(entry.id)}</span><span style="font-style:italic;font-size:0.78rem;">${esc(entry.sci)}</span></div>`;

  const stamps = `
    <div class="stamp-overlay">
      ${st.seen ? `<div class="rubber-stamp seen ${slamSeen}"><span class="st-word">${esc(t('seenWord'))}</span><span class="st-date">${esc(formatStampDate(st.seen))}</span></div>` : ''}
      ${st.photo ? `<div class="rubber-stamp photo ${slamPhoto}"><span class="st-word">${esc(t('photoWord'))}</span><span class="st-date">${esc(formatStampDate(st.photo))}</span></div>` : ''}
    </div>`;

  const cap = mountIdx === 3 ? `TRI-X 400 · ${String(idx + 1).padStart(3, '0')}A` : getEntryName(entry);
  return `
    <div class="photo-stage">
      <div class="analog-print mount-${mountIdx}" style="--tilt:${tilt}">
        ${decor}
        <div class="print-window">${media}${stamps}</div>
        <div class="print-caption">
          <span>${esc(cap)}</span>
          <span class="mono" style="font-size:0.58rem;opacity:0.72;">${esc(getCatShort(entry.cat))}</span>
        </div>
      </div>
    </div>`;
}

function renderCatalog() {
  renderFilterControls();
  const grid = document.getElementById('cardsGrid');
  if (!grid) return;

  const list = getFilteredEntries();
  document.getElementById('statSeen').textContent = `${t('btnSeen')}: ${Object.values(saved.stamps).filter(s => s.seen).length}`;
  document.getElementById('statPhoto').textContent = `${t('btnPhoto')}: ${Object.values(saved.stamps).filter(s => s.photo).length}`;
  document.getElementById('shownCount').textContent = `${list.length} / ${ENTRIES.length}`;

  if (!list.length) {
    grid.innerHTML = `<div class="empty-state"><p class="type" style="margin:0 0 0.75rem;">${esc(t('noResults'))}</p><button type="button" class="btn btn-terra" id="resetFiltersBtn">${esc(t('btnResetFilters'))}</button></div>`;
    document.getElementById('resetFiltersBtn')?.addEventListener('click', () => {
      state.search = ''; state.catFilter = 'all'; state.regionFilter = 'all'; state.statusFilter = 'all';
      state.endemicOnly = false; state.nightOnly = false; state.uvOnly = false;
      document.getElementById('searchInput').value = '';
      document.getElementById('statusSelect').value = 'all';
      ['endemicFilterBtn', 'nightFilterBtn', 'uvFilterBtn'].forEach(id => {
        const b = document.getElementById(id);
        if (b) { b.classList.remove('active'); b.setAttribute('aria-pressed', 'false'); }
      });
      renderCatalog();
    });
    return;
  }

  const mS = t('monthsS');
  grid.innerHTML = list.map((e, i) => {
    const st = saved.stamps[e.id] || {};
    const wear = i % 3 === 0 ? 'wear-0' : (i % 3 === 1 ? 'wear-1' : '');
    const isNight = e.activity === 'night' && e.cat !== 'geology' && e.cat !== 'flora';
    return `
      <article class="folio-card ${wear}" data-id="${esc(e.id)}">
        <div class="card-top">
          <span class="cat-code">${esc(e.id)}</span>
          <div class="badge-row">
            ${state.userPhotoUrls[e.id] ? `<span class="badge own">${esc(t('ownBadge'))}</span>` : ''}
            ${e.endemic ? `<span class="badge endemic">${esc(t('endemicBadge'))}</span>` : ''}
            ${isNight ? `<span class="badge night">${esc(t('nightBadge'))}</span>` : ''}
            ${e.uv ? '<span class="badge uv">UV</span>' : ''}
            <span class="badge ${esc(String(e.iucn || 'LC').toLowerCase())}">${esc(e.iucn || 'LC')}</span>
          </div>
        </div>
        ${buildPhotoMountHtml(e, i)}
        <div>
          <h3 class="sp-name">${esc(getEntryName(e))}</h3>
          <p class="sp-sci">${esc(e.sci)}</p>
        </div>
        <p class="sp-desc">${esc(state.lang === 'en' ? e.descEn : e.descDe)}</p>
        <div class="reg-tags">${e.regions.map(r => `<span class="reg-tag">${esc(getRegionShort(r))}</span>`).join('')}</div>
        <div class="mini-pheno">${e.months.map((v, mi) => `<span class="mp-cell v${v}">${mS[mi]}</span>`).join('')}</div>
        <div class="card-actions">
          <button type="button" class="btn ${st.seen ? 'btn-sage' : ''}" data-stamp="seen" data-entry="${esc(e.id)}">${esc(t('btnSeen'))}</button>
          <button type="button" class="btn ${st.photo ? 'btn-terra' : ''}" data-stamp="photo" data-entry="${esc(e.id)}">${esc(t('btnPhoto'))}</button>
          <button type="button" class="btn" data-open="${esc(e.id)}">${esc(t('btnOpen'))}</button>
        </div>
      </article>`;
  }).join('');

  grid.querySelectorAll('.folio-card').forEach(card => {
    card.addEventListener('click', ev => {
      const btn = ev.target.closest('button');
      if (btn) {
        ev.stopPropagation();
        if (btn.getAttribute('data-stamp')) { toggleStamp(btn.getAttribute('data-entry'), btn.getAttribute('data-stamp')); return; }
        if (btn.getAttribute('data-open')) openDossier(btn.getAttribute('data-open'));
        return;
      }
      openDossier(card.getAttribute('data-id'));
    });
  });

  if (state.lastStamped) setTimeout(() => { state.lastStamped = null; }, 320);
}

function openDossier(id) {
  if (!getEntryById(id)) return;
  state.openDossierId = id;
  renderDossier(id);
  document.getElementById('dossierBackdrop').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeDossier() {
  state.openDossierId = null;
  document.getElementById('dossierBackdrop').classList.remove('open');
  document.body.style.overflow = '';
}

function renderDossier(id) {
  const e = getEntryById(id);
  if (!e) return;
  const idx = ENTRIES.indexOf(e);
  const st = saved.stamps[e.id] || {};
  const ex = saved.exif[e.id] || {};
  const url = getEntryPhotoUrl(e.id);
  const de = state.lang === 'de';
  const desc = de ? e.descDe : e.descEn;
  const marks = de ? e.idMarksDe : e.idMarksEn;
  const tip = de ? e.photoTipDe : e.photoTipEn;
  const hab = de ? e.habitatDe : e.habitatEn;
  const showAct = e.cat !== 'geology' && e.cat !== 'flora' && e.activity;
  const actLbl = e.activity === 'night' ? t('actNight') : (e.activity === 'both' ? t('actBoth') : t('actDay'));
  const dangerNote = /big six|giftig|schmerzhaft|gefährlich/i.test(e.statusNote || '') && !/ungiftig|gering|schwach/i.test(e.statusNote || '');

  document.getElementById('dCode').textContent = `${e.id} · ${getCatLabel(e.cat).toUpperCase()}${e.endemic ? ' · ' + t('endemicBadge') : ''}${e.uv ? ' · UV 365nm' : ''}`;
  document.getElementById('dName').textContent = getEntryName(e);
  document.getElementById('dSci').textContent = e.sci;

  const body = document.getElementById('dossierBody');
  body.innerHTML = `
    <div class="drawer-stamp-bar">
      <button type="button" class="btn ${st.seen ? 'btn-sage' : ''}" id="dStampSeen">${esc(t('seenWord'))}${st.seen ? ' (' + esc(formatStampDate(st.seen)) + ')' : ''}</button>
      <button type="button" class="btn ${st.photo ? 'btn-terra' : ''}" id="dStampPhoto">${esc(t('photoWord'))}${st.photo ? ' (' + esc(formatStampDate(st.photo)) + ')' : ''}</button>
      <button type="button" class="btn" id="dJumpStudio">${esc(t('dToStudio'))}</button>
      ${url ? `<button type="button" class="btn" id="dZoomBtn">${esc(t('dZoom'))}</button>` : ''}
    </div>

    <div class="dossier-top">
      <div class="drop-zone" id="dDropZone">
        ${buildPhotoMountHtml(e, idx, { flat: true })}
        <div class="drop-actions">
          <label class="btn btn-sm btn-terra" style="cursor:pointer;"><span>${esc(t('dUpload'))}</span><input type="file" id="dPhotoInput" accept="image/*" style="display:none;"></label>
          ${state.userPhotoUrls[e.id] ? `<button type="button" class="btn btn-sm" id="dResetPhotoBtn">${esc(t('dResetPhoto'))}</button>` : ''}
        </div>
        <span class="mono" style="font-size:0.6rem;color:var(--ink-muted);">${esc(t('dDropHint'))}</span>
      </div>
      <div style="display:flex;flex-direction:column;gap:0.7rem;">
        <div class="info-box"><span class="lbl-sm">${esc(marks ? t('dDesc') : t('dDescMarks'))}</span><p>${esc(desc)}</p></div>
        ${marks ? `<div class="info-box"><span class="lbl-sm">${esc(t('dMarks'))}</span><p>${esc(marks)}</p></div>` : ''}
        <div class="info-box"><span class="lbl-sm">${esc(t('dTip'))}</span><p>${esc(tip)}</p></div>
      </div>
    </div>

    <div class="dossier-meta-split">
      <div style="display:flex;flex-direction:column;gap:0.7rem;">
        <div class="info-box">
          <span class="lbl-sm">${esc(t('dHab'))}</span>
          <p style="margin-bottom:0.42rem;">${esc(hab)}</p>
          <div class="badge-row" style="justify-content:flex-start;">
            ${e.size ? `<span class="badge size">${esc(e.size)}</span>` : ''}
            ${showAct ? `<span class="badge ${e.activity === 'night' ? 'night' : ''}">${esc(actLbl)}</span>` : ''}
            ${e.endemic ? `<span class="badge endemic">${esc(t('endemicBadge'))}</span>` : ''}
            <span class="badge ${esc(String(e.iucn || 'LC').toLowerCase())}">${esc(e.iucn || 'LC')}</span>
            ${e.statusNote ? `<span class="badge ${dangerNote ? 'en' : ''}">${esc(e.statusNote)}</span>` : ''}
            ${e.uv ? '<span class="badge uv">UV 365nm</span>' : ''}
          </div>
        </div>
        <div class="info-box"><span class="lbl-sm">${esc(t('dReg'))}</span><div class="reg-tags">${e.regions.map(r => `<span class="reg-tag">${esc(getRegionName(r))}</span>`).join('')}</div></div>
      </div>
      <div class="mini-map-wrap">
        <span class="lbl-sm" style="margin-bottom:0.2rem;">${esc(t('miniMapTitle'))}</span>
        ${renderMiniMapSvg(e.regions)}
      </div>
    </div>

    <div id="dPhenoWrap">${buildPhenologyHtml(e, state.activePhenoMonth)}</div>

    <div class="info-box">
      <span class="lbl-sm">${esc(t('dExif'))}</span>
      <div class="exif-grid">
        <div class="exif-field"><label>${esc(t('exCam'))}</label><input data-exif="camera" value="${esc(ex.camera || '')}"></div>
        <div class="exif-field"><label>${esc(t('exLens'))}</label><input data-exif="lens" value="${esc(ex.lens || '')}"></div>
        <div class="exif-field"><label>${esc(t('exFocal'))}</label><input data-exif="focal" value="${esc(ex.focal || '')}"></div>
        <div class="exif-field"><label>${esc(t('exAper'))}</label><input data-exif="aperture" value="${esc(ex.aperture || '')}"></div>
        <div class="exif-field"><label>${esc(t('exShut'))}</label><input data-exif="shutter" value="${esc(ex.shutter || '')}"></div>
        <div class="exif-field"><label>${esc(t('exIso'))}</label><input data-exif="iso" value="${esc(ex.iso || '')}"></div>
        <div class="exif-field" style="grid-column:1 / -1;"><label>${esc(t('exDate'))}</label><input data-exif="date" value="${esc(ex.date || '')}"></div>
      </div>
    </div>

    <div class="info-box" style="display:flex;flex-direction:column;gap:0.65rem;">
      <div>
        <label class="lbl-sm" for="dGpsInput">${esc(t('dGps'))}</label>
        <div style="display:flex;gap:0.4rem;">
          <input type="text" id="dGpsInput" class="field-input mono" style="font-size:0.78rem;" value="${esc(saved.gps[e.id] || '')}">
          <button type="button" class="btn" id="dGpsBtn">${esc(t('btnGps'))}</button>
        </div>
      </div>
      <div>
        <label class="lbl-sm" for="dNoteInput">${esc(t('dNote'))}</label>
        <textarea id="dNoteInput" class="field-textarea" placeholder="${esc(t('dNotePh'))}">${esc(saved.notes[e.id] || '')}</textarea>
      </div>
    </div>`;

  document.getElementById('dStampSeen').addEventListener('click', () => toggleStamp(e.id, 'seen'));
  document.getElementById('dStampPhoto').addEventListener('click', () => toggleStamp(e.id, 'photo'));
  document.getElementById('dJumpStudio').addEventListener('click', () => {
    state.studioEntryId = e.id; closeDossier(); switchTab('studio'); renderStudioControls(); renderStudioPreview();
  });
  document.getElementById('dZoomBtn')?.addEventListener('click', () => openLightbox(e));

  const dz = document.getElementById('dDropZone');
  document.getElementById('dPhotoInput').addEventListener('change', ev => { if (ev.target.files?.[0]) saveUserPhoto(e.id, ev.target.files[0]); });
  dz.addEventListener('dragover', ev => { ev.preventDefault(); dz.classList.add('dragover'); });
  dz.addEventListener('dragleave', () => dz.classList.remove('dragover'));
  dz.addEventListener('drop', ev => {
    ev.preventDefault(); dz.classList.remove('dragover');
    const f = ev.dataTransfer?.files?.[0];
    if (f && f.type.startsWith('image/')) saveUserPhoto(e.id, f);
  });
  document.getElementById('dResetPhotoBtn')?.addEventListener('click', () => removeUserPhoto(e.id));

  const bindPheno = () => body.querySelectorAll('[data-pm]').forEach(btn => btn.addEventListener('click', () => {
    state.activePhenoMonth = Number(btn.getAttribute('data-pm'));
    document.getElementById('dPhenoWrap').innerHTML = buildPhenologyHtml(e, state.activePhenoMonth);
    bindPheno();
  }));
  bindPheno();

  body.querySelectorAll('[data-exif]').forEach(inp => inp.addEventListener('input', () => {
    if (!saved.exif[e.id]) saved.exif[e.id] = {};
    saved.exif[e.id][inp.getAttribute('data-exif')] = inp.value.trim();
    saveState();
  }));
  const gpsInp = document.getElementById('dGpsInput');
  gpsInp.addEventListener('input', () => { saved.gps[e.id] = gpsInp.value.trim(); if (!saved.gps[e.id]) delete saved.gps[e.id]; saveState(); });
  document.getElementById('dGpsBtn').addEventListener('click', () => captureBrowserGps(c => { gpsInp.value = c; saved.gps[e.id] = c; saveState(); }));
  const noteInp = document.getElementById('dNoteInput');
  noteInp.addEventListener('input', () => { saved.notes[e.id] = noteInp.value; if (!saved.notes[e.id]) delete saved.notes[e.id]; saveState(); });
}

function openLightbox(entry) {
  const u = getEntryPhotoUrl(entry.id);
  if (!u) return;
  document.getElementById('lbImg').src = u;
  document.getElementById('lbTitle').textContent = getEntryName(entry);
  document.getElementById('lbSci').textContent = entry.sci;
  document.getElementById('lightbox').classList.add('open');
}
function closeLightbox() { document.getElementById('lightbox').classList.remove('open'); }
