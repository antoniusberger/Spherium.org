#!/usr/bin/env node
/**
 * Build-Skript für das Thailand Feldbuch (Insekten & Kleintiere)
 * Bündelt src/ in eine einzige Offline-HTML-Datei:
 *   dist/thailand_feldbuch_komplett.html
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(__dirname, 'src');
const DIST = path.join(__dirname, 'dist');
const OUT_FILE = path.join(DIST, 'thailand_feldbuch_komplett.html');

const DATA_FILES = [
  'butterflies.json',
  'beetles.json',
  'mantises.json',
  'odonata.json',
  'hymenoptera.json',
  'arachnids.json',
  'snakes.json',
  'smallfauna.json',
];
const CSS_FILES = ['tokens.css', 'layout.css', 'components.css', 'studio.css'];
const JS_FILES = ['i18n.js', 'state.js', 'storage.js', 'wiki-vault.js', 'map.js', 'charts.js', 'catalog.js', 'logbook.js', 'studio.js', 'pdf.js', 'app.js'];

const readJson = rel => JSON.parse(fs.readFileSync(path.join(SRC, 'data', rel), 'utf8'));
const safeJson = obj => JSON.stringify(obj).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

const categories = readJson('categories.json');
const regions = readJson('regions.json');
const climate = readJson('climate.json');
const validCats = new Set(categories.map(c => c.id));
const validRegions = new Set(regions.map(r => r.id));

const entries = [];
const seen = new Set();
for (const f of DATA_FILES) {
  for (const e of readJson(f)) {
    if (!e.id || seen.has(e.id)) throw new Error(`Doppelte/fehlende ID: ${e.id} in ${f}`);
    if (!validCats.has(e.cat)) throw new Error(`Ungültige Kategorie ${e.cat} bei ${e.id}`);
    if (!Array.isArray(e.regions) || !e.regions.length || e.regions.some(r => !validRegions.has(r))) {
      throw new Error(`Ungültige Regionen bei ${e.id}`);
    }
    if (!Array.isArray(e.months) || e.months.length !== 12 || e.months.some(v => typeof v !== 'number' || v < 0 || v > 3)) {
      throw new Error(`Ungültige Phänologie bei ${e.id}`);
    }
    seen.add(e.id);
    entries.push(e);
  }
}

const css = CSS_FILES.map(f => `/* --- ${f} --- */\n` + fs.readFileSync(path.join(SRC, 'styles', f), 'utf8')).join('\n\n');
const seal = fs.readFileSync(path.join(SRC, 'assets', 'seal.svg'), 'utf8').trim();
const inlineData = [
  `const CATEGORIES = ${safeJson(categories)};`,
  `const REGIONS = ${safeJson(regions)};`,
  `const CLIMATE = ${safeJson(climate)};`,
  `const BASE_ENTRIES = ${safeJson(entries)};`,
].join('\n');
const jsBody = JS_FILES.map(f => `// === ${f} ===\n` + fs.readFileSync(path.join(SRC, 'js', f), 'utf8')).join('\n\n');
const wrapped = `'use strict';\n(function() {\n${inlineData}\n\n${jsBody}\n})();`;

const tpl = fs.readFileSync(path.join(SRC, 'template.html'), 'utf8');
const out = tpl
  .replace('/*__INLINE_CSS__*/', () => css)
  .replace('<!--__INLINE_SEAL__-->', () => seal)
  .replace('/*__INLINE_DATA__*/\n/*__INLINE_JS__*/', () => wrapped);

fs.mkdirSync(DIST, { recursive: true });
fs.writeFileSync(OUT_FILE, out, 'utf8');
console.log(`Build erfolgreich: ${OUT_FILE}`);
console.log(`  Einträge:   ${entries.length} (${DATA_FILES.length} Kategorien, ${regions.length} Regionen)`);
console.log(`  Dateigröße: ${(Buffer.byteLength(out, 'utf8') / 1024).toFixed(1)} KB`);
