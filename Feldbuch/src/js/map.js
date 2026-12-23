/* ============================================================================
   HANDGEZEICHNETE DIY-NAMIBIA-KARTE (10 REGIONEN) & MINI-KARTE
   ============================================================================ */

// Geographisch präziser Namibia-Umriss (inkl. Caprivi-Zipfel) in viewBox 0 0 460 500
const NAMIBIA_OUTLINE_PATH =
  'M 105,82 L 154,68 L 288,72 L 324,79 L 408,58 L 430,74 L 414,88 L 336,96 L 310,104 ' +
  'L 310,204 L 282,212 L 282,422 L 254,442 L 222,452 L 194,434 L 180,398 ' +
  'L 158,342 L 136,274 L 116,196 L 106,128 Z';

// 10 schematische Naturraum-Polygone innerhalb Namibias
const REGION_PATHS = {
  kaokoland:  'M 106,84 L 154,70 L 188,71 L 192,150 L 128,154 L 114,126 Z',
  etosha:     'M 188,71 L 308,76 L 308,154 L 278,168 L 192,152 Z',
  caprivi:    'M 308,76 L 406,60 L 427,74 L 412,86 L 334,94 L 308,104 Z',
  damaraland: 'M 124,154 L 194,152 L 214,210 L 146,216 L 128,186 Z',
  waterberg:  'M 194,152 L 278,168 L 308,156 L 308,204 L 280,212 L 280,264 L 212,262 L 214,210 Z',
  spitzkoppe: 'M 146,216 L 214,210 L 212,264 L 158,266 Z',
  coast:      'M 106,84 L 128,154 L 146,216 L 158,266 L 166,342 L 186,410 L 178,400 L 156,342 L 134,274 L 114,196 L 106,128 Z',
  namib:      'M 158,266 L 212,264 L 222,358 L 194,394 L 180,398 L 166,342 Z',
  kalahari:   'M 212,262 L 280,264 L 280,368 L 222,358 Z',
  fishriver:  'M 194,394 L 222,358 L 280,368 L 280,420 L 254,440 L 222,450 L 194,432 Z',
};

const REGION_FILLS = {
  kaokoland: '#B57A2E',
  etosha: '#9A3B22',
  caprivi: '#4B664E',
  damaraland: '#A85C32',
  waterberg: '#7A824D',
  spitzkoppe: '#C48A47',
  coast: '#2D4D5E',
  namib: '#C96238',
  kalahari: '#B85A34',
  fishriver: '#8F4D32',
};

function renderNamibiaMap() {
  const container = document.getElementById('regionMapContainer');
  if (!container) return;

  const regionShapes = REGIONS.map(r => {
    const active = state.selectedMapRegion === r.id ? 'active' : '';
    const fill = REGION_FILLS[r.id] || '#B57A2E';
    return `<path class="map-region-shape ${active}" data-region="${r.id}" d="${REGION_PATHS[r.id]}" fill="${fill}" fill-opacity="0.28" stroke="var(--ink-soft)" stroke-width="1" stroke-dasharray="4 2.5"><title>${esc(getRegionName(r.id))}</title></path>`;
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
    <svg class="namibia-svg" viewBox="0 0 460 500" role="img" aria-label="Namibia Karte mit 10 Naturräumen">
      <defs>
        <pattern id="seaHatch" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(-22)">
          <line x1="0" y1="6" x2="12" y2="6" stroke="var(--slate)" stroke-width="0.65" stroke-opacity="0.26"/>
        </pattern>
        <clipPath id="namClip"><path d="${NAMIBIA_OUTLINE_PATH}"/></clipPath>
      </defs>

      <!-- Pergament-Rahmen -->
      <rect x="6" y="6" width="448" height="488" fill="var(--card)" stroke="var(--border)" stroke-width="1.6"/>
      <rect x="11" y="11" width="438" height="478" fill="none" stroke="var(--rule-strong)" stroke-width="0.7" stroke-dasharray="6 3"/>

      <!-- Atlantik-Schraffur links -->
      <path d="M 11,11 L 106,11 L 105,82 L 106,128 L 116,196 L 136,274 L 158,342 L 180,398 L 194,434 L 194,489 L 11,489 Z" fill="url(#seaHatch)"/>
      <text x="58" y="300" transform="rotate(-76 58 300)" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="13" fill="var(--slate)" opacity="0.78" letter-spacing="3">
        ${state.lang === 'de' ? 'ATLANTISCHER OZEAN' : 'ATLANTIC OCEAN'}
      </text>
      <text x="82" y="328" transform="rotate(-76 82 328)" text-anchor="middle" font-family="Courier New, monospace" font-size="7.5" fill="var(--slate)" opacity="0.65">
        BENGUELA-STROM ↑
      </text>

      <!-- Nachbarländer-Beschriftung -->
      <text x="235" y="42" text-anchor="middle" font-family="Courier New, monospace" font-size="10" fill="var(--ink-muted)" letter-spacing="4">ANGOLA</text>
      <text x="366" y="290" text-anchor="middle" font-family="Courier New, monospace" font-size="10" fill="var(--ink-muted)" letter-spacing="3">BOTSWANA</text>
      <text x="310" y="468" text-anchor="middle" font-family="Courier New, monospace" font-size="10" fill="var(--ink-muted)" letter-spacing="2.5">${state.lang === 'de' ? 'SÜDAFRIKA' : 'SOUTH AFRICA'}</text>
      <text x="394" y="44" text-anchor="middle" font-family="Courier New, monospace" font-size="8" fill="var(--ink-muted)">ZAMBIA</text>

      <!-- Namibia Grundfläche & 10 Regionen -->
      <path d="${NAMIBIA_OUTLINE_PATH}" fill="var(--page)"/>
      <g clip-path="url(#namClip)">
        ${regionShapes}
        <!-- Etosha-Pfanne -->
        <ellipse cx="222" cy="112" rx="22" ry="9" fill="#FAF6EE" fill-opacity="0.88" stroke="var(--ink-muted)" stroke-width="0.9" stroke-dasharray="2 1.5"/>
        <!-- Dünenkämme Namib -->
        <path d="M 164,284 Q 174,276 184,284 T 202,284 M 168,308 Q 180,298 192,308 T 212,308 M 176,348 Q 188,338 200,348" fill="none" stroke="var(--terra)" stroke-width="1" opacity="0.55"/>
        <!-- Berg-Schraffuren Brandberg / Kaokoland / Naukluft -->
        <path d="M 142,96 L 148,86 L 154,96 M 156,192 L 163,180 L 170,192 M 178,244 L 184,233 L 190,244 M 242,202 L 250,194 L 258,202" fill="none" stroke="var(--ink-soft)" stroke-width="1.1" opacity="0.6"/>
        <!-- Kalahari Längsdünen -->
        <path d="M 234,288 L 270,304 M 232,312 L 272,330 M 238,338 L 272,354" stroke="var(--ochre)" stroke-width="0.9" opacity="0.5"/>
        <!-- Fischfluss-Canyon Linie -->
        <path d="M 228,390 Q 222,406 230,420 T 226,442" fill="none" stroke="var(--terra)" stroke-width="1.6" opacity="0.72"/>
      </g>

      <!-- Namibia Außenkontur (Tusche) -->
      <path d="${NAMIBIA_OUTLINE_PATH}" fill="none" stroke="var(--ink)" stroke-width="2.1" stroke-linejoin="round"/>

      <!-- Wendekreis des Steinbocks 23.5°S -->
      <line x1="20" y1="282" x2="440" y2="282" stroke="var(--terra)" stroke-width="0.95" stroke-dasharray="5 3" opacity="0.65"/>
      <text x="434" y="277" text-anchor="end" font-family="Courier New, monospace" font-size="7.2" fill="var(--terra)">23.5°S ${state.lang === 'de' ? 'Wendekreis d. Steinbocks' : 'Tropic of Capricorn'}</text>

      <!-- Windhoek Hauptstadt-Marker -->
      <g transform="translate(226,252)">
        <rect x="-3.5" y="-3.5" width="7" height="7" fill="var(--terra)" stroke="var(--card)" stroke-width="1"/>
        <text x="8" y="3" font-family="Courier New, monospace" font-size="8.2" font-weight="700" fill="var(--ink)">Windhoek</text>
      </g>

      <!-- Regionen-Pins -->
      ${pins}

      <!-- Kompassrose unten links -->
      <g transform="translate(64,424)" color="var(--ink)">
        <circle r="20" fill="var(--card)" fill-opacity="0.86" stroke="currentColor" stroke-width="1"/>
        <polygon points="0,-16 4,-2 0,-5 -4,-2" fill="var(--terra)"/>
        <polygon points="0,16 4,2 0,5 -4,2" fill="currentColor" opacity="0.45"/>
        <polygon points="16,0 2,4 5,0 2,-4" fill="currentColor" opacity="0.45"/>
        <polygon points="-16,0 -2,4 -5,0 -2,-4" fill="currentColor" opacity="0.45"/>
        <text y="-23" text-anchor="middle" font-family="Courier New, monospace" font-size="9" font-weight="700" fill="var(--terra)">N</text>
      </g>

      <!-- Maßstab 0–200–400 km -->
      <g transform="translate(316,422)">
        <rect x="0" y="0" width="50" height="6" fill="var(--ink)"/>
        <rect x="50" y="0" width="50" height="6" fill="var(--card)" stroke="var(--ink)" stroke-width="1"/>
        <text x="0" y="-4" font-family="Courier New, monospace" font-size="7.5" fill="var(--ink)">0</text>
        <text x="50" y="-4" text-anchor="middle" font-family="Courier New, monospace" font-size="7.5" fill="var(--ink)">200</text>
        <text x="100" y="-4" text-anchor="end" font-family="Courier New, monospace" font-size="7.5" fill="var(--ink)">400 km</text>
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
    return `<path d="${REGION_PATHS[r.id]}" fill="${on ? 'var(--terra)' : 'var(--dim)'}" fill-opacity="${on ? '0.68' : '0.28'}" stroke="var(--ink-soft)" stroke-width="0.9"/>`;
  }).join('');
  return `
    <svg viewBox="90 48 355 415" aria-hidden="true">
      <defs><clipPath id="miniNamClip"><path d="${NAMIBIA_OUTLINE_PATH}"/></clipPath></defs>
      <path d="${NAMIBIA_OUTLINE_PATH}" fill="var(--page)"/>
      <g clip-path="url(#miniNamClip)">${shapes}</g>
      <path d="${NAMIBIA_OUTLINE_PATH}" fill="none" stroke="var(--ink)" stroke-width="2.5" stroke-linejoin="round"/>
    </svg>
  `;
}

function renderMapTab() {
  renderNamibiaMap();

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
          <h3 class="type" style="margin:0.15rem 0 0;font-size:1.1rem;font-weight:400;">${esc(getRegionName(reg.id))}</h3>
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
    const fBtn = document.getElementById('mapFilterCatalogBtn');
    if (fBtn) {
      fBtn.addEventListener('click', () => {
        state.regionFilter = reg.id;
        const sel = document.getElementById('regionSelect');
        if (sel) sel.value = reg.id;
        switchTab('catalog');
        renderCatalog();
      });
    }
    detail.querySelectorAll('[data-open-entry]').forEach(ch => {
      ch.addEventListener('click', () => openDossier(ch.getAttribute('data-open-entry')));
    });
  }

  renderSeasonMatrix();
  renderClimateChart();
  renderHornsPlate();
  renderScorpionKey();
}

// Zeichnet eine schlichte Namibia-Mini-Karte direkt auf einen HTML5 Canvas (für Tab 4)
function drawMiniMapOnCanvas(ctx, x, y, size, activeRegions, isDark) {
  ctx.save();
  ctx.translate(x, y);
  const scale = size / 360;
  ctx.scale(scale, scale);
  ctx.translate(-92, -50);
  const set = new Set(activeRegions || []);
  const outline = new Path2D(NAMIBIA_OUTLINE_PATH);
  ctx.fillStyle = isDark ? '#2B201B' : '#ECE2CE';
  ctx.fill(outline);
  ctx.save();
  ctx.clip(outline);
  for (const r of REGIONS) {
    const p = new Path2D(REGION_PATHS[r.id]);
    ctx.fillStyle = set.has(r.id) ? 'rgba(154,59,34,0.78)' : (isDark ? 'rgba(207,195,172,0.12)' : 'rgba(207,195,172,0.35)');
    ctx.fill(p);
  }
  ctx.restore();
  ctx.strokeStyle = isDark ? '#D8C7A8' : '#231A14';
  ctx.lineWidth = 5;
  ctx.stroke(outline);
  ctx.restore();
}
