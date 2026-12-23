/* ============================================================================
   REINER JS OFFLINE-PDF-1.4-GENERATOR (A4 CHECKLISTE MIT CHECKBOXEN)
   ============================================================================ */

// Kodiert UTF-16 String sicher in WinAnsi-Oktal/ASCII für PDF-Literale
function pdfText(str) {
  let out = '(';
  const s = String(str || '').replace(/[\r\n]+/g, ' ');
  for (let i = 0; i < s.length; i++) {
    let code = s.charCodeAt(i);
    if (code === 0x2013 || code === 0x2014) code = 0x96; // en/em-dash
    else if (code === 0x201E || code === 0x201C || code === 0x201D) code = 0x22;
    else if (code === 0x2018 || code === 0x2019) code = 0x27;
    else if (code === 0x2026) code = 0x85;
    else if (code === 0x00B7) code = 0xB7;
    else if (code === 0x00B0) code = 0xB0;
    else if (code > 0xFF) code = 0x3F; // ?

    if (code === 0x28 || code === 0x29 || code === 0x5C) {
      out += '\\' + String.fromCharCode(code);
    } else if (code >= 32 && code <= 126) {
      out += String.fromCharCode(code);
    } else {
      out += '\\' + code.toString(8).padStart(3, '0');
    }
  }
  return out + ')';
}

function generateChecklistPdf(entries, titleSuffix) {
  const W = 595.28, H = 841.89; // A4 Portrait
  const margin = 40;
  const rowH = 19.5;
  const headerH = 68;
  const footerH = 30;
  const maxRowsPerPage = Math.floor((H - margin * 2 - headerH - footerH - 18) / rowH);
  const de = state.lang === 'de';

  const pages = [];
  for (let i = 0; i < entries.length; i += maxRowsPerPage) {
    pages.push(entries.slice(i, i + maxRowsPerPage));
  }
  if (!pages.length) pages.push([]);

  // Objekt-Verwaltung (1-based)
  const objects = [];
  const addObj = (body) => { objects.push(body); return objects.length; };

  // 1: Catalog, 2: Pages, 3: F1 Helvetica, 4: F2 Helvetica-Bold, 5: F3 Helvetica-Oblique, 6: AcroForm
  const catalogId = addObj('');
  const pagesId = addObj('');
  const f1 = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  const f2 = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  const f3 = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >>');
  const acroId = addObj('');

  const pageIds = [];
  const fieldIds = [];

  pages.forEach((chunk, pIdx) => {
    const contentId = addObj('');
    const pageId = addObj('');
    pageIds.push(pageId);
    const annots = [];
    const cmds = [];

    // Papier-Hintergrund
    cmds.push('0.96 0.94 0.89 rg');
    cmds.push(`0 0 ${W} ${H} re f`);

    // Rahmen
    cmds.push('0.24 0.20 0.16 RG 1 w');
    cmds.push(`${margin - 10} ${margin - 10} ${W - (margin - 10) * 2} ${H - (margin - 10) * 2} re S`);

    // Kopfbereich
    cmds.push('0.60 0.23 0.13 rg');
    cmds.push(`BT /F2 15 Tf ${margin} ${H - margin - 18} Td ${pdfText(de ? 'THAILAND FELDBUCH — INSEKTEN & KLEINTIERE' : 'THAILAND FIELDBOOK — INSECTS & SMALL FAUNA')} Tj ET`);
    cmds.push('0.29 0.24 0.20 rg');
    cmds.push(`BT /F1 8.5 Tf ${margin} ${H - margin - 33} Td ${pdfText(`${titleSuffix} · ${entries.length} ${de ? 'Einträge' : 'entries'} · ${todayIso()}`)} Tj ET`);
    cmds.push(`BT /F1 8 Tf ${W - margin - 75} ${H - margin - 18} Td ${pdfText(`${de ? 'Seite' : 'Page'} ${pIdx + 1} / ${pages.length}`)} Tj ET`);

    // Trennlinie & Spaltenköpfe
    const tblTop = H - margin - headerH;
    cmds.push('0.24 0.20 0.16 RG 0.8 w');
    cmds.push(`${margin} ${tblTop + 14} m ${W - margin} ${tblTop + 14} l S`);
    cmds.push('0.87 0.81 0.66 rg');
    cmds.push(`${margin} ${tblTop - 2} ${W - margin * 2} 16 re f`);
    cmds.push('0.14 0.10 0.08 rg');
    cmds.push(`BT /F2 7.5 Tf ${margin + 4} ${tblTop + 3} Td ${pdfText('ID')} Tj ET`);
    cmds.push(`BT /F2 7.5 Tf ${margin + 68} ${tblTop + 3} Td ${pdfText(de ? 'Name (Wissenschaftlich)' : 'Name (Scientific)')} Tj ET`);
    cmds.push(`BT /F2 7.5 Tf ${margin + 275} ${tblTop + 3} Td ${pdfText(de ? 'Regionen' : 'Regions')} Tj ET`);
    cmds.push(`BT /F2 7.5 Tf ${margin + 408} ${tblTop + 3} Td ${pdfText('IUCN')} Tj ET`);
    cmds.push(`BT /F2 7.5 Tf ${margin + 450} ${tblTop + 3} Td ${pdfText(de ? 'Ges.' : 'Seen')} Tj ET`);
    cmds.push(`BT /F2 7.5 Tf ${margin + 482} ${tblTop + 3} Td ${pdfText(de ? 'Foto' : 'Pic')} Tj ET`);

    chunk.forEach((e, rIdx) => {
      const y = tblTop - 16 - rIdx * rowH;
      if (rIdx % 2 === 1) {
        cmds.push('0.93 0.89 0.81 rg');
        cmds.push(`${margin} ${y - 4} ${W - margin * 2} ${rowH} re f`);
      }
      cmds.push('0.75 0.70 0.62 RG 0.35 w');
      cmds.push(`${margin} ${y - 4} m ${W - margin} ${y - 4} l S`);

      const name = getEntryName(e).slice(0, 34);
      const sci = e.sci.slice(0, 28);
      const regs = e.regions.map(getRegionShort).join(', ').slice(0, 27);
      const st = saved.stamps[e.id] || {};

      cmds.push('0.35 0.29 0.24 rg');
      cmds.push(`BT /F1 6.8 Tf ${margin + 4} ${y + 2} Td ${pdfText(e.id)} Tj ET`);
      cmds.push('0.14 0.10 0.08 rg');
      cmds.push(`BT /F2 7.8 Tf ${margin + 68} ${y + 4} Td ${pdfText(name)} Tj ET`);
      cmds.push('0.38 0.31 0.26 rg');
      cmds.push(`BT /F3 6.2 Tf ${margin + 68} ${y - 2.5} Td ${pdfText(sci)} Tj ET`);
      cmds.push(`BT /F1 6.6 Tf ${margin + 275} ${y + 2} Td ${pdfText(regs)} Tj ET`);
      cmds.push(`BT /F1 6.6 Tf ${margin + 408} ${y + 2} Td ${pdfText(e.iucn.slice(0, 10))} Tj ET`);

      // Interaktive AcroForm-Checkboxen (Gesehen & Foto)
      const cbSize = 10;
      const cbSeenX = margin + 454;
      const cbPhotoX = margin + 486;
      const cbY = y + 0.5;

      // Vektor-Rahmen als Druck-Fallback
      cmds.push('0.24 0.20 0.16 RG 0.6 w');
      cmds.push(`${cbSeenX} ${cbY} ${cbSize} ${cbSize} re S`);
      cmds.push(`${cbPhotoX} ${cbY} ${cbSize} ${cbSize} re S`);

      const makeCheckbox = (fieldName, x, checked) => {
        const val = checked ? '/Yes' : '/Off';
        const wid = addObj(
          `<< /Type /Annot /Subtype /Widget /FT /Btn /T ${pdfText(fieldName)} ` +
          `/Rect [${x.toFixed(1)} ${cbY.toFixed(1)} ${(x + cbSize).toFixed(1)} ${(cbY + cbSize).toFixed(1)}] ` +
          `/P ${pageId} 0 R /F 4 /V ${val} /AS ${val} ` +
          `/MK << /BC [0.24 0.20 0.16] /BG [1 1 1] /CA (4) >> >>`
        );
        annots.push(`${wid} 0 R`);
        fieldIds.push(`${wid} 0 R`);
      };
      makeCheckbox(`seen_${e.id}`, cbSeenX, Boolean(st.seen));
      makeCheckbox(`photo_${e.id}`, cbPhotoX, Boolean(st.photo));
    });

    // Fußzeile
    cmds.push('0.44 0.38 0.32 rg');
    cmds.push(`BT /F1 7 Tf ${margin} ${margin + 2} Td ${pdfText('THAILAND FELDBUCH · INSEKTEN & KLEINTIERE · OFFLINE PDF 1.4')} Tj ET`);

    const stream = cmds.join('\n');
    objects[contentId - 1] = `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`;
    objects[pageId - 1] =
      `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${W} ${H}] ` +
      `/Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R /F3 ${f3} 0 R >> >> ` +
      `/Contents ${contentId} 0 R /Annots [${annots.join(' ')}] >>`;
  });

  objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map(id => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;
  objects[acroId - 1] = `<< /Fields [${fieldIds.join(' ')}] /NeedAppearances true >>`;
  objects[catalogId - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R /AcroForm ${acroId} 0 R >>`;

  // PDF-Byte-Stream + XRef-Tabelle zusammensetzen
  const encoder = new TextEncoder();
  const chunks = [];
  const offsets = [0];
  let byteLen = 0;
  const pushStr = (s) => {
    const b = encoder.encode(s);
    chunks.push(b);
    byteLen += b.length;
  };

  pushStr('%PDF-1.4\n');
  for (let i = 0; i < objects.length; i++) {
    offsets.push(byteLen);
    pushStr(`${i + 1} 0 obj\n${objects[i]}\nendobj\n`);
  }

  const xrefPos = byteLen;
  pushStr(`xref\n0 ${objects.length + 1}\n`);
  pushStr('0000000000 65535 f \n');
  for (let i = 1; i <= objects.length; i++) {
    pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }
  pushStr(`trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefPos}\n%%EOF`);

  return new Blob(chunks, { type: 'application/pdf' });
}
