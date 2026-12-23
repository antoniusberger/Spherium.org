/* ============================================================================
   HANDGEZEICHNETE DIY-THAILAND-KARTE (8 REGIONEN) & MINI-KARTE
   ============================================================================ */

const THAILAND_OUTLINE_PATH =
  'M 118,86 L 146,56 L 178,60 L 198,86 L 216,102 L 244,108 L 282,118 L 328,136 L 340,168 ' +
  'L 334,202 L 296,214 L 254,224 L 246,244 L 274,264 L 278,292 L 260,302 L 238,274 L 214,258 ' +
  'L 196,248 L 176,262 L 168,298 L 176,336 L 196,374 L 204,404 L 228,426 L 242,450 L 222,464 ' +
  'L 196,456 L 178,430 L 162,404 L 142,390 L 128,366 L 132,332 L 142,298 L 138,266 L 116,226 ' +
  'L 106,184 L 108,136 Z';

const REGION_PATHS = {
  north:     'M 106,86 L 178,56 L 216,102 L 216,158 L 106,162 Z',
  isaan:     'M 216,102 L 342,134 L 336,204 L 252,226 L 216,194 Z',
  west:      'M 104,162 L 164,162 L 178,264 L 168,300 L 132,298 L 104,226 Z',
  central:   'M 164,162 L 216,158 L 252,226 L 238,248 L 196,250 L 176,264 Z',
  east:      'M 238,224 L 284,244 L 282,306 L 236,304 L 214,258 Z',
  andaman:   'M 122,298 L 160,298 L 166,406 L 142,412 L 120,368 Z',
  gulf:      'M 160,298 L 198,304 L 206,406 L 166,406 Z',
  deepsouth: 'M 162,404 L 246,404 L 246,468 L 162,468 Z',
};

const REGION_FILLS = {
  north: '#2D6147',
  isaan: '#B58224',
  west: '#3E6B4C',
  central: '#9E3F24',
  east: '#4B7A5A',
  andaman: '#265466',
  gulf: '#386E7A',
  deepsouth: '#1F4D38',
};

function renderThailandMap() {
  const container = document.getElementById('regionMapContainer');
  if (!container) return;
  const de = state.lang === 'de';

  const shapes = REGIONS.map(r => {
    const active = state.selectedMapRegion === r.id ? 'active' : '';
    return `<path class="map-region-shape ${active}" data-region="${r.id}" d="${REGION_PATHS[r.id]}" fill="${REGION_FILLS[r.id]}" fill-opacity="0.30" stroke="var(--ink-soft)" stroke-width="1" stroke-dasharray="4 2.5"><title>${esc(getRegionName(r.id))}</title></path>`;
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
    <svg class="namibia-svg" viewBox="0 0 420 500" role="img" aria-label="Thailand Karte mit 8 Naturräumen">
      <defs>
        <pattern id="thaiSea" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(-20)">
          <line x1="0" y1="6" x2="12" y2="6" stroke="var(--slate)" stroke-width="0.65" stroke-opacity="0.24"/>
        </pattern>
        <clipPath id="thaiClip"><path d="${THAILAND_OUTLINE_PATH}"/></clipPath>
      </defs>

      <rect x="6" y="6" width="408" height="488" fill="var(--card)" stroke="var(--border)" stroke-width="1.6"/>
      <rect x="11" y="11" width="398" height="478" fill="none" stroke="var(--rule-strong)" stroke-width="0.7" stroke-dasharray="6 3"/>

      <!-- Andamanensee & Golf von Thailand -->
      <rect x="11" y="255" width="398" height="234" fill="url(#thaiSea)"/>
      <text x="68" y="388" transform="rotate(-72 68 388)" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="11.5" fill="var(--slate)" opacity="0.78" letter-spacing="2">
        ${de ? 'ANDAMANENSEE' : 'ANDAMAN SEA'}
      </text>
      <text x="294" y="370" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="11" fill="var(--slate)" opacity="0.78" letter-spacing="1.8">
        ${de ? 'GOLF VON' : 'GULF OF'}
      </text>
      <text x="294" y="385" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="11" fill="var(--slate)" opacity="0.78" letter-spacing="1.8">
        THAILAND
      </text>

      <!-- Nachbarländer -->
      <text x="58" y="176" transform="rotate(-75 58 176)" text-anchor="middle" font-family="Courier New, monospace" font-size="9.5" fill="var(--ink-muted)" letter-spacing="3">MYANMAR</text>
      <text x="278" y="88" text-anchor="middle" font-family="Courier New, monospace" font-size="9.5" fill="var(--ink-muted)" letter-spacing="3">LAOS</text>
      <text x="332" y="246" text-anchor="middle" font-family="Courier New, monospace" font-size="8.5" fill="var(--ink-muted)" letter-spacing="1.5">${de ? 'KAMBODSCHA' : 'CAMBODIA'}</text>
      <text x="218" y="482" text-anchor="middle" font-family="Courier New, monospace" font-size="9" fill="var(--ink-muted)" letter-spacing="2.5">MALAYSIA</text>

      <!-- Thailand Grundfläche & 8 Regionen -->
      <path d="${THAILAND_OUTLINE_PATH}" fill="var(--page)"/>
      <g clip-path="url(#thaiClip)">
        ${shapes}
        <!-- Berg-Schraffuren Norden & Tenasserim -->
        <path d="M 126,104 L 133,92 L 140,104 M 156,92 L 163,80 L 170,92 M 120,214 L 127,202 L 134,214" fill="none" stroke="var(--ink-soft)" stroke-width="1.1" opacity="0.58"/>
      </g>

      <!-- Mekong-Linie Nordosten -->
      <path d="M 216,102 L 244,108 L 282,118 L 328,136 L 340,168 L 334,202" fill="none" stroke="var(--slate)" stroke-width="2" opacity="0.65"/>

      <!-- Außenkontur -->
      <path d="${THAILAND_OUTLINE_PATH}" fill="none" stroke="var(--ink)" stroke-width="2.1" stroke-linejoin="round"/>

      <!-- Städte / Hotspots -->
      <g transform="translate(138,108)">
        <circle r="2.8" fill="var(--ink)"/>
        <text x="-6" y="3" text-anchor="end" font-family="Courier New, monospace" font-size="7.5" fill="var(--ink)">Chiang Mai</text>
      </g>
      <g transform="translate(194,244)">
        <rect x="-3.5" y="-3.5" width="7" height="7" fill="var(--terra)" stroke="var(--card)" stroke-width="1"/>
        <text x="-7" y="3" text-anchor="end" font-family="Courier New, monospace" font-size="8" font-weight="700" fill="var(--ink)">Bangkok</text>
      </g>

      ${pins}

      <!-- Kompassrose -->
      <g transform="translate(56,56)" color="var(--ink)">
        <circle r="18" fill="var(--card)" fill-opacity="0.86" stroke="currentColor" stroke-width="1"/>
        <polygon points="0,-14 3.5,-2 0,-4 -3.5,-2" fill="var(--sage)"/>
        <polygon points="0,14 3.5,2 0,4 -3.5,2" fill="currentColor" opacity="0.45"/>
        <polygon points="14,0 2,3.5 4,0 2,-3.5" fill="currentColor" opacity="0.45"/>
        <polygon points="-14,0 -2,3.5 -4,0 -2,-3.5" fill="currentColor" opacity="0.45"/>
        <text y="-21" text-anchor="middle" font-family="Courier New, monospace" font-size="8.5" font-weight="700" fill="var(--sage)">N</text>
      </g>

      <!-- Maßstab 0–200–400 km -->
      <g transform="translate(292,438)">
        <rect x="0" y="0" width="46" height="6" fill="var(--ink)"/>
        <rect x="46" y="0" width="46" height="6" fill="var(--card)" stroke="var(--ink)" stroke-width="1"/>
        <text x="0" y="-4" font-family="Courier New, monospace" font-size="7.5" fill="var(--ink)">0</text>
        <text x="46" y="-4" text-anchor="middle" font-family="Courier New, monospace" font-size="7.5" fill="var(--ink)">200</text>
        <text x="92" y="-4" text-anchor="end" font-family="Courier New, monospace" font-size="7.5" fill="var(--ink)">400 km</text>
      </g>
    </svg>
  `;

  container.querySelectorAll('[data-region]').forEach(el => {
    el.addEventListener('click', () => {
      state.selectedMapRegion = el.getAttribute('data-region');
      renderMapTab();
    });
  });
}

function renderMiniMapSvg(activeRegions) {
  const set = new Set(activeRegions || []);
  const shapes = REGIONS.map(r => {
    const on = set.has(r.id);
    return `<path d="${REGION_PATHS[r.id]}" fill="${on ? 'var(--sage)' : 'var(--dim)'}" fill-opacity="${on ? '0.72' : '0.28'}" stroke="var(--ink-soft)" stroke-width="0.9"/>`;
  }).join('');
  return `
    <svg viewBox="92 44 264 432" aria-hidden="true">
      <defs><clipPath id="miniThaiClip"><path d="${THAILAND_OUTLINE_PATH}"/></clipPath></defs>
      <path d="${THAILAND_OUTLINE_PATH}" fill="var(--page)"/>
      <g clip-path="url(#miniThaiClip)">${shapes}</g>
      <path d="${THAILAND_OUTLINE_PATH}" fill="none" stroke="var(--ink)" stroke-width="2.5" stroke-linejoin="round"/>
    </svg>
  `;
}

function renderMapTab() {
  renderThailandMap();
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
      btn.addEventListener('click', () => {
        state.selectedMapRegion = btn.getAttribute('data-reg-leg');
        renderMapTab();
      });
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
      switchTab('catalog');
      renderCatalog();
    });
    detail.querySelectorAll('[data-open-entry]').forEach(ch => {
      ch.addEventListener('click', () => openDossier(ch.getAttribute('data-open-entry')));
    });
  }

  renderSeasonMatrix();
  renderClimateChart();
  renderOrdersPlate();
  renderSafetyKey();
}

function drawMiniMapOnCanvas(ctx, x, y, size, activeRegions, isDark) {
  ctx.save();
  ctx.translate(x + size * 0.16, y);
  const scale = size / 435;
  ctx.scale(scale, scale);
  ctx.translate(-92, -44);
  const set = new Set(activeRegions || []);
  const outline = new Path2D(THAILAND_OUTLINE_PATH);
  ctx.fillStyle = isDark ? '#26201B' : '#ECE8D9';
  ctx.fill(outline);
  ctx.save();
  ctx.clip(outline);
  for (const r of REGIONS) {
    const p = new Path2D(REGION_PATHS[r.id]);
    ctx.fillStyle = set.has(r.id) ? 'rgba(45,97,71,0.82)' : (isDark ? 'rgba(201,197,179,0.12)' : 'rgba(201,197,179,0.35)');
    ctx.fill(p);
  }
  ctx.restore();
  ctx.strokeStyle = isDark ? '#D8C7A8' : '#1C211A';
  ctx.lineWidth = 5;
  ctx.stroke(outline);
  ctx.restore();
}
