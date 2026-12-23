/* ============================================================================
   DIAGRAMME & TAFELN (TAIWAN: PHÄNOLOGIE, KLIMA, HÖHENSTUFEN, BIG SIX)
   ============================================================================ */

function buildPhenologyHtml(entry, activeMonth) {
  const mIdx = Math.max(0, Math.min(11, activeMonth));
  const monthsS = t('monthsS'), monthsF = t('monthsF'), axis = t('phenoAxis'), lbls = t('phenoLbl');
  const val = entry.months[mIdx];
  const note = state.lang === 'en' ? entry.phenoNoteEn : entry.phenoNoteDe;
  const seasonTag = mIdx >= 1 && mIdx <= 4 ? t('dSpring') : (mIdx >= 5 && mIdx <= 8 ? t('dSummer') : t('dWinter'));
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
        <div class="pheno-y-axis"><span>${esc(axis[0])}</span><span>${esc(axis[1])}</span><span>${esc(axis[2])}</span><span>${esc(axis[3])}</span></div>
        <div class="pheno-bars-grid">${cols}</div>
      </div>
      <div class="pheno-season-brackets" style="grid-template-columns:5fr 4fr 3fr;">
        <div class="ps-b ps-wet">${esc(t('dSpring'))}</div>
        <div class="ps-b ps-dry">${esc(t('dSummer'))}</div>
        <div class="ps-b ps-wet">${esc(t('dWinter'))}</div>
      </div>
      <div class="pheno-readout" id="phenoReadout"><strong>${esc(monthsF[mIdx])}</strong> (${esc(seasonTag)}): <strong>${esc(lbls[val])}</strong>${note ? ' — ' + esc(note) : ''}</div>
    </div>`;
}

function renderSeasonMatrix() {
  const wrap = document.getElementById('seasonMatrixWrap');
  if (!wrap) return;
  const mS = t('monthsS');
  wrap.innerHTML = `
    <table class="season-table">
      <thead><tr><th style="text-align:left;padding-left:0.55rem;">Region</th>${mS.map(m => `<th>${m}</th>`).join('')}</tr></thead>
      <tbody>${REGIONS.map(r => `<tr><td class="st-reg">${r.num}. ${esc(getRegionShort(r.id))}</td>${r.season.map(v => `<td class="sc-${v}">${v}</td>`).join('')}</tr>`).join('')}</tbody>
    </table>`;
}

function renderClimateChart() {
  const wrap = document.getElementById('climateChartWrap');
  if (!wrap) return;
  const data = CLIMATE[state.climateStation] || CLIMATE.taipei;
  const mS = t('monthsS');
  const W = 680, H = 220, padL = 42, padR = 52, padT = 26, padB = 30;
  const plotW = W - padL - padR, plotH = H - padT - padB;
  const maxTemp = 40, maxRain = 800;
  const stepX = plotW / 12;
  const xOf = i => padL + stepX * i + stepX / 2;
  const yTemp = v => padT + plotH * (1 - v / maxTemp);

  const rainBars = data.rain.map((r, i) => {
    const bh = Math.max(0, plotH * (r / maxRain));
    return `<rect x="${(padL + stepX * i + stepX * 0.2).toFixed(1)}" y="${(padT + plotH - bh).toFixed(1)}" width="${(stepX * 0.6).toFixed(1)}" height="${bh.toFixed(1)}" fill="var(--slate)" fill-opacity="0.48" stroke="var(--slate)" stroke-width="0.9"/>`;
  }).join('');
  const lineMax = data.tMax.map((v, i) => `${i === 0 ? 'M' : 'L'}${xOf(i).toFixed(1)},${yTemp(v).toFixed(1)}`).join(' ');
  const lineMin = data.tMin.map((v, i) => `${i === 0 ? 'M' : 'L'}${xOf(i).toFixed(1)},${yTemp(v).toFixed(1)}`).join(' ');
  const dotsMax = data.tMax.map((v, i) => `<circle cx="${xOf(i).toFixed(1)}" cy="${yTemp(v).toFixed(1)}" r="3.2" fill="var(--terra)"/>`).join('');
  const dotsMin = data.tMin.map((v, i) => `<circle cx="${xOf(i).toFixed(1)}" cy="${yTemp(v).toFixed(1)}" r="2.8" fill="var(--ochre)"/>`).join('');
  const yTicks = [0, 10, 20, 30, 40].map(v => {
    const y = yTemp(v).toFixed(1);
    return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="var(--rule)" stroke-dasharray="3 3"/><text x="${padL - 6}" y="${+y + 3}" text-anchor="end" font-family="Courier New, monospace" font-size="9" fill="var(--ink-muted)">${v}°</text><text x="${W - padR + 6}" y="${+y + 3}" text-anchor="start" font-family="Courier New, monospace" font-size="8.5" fill="var(--slate)">${v * 20} mm</text>`;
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
      ${rainBars}<path d="${lineMax}" fill="none" stroke="var(--terra)" stroke-width="2.2"/><path d="${lineMin}" fill="none" stroke="var(--ochre)" stroke-width="2" stroke-dasharray="5 3"/>${dotsMax}${dotsMin}${xLabels}
    </svg>`;
}

function renderElevationProfile() {
  const wrap = document.getElementById('elevProfileWrap');
  if (!wrap) return;
  const de = state.lang === 'de';
  const zones = [
    { h: '3.500–3.952 m', y: 24, name: de ? 'Alpin (Yushan / Xueshan)' : 'Alpine (Yushan / Xueshan)', sp: de ? 'Yushan-Rhododendron, Yushan-Bambus, Taiwan-Gimpel' : 'Yushan rhododendron, Yushan cane, Taiwan rosefinch', col: 'var(--terra)' },
    { h: '2.500–3.500 m', y: 66, name: de ? 'Subalpiner Nadelwald' : 'Subalpine Conifer', sp: de ? 'Hemlocktanne, Taiwangoldhähnchen, Sambar, Salamander' : 'Taiwan hemlock, flamecrest, sambar, salamanders', col: 'var(--slate)' },
    { h: '1.500–2.500 m', y: 108, name: de ? 'Nebelwald (Alishan / Dasyueshan)' : 'Cloud Forest (Alishan)', sp: de ? 'Rote Zypresse, Taiwanie, Mikadofasan, Kragenbär, Buntmarder' : 'Red cypress, Taiwania, Mikado pheasant, black bear, marten', col: 'var(--sage)' },
    { h: '500–1.500 m', y: 150, name: de ? 'Subtropischer Laubwald' : 'Subtropical Broadleaf', sp: de ? 'Blaurabe, Swinhoefasan, Baumfarn, Kampferbaum, Langarmkäfer' : 'Blue magpie, Swinhoe\'s pheasant, tree fern, camphor, scarab', col: '#6E8242' },
    { h: '0–500 m', y: 192, name: de ? 'Tiefland & Küste (Qigu / Kenting)' : 'Lowland & Coast', sp: de ? 'Schwarzstirnlöffler, Sikahirsch, Maolin-Falter, Meeresschildkröte' : 'Spoonbill, sika deer, Maolin crows, green sea turtle', col: 'var(--ochre)' },
  ];
  wrap.innerHTML = `
    <svg class="climate-svg" viewBox="0 0 700 230">
      <path d="M 30,210 L 140,185 L 250,130 L 340,34 L 415,122 L 500,192 L 670,210 Z" fill="var(--sage)" fill-opacity="0.16" stroke="var(--ink)" stroke-width="1.6"/>
      ${zones.map(z => `
        <line x1="20" y1="${z.y + 8}" x2="680" y2="${z.y + 8}" stroke="${z.col}" stroke-width="0.9" stroke-dasharray="4 3" opacity="0.55"/>
        <rect x="24" y="${z.y - 4}" width="10" height="10" fill="${z.col}"/>
        <text x="40" y="${z.y + 4}" font-family="Courier New, monospace" font-size="9.5" font-weight="700" fill="${z.col}">${z.h}</text>
        <text x="150" y="${z.y + 4}" font-family="Courier New, monospace" font-size="10" font-weight="700" fill="var(--ink)">${esc(z.name)}</text>
        <text x="392" y="${z.y + 4}" font-family="Georgia, serif" font-size="9.5" fill="var(--ink-soft)">${esc(z.sp)}</text>
      `).join('')}
    </svg>`;
}

function renderSafetyKey() {
  const wrap = document.getElementById('safetyKeyWrap');
  if (!wrap) return;
  const de = state.lang === 'de';
  wrap.innerHTML = `
    <div class="scorpion-grid">
      <div class="scorp-panel danger">
        <span class="cat-code" style="color:var(--terra);font-weight:600;">TAIWANS „BIG SIX“ GIFTSCHLANGEN</span>
        <strong class="type" style="font-size:0.95rem;">${de ? '6 medizinisch relevante Arten (Abstand!)' : '6 medically significant species'}</strong>
        <p style="margin:0;font-size:0.86rem;color:var(--ink-soft);">
          ${de
            ? '1. <strong>Bambusotter</strong> (grün, roter Schwanz, dreieckiger Kopf)<br>2. <strong>Taiwan-Habu</strong> (graubraunes Schildkrötenmuster)<br>3. <strong>Vielgebänderter Krait</strong> (schwarz mit schmalen weißen Ringen!)<br>4. <strong>Chinesische Kobra</strong> (spreizt Nackenschild)<br>5. <strong>Nasenotter</strong> (spitze Nase, Dreiecksmuster)<br>6. <strong>Kettenviper</strong> (3 Kettenreihen, nur Süd-/Ost-Taiwan)<br><em>Verwechslung:</em> Die Große Grüne Natter ist völlig harmlos (runder Kopf, grüner Schwanz)!'
            : '1. <strong>Stejneger\'s bamboo viper</strong> (green, red tail, triangular head)<br>2. <strong>Taiwan habu</strong> (grey-brown blotches)<br>3. <strong>Many-banded krait</strong> (black with narrow white rings!)<br>4. <strong>Chinese cobra</strong> (spreads hood)<br>5. <strong>Hundred-pacer</strong> (upturned snout, triangles)<br>6. <strong>Russell\'s viper</strong> (3 oval chains, south/east only)<br><em>Look-alike:</em> Greater green snake is harmless (round head, green tail)!'}
        </p>
      </div>
      <div class="scorp-panel mild">
        <span class="cat-code" style="color:var(--sage);font-weight:600;">${de ? 'BERGE, TAIFUNE & PERMITS' : 'MOUNTAINS, TYPHOONS & PERMITS'}</span>
        <strong class="type" style="font-size:0.95rem;">${de ? 'Praktische Feldregeln für Taiwan' : 'Practical field rules for Taiwan'}</strong>
        <p style="margin:0;font-size:0.86rem;color:var(--ink-soft);">
          ${de
            ? '• <strong>Permits:</strong> Yushan, Xueshan & Nenggao erfordern vorab Online-Permits (oft Losverfahren 1–2 Monate vorher).<br>• <strong>Taifunzeit (Jul–Sep):</strong> Zentrales Wetteramt (CWA) prüfen; Nationalparks sperren bei Warnung sofort.<br>• <strong>Temperatursturz:</strong> Auch bei 34 °C in Taipeh herrschen am Yushan/Hehuanshan oft nur 3–10 °C!<br>• <strong>Glühwürmchen (Apr–Mai):</strong> Niemals weißes Licht oder Blitz — nur rotes Cellophan.'
            : '• <strong>Permits:</strong> Yushan, Xueshan & Nenggao require advance online permits (often lottery 1–2 months prior).<br>• <strong>Typhoon season (Jul–Sep):</strong> Monitor CWA; parks close immediately on warnings.<br>• <strong>Temperature drop:</strong> Even at 34 °C in Taipei, Yushan/Hehuanshan can be 3–10 °C!<br>• <strong>Fireflies (Apr–May):</strong> Never use white light or flash — red cellophane only.'}
        </p>
      </div>
    </div>
    <div class="uv-banner">
      <span><strong>${de ? 'Insel-Endemismus:' : 'Island Endemism:'}</strong> ${de ? 'Genau 50 der 150 Einträge in diesem Feldbuch sind einzigartige Taiwan-Endemiten bzw. endemische Unterarten.' : 'Exactly 50 of the 150 entries in this fieldbook are unique Taiwan endemics or endemic subspecies.'}</span>
      <div style="display:flex;gap:0.4rem;flex-wrap:wrap;">
        <button type="button" class="btn btn-endemic btn-sm" id="jumpEndemicBtn">${esc(t('endemicAction'))}</button>
        <button type="button" class="btn btn-night btn-sm" id="jumpNightBtn">${esc(t('nightAction'))}</button>
        <button type="button" class="btn btn-uv btn-sm" id="jumpUvBtn">${esc(t('uvAction'))}</button>
      </div>
    </div>`;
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
