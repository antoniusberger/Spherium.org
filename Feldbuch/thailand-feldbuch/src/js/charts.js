/* ============================================================================
   DIAGRAMME & BESTIMMUNGSTAFELN (THAILAND: PHÄNOLOGIE, MONSUN, 6 ORDNUNGEN, UV)
   ============================================================================ */

function buildPhenologyHtml(entry, activeMonth) {
  const mIdx = Math.max(0, Math.min(11, activeMonth));
  const monthsS = t('monthsS');
  const monthsF = t('monthsF');
  const axis = t('phenoAxis');
  const lbls = t('phenoLbl');
  const val = entry.months[mIdx];
  const note = state.lang === 'en' ? entry.phenoNoteEn : entry.phenoNoteDe;
  const seasonTag = mIdx >= 4 && mIdx <= 9 ? t('dWet') : (mIdx <= 3 ? t('dDry') : t('dCool'));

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
        <div class="ps-b ps-dry">${esc(t('dDry'))}</div>
        <div class="ps-b ps-wet">${esc(t('dWet'))}</div>
        <div class="ps-b ps-dry">${esc(t('dCool'))}</div>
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
  wrap.innerHTML = `
    <table class="season-table">
      <thead>
        <tr>
          <th style="text-align:left;padding-left:0.55rem;">Region</th>
          ${mS.map(m => `<th>${m}</th>`).join('')}
        </tr>
      </thead>
      <tbody>
        ${REGIONS.map(r => `
          <tr>
            <td class="st-reg">${r.num}. ${esc(getRegionShort(r.id))}</td>
            ${r.season.map(v => `<td class="sc-${v}">${v}</td>`).join('')}
          </tr>`).join('')}
      </tbody>
    </table>
  `;
}

function renderClimateChart() {
  const wrap = document.getElementById('climateChartWrap');
  if (!wrap) return;
  const data = CLIMATE[state.climateStation] || CLIMATE.khaoyai;
  const mS = t('monthsS');
  const W = 680, H = 220, padL = 42, padR = 48, padT = 26, padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const maxTemp = 40;
  const maxRain = 440;
  const stepX = plotW / 12;

  const xOf = i => padL + stepX * i + stepX / 2;
  const yTemp = v => padT + plotH * (1 - v / maxTemp);

  const rainBars = data.rain.map((r, i) => {
    const bh = Math.max(0, plotH * (r / maxRain));
    const bx = padL + stepX * i + stepX * 0.2;
    const bw = stepX * 0.6;
    return `<rect x="${bx.toFixed(1)}" y="${(padT + plotH - bh).toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" fill="var(--slate)" fill-opacity="0.48" stroke="var(--slate)" stroke-width="0.9"/>`;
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
      <text x="${W - padR + 6}" y="${+y + 3}" text-anchor="start" font-family="Courier New, monospace" font-size="8.5" fill="var(--slate)">${v * 11} mm</text>`;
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

function renderOrdersPlate() {
  const grid = document.getElementById('ordersGrid');
  if (!grid) return;
  const items = [
    { key: 'butterflies', de: 'Lepidoptera (Falter)', en: 'Lepidoptera (Moths/But.)', noteDe: '6 Beine · 4 beschuppte Flügel · Tag: Keulenfühler, Nacht: gefiedert', noteEn: '6 legs · 4 scaled wings · Day: clubbed antennae, Night: feathered' },
    { key: 'beetles', de: 'Coleoptera (Käfer)', en: 'Coleoptera (Beetles)', noteDe: '6 Beine · harte Deckflügel (Elytren) mit gerader Mittelnaht', noteEn: '6 legs · hardened wing cases (elytra) meeting in a straight line' },
    { key: 'mantises', de: 'Mantodea & Phasmatodea', en: 'Mantodea & Phasmids', noteDe: '6 Beine · dreieckiger Kopf + Fangarme (Mantis) bzw. Zweig-/Blattform', noteEn: '6 legs · triangular head + raptorial forelegs (mantis) or stick/leaf' },
    { key: 'odonata', de: 'Odonata & Hemiptera', en: 'Odonata & Hemiptera', noteDe: '6 Beine · Netzflügel + kurze Fühler (Libelle) bzw. Stechrüssel (Wanze/Zikade)', noteEn: '6 legs · net wings + tiny antennae (dragonfly) or rostrum (bug/cicada)' },
    { key: 'hymenoptera', de: 'Hymenoptera (Hautflügler)', en: 'Hymenoptera (Ants/Bees)', noteDe: '6 Beine · schmale Wespentaille · 4 häutige Flügel (oder flügellos)', noteEn: '6 legs · pinched waist · 4 clear membranous wings (or wingless)' },
    { key: 'arachnids', de: 'Arachnida & Myriapoda', en: 'Arachnida & Myriapoda', noteDe: '8 Beine (Spinnen/Skorpione, keine Fühler) · 1 Paar/Seg = Hundertfüßer, 2 = Tausendfüßer', noteEn: '8 legs (spiders/scorpions, no antennae) · 1 pair/seg = centipede, 2 = millipede' },
  ];
  grid.innerHTML = items.map(it => `
    <div class="horn-card">
      ${PLACEHOLDER_SVG[it.key]}
      <strong>${esc(state.lang === 'en' ? it.en : it.de)}</strong>
      <span>${esc(state.lang === 'en' ? it.noteEn : it.noteDe)}</span>
    </div>`).join('');
}

function renderSafetyKey() {
  const wrap = document.getElementById('safetyKeyWrap');
  if (!wrap) return;
  const de = state.lang === 'de';
  wrap.innerHTML = `
    <div class="scorpion-grid">
      <div class="scorp-panel danger">
        <span class="cat-code" style="color:var(--terra);font-weight:600;">${de ? 'VORSICHT · SCHMERZHAFT / GIFTIG' : 'CAUTION · PAINFUL / VENOMOUS'}</span>
        <strong class="type" style="font-size:0.95rem;">${de ? 'Skorpione (Buthidae), Riesenläufer & Hornissen' : 'Bark Scorpions, Centipedes & Hornets'}</strong>
        <p style="margin:0;font-size:0.86rem;color:var(--ink-soft);">
          ${de
            ? '• <strong>Hundertfüßer (Scolopendra):</strong> flach, 1 Beinpaar/Segment, sehr schmerzhafter Biss!<br>• <strong>Rindenskorpione (Lychas/Isometrus):</strong> schlanke Scheren + dickerer Schwanz = giftiger als der riesige Waldskorpion.<br>• <strong>Giftschlangen:</strong> Grüne Bambusottern (dreieckiger Kopf, vertikale Pupille), Mokassinotter (im Laub!), Kobras &amp; Kraits (schwarz-weiß/gelb gebändert) — stets &gt; 1,5–4 m Abstand!<br>• <strong>Hornissen (Vespa):</strong> Nester strikt meiden (&gt; 3 m).'
            : '• <strong>Centipedes (Scolopendra):</strong> flat, 1 leg pair/segment, excruciating bite!<br>• <strong>Bark scorpions (Lychas/Isometrus):</strong> slim pincers + thicker tail = more venomous than the giant forest scorpion.<br>• <strong>Venomous snakes:</strong> Green pit vipers (triangular head, vertical pupil), Malayan pit viper (in leaves!), cobras &amp; kraits — keep &gt; 1.5–4 m clearance!<br>• <strong>Hornets (Vespa):</strong> stay well clear of nests (&gt; 3 m).'}
        </p>
      </div>
      <div class="scorp-panel mild">
        <span class="cat-code" style="color:var(--sage);font-weight:600;">${de ? 'HARMLOSER ALS SIE AUSSEHEN' : 'MORE HARMLESS THAN THEY LOOK'}</span>
        <strong class="type" style="font-size:0.95rem;">${de ? 'Schnurfüßer, Seidenspinnen & Riesenkäfer' : 'Millipedes, Orb Weavers & Giant Beetles'}</strong>
        <p style="margin:0;font-size:0.86rem;color:var(--ink-soft);">
          ${de
            ? '• <strong>Tausendfüßer (Thyropygus):</strong> drehrund, 2 Beinpaare/Segment, rollt sich ein — beißt nie (nach Kontakt Hände waschen).<br>• <strong>Große Seidenspinne (Nephila) & Riesenkrabbenspinne:</strong> riesig, aber friedlich & ungefährlich.<br>• <strong>Nashorn- & Hirschkäfer:</strong> ungiftig; können höchstens mit Krallen zwicken.'
            : '• <strong>Millipedes (Thyropygus):</strong> cylindrical, 2 leg pairs/segment, curls into a coil — never bites (wash hands if touched).<br>• <strong>Golden orb weaver (Nephila) & huntsman:</strong> huge yet docile and harmless.<br>• <strong>Rhino & stag beetles:</strong> non-venomous; at most a mild claw pinch.'}
        </p>
      </div>
    </div>
    <div class="uv-banner">
      <span>
        <strong>UV 365 nm &amp; Night-Walk:</strong>
        ${de
          ? 'Feste geschlossene Schuhe, lange Socken (Blutegel-Schutz in der Regenzeit!), Stirnlampe + 365-nm-UV-Lampe. Skorpione leuchten cyan-grün; viele Nachtfalter, Riesenwasserwanzen und Käfer erscheinen an hellen Lampen/Leuchttüchern. Bei Glühwürmchen-Bäumen niemals blitzen!'
          : 'Sturdy closed shoes, tall socks (leech protection in the wet season!), headlamp + 365 nm UV torch. Scorpions glow cyan-green; moths, giant water bugs, and beetles gather at bright lights. Never use flash on firefly trees!'}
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
