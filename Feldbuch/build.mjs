#!/usr/bin/env node
/**
 * Leichtgewichtiges Build-Skript (0 externe Abhängigkeiten)
 * Bündelt src/ in eine einzige, autarke Offline-HTML-Datei:
 *   dist/namibia_feldbuch_komplett.html
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(__dirname, 'src');
const DIST = path.join(__dirname, 'dist');
const OUT_FILE = path.join(DIST, 'namibia_feldbuch_komplett.html');

const DATA_FILES = [
  'mammals.json',
  'marine.json',
  'birds.json',
  'reptiles.json',
  'invertebrates.json',
  'flora.json',
  'geology.json',
];

const CSS_FILES = [
  'tokens.css',
  'layout.css',
  'components.css',
  'studio.css',
];

const JS_FILES = [
  'i18n.js',
  'state.js',
  'storage.js',
  'wiki-vault.js',
  'map.js',
  'charts.js',
  'catalog.js',
  'logbook.js',
  'studio.js',
  'pdf.js',
  'app.js',
];

function readJson(rel) {
  return JSON.parse(fs.readFileSync(path.join(SRC, 'data', rel), 'utf8'));
}

function safeJson(obj) {
  return JSON.stringify(obj)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

// 1. Daten laden & validieren
const categories = readJson('categories.json');
const regions = readJson('regions.json');
const climate = readJson('climate.json');
const validCats = new Set(categories.map(c => c.id));
const validRegions = new Set(regions.map(r => r.id));

const entries = [];
const seenIds = new Set();

for (const file of DATA_FILES) {
  const list = readJson(file);
  for (const e of list) {
    if (!e.id || seenIds.has(e.id)) throw new Error(`Doppelte/fehlende ID: ${e.id} in ${file}`);
    if (!validCats.has(e.cat)) throw new Error(`Ungültige Kategorie ${e.cat} bei ${e.id}`);
    if (!Array.isArray(e.regions) || !e.regions.length || e.regions.some(r => !validRegions.has(r))) {
      throw new Error(`Ungültige Regionen bei ${e.id}: ${JSON.stringify(e.regions)}`);
    }
    if (!Array.isArray(e.months) || e.months.length !== 12 || e.months.some(v => typeof v !== 'number' || v < 0 || v > 3)) {
      throw new Error(`Ungültige Phänologie bei ${e.id}: ${JSON.stringify(e.months)}`);
    }
    seenIds.add(e.id);
    entries.push(e);
  }
}

// 2. CSS, SVG & JS zusammensetzen
const css = CSS_FILES
  .map(f => `/* --- ${f} --- */\n` + fs.readFileSync(path.join(SRC, 'styles', f), 'utf8'))
  .join('\n\n');

const sealSvg = fs.readFileSync(path.join(SRC, 'assets', 'seal.svg'), 'utf8').trim();

const inlineData = [
  `const CATEGORIES = ${safeJson(categories)};`,
  `const REGIONS = ${safeJson(regions)};`,
  `const CLIMATE = ${safeJson(climate)};`,
  `const BASE_ENTRIES = ${safeJson(entries)};`,
].join('\n');

const jsBody = JS_FILES
  .map(f => `// === ${f} ===\n` + fs.readFileSync(path.join(SRC, 'js', f), 'utf8'))
  .join('\n\n');

const wrappedScript = `'use strict';\n(function() {\n${inlineData}\n\n${jsBody}\n})();`;

// 3. Template zusammenführen
const template = fs.readFileSync(path.join(SRC, 'template.html'), 'utf8');
const output = template
  .replace('/*__INLINE_CSS__*/', () => css)
  .replace('<!--__INLINE_SEAL__-->', () => sealSvg)
  .replace('/*__INLINE_DATA__*/\n/*__INLINE_JS__*/', () => wrappedScript);

fs.mkdirSync(DIST, { recursive: true });
fs.writeFileSync(OUT_FILE, output, 'utf8');

const sizeKb = (Buffer.byteLength(output, 'utf8') / 1024).toFixed(1);
console.log(`Build erfolgreich: ${OUT_FILE}`);
console.log(`  Einträge:   ${entries.length} (${DATA_FILES.length} Kategorien, ${regions.length} Regionen)`);
console.log(`  Dateigröße: ${sizeKb} KB (100 % offline, 0 externe Runtime-Abhängigkeiten)`);
