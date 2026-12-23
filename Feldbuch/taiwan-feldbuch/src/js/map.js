/* ============================================================================
   HANDGEZEICHNETE DIY-TAIWAN-KARTE (8 REGIONEN) & MINI-KARTE
   ============================================================================ */

const TAIWAN_OUTLINE_PATH =
  'M 250,74 L 278,94 L 288,128 L 280,174 L 266,232 L 254,286 L 234,344 L 210,398 ' +
  'L 196,432 L 180,424 L 166,386 L 146,336 L 132,282 L 134,228 L 152,174 L 186,124 L 222,88 Z';

const REGION_PATHS = {
  north:   'M 184,124 L 250,72 L 290,94 L 290,148 L 198,154 Z',
  central: 'M 180,152 L 250,148 L 238,298 L 182,306 L 166,220 Z',
  west:    'M 130,228 L 168,152 L 184,306 L 178,342 L 144,338 L 130,282 Z',
  south:   'M 144,336 L 236,338 L 212,402 L 196,434 L 178,426 L 164,386 Z',
  east:    'M 248,148 L 290,146 L 282,176 L 264,254 L 238,252 Z',
  rift:    'M 238,252 L 264,254 L 256,288 L 236,342 L 210,340 Z',
  islands: 'M 272,338 A 8,8 0 1,0 288,338 A 8,8 0 1,0 272,338 Z M 274,394 A 11,11 0 1,0 296,394 A 11,11 0 1,0 274,394 Z',
  strait:  'M 88,248 A 14,18 0 1,0 116,248 A 14,18 0 1,0 88,248 Z',
};

const REGION_FILLS = {
  north: '#2E5E4E',
  central: '#9C3528',
  west: '#B6812A',
  south: '#C46835',
  east: '#244F68',
  rift: '#4F7A52',
  islands: '#346E78',
  strait: '#8C7A42',
};

function renderTaiwanMap() {
  const container = document.getElementById('regionMapContainer');
  if (!container) return;
  const de = state.lang === 'de';

  const mainShapes = ['north','central','west','south','east','rift'].map(id => {
    const active = state.selectedMapRegion === id ? 'active' : '';
    return `<path class="map-region-shape ${active}" data-region="${id}" d="${REGION_PATHS[id]}" fill="${REGION_FILLS[id]}" fill-opacity="0.30" stroke="var(--ink-soft)" stroke-width="1" stroke-dasharray="4 2.5"><title>${esc(getRegionName(id))}</title></path>`;
  }).join('');

  const islandShapes = ['islands','strait'].map(id => {
    const active = state.selectedMapRegion === id ? 'active' : '';
    return `<path class="map-region-shape ${active}" data-region="${id}" d="${REGION_PATHS[id]}" fill="${REGION_FILLS[id]}" fill-opacity="0.42" stroke="var(--ink)" stroke-width="1.6"><title>${esc(getRegionName(id))}</title></path>`;
  }).join('');

  const pins = REGIONS.map(r => {
    const active = state.selectedMapRegion === r.id ? 'active' : '';
    return `
      <g class="map-pin ${active}" data-region="${r.id}" transform="translate(${r.cx},${r.cy})">
        <circle r="9" fill="var(--ink)" stroke="var(--card)" stroke-width="1.5"/>
        <text y="3.3" text-anchor="middle" font-family="Courier New, monospace" font-size="9" font-weight="700" fill="var(--card)">${r.num}</text>
      </g>`;
  }).join('');

  container.innerHTML = `
    <svg class="namibia-svg" viewBox="0 0 400 500" role="img" aria-label="Taiwan Karte mit 8 Regionen">
      <defs>
        <pattern id="twnSea" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(-22)">
          <line x1="0" y1="6" x2="12" y2="6" stroke="var(--slate)" stroke-width="0.65" stroke-opacity="0.24"/>
        </pattern>
        <clipPath id="twnClip"><path d="${TAIWAN_OUTLINE_PATH}"/></clipPath>
      </defs>

      <rect x="6" y="6" width="388" height="488" fill="var(--card)" stroke="var(--border)" stroke-width="1.6"/>
      <rect x="11" y="11" width="378" height="478" fill="url(#twnSea)"/>
      <rect x="11" y="11" width="378" height="478" fill="none" stroke="var(--rule-strong)" stroke-width="0.7" stroke-dasharray="6 3"/>

      <!-- Meeresbeschriftung -->
      <text x="64" y="150" transform="rotate(-70 64 150)" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="11.5" fill="var(--slate)" opacity="0.78" letter-spacing="2">
        ${de ? 'TAIWANSTRASSE' : 'TAIWAN STRAIT'}
      </text>
      <text x="336" y="218" transform="rotate(-76 336 218)" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="12" fill="var(--slate)" opacity="0.78" letter-spacing="2.2">
        ${de ? 'PAZIFISCHER OZEAN' : 'PACIFIC OCEAN'}
      </text>
      <text x="356" y="242" transform="rotate(-76 356 242)" text-anchor="middle" font-family="Courier New, monospace" font-size="7.5" fill="var(--slate)" opacity="0.65">
        KUROSHIO ↑
      </text>

      <!-- Vorgelagerte Inseln (Penghu, Lüdao, Lanyu) -->
      ${islandShapes}
      <text x="100" y="278" text-anchor="middle" font-family="Courier New, monospace" font-size="7.2" fill="var(--ink-soft)">Penghu</text>
      <text x="298" y="341" font-family="Courier New, monospace" font-size="7" fill="var(--ink-soft)">Lüdao</text>
      <text x="304" y="397" font-family="Courier New, monospace" font-size="7" fill="var(--ink-soft)">Lanyu</text>

      <!-- Hauptinsel Taiwan -->
      <path d="${TAIWAN_OUTLINE_PATH}" fill="var(--page)"/>
      <g clip-path="url(#twnClip)">
        ${mainShapes}
        <!-- Zentralgebirge Schraffur -->
        <path d="M 222,168 L 230,152 L 238,168 M 208,204 L 218,186 L 228,204 M 202,248 L 212,230 L 222,248 M 196,292 L 206,274 L 216,292" fill="none" stroke="var(--ink-soft)" stroke-width="1.2" opacity="0.62"/>
      </g>
      <path d="${TAIWAN_OUTLINE_PATH}" fill="none" stroke="var(--ink)" stroke-width="2.1" stroke-linejoin="round"/>

      <!-- Wendekreis des Krebses 23.5°N -->
      <line x1="18" y1="262" x2="382" y2="262" stroke="var(--terra)" stroke-width="0.95" stroke-dasharray="5 3" opacity="0.68"/>
      <text x="376" y="257" text-anchor="end" font-family="Courier New, monospace" font-size="7.2" fill="var(--terra)">23.5°N ${de ? 'Wendekreis d. Krebses' : 'Tropic of Cancer'}</text>

      <!-- Taipeh & Yushan -->
      <g transform="translate(242,102)">
        <rect x="-3.5" y="-3.5" width="7" height="7" fill="var(--terra)" stroke="var(--card)" stroke-width="1"/>
        <text x="-8" y="3" text-anchor="end" font-family="Courier New, monospace" font-size="8" font-weight="700" fill="var(--ink)">${de ? 'Taipeh' : 'Taipei'}</text>
      </g>
      <g transform="translate(206,258)">
        <polygon points="0,-5 4.5,3 -4.5,3" fill="var(--terra)"/>
        <text x="-7" y="2" text-anchor="end" font-family="Courier New, monospace" font-size="7" font-weight="700" fill="var(--ink)">Yushan 3.952m</text>
      </g>

      ${pins}

      <!-- Kompassrose -->
      <g transform="translate(56,56)" color="var(--ink)">
        <circle r="18" fill="var(--card)" fill-opacity="0.88" stroke="currentColor" stroke-width="1"/>
        <polygon points="0,-14 3.5,-2 0,-4 -3.5,-2" fill="var(--terra)"/>
        <polygon points="0,14 3.5,2 0,4 -3.5,2" fill="currentColor" opacity="0.45"/>
        <polygon points="14,0 2,3.5 4,0 2,-3.5" fill="currentColor" opacity="0.45"/>
        <polygon points="-14,0 -2,3.5 -4,0 -2,-3.5" fill="currentColor" opacity="0.45"/>
        <text y="-21" text-anchor="middle" font-family="Courier New, monospace" font-size="8.5" font-weight="700" fill="var(--terra)">N</text>
      </g>

      <!-- Maßstab 0–50–100 km -->
      <g transform="translate(274,452)">
        <rect x="0" y="0" width="46" height="6" fill="var(--ink)"/>
        <rect x="46" y="0" width="46" height="6" fill="var(--card)" stroke="var(--ink)" stroke-width="1"/>
        <text x="0" y="-4" font-family="Courier New, monospace" font-size="7.5" fill="var(--ink)">0</text>
        <text x="46" y="-4" text-anchor="middle" font-family="Courier New, monospace" font-size="7.5" fill="var(--ink)">50</text>
        <text x="92" y="-4" text-anchor="end" font-family="Courier New, monospace" font-size="7.5" fill="var(--ink)">100 km</text>
      </g>
    </svg>
  `;

  container.querySelectorAll('[data-region]').forEach(el => {
    el.addEventListener('click', () => { state.selectedMapRegion = el.getAttribute('data-region'); renderMapTab(); });
  });
}

function renderMiniMapSvg(activeRegions) {
  const set = new Set(activeRegions || []);
  const shapes = ['north','central','west','south','east','rift'].map(id => {
    const on = set.has(id);
    return `<path d="${REGION_PATHS[id]}" fill="${on ? 'var(--terra)' : 'var(--dim)'}" fill-opacity="${on ? '0.72' : '0.28'}" stroke="var(--ink-soft)" stroke-width="0.9"/>`;
  }).join('');
  return `
    <svg viewBox="78 58 232 390" aria-hidden="true">
      <defs><clipPath id="miniTwnClip"><path d="${TAIWAN_OUTLINE_PATH}"/></clipPath></defs>
      <path d="${REGION_PATHS.strait}" fill="${set.has('strait') ? 'var(--terra)' : 'var(--dim)'}" stroke="var(--ink)" stroke-width="1.5"/>
      <path d="${REGION_PATHS.islands}" fill="${set.has('islands') ? 'var(--terra)' : 'var(--dim)'}" stroke="var(--ink)" stroke-width="1.5"/>
      <path d="${TAIWAN_OUTLINE_PATH}" fill="var(--page)"/>
      <g clip-path="url(#miniTwnClip)">${shapes}</g>
      <path d="${TAIWAN_OUTLINE_PATH}" fill="none" stroke="var(--ink)" stroke-width="2.5" stroke-linejoin="round"/>
    </svg>
  `;
}

function renderMapTab() {
  renderTaiwanMap();
  const legend = document.getElementById('regionLegend');
  if (legend) {
    legend.innerHTML = REGIONS.map(r => {
      const cnt = ENTRIES.filter(e => e.regions.includes(r.id)).length;
      const active = state.selectedMapRegion === r.id ? 'active' : '';
      return `
        <button type="button" class="reg-leg-btn ${active}" data-reg-leg="${r.id}">
          <span class="reg-leg-num">${r.num}</span>
          <span class="reg-leg-name">${esc(getRegionShort(r.id))}</span>
          <span class="reg-leg-cnt">${cnt}</span>
        </button>`;
    }).join('');
    legend.querySelectorAll('[data-reg-leg]').forEach(btn => {
      btn.addEventListener('click', () => { state.selectedMapRegion = btn.getAttribute('data-reg-leg'); renderMapTab(); });
    });
  }

  const detail = document.getElementById('regionDetail');
  const reg = REGIONS.find(r => r.id === state.selectedMapRegion) || REGIONS[0];
  if (detail && reg) {
    const list = ENTRIES.filter(e => e.regions.includes(reg.id));
    detail.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.6rem;flex-wrap:wrap;">
        <div>
          <span class="cat-code">REGION ${String(reg.num).padStart(2, '0')} · ${esc(reg.elev)} · ${esc(reg.rain)}</span>
          <h3 class="type" style="margin:0.15rem 0 0;font-size:1.08rem;font-weight:400;">${esc(getRegionName(reg.id))}</h3>
        </div>
        <button type="button" class="btn btn-terra btn-sm" id="mapFilterCatalogBtn">${esc(t('regFilterBtn'))} (${list.length})</button>
      </div>
      <p style="margin:0;font-size:0.88rem;color:var(--ink-soft);">${esc(state.lang === 'en' ? reg.descEn : reg.descDe)}</p>
      <div class="info-box" style="padding:0.55rem 0.75rem;">
        <span class="lbl-sm">${esc(t('regBest'))}</span>
        <span style="font-size:0.85rem;">${esc(state.lang === 'en' ? reg.bestEn : reg.bestDe)}</span>
      </div>
      <div>
        <span class="lbl-sm">${esc(t('regSpecies'))} (${list.length})</span>
        <div class="region-species-list">
          ${list.map(e => `<button type="button" class="reg-sp-chip" data-open-entry="${esc(e.id)}">${esc(getEntryName(e))}</button>`).join('')}
        </div>
      </div>
    `;
    document.getElementById('mapFilterCatalogBtn')?.addEventListener('click', () => {
      state.regionFilter = reg.id;
      const sel = document.getElementById('regionSelect');
      if (sel) sel.value = reg.id;
      switchTab('catalog'); renderCatalog();
    });
    detail.querySelectorAll('[data-open-entry]').forEach(ch => ch.addEventListener('click', () => openDossier(ch.getAttribute('data-open-entry'))));
  }

  renderSeasonMatrix();
  renderClimateChart();
  renderElevationProfile();
  renderSafetyKey();
}

function drawMiniMapOnCanvas(ctx, x, y, size, activeRegions, isDark) {
  ctx.save();
  ctx.translate(x + size * 0.2, y);
  const scale = size / 390;
  ctx.scale(scale, scale);
  ctx.translate(-80, -60);
  const set = new Set(activeRegions || []);
  const outline = new Path2D(TAIWAN_OUTLINE_PATH);
  ctx.fillStyle = isDark ? '#26201B' : '#ECEAE0';
  ctx.fill(outline);
  ctx.save();
  ctx.clip(outline);
  for (const id of ['north','central','west','south','east','rift']) {
    const p = new Path2D(REGION_PATHS[id]);
    ctx.fillStyle = set.has(id) ? 'rgba(156,53,40,0.82)' : (isDark ? 'rgba(199,198,185,0.12)' : 'rgba(199,198,185,0.35)');
    ctx.fill(p);
  }
  ctx.restore();
  ctx.strokeStyle = isDark ? '#D8C7A8' : '#1A2022';
  ctx.lineWidth = 5;
  ctx.stroke(outline);
  ctx.restore();
}
