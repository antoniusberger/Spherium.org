/* ============================================================================
   TAB 4: 3:2 & 16:9 CANVAS-EXPORT-STUDIO & REISE-KONTAKTBOGEN
   ============================================================================ */

const STUDIO_DIMS = {
  '3:2-land':  { w: 1800, h: 1200 },
  '3:2-port':  { w: 1200, h: 1800 },
  '16:9-land': { w: 1920, h: 1080 },
  '16:9-port': { w: 1080, h: 1920 },
};

function renderStudioControls() {
  const sel = document.getElementById('stEntry');
  if (!sel) return;
  sel.innerHTML = ENTRIES.map(e => {
    const own = state.userPhotoUrls[e.id] ? ' [FOTO]' : '';
    return `<option value="${esc(e.id)}">${esc(e.id)} — ${esc(getEntryName(e))}${own}</option>`;
  }).join('');
  if (state.studioEntryId && getEntryById(state.studioEntryId)) {
    sel.value = state.studioEntryId;
  } else if (ENTRIES[0]) {
    state.studioEntryId = ENTRIES[0].id;
    sel.value = state.studioEntryId;
  }
  const toneSel = document.getElementById('stTone');
  if (toneSel && !toneSel._touched) toneSel.value = state.photoTone;
  updateVaultStats();
}

function loadImageElement(src) {
  return new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function canvasFilterForTone(tone) {
  if (tone === 'archival') return 'sepia(0.52) contrast(1.12) brightness(0.94) saturate(0.62)';
  if (tone === 'analog') return 'sepia(0.18) contrast(1.08) saturate(1.14) brightness(0.98) hue-rotate(-4deg)';
  return 'none';
}

function drawCoverImage(ctx, img, dx, dy, dw, dh, focusX, focusY, tone) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(dx, dy, dw, dh);
  ctx.clip();
  ctx.fillStyle = '#2B231D';
  ctx.fillRect(dx, dy, dw, dh);

  if (img && img.naturalWidth > 0) {
    const ir = img.naturalWidth / img.naturalHeight;
    const tr = dw / dh;
    let sw = img.naturalWidth, sh = img.naturalHeight, sx = 0, sy = 0;
    if (ir > tr) {
      sw = img.naturalHeight * tr;
      sx = (img.naturalWidth - sw) * (0.5 + focusX / 100);
    } else {
      sh = img.naturalWidth / tr;
      sy = (img.naturalHeight - sh) * (0.5 + focusY / 100);
    }
    ctx.filter = canvasFilterForTone(tone);
    ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
    ctx.filter = 'none';

    // Dezente Vignette
    const grad = ctx.createRadialGradient(dx + dw / 2, dy + dh / 2, Math.min(dw, dh) * 0.28, dx + dw / 2, dy + dh / 2, Math.max(dw, dh) * 0.74);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(20,12,6,0.38)');
    ctx.fillStyle = grad;
    ctx.fillRect(dx, dy, dw, dh);
  } else {
    // Platzhalter-Raster
    ctx.fillStyle = '#ECE2CE';
    ctx.fillRect(dx, dy, dw, dh);
    ctx.strokeStyle = 'rgba(35,26,20,0.08)';
    ctx.lineWidth = 2;
    for (let x = dx; x < dx + dw; x += 28) {
      ctx.beginPath(); ctx.moveTo(x, dy); ctx.lineTo(x, dy + dh); ctx.stroke();
    }
    for (let y = dy; y < dy + dh; y += 28) {
      ctx.beginPath(); ctx.moveTo(dx, y); ctx.lineTo(dx + dw, y); ctx.stroke();
    }
    ctx.fillStyle = '#706052';
    ctx.font = `600 ${Math.round(Math.min(dw, dh) * 0.04)}px "Courier New", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.lang === 'de' ? 'ARCHIV-PLATZHALTER' : 'ARCHIVE PLACEHOLDER', dx + dw / 2, dy + dh / 2);
  }
  ctx.restore();
}

function drawRubberStampCanvas(ctx, x, y, word, dateStr, color, angleRad, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angleRad);
  ctx.font = `700 ${Math.round(30 * scale)}px "Courier New", monospace`;
  const wWord = ctx.measureText(word).width;
  const padX = 24 * scale;
  const padY = 14 * scale;
  const bw = wWord + padX * 2;
  const bh = (dateStr ? 60 : 42) * scale;

  ctx.fillStyle = 'rgba(245,238,223,0.88)';
  ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
  ctx.strokeStyle = color;
  ctx.lineWidth = 5 * scale;
  ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
  ctx.lineWidth = 2 * scale;
  ctx.strokeRect(-bw / 2 + 6 * scale, -bh / 2 + 6 * scale, bw - 12 * scale, bh - 12 * scale);

  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(word, 0, dateStr ? -7 * scale : 0);
  if (dateStr) {
    ctx.font = `600 ${Math.round(16 * scale)}px "Courier New", monospace`;
    ctx.fillText(dateStr, 0, 15 * scale);
  }
  ctx.restore();
}

function wrapCanvasText(ctx, text, x, y, maxW, lineH, maxLines) {
  const words = String(text || '').split(/\s+/);
  let line = '';
  let cy = y;
  let count = 0;
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxW && line) {
      count++;
      if (count >= maxLines) {
        ctx.fillText(line.slice(0, Math.max(0, line.length - 1)) + '…', x, cy);
        return cy + lineH;
      }
      ctx.fillText(line, x, cy);
      line = words[i];
      cy += lineH;
    } else {
      line = test;
    }
  }
  if (line) { ctx.fillText(line, x, cy); cy += lineH; }
  return cy;
}

function drawPhenoStripCanvas(ctx, x, y, w, h, months, isDark) {
  const colors = [isDark ? '#36241E' : '#CFC3AC', '#4B664E', '#B57A2E', '#9A3B22'];
  const gap = 3;
  const cw = (w - gap * 11) / 12;
  const labels = t('monthsS');
  for (let i = 0; i < 12; i++) {
    const cx = x + i * (cw + gap);
    const v = months[i] || 0;
    ctx.fillStyle = colors[v];
    ctx.fillRect(cx, y, cw, h);
    ctx.strokeStyle = isDark ? 'rgba(216,199,168,0.28)' : 'rgba(35,26,20,0.28)';
    ctx.lineWidth = 1;
    ctx.strokeRect(cx, y, cw, h);
    ctx.fillStyle = v === 0 ? (isDark ? '#A59580' : '#4B3D32') : '#FAF4E8';
    ctx.font = `700 ${Math.round(h * 0.52)}px "Courier New", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(labels[i], cx + cw / 2, y + h / 2 + 1);
  }
}

async function renderStudioCanvas(canvas, fullRes = false) {
  const entry = getEntryById(state.studioEntryId) || ENTRIES[0];
  if (!entry || !canvas) return;
  const ratioKey = document.getElementById('stRatio')?.value || '3:2-land';
  const layout = document.getElementById('stLayout')?.value || 'fieldbook';
  const tone = document.getElementById('stTone')?.value || 'archival';
  const focusX = Number(document.getElementById('stFocusX')?.value || 0);
  const focusY = Number(document.getElementById('stFocusY')?.value || 0);
  const showStamp = document.getElementById('optStamp')?.checked ?? true;
  const showExif = document.getElementById('optExif')?.checked ?? true;
  const showGps = document.getElementById('optGps')?.checked ?? true;
  const showNote = document.getElementById('optNote')?.checked ?? true;
  const showPheno = document.getElementById('optPheno')?.checked ?? true;
  const showMap = document.getElementById('optMap')?.checked ?? true;

  const base = STUDIO_DIMS[ratioKey] || STUDIO_DIMS['3:2-land'];
  const factor = fullRes ? 1 : 0.65;
  const W = Math.round(base.w * factor);
  const H = Math.round(base.h * factor);
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const s = Math.min(W, H) / 1000;
  const isPort = H > W;
  const isDark = layout === 'contact';

  // Hintergrund je Layout
  if (layout === 'fieldbook') ctx.fillStyle = '#ECE2CE';
  else if (layout === 'contact') ctx.fillStyle = '#181411';
  else ctx.fillStyle = '#FAF6EE';
  ctx.fillRect(0, 0, W, H);

  // Rahmen
  const pad = Math.round(48 * s);
  if (layout === 'fieldbook') {
    ctx.strokeStyle = '#3D3228';
    ctx.lineWidth = Math.max(2, 4 * s);
    ctx.strokeRect(pad * 0.55, pad * 0.55, W - pad * 1.1, H - pad * 1.1);
    ctx.setLineDash([10 * s, 6 * s]);
    ctx.strokeStyle = 'rgba(35,26,20,0.35)';
    ctx.lineWidth = Math.max(1, 2 * s);
    ctx.strokeRect(pad * 0.72, pad * 0.72, W - pad * 1.44, H - pad * 1.44);
    ctx.setLineDash([]);
  } else if (layout === 'contact') {
    // 35mm Sprocket holes oben & unten
    ctx.fillStyle = '#ECE2CE';
    const sh = Math.round(22 * s);
    const sw = Math.round(18 * s);
    const step = Math.round(40 * s);
    for (let x = pad * 0.5; x < W - pad * 0.5 - sw; x += step) {
      ctx.fillRect(x, 14 * s, sw, sh);
      ctx.fillRect(x, H - 14 * s - sh, sw, sh);
    }
  } else {
    ctx.strokeStyle = 'rgba(35,26,20,0.22)';
    ctx.lineWidth = Math.max(1, 2 * s);
    ctx.strokeRect(pad * 0.5, pad * 0.5, W - pad, H - pad);
  }

  // Foto- & Text-Box berechnen
  let px, py, pw, ph, mx, my, mw, mh;
  if (isPort) {
    px = pad;
    py = pad * (isDark ? 1.25 : 1.05);
    pw = W - pad * 2;
    ph = Math.round(H * 0.60);
    mx = pad;
    my = py + ph + pad * 0.55;
    mw = pw;
    mh = H - my - pad;
  } else if (layout === 'fieldbook') {
    px = pad;
    py = pad;
    pw = Math.round((W - pad * 2) * 0.65);
    ph = H - pad * 2;
    mx = px + pw + pad * 0.65;
    my = pad;
    mw = W - mx - pad;
    mh = ph;
  } else {
    px = pad;
    py = pad * (isDark ? 1.25 : 0.9);
    pw = W - pad * 2;
    ph = Math.round(H * 0.72);
    mx = pad;
    my = py + ph + pad * 0.4;
    mw = pw;
    mh = H - my - pad * (isDark ? 1.15 : 0.75);
  }

  const img = await loadImageElement(getEntryPhotoUrl(entry.id));
  drawCoverImage(ctx, img, px, py, pw, ph, focusX, focusY, tone);
  ctx.strokeStyle = isDark ? '#DFB86C' : '#3D3228';
  ctx.lineWidth = Math.max(1, 2 * s);
  ctx.strokeRect(px, py, pw, ph);

  // Stempel auf Foto
  const st = saved.stamps[entry.id] || {};
  if (showStamp) {
    if (st.seen) {
      drawRubberStampCanvas(ctx, px + pw * 0.25, py + ph * 0.22, t('seenWord'), formatStampDate(st.seen), '#4B664E', -0.17, s * 0.9);
    }
    if (st.photo) {
      drawRubberStampCanvas(ctx, px + pw * 0.72, py + ph * 0.78, t('photoWord'), formatStampDate(st.photo), '#9A3B22', 0.13, s * 0.9);
    }
  }

  // Typografie-Block
  const ink = isDark ? '#F0E4CE' : '#231A14';
  const inkSoft = isDark ? '#CBB99B' : '#4B3D32';
  const accent = isDark ? '#DFB86C' : '#9A3B22';
  const sideMode = !isPort && layout === 'fieldbook';

  let cy = my;
  const textMaxW = (!sideMode && showMap) ? mw - 180 * s : mw;

  ctx.fillStyle = accent;
  ctx.font = `700 ${Math.round(20 * s)}px "Courier New", monospace`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(`${entry.id} · ${getCatShort(entry.cat).toUpperCase()} · ${entry.iucn}`, mx, cy);
  cy += 30 * s;

  ctx.fillStyle = ink;
  ctx.font = `700 ${Math.round((sideMode ? 42 : 38) * s)}px "Courier New", monospace`;
  cy = wrapCanvasText(ctx, getEntryName(entry), mx, cy, textMaxW, (sideMode ? 48 : 44) * s, 2);

  ctx.fillStyle = inkSoft;
  ctx.font = `italic ${Math.round(26 * s)}px Georgia, serif`;
  ctx.fillText(entry.sci, mx, cy);
  cy += 36 * s;

  const ex = saved.exif[entry.id] || {};
  if (showExif) {
    const parts = [ex.camera, ex.lens, ex.focal, ex.aperture, ex.shutter, ex.iso ? `ISO ${ex.iso}` : '', ex.date].filter(Boolean);
    if (parts.length) {
      ctx.fillStyle = inkSoft;
      ctx.font = `400 ${Math.round(18 * s)}px "Courier New", monospace`;
      cy = wrapCanvasText(ctx, `EXIF: ${parts.join(' · ')}`, mx, cy, textMaxW, 24 * s, 2);
      cy += 6 * s;
    }
  }

  const gps = saved.gps[entry.id] || '';
  if (showGps && gps) {
    ctx.fillStyle = inkSoft;
    ctx.font = `400 ${Math.round(18 * s)}px "Courier New", monospace`;
    ctx.fillText(`GPS: ${gps}`, mx, cy);
    cy += 26 * s;
  }

  const note = saved.notes[entry.id] || '';
  if (showNote && note) {
    ctx.fillStyle = ink;
    ctx.font = `italic ${Math.round(22 * s)}px Georgia, serif`;
    cy = wrapCanvasText(ctx, `"${note}"`, mx, cy + 4 * s, textMaxW, 28 * s, sideMode ? 5 : 2);
  }

  if (showPheno && cy + 40 * s < my + mh) {
    const stripW = Math.min(textMaxW, sideMode ? mw : 460 * s);
    drawPhenoStripCanvas(ctx, mx, my + mh - 34 * s, stripW, 30 * s, entry.months, isDark);
  }

  if (showMap) {
    const mapSize = sideMode ? Math.min(200 * s, mw * 0.55) : Math.min(138 * s, mh * 0.92);
    const mapX = sideMode ? mx + mw - mapSize : mx + mw - mapSize;
    const mapY = sideMode ? my + mh - mapSize - (showPheno ? 52 * s : 0) : my;
    if (mapY > my - 5) {
      drawMiniMapOnCanvas(ctx, mapX, mapY, mapSize, entry.regions, isDark);
    }
  }

  if (!fullRes) {
    const hint = document.getElementById('stPreviewHint');
    if (hint) hint.textContent = `Export: ${base.w}×${base.h} px (${ratioKey}) · ${layout}`;
  }
}

function renderStudioPreview() {
  const c = document.getElementById('studioCanvas');
  if (c) renderStudioCanvas(c, false);
}

async function exportStudioCard() {
  const entry = getEntryById(state.studioEntryId) || ENTRIES[0];
  if (!entry) return;
  const ratioKey = document.getElementById('stRatio')?.value || '3:2-land';
  const fmt = document.getElementById('stFormat')?.value || 'png';
  const off = document.createElement('canvas');
  await renderStudioCanvas(off, true);
  const mime = fmt === 'jpeg' ? 'image/jpeg' : 'image/png';
  const ext = fmt === 'jpeg' ? 'jpg' : 'png';
  const quality = fmt === 'jpeg' ? 0.92 : undefined;

  off.toBlob(blob => {
    if (!blob) {
      showToast(state.lang === 'de' ? 'Export fehlgeschlagen.' : 'Export failed.');
      return;
    }
    triggerDownload(blob, `${entry.id}_${ratioKey}.${ext}`);
    showToast(state.lang === 'de' ? `Fotokarte (${ext.toUpperCase()}) exportiert.` : `Photo card (${ext.toUpperCase()}) exported.`);
  }, mime, quality);
}

async function exportContactSheet() {
  const ownIds = Object.keys(state.userPhotoUrls);
  if (!ownIds.length) {
    showToast(t('noOwnPhotos'));
    return;
  }
  const W = 1800, H = 1200;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#181411';
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = '#DFB86C';
  ctx.font = '700 28px "Courier New", monospace';
  ctx.fillText(`THAILAND FELDBUCH — ${state.lang === 'de' ? 'REISE-KONTAKTBOGEN' : 'TRIP CONTACT SHEET'} (${ownIds.length})`, 60, 56);
  ctx.font = '400 18px "Courier New", monospace';
  ctx.fillText(`KODAK TRI-X 400 · ${todayIso()}`, W - 360, 56);

  const cols = ownIds.length <= 2 ? 2 : (ownIds.length <= 6 ? 3 : 4);
  const rows = Math.ceil(Math.min(ownIds.length, 16) / cols);
  const padX = 60, topY = 92, botY = 60, gap = 26;
  const cellW = (W - padX * 2 - gap * (cols - 1)) / cols;
  const cellH = (H - topY - botY - gap * (rows - 1)) / rows;
  const tone = document.getElementById('stTone')?.value || 'archival';

  const slice = ownIds.slice(0, 16);
  for (let i = 0; i < slice.length; i++) {
    const id = slice[i];
    const e = getEntryById(id);
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = padX + col * (cellW + gap);
    const y = topY + row * (cellH + gap);
    const imgH = cellH - 34;
    const img = await loadImageElement(state.userPhotoUrls[id]);
    drawCoverImage(ctx, img, x, y, cellW, imgH, 0, 0, tone);
    ctx.strokeStyle = '#DFB86C';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, cellW, imgH);
    ctx.fillStyle = '#F0E4CE';
    ctx.font = '600 15px "Courier New", monospace';
    const label = e ? `${String(i + 1).padStart(2, '0')}A  ${getEntryName(e)}` : id;
    ctx.fillText(label.slice(0, 34), x, y + imgH + 22);
  }

  c.toBlob(blob => {
    if (blob) {
      triggerDownload(blob, `thailand_kontaktbogen_${todayIso()}.jpg`);
      showToast(state.lang === 'de' ? '3:2 Reise-Kontaktbogen exportiert.' : '3:2 trip contact sheet exported.');
    }
  }, 'image/jpeg', 0.92);
}

function bindStudioEvents() {
  const ids = ['stEntry', 'stRatio', 'stLayout', 'stTone', 'optStamp', 'optExif', 'optGps', 'optNote', 'optPheno', 'optMap'];
  ids.forEach(id => {
    document.getElementById(id)?.addEventListener('change', (ev) => {
      if (id === 'stEntry') state.studioEntryId = ev.target.value;
      if (id === 'stTone') ev.target._touched = true;
      renderStudioPreview();
    });
  });
  ['stFocusX', 'stFocusY'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', (ev) => {
      const lbl = document.getElementById(id + 'Val');
      if (lbl) lbl.textContent = `${ev.target.value}%`;
      renderStudioPreview();
    });
  });
  document.getElementById('stDownloadBtn')?.addEventListener('click', exportStudioCard);
  document.getElementById('stContactSheetBtn')?.addEventListener('click', exportContactSheet);
}
