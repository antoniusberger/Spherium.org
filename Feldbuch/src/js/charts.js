/* ============================================================================
   DIAGRAMME & BESTIMMUNGSTAFELN (PHÄNOLOGIE, KLIMA, HORNFORMEN, UV-SCHLÜSSEL)
   ============================================================================ */

function buildPhenologyHtml(entry, activeMonth) {
  const mIdx = Math.max(0, Math.min(11, activeMonth));
  const monthsS = t('monthsS');
  const monthsF = t('monthsF');
  const axis = t('phenoAxis');
  const lbls = t('phenoLbl');
  const val = entry.months[mIdx];
  const note = state.lang === 'en' ? entry.phenoNoteEn : entry.phenoNoteDe;
  const isDry = mIdx >= 4 && mIdx <= 9;
  const seasonTag = isDry ? t('dDry') : t('dWet');

  const cols = entry.months.map((v, i) => `
    <button type="button" class="pheno-col ${i === mIdx ? 'active' : ''}" data-pm="${i}" title="${monthsF[i]}: ${lbls[v]}">
      <div class="pheno-bar-track"><div class="pheno-bar lvl-${v}"></div></div>
      <span class="pheno-m-lbl">${monthsS[i]}</span>
    </button>`).join('');

  return `
    <div class="graph-paper">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;">
        <span class="lbl-sm" style="margin:0;">${esc(t('dPheno'))}</span>
        <div class="ml-items" style="font-size:0.68rem;">
          <span class="ml-item"><span class="swatch sw-3"></span>3</span>
          <span class="ml-item"><span class="swatch sw-2"></span>2</span>
          <span class="ml-item"><span class="swatch sw-1"></span>1</span>
          <span class="ml-item"><span class="swatch sw-0"></span>0</span>
        </div>
      </div>
      <div class="pheno-chart-wrap">
        <div class="pheno-y-axis">
          <span>${esc(axis[0])}</span><span>${esc(axis[1])}</span><span>${esc(axis[2])}</span><span>${esc(axis[3])}</span>
        </div>
        <div class="pheno-bars-grid">${cols}</div>
      </div>
      <div class="pheno-season-brackets">
        <div class="ps-b ps-wet">${esc(t('dWet'))}</div>
        <div class="ps-b ps-dry">${esc(t('dDry'))}</div>
        <div class="ps-b ps-wet">${esc(t('dWet'))}</div>
      </div>
      <div class="pheno-readout" id="phenoReadout">
        <strong>${esc(monthsF[mIdx])}</strong> (${esc(seasonTag)}): <strong>${esc(lbls[val])}</strong>${note ? ' — ' + esc(note) : ''}
      </div>
    </div>
  `;
}

function renderSeasonMatrix() {
  const wrap = document.getElementById('seasonMatrixWrap');
  if (!wrap) return;
  const mS = t('monthsS');
  const rows = REGIONS.map(r => `
    <tr>
      <td class="st-reg">${r.num}. ${esc(getRegionShort(r.id))}</td>
      ${r.season.map(v => `<td class="sc-${v}">${v}</td>`).join('')}
    </tr>`).join('');

  wrap.innerHTML = `
    <table class="season-table">
      <thead>
        <tr>
          <th style="text-align:left;padding-left:0.55rem;">Region</th>
          ${mS.map(m => `<th>${m}</th>`).join('')}
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

function renderClimateChart() {
  const wrap = document.getElementById('climateChartWrap');
  if (!wrap) return;
  const data = CLIMATE[state.climateStation] || CLIMATE.windhoek;
  const mS = t('monthsS');
  const W = 680, H = 220, padL = 42, padR = 44, padT = 26, padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const maxTemp = 40;
  const maxRain = 120;
  const stepX = plotW / 12;

  const xOf = i => padL + stepX * i + stepX / 2;
  const yTemp = v => padT + plotH * (1 - v / maxTemp);
  const yRain = v => padT + plotH * (1 - v / maxRain);

  const rainBars = data.rain.map((r, i) => {
    const bh = Math.max(0, plotH * (r / maxRain));
    const bx = padL + stepX * i + stepX * 0.2;
    const bw = stepX * 0.6;
    return `<rect x="${bx.toFixed(1)}" y="${(padT + plotH - bh).toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" fill="var(--slate)" fill-opacity="0.45" stroke="var(--slate)" stroke-width="0.9"/>`;
  }).join('');

  const lineMax = data.tMax.map((v, i) => `${i === 0 ? 'M' : 'L'}${xOf(i).toFixed(1)},${yTemp(v).toFixed(1)}`).join(' ');
  const lineMin = data.tMin.map((v, i) => `${i === 0 ? 'M' : 'L'}${xOf(i).toFixed(1)},${yTemp(v).toFixed(1)}`).join(' ');
  const dotsMax = data.tMax.map((v, i) => `<circle cx="${xOf(i).toFixed(1)}" cy="${yTemp(v).toFixed(1)}" r="3.2" fill="var(--terra)"/>`).join('');
  const dotsMin = data.tMin.map((v, i) => `<circle cx="${xOf(i).toFixed(1)}" cy="${yTemp(v).toFixed(1)}" r="2.8" fill="var(--ochre)"/>`).join('');

  const yTicks = [0, 10, 20, 30, 40].map(v => {
    const y = yTemp(v).toFixed(1);
    return `
      <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="var(--rule)" stroke-dasharray="3 3"/>
      <text x="${padL - 6}" y="${+y + 3}" text-anchor="end" font-family="Courier New, monospace" font-size="9" fill="var(--ink-muted)">${v}°</text>
      <text x="${W - padR + 6}" y="${+y + 3}" text-anchor="start" font-family="Courier New, monospace" font-size="9" fill="var(--slate)">${v * 3} mm</text>`;
  }).join('');

  const xLabels = mS.map((m, i) => `<text x="${xOf(i).toFixed(1)}" y="${H - 10}" text-anchor="middle" font-family="Courier New, monospace" font-size="10" fill="var(--ink-soft)">${m}</text>`).join('');

  wrap.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.25rem;">
      <span class="mono" style="font-size:0.7rem;color:var(--ink-soft);">${esc(state.lang === 'en' ? data.nameEn : data.nameDe)}</span>
      <div class="ml-items" style="font-size:0.7rem;">
        <span class="ml-item"><span class="swatch" style="background:var(--terra);"></span>T max (°C)</span>
        <span class="ml-item"><span class="swatch" style="background:var(--ochre);"></span>T min (°C)</span>
        <span class="ml-item"><span class="swatch" style="background:var(--slate);opacity:0.65;"></span>${state.lang === 'de' ? 'Regen (mm)' : 'Rain (mm)'}</span>
      </div>
    </div>
    <svg class="climate-svg" viewBox="0 0 ${W} ${H}">
      ${yTicks}
      <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="var(--ink)" stroke-width="1.3"/>
      <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="var(--ink)" stroke-width="1.3"/>
      <line x1="${W - padR}" y1="${padT}" x2="${W - padR}" y2="${padT + plotH}" stroke="var(--slate)" stroke-width="1.1"/>
      ${rainBars}
      <path d="${lineMax}" fill="none" stroke="var(--terra)" stroke-width="2.2"/>
      <path d="${lineMin}" fill="none" stroke="var(--ochre)" stroke-width="2" stroke-dasharray="5 3"/>
      ${dotsMax}${dotsMin}
      ${xLabels}
    </svg>
  `;
}

function renderHornsPlate() {
  const grid = document.getElementById('hornsGrid');
  if (!grid) return;
  const horns = [
    { de: 'Spießbock (Oryx)', en: 'Gemsbok', noteDe: 'Bis 1 m, gerade Spieße (♂ & ♀)', noteEn: 'To 1 m, straight spears (♂ & ♀)',
      path: 'M46,60 L34,8 M54,60 L66,8 M42,46 L48,45 M39,34 L45,33 M58,46 L52,45 M61,34 L55,33' },
    { de: 'Großer Kudu', en: 'Greater Kudu', noteDe: 'Bis 1,4 m, 2,5 Spiralwindungen (nur ♂)', noteEn: 'To 1.4 m, 2.5 corkscrew turns (♂ only)',
      path: 'M45,60 C34,50 42,38 30,28 C20,20 28,12 22,6 M55,60 C66,50 58,38 70,28 C80,20 72,12 78,6' },
    { de: 'Elenantilope', en: 'Common Eland', noteDe: 'Gerade, eng gedreht, kräftig (♂ & ♀)', noteEn: 'Straight, tightly spiraled, heavy (♂ & ♀)',
      path: 'M45,60 L38,14 M55,60 L62,14 M41,44 C45,42 40,36 44,34 C40,30 43,26 39,24 M59,44 C55,42 60,36 56,34 C60,30 57,26 61,24' },
    { de: 'Springbock', en: 'Springbok', noteDe: 'Kurz, leierförmig, Spitzen einwärts (♂ & ♀)', noteEn: 'Short lyre, inward-hooked tips (♂ & ♀)',
      path: 'M45,60 C38,48 34,34 40,22 C43,18 46,20 45,25 M55,60 C62,48 66,34 60,22 C57,18 54,20 55,25' },
    { de: 'Schwarznasenimpala', en: 'Black-faced Impala', noteDe: 'Hohe elegante Leierform (nur ♂)', noteEn: 'Tall graceful lyre shape (♂ only)',
      path: 'M45,60 C34,48 26,34 32,20 C36,12 42,10 44,14 M55,60 C66,48 74,34 68,20 C64,12 58,10 56,14' },
    { de: 'Kuhantilope', en: 'Red Hartebeest', noteDe: 'Herzförmig geknickt auf Stirnsockel (♂ & ♀)', noteEn: 'Heart-shaped kink on high pedicle (♂ & ♀)',
      path: 'M46,60 L44,50 L32,36 L40,20 L38,12 M54,60 L56,50 L68,36 L60,20 L62,12' },
    { de: 'Streifengnu', en: 'Blue Wildebeest', noteDe: 'Ausladende Lenkerhörner (♂ & ♀)', noteEn: 'Outward sweeping handlebars (♂ & ♀)',
      path: 'M44,54 C28,54 16,46 18,32 C19,24 26,22 30,26 M56,54 C72,54 84,46 82,32 C81,24 74,22 70,26' },
    { de: 'Klippspringer / Dikdik', en: 'Klipspringer / Dik-dik', noteDe: 'Winzige parallele Nadeln, 5–10 cm (nur ♂)', noteEn: 'Tiny parallel spikes, 5–10 cm (♂ only)',
      path: 'M44,60 L44,34 M56,60 L56,34' },
  ];
  grid.innerHTML = horns.map(h => `
    <div class="horn-card">
      <svg viewBox="0 0 100 68" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
        <path d="M38,62 Q50,55 62,62" stroke-width="1.2" opacity="0.4"/>
        <path d="${h.path}"/>
      </svg>
      <strong>${esc(state.lang === 'en' ? h.en : h.de)}</strong>
      <span>${esc(state.lang === 'en' ? h.noteEn : h.noteDe)}</span>
    </div>`).join('');
}

function renderScorpionKey() {
  const wrap = document.getElementById('scorpionKeyWrap');
  if (!wrap) return;
  const de = state.lang === 'de';
  wrap.innerHTML = `
    <div class="scorpion-grid">
      <div class="scorp-panel danger">
        <span class="cat-code" style="color:var(--terra);font-weight:600;">BUTHIDAE (z. B. Parabuthus)</span>
        <strong class="type" style="font-size:0.96rem;">${de ? 'Dicker Schwanz + dünne Scheren = HOCHGIFTIG' : 'Thick tail + slim pincers = HIGHLY VENOMOUS'}</strong>
        <p style="margin:0;font-size:0.86rem;color:var(--ink-soft);">
          ${de
            ? 'Diese Arten verlassen sich beim Beutefang auf starkes Neurotoxin statt auf Muskelkraft. Dazu gehören der Granulierte (NAM-INV-001) und der Schwarze Dickschwanzskorpion (NAM-INV-101). Medizinisch relevant — niemals berühren, Abstand halten!'
            : 'These species rely on potent neurotoxic venom rather than crushing strength. Includes Granulated (NAM-INV-001) and Black Hairy Thick-tailed Scorpion (NAM-INV-101). Medically significant — never handle!'}
        </p>
      </div>
      <div class="scorp-panel mild">
        <span class="cat-code" style="color:var(--sage);font-weight:600;">SCORPIONIDAE / HORMURIDAE (Opistophthalmus, Hadogenes)</span>
        <strong class="type" style="font-size:0.96rem;">${de ? 'Dünner Schwanz + riesige Scheren = GERING GIFTIG' : 'Thin tail + massive pincers = WEAKLY VENOMOUS'}</strong>
        <p style="margin:0;font-size:0.86rem;color:var(--ink-soft);">
          ${de
            ? 'Kräftige Scheren zum Festhalten und Zerdrücken der Beute; ein Stich ist meist mit einem Wespenstich vergleichbar (dennoch schmerzhaft). Beispiele: Wahlbergs Grabskorpion (NAM-INV-102) und Namib-Felsenskorpion (NAM-INV-002).'
            : 'Powerful pincers crush prey mechanically; stings are typically comparable to a wasp sting (still painful). Examples: Burrowing Scorpion (NAM-INV-102) and Namib Flat Rock Scorpion (NAM-INV-002).'}
        </p>
      </div>
    </div>
    <div class="uv-banner">
      <span>
        <strong>UV 365 nm:</strong>
        ${de
          ? 'Hyaline Pigmente in der Skorpion-Kutikula fluoreszieren unter 365-nm-UV-Taschenlampen intensiv cyan-grün (auch aus 3–5 m). Nachts im Camp Schuhe stets vor dem Anziehen ausklopfen und UV-Licht nicht direkt in Augen oder dauerhaft auf ein Tier richten.'
          : 'Hyaline compounds in scorpion cuticles fluoresce vivid cyan-green under 365 nm UV torches (visible 3–5 m away). Always shake out boots in camp at night and avoid shining UV into eyes or continuously onto one animal.'}
      </span>
      <div style="display:flex;gap:0.4rem;flex-wrap:wrap;">
        <button type="button" class="btn btn-endemic btn-sm" id="jumpEndemicBtn">${esc(t('endemicAction'))}</button>
        <button type="button" class="btn btn-night btn-sm" id="jumpNightBtn">${esc(t('nightAction'))}</button>
        <button type="button" class="btn btn-uv btn-sm" id="jumpUvBtn">${esc(t('uvAction'))}</button>
      </div>
    </div>
  `;
  const bindJump = (btnId, prop) => {
    document.getElementById(btnId)?.addEventListener('click', () => {
      state.endemicOnly = prop === 'endemicOnly';
      state.nightOnly = prop === 'nightOnly';
      state.uvOnly = prop === 'uvOnly';
      state.catFilter = 'all';
      for (const [id, p] of [['endemicFilterBtn', 'endemicOnly'], ['nightFilterBtn', 'nightOnly'], ['uvFilterBtn', 'uvOnly']]) {
        const el = document.getElementById(id);
        if (el) { el.classList.toggle('active', state[p]); el.setAttribute('aria-pressed', String(state[p])); }
      }
      switchTab('catalog');
      renderCatalog();
    });
  };
  bindJump('jumpEndemicBtn', 'endemicOnly');
  bindJump('jumpNightBtn', 'nightOnly');
  bindJump('jumpUvBtn', 'uvOnly');
}
