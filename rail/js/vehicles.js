/**
 * SPHERIUM / Euro-Rail Relief — Rolling-Stock Catalog, Manufacturers & Marks (Favoriten / Gesehen)
 * Integrates 43 manufacturers & 573 rail vehicle models with the 3D globe, Country Inspector,
 * and persistent localStorage bookmarks (fav / seen).
 */
window.TrainWorld = window.TrainWorld || {};

(function (TW) {
  const STORAGE_KEY = 'spherium_rail_marks_v1';

  const GRP_COLORS = {
    HGV: '#D9532B',
    Fernverkehr: '#B8548E',
    Regional: '#2D9C73',
    Metro: '#3B7BB8',
    Tram: '#D99226',
    Lok: '#88929E'
  };

  const GRP_ORDER = ['HGV', 'Fernverkehr', 'Regional', 'Metro', 'Tram', 'Lok'];

  const SPEC_LABELS = {
    de: {
      hersteller: 'Hersteller', werk: 'Werk', baujahre: 'Baujahre', anzahl: 'Stückzahl',
      vmax: 'Höchstgeschwindigkeit', leistung: 'Leistung', laenge: 'Länge', breite: 'Breite',
      hoehe: 'Höhe', masse: 'Masse', spur: 'Spurweite', strom: 'Stromsystem',
      sitz: 'Sitzplätze', formation: 'Zugbildung', antrieb: 'Antrieb', zugsich: 'Zugsicherung',
      betreiber: 'Betreiber', achsformel: 'Achsformel', boden: 'Fußbodenhöhe'
    },
    en: {
      hersteller: 'Manufacturer', werk: 'Plant', baujahre: 'Built', anzahl: 'Units',
      vmax: 'Top Speed', leistung: 'Power', laenge: 'Length', breite: 'Width',
      hoehe: 'Height', masse: 'Weight', spur: 'Track Gauge', strom: 'Electrification',
      sitz: 'Seats', formation: 'Formation', antrieb: 'Propulsion', zugsich: 'Safety System',
      betreiber: 'Operators', achsformel: 'Wheel Arr.', boden: 'Floor Height'
    }
  };

  const VSTATE = {
    loaded: false,
    mans: [],
    manByName: {},
    recs: [],
    recById: {},
    byCountry: {}, // iso -> array of recs
    ctry: {},
    fav: new Set(),
    seen: new Set(),
    // Active filters
    grp: 'all',
    man: 'all',
    country: 'all',
    query: '',
    markFilter: 'all', // 'all' | 'fav' | 'seen'
    marksTab: 'all',   // 'all' | 'fav' | 'seen'
    pageSize: 36,
    visibleCount: 36,
    activeVehicleId: null
  };

  let callbacks = {
    getLang: () => 'de',
    onSelectCountry: () => {},
    onHighlightCountries: () => {},
    onOpenFleet: () => {}
  };

  function isEn() { return callbacks.getLang() === 'en'; }

  function grpLabel(g) {
    if (!isEn()) return g === 'all' ? 'Alle' : g;
    const map = {
      all: 'All', HGV: 'HSR', Fernverkehr: 'Intercity', Regional: 'Regional',
      Metro: 'Metro', Tram: 'Tram', Lok: 'Locomotive'
    };
    return map[g] || g;
  }

  function loadMarks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.fav)) VSTATE.fav = new Set(parsed.fav);
      if (Array.isArray(parsed.seen)) VSTATE.seen = new Set(parsed.seen);
    } catch (e) {
      console.warn('Could not read saved marks:', e);
    }
  }

  function saveMarks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        fav: Array.from(VSTATE.fav),
        seen: Array.from(VSTATE.seen)
      }));
    } catch (e) {
      console.warn('Could not persist marks:', e);
    }
    updateMarkCounters();
  }

  function updateMarkCounters() {
    const fEl = document.getElementById('top-fav-count');
    const sEl = document.getElementById('top-seen-count');
    if (fEl) fEl.textContent = VSTATE.fav.size;
    if (sEl) sEl.textContent = VSTATE.seen.size;
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function starSvg(filled) {
    return `<svg viewBox="0 0 24 24" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.9"><path d="M12 3.6l2.5 5.1 5.6.8-4.05 3.95.95 5.6L12 16.4l-5 2.65.95-5.6L3.9 9.5l5.6-.8z"/></svg>`;
  }

  function checkSvg() {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M5 12.5l4.2 4.2L19 7.2"/></svg>`;
  }

  TW.initVehicles = async function (opts) {
    callbacks = Object.assign(callbacks, opts || {});
    loadMarks();
    updateMarkCounters();

    try {
      const res = await fetch('data/vehicles.json');
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();

      VSTATE.mans = data.mans || [];
      VSTATE.recs = data.recs || [];
      VSTATE.ctry = data.ctry || {};

      VSTATE.mans.forEach(m => { VSTATE.manByName[m.name] = m; });
      VSTATE.recs.forEach(r => {
        VSTATE.recById[r.id] = r;
        const countries = r.c || [];
        countries.forEach(iso => {
          if (!VSTATE.byCountry[iso]) VSTATE.byCountry[iso] = [];
          VSTATE.byCountry[iso].push(r);
        });
      });

      VSTATE.loaded = true;
      populateFilterSelects();
      bindFleetUI();
      TW.renderFleet();
      TW.renderMarksView();
      return { mansCount: VSTATE.mans.length, recsCount: VSTATE.recs.length };
    } catch (err) {
      console.warn('Vehicles dataset unavailable:', err);
      return { mansCount: 0, recsCount: 0 };
    }
  };

  TW.getVehiclesByCountry = function (iso) {
    return VSTATE.byCountry[iso] || [];
  };

  TW.searchVehiclesAndMans = function (query, limit = 5) {
    if (!VSTATE.loaded) return [];
    const q = (query || '').trim().toLowerCase();
    if (!q) return [];
    const out = [];
    for (let i = 0; i < VSTATE.mans.length && out.length < 2; i++) {
      const m = VSTATE.mans[i];
      if (m.name.toLowerCase().includes(q)) {
        out.push({ kind: 'man', label: m.name, sub: `${m.land} · ${m.n}`, data: m });
      }
    }
    for (let i = 0; i < VSTATE.recs.length && out.length < limit; i++) {
      const r = VSTATE.recs[i];
      if (r.name.toLowerCase().includes(q) || r.man.toLowerCase().includes(q) || (r.ops && r.ops.toLowerCase().includes(q))) {
        out.push({ kind: 'vehicle', label: r.name, sub: `${r.man} · ${r.grp}`, data: r });
      }
    }
    return out;
  };

  TW.openFleetFilteredByCountry = function (iso) {
    VSTATE.country = iso || 'all';
    VSTATE.grp = 'all';
    VSTATE.man = 'all';
    VSTATE.query = '';
    VSTATE.markFilter = 'all';
    VSTATE.visibleCount = VSTATE.pageSize;

    const cSel = document.getElementById('fleet-country');
    const mSel = document.getElementById('fleet-man');
    const qIn = document.getElementById('fleet-search');
    if (cSel) cSel.value = VSTATE.country;
    if (mSel) mSel.value = 'all';
    if (qIn) qIn.value = '';
    syncFleetChips();

    callbacks.onOpenFleet('fleet');
    TW.renderFleet();
  };

  TW.openFleetFilteredByMan = function (manName) {
    VSTATE.man = manName || 'all';
    VSTATE.country = 'all';
    VSTATE.grp = 'all';
    VSTATE.query = '';
    VSTATE.markFilter = 'all';
    VSTATE.visibleCount = VSTATE.pageSize;

    const cSel = document.getElementById('fleet-country');
    const mSel = document.getElementById('fleet-man');
    const qIn = document.getElementById('fleet-search');
    if (cSel) cSel.value = 'all';
    if (mSel) mSel.value = VSTATE.man;
    if (qIn) qIn.value = '';
    syncFleetChips();

    callbacks.onOpenFleet('fleet');
    TW.renderFleet();
  };

  TW.toggleFav = function (id) {
    if (VSTATE.fav.has(id)) VSTATE.fav.delete(id);
    else VSTATE.fav.add(id);
    saveMarks();
    refreshMarkButtons(id);
    TW.renderMarksView();
  };

  TW.toggleSeen = function (id) {
    if (VSTATE.seen.has(id)) VSTATE.seen.delete(id);
    else VSTATE.seen.add(id);
    saveMarks();
    refreshMarkButtons(id);
    TW.renderMarksView();
  };

  function refreshMarkButtons(id) {
    const isFav = VSTATE.fav.has(id);
    const isSeen = VSTATE.seen.has(id);
    document.querySelectorAll(`.v-fav-btn[data-id="${id}"]`).forEach(btn => {
      btn.classList.toggle('on', isFav);
      btn.innerHTML = starSvg(isFav);
    });
    document.querySelectorAll(`.v-seen-btn[data-id="${id}"]`).forEach(btn => {
      btn.classList.toggle('on', isSeen);
    });
  }

  function populateFilterSelects() {
    const manSel = document.getElementById('fleet-man');
    const ctrySel = document.getElementById('fleet-country');
    if (manSel) {
      const sorted = VSTATE.mans.slice().sort((a, b) => b.n - a.n);
      manSel.innerHTML = `<option value="all">${isEn() ? 'All Manufacturers' : 'Alle Hersteller'} (${sorted.length})</option>` +
        sorted.map(m => `<option value="${esc(m.name)}">${esc(m.name)} (${m.n})</option>`).join('');
      manSel.value = VSTATE.man;
    }
    if (ctrySel) {
      const isos = Object.keys(VSTATE.byCountry).sort((a, b) => VSTATE.byCountry[b].length - VSTATE.byCountry[a].length);
      ctrySel.innerHTML = `<option value="all">${isEn() ? 'All Countries' : 'Alle Länder'} (${isos.length})</option>` +
        isos.map(iso => {
          const cname = (VSTATE.ctry[iso] && VSTATE.ctry[iso].n) ? VSTATE.ctry[iso].n : iso;
          return `<option value="${esc(iso)}">${esc(cname)} (${VSTATE.byCountry[iso].length})</option>`;
        }).join('');
      ctrySel.value = VSTATE.country;
    }
  }

  function syncFleetChips() {
    document.querySelectorAll('#fleet-cat-pills .fcat-pill').forEach(p => {
      p.classList.toggle('active', p.dataset.grp === VSTATE.grp);
    });
    const mfFav = document.getElementById('fleet-only-fav');
    const mfSeen = document.getElementById('fleet-only-seen');
    if (mfFav) mfFav.classList.toggle('active', VSTATE.markFilter === 'fav');
    if (mfSeen) mfSeen.classList.toggle('active', VSTATE.markFilter === 'seen');
  }

  function getFilteredVehicles() {
    const q = VSTATE.query.trim().toLowerCase();
    return VSTATE.recs.filter(r => {
      if (VSTATE.grp !== 'all' && r.grp !== VSTATE.grp) return false;
      if (VSTATE.man !== 'all' && r.man !== VSTATE.man) return false;
      if (VSTATE.country !== 'all' && !(r.c && r.c.includes(VSTATE.country))) return false;
      if (VSTATE.markFilter === 'fav' && !VSTATE.fav.has(r.id)) return false;
      if (VSTATE.markFilter === 'seen' && !VSTATE.seen.has(r.id)) return false;
      if (q) {
        const hay = `${r.name} ${r.man} ${r.grp} ${r.ops || ''} ${r.art || ''} ${(r.c || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function buildVehicleCardHtml(r) {
    const isFav = VSTATE.fav.has(r.id);
    const isSeen = VSTATE.seen.has(r.id);
    const col = GRP_COLORS[r.grp] || '#88929E';
    const vmax = r.f && r.f.vmax ? r.f.vmax[0].split('·')[0].trim() : '';
    const countries = (r.c || []).slice(0, 5);

    return `
      <article class="vcard" data-id="${esc(r.id)}">
        <div class="vcard-media">
          ${r.img ? `<img src="${esc(r.img)}" alt="${esc(r.name)}" loading="lazy" />` : `<div class="vcard-placeholder"></div>`}
          <span class="vcat-tag"><i style="background:${col}"></i>${esc(grpLabel(r.grp))}</span>
          <div class="vmark-btns">
            <button class="vmark-btn v-fav-btn ${isFav ? 'on' : ''}" data-id="${esc(r.id)}" title="${isEn() ? 'Favorite' : 'Favorit'}">${starSvg(isFav)}</button>
            <button class="vmark-btn v-seen-btn ${isSeen ? 'on' : ''}" data-id="${esc(r.id)}" title="${isEn() ? 'Seen' : 'Gesehen'}">${checkSvg()}</button>
          </div>
        </div>
        <div class="vcard-body">
          <div class="vcard-top">
            <h4 class="vcard-name">${esc(r.name)}</h4>
            ${r.y ? `<span class="vcard-yr">${r.y}</span>` : ''}
          </div>
          <div class="vcard-sub">${esc(r.man)} ${r.art ? '· ' + esc(r.art) : ''}</div>
          <div class="vcard-meta">
            ${vmax ? `<span>${esc(vmax)}</span>` : ''}
            ${r.st ? `<span class="vst-tag vst-${esc(r.st)}">${esc(r.st)}</span>` : ''}
          </div>
          <div class="vcard-foot">
            <div class="vcard-cc">
              ${countries.map(iso => `<button class="vcc-btn" data-iso="${esc(iso)}">${esc(iso)}</button>`).join('')}
              ${(r.c && r.c.length > 5) ? `<span class="vcc-more">+${r.c.length - 5}</span>` : ''}
            </div>
            <span class="vcard-detail-link">${isEn() ? 'Details' : 'Details'}</span>
          </div>
        </div>
      </article>
    `;
  }

  function wireCardEvents(container) {
    container.querySelectorAll('.v-fav-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        TW.toggleFav(btn.dataset.id);
      });
    });
    container.querySelectorAll('.v-seen-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        TW.toggleSeen(btn.dataset.id);
      });
    });
    container.querySelectorAll('.vcc-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        callbacks.onSelectCountry(btn.dataset.iso);
      });
    });
    container.querySelectorAll('.vcard').forEach(card => {
      card.addEventListener('click', () => {
        TW.openVehicleDetail(card.dataset.id);
      });
    });
  }

  TW.renderFleet = function () {
    if (!VSTATE.loaded) return;
    const listEl = document.getElementById('fleet-list');
    const countEl = document.getElementById('fleet-count');
    const manInfoEl = document.getElementById('fleet-man-info');
    if (!listEl) return;

    // Update category pill labels for current language
    document.querySelectorAll('#fleet-cat-pills .fcat-pill').forEach(p => {
      p.textContent = grpLabel(p.dataset.grp);
    });

    // Show manufacturer summary banner if a single manufacturer is selected
    if (manInfoEl) {
      const m = VSTATE.man !== 'all' ? VSTATE.manByName[VSTATE.man] : null;
      if (m) {
        manInfoEl.classList.remove('hidden');
        manInfoEl.innerHTML = `<strong>${esc(m.name)}</strong> <span class="muted">· ${esc(m.land)} (${esc(m.sitz)})</span><p>${esc(m.info)}</p>`;
      } else {
        manInfoEl.classList.add('hidden');
      }
    }

    const filtered = getFilteredVehicles();
    if (countEl) {
      countEl.textContent = isEn()
        ? `${filtered.length} of ${VSTATE.recs.length} vehicles`
        : `${filtered.length} von ${VSTATE.recs.length} Fahrzeugen`;
    }

    if (!filtered.length) {
      listEl.innerHTML = `<div class="v-empty">${isEn() ? 'No matching vehicles found.' : 'Keine passenden Fahrzeuge gefunden.'}</div>`;
      return;
    }

    const slice = filtered.slice(0, VSTATE.visibleCount);
    let html = slice.map(buildVehicleCardHtml).join('');
    if (filtered.length > slice.length) {
      html += `<button id="fleet-more-btn" class="secondary-btn v-more-btn">${isEn() ? `Show more (${filtered.length - slice.length} remaining)` : `Mehr laden (${filtered.length - slice.length} weitere)`}</button>`;
    }
    listEl.innerHTML = html;
    wireCardEvents(listEl);

    const moreBtn = document.getElementById('fleet-more-btn');
    if (moreBtn) {
      moreBtn.addEventListener('click', () => {
        VSTATE.visibleCount += VSTATE.pageSize;
        TW.renderFleet();
      });
    }
  };

  TW.renderMarksView = function () {
    if (!VSTATE.loaded) return;
    const summaryEl = document.getElementById('marks-summary');
    const listEl = document.getElementById('marks-list');
    if (!summaryEl || !listEl) return;

    const total = VSTATE.recs.length;
    const seenCnt = VSTATE.seen.size;
    const favCnt = VSTATE.fav.size;

    const barsHtml = GRP_ORDER.map(g => {
      const grpTotal = VSTATE.recs.filter(r => r.grp === g).length;
      const grpSeen = VSTATE.recs.filter(r => r.grp === g && VSTATE.seen.has(r.id)).length;
      const pct = grpTotal ? Math.round((grpSeen / grpTotal) * 100) : 0;
      return `
        <div class="mprog-row">
          <span class="mprog-lbl"><i class="dot" style="background:${GRP_COLORS[g]}"></i>${esc(grpLabel(g))}</span>
          <div class="mprog-bar"><div style="width:${pct}%;background:${GRP_COLORS[g]}"></div></div>
          <span class="mprog-num">${grpSeen}/${grpTotal}</span>
        </div>
      `;
    }).join('');

    summaryEl.innerHTML = `
      <div class="marks-kpis">
        <div class="mkpi"><strong>${favCnt}</strong><span>${isEn() ? 'Favorites' : 'Favoriten'}</span></div>
        <div class="mkpi"><strong>${seenCnt} / ${total}</strong><span>${isEn() ? 'Seen' : 'Gesehen'}</span></div>
      </div>
      <div class="mprog-list">${barsHtml}</div>
    `;

    let recs = [];
    if (VSTATE.marksTab === 'fav') {
      recs = VSTATE.recs.filter(r => VSTATE.fav.has(r.id));
    } else if (VSTATE.marksTab === 'seen') {
      recs = VSTATE.recs.filter(r => VSTATE.seen.has(r.id));
    } else {
      recs = VSTATE.recs.filter(r => VSTATE.fav.has(r.id) || VSTATE.seen.has(r.id));
    }

    if (!recs.length) {
      listEl.innerHTML = `<div class="v-empty">${isEn() ? 'No favorites or seen vehicles marked yet. Click the star or checkmark on any train card.' : 'Noch keine Favoriten oder gesehene Fahrzeuge markiert. Nutze Stern oder Häkchen auf einer Fahrzeugkarte.'}</div>`;
      return;
    }

    listEl.innerHTML = recs.map(buildVehicleCardHtml).join('');
    wireCardEvents(listEl);
  };

  TW.openVehicleDetail = function (id) {
    const r = VSTATE.recById[id];
    if (!r) return;
    VSTATE.activeVehicleId = id;

    // Highlight operating countries on the 3D globe & stop rotation!
    const allIsos = (r.c || []).slice();
    if (allIsos.length) {
      callbacks.onHighlightCountries(allIsos);
    }

    const insp = document.getElementById('inspector');
    insp.classList.remove('hidden');

    const isFav = VSTATE.fav.has(r.id);
    const isSeen = VSTATE.seen.has(r.id);
    const col = GRP_COLORS[r.grp] || '#E05A2B';
    const labels = SPEC_LABELS[isEn() ? 'en' : 'de'];
    const m = VSTATE.manByName[r.man];

    document.getElementById('insp-badge').textContent = `${grpLabel(r.grp).toUpperCase()} · ${r.st || ''}`;
    document.getElementById('insp-badge').style.background = col + '33';
    document.getElementById('insp-badge').style.color = '#F2EFE8';
    document.getElementById('insp-title').textContent = r.name;
    document.getElementById('insp-sub').textContent = `${r.man}${r.y ? ' · ' + r.y : ''}${r.art ? ' · ' + r.art : ''}`;

    const specKeys = ['vmax', 'leistung', 'laenge', 'spur', 'strom', 'baujahre', 'anzahl', 'sitz', 'werk', 'betreiber'];
    const specRows = [];
    if (r.f) {
      specKeys.forEach(k => {
        if (r.f[k] && r.f[k][0]) {
          specRows.push(`<div class="insp-kv"><span>${esc(labels[k] || k)}</span><strong>${esc(r.f[k][0])}</strong></div>`);
        }
      });
    }

    const wikiLinks = (r.src || []).map(s =>
      `<a href="${esc(s.u)}" target="_blank" rel="noopener" class="vwiki-link">Wikipedia (${esc(s.l.toUpperCase())})</a>`
    ).join('');

    const cChips = (r.c || []).map(iso =>
      `<button class="vcc-btn" data-iso="${esc(iso)}">${esc(iso)}</button>`
    ).join('');

    document.getElementById('insp-body').innerHTML = `
      ${r.img ? `
        <div class="vinsp-hero">
          <img src="${esc(r.img)}" alt="${esc(r.name)}" />
          ${r.by ? `<div class="vinsp-cred">${esc(r.by)} · ${esc(r.lic || '')}</div>` : ''}
        </div>
      ` : ''}
      <div class="vinsp-actions">
        <button class="vact-btn v-fav-btn ${isFav ? 'on' : ''}" data-id="${esc(r.id)}">${starSvg(isFav)} <span>${isEn() ? 'Favorite' : 'Favorit'}</span></button>
        <button class="vact-btn v-seen-btn ${isSeen ? 'on' : ''}" data-id="${esc(r.id)}">${checkSvg()} <span>${isEn() ? 'Seen' : 'Gesehen'}</span></button>
      </div>
      ${r.note ? `<p class="vinsp-note">${esc(r.note)}</p>` : ''}
      ${cChips ? `<div class="vinsp-countries"><span class="vinsp-lbl">${isEn() ? 'Operating Countries' : 'Einsatzländer'}</span><div class="vcard-cc">${cChips}</div></div>` : ''}
      <div class="insp-grid vinsp-specs">${specRows.slice(0, 8).join('')}</div>
      ${m ? `<div class="vinsp-man"><strong>${esc(m.name)}</strong> (${esc(m.land)}) — ${esc(m.info)}</div>` : ''}
      ${wikiLinks ? `<div class="vinsp-links">${wikiLinks}</div>` : ''}
    `;

    const body = document.getElementById('insp-body');
    body.querySelectorAll('.v-fav-btn').forEach(b => b.addEventListener('click', () => {
      TW.toggleFav(r.id);
      TW.openVehicleDetail(r.id);
    }));
    body.querySelectorAll('.v-seen-btn').forEach(b => b.addEventListener('click', () => {
      TW.toggleSeen(r.id);
      TW.openVehicleDetail(r.id);
    }));
    body.querySelectorAll('.vcc-btn').forEach(b => b.addEventListener('click', () => {
      callbacks.onSelectCountry(b.dataset.iso);
    }));
  };

  TW.buildCountryVehiclesSnippet = function (iso) {
    const list = VSTATE.byCountry[iso] || [];
    if (!list.length) return '';

    const top = list.slice(0, 4);
    const itemsHtml = top.map(r => {
      const isFav = VSTATE.fav.has(r.id);
      const isSeen = VSTATE.seen.has(r.id);
      return `
        <div class="cveh-row" data-id="${esc(r.id)}">
          ${r.img ? `<img src="${esc(r.img)}" alt="${esc(r.name)}" loading="lazy" />` : `<div class="cveh-ph"></div>`}
          <div class="cveh-info">
            <strong>${esc(r.name)}</strong>
            <span>${esc(r.man)} · ${esc(grpLabel(r.grp))}</span>
          </div>
          <div class="cveh-marks">
            <button class="vmark-btn sm v-fav-btn ${isFav ? 'on' : ''}" data-id="${esc(r.id)}">${starSvg(isFav)}</button>
            <button class="vmark-btn sm v-seen-btn ${isSeen ? 'on' : ''}" data-id="${esc(r.id)}">${checkSvg()}</button>
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="cveh-sec">
        <div class="cveh-head">
          <span>${isEn() ? `Rolling Stock (${list.length})` : `Fahrzeuge (${list.length})`}</span>
          <button class="cveh-all-btn" data-iso="${esc(iso)}">${isEn() ? 'Show all' : 'Alle anzeigen'}</button>
        </div>
        <div class="cveh-list">${itemsHtml}</div>
      </div>
    `;
  };

  TW.wireCountryVehiclesSnippet = function (container) {
    container.querySelectorAll('.cveh-row').forEach(row => {
      row.addEventListener('click', () => TW.openVehicleDetail(row.dataset.id));
    });
    container.querySelectorAll('.v-fav-btn').forEach(b => b.addEventListener('click', (e) => {
      e.stopPropagation();
      TW.toggleFav(b.dataset.id);
    }));
    container.querySelectorAll('.v-seen-btn').forEach(b => b.addEventListener('click', (e) => {
      e.stopPropagation();
      TW.toggleSeen(b.dataset.id);
    }));
    const allBtn = container.querySelector('.cveh-all-btn');
    if (allBtn) {
      allBtn.addEventListener('click', () => TW.openFleetFilteredByCountry(allBtn.dataset.iso));
    }
  };

  TW.onLanguageChangedVehicles = function () {
    if (!VSTATE.loaded) return;
    populateFilterSelects();
    TW.renderFleet();
    TW.renderMarksView();
  };

  function bindFleetUI() {
    document.querySelectorAll('#fleet-cat-pills .fcat-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        VSTATE.grp = pill.dataset.grp;
        VSTATE.visibleCount = VSTATE.pageSize;
        syncFleetChips();
        TW.renderFleet();
      });
    });

    const manSel = document.getElementById('fleet-man');
    if (manSel) {
      manSel.addEventListener('change', () => {
        VSTATE.man = manSel.value;
        VSTATE.visibleCount = VSTATE.pageSize;
        TW.renderFleet();
      });
    }

    const cSel = document.getElementById('fleet-country');
    if (cSel) {
      cSel.addEventListener('change', () => {
        VSTATE.country = cSel.value;
        VSTATE.visibleCount = VSTATE.pageSize;
        TW.renderFleet();
        if (VSTATE.country !== 'all') callbacks.onSelectCountry(VSTATE.country);
      });
    }

    const qIn = document.getElementById('fleet-search');
    if (qIn) {
      qIn.addEventListener('input', () => {
        VSTATE.query = qIn.value;
        VSTATE.visibleCount = VSTATE.pageSize;
        TW.renderFleet();
      });
    }

    const mfFav = document.getElementById('fleet-only-fav');
    const mfSeen = document.getElementById('fleet-only-seen');
    if (mfFav) {
      mfFav.addEventListener('click', () => {
        VSTATE.markFilter = VSTATE.markFilter === 'fav' ? 'all' : 'fav';
        VSTATE.visibleCount = VSTATE.pageSize;
        syncFleetChips();
        TW.renderFleet();
      });
    }
    if (mfSeen) {
      mfSeen.addEventListener('click', () => {
        VSTATE.markFilter = VSTATE.markFilter === 'seen' ? 'all' : 'seen';
        VSTATE.visibleCount = VSTATE.pageSize;
        syncFleetChips();
        TW.renderFleet();
      });
    }

    document.querySelectorAll('.marks-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        VSTATE.marksTab = btn.dataset.mtab;
        document.querySelectorAll('.marks-tab-btn').forEach(b => b.classList.toggle('active', b === btn));
        TW.renderMarksView();
      });
    });
  }
})(window.TrainWorld);
