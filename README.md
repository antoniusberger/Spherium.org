# SPHERIUM — Earth & Planetary System Portal (`spherium.org`)

Interaktives WebGL- & Kartografie-Portal zur Erkundung planetarer Systeme — gebündelt unter einem einheitlichen Dieter-Rams- / Matt-Glas-Designsystem mit nahtloser Viewport-Synchronisation und direkter 3D-Druck-Brücke zum **Geo-Relief Studio**.

## Ordnerstruktur

```text
Spherium.org/
├── index.html                 # Haupt-Landingpage (Bento-Grid-Portal)
├── styles.css                 # Landingpage-Styles (Performance-Tiering)
├── app.js                     # Landingpage-Logik & Canvas-Vorschauen
├── impressum.html             # Zentrales Impressum
├── datenschutz.html           # Zentrale Datenschutzerklärung
├── quellen.html               # Zentrale Daten- & Quellenübersicht
├── legal.css                  # Einheitliches Styling der Rechtsseiten
├── CNAME                      # Custom Domain: spherium.org
├── .gitignore                 # Schließt u.a. node_modules & PixelGame aus
├── shared/
│   ├── spherium-shell.css     # Einheitliches Matt-Glas-UI & Modul-Akzentfarben
│   ├── spherium-state.js      # URL + localStorage Viewport- & Sprach-Sync + Shell-HUD
│   └── spherium-bridge.js     # Handoff-Brücke zum Geo-Relief Studio
├── duality/                   # Biodiversität & Endemismus vs. Reales Relief
├── trainworld/                # Globales Schienennetz, Routing & Fahrzeugflotte
├── kora/                      # Project Kora · Ozean-Belastungs-Atlas (Static Build + _src/)
├── lebensbaum/                # Biosphäre OS · 400-Arten-Netz & Lebensbaum
├── mars/                      # Mars-Globus · MOLA-Topografie & Paläo-Ozean
└── geo-relief-studio/         # Zentraler 3D-Relief- & 3D-Druck-Hub (STL / 3MF)
```

## Lokale Entwicklung & Vorschau

Im Root-Verzeichnis einen statischen HTTP-Server starten:

```bash
python3 -m http.server 8080
```

Anschließend im Browser öffnen: `http://localhost:8080/`

### Project Kora neu bauen (optional)

Das fertig gebaute Bundle liegt direkt in `./kora/`. Bei Änderungen am React/TypeScript-Quellcode unter `./kora/_src/`:

```bash
cd kora/_src
npm install
npm run build
```

## GitHub Pages Deployment

1. Repository auf GitHub erstellen und diesen Ordner pushen (`main`-Branch).
2. In den Repository-Einstellungen unter **Settings → Pages** als Source **Deploy from a branch** (`main`, `/ (root)`) wählen.
3. Die Datei `CNAME` (`spherium.org`) konfiguriert automatisch die Custom Domain; beim DNS-Provider die GitHub-Pages-A-Records bzw. `CNAME` für `www` hinterlegen und **Enforce HTTPS** aktivieren.
