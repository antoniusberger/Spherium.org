# SPHERIUM — Earth & Planetary System Portal (`spherium.org`)

Interaktives WebGL- & Kartografie-Portal zur Erkundung planetarer Systeme — gebündelt unter einem einheitlichen Dieter-Rams- / Matt-Glas-Designsystem mit synchronisiertem Viewport, automatischer Ländergrenzen-Übergabe und direkter 3D-Druck-Brücke zum **Relief Studio**.

## Subdomains & Ordnerstruktur

| Code | Subdomain | Ordner | Modul | Beschreibung |
| :--- | :--- | :--- | :--- | :--- |
| `SPH-01` | `spherium.org` | `./` | **Master Globe** | Zentrale Übersicht mit 9 umschaltbaren 2K-Relief-Layern, Studio/Sonne-Licht & Split-Globe |
| `SPH-02` | `bios.spherium.org` | `./bios/` | **Duality** | Biodiversität vs. Gelände |
| `SPH-03` | `rail.spherium.org` | `./rail/` | **Rail** | Globales Schienennetz, A*-Routing & Länder-Fokus |
| `SPH-04` | `ocean.spherium.org` | `./ocean/` | **Ocean** | Ozean-Belastungs-Atlas (3D-Relief & Szenarien) |
| `SPH-05` | `nexus.spherium.org` | `./nexus/` | **Nexus** | 600 Arten, 60 Habitate, ökologische Kaskaden & Lebensbaum |
| `SPH-06` | `relief.spherium.org` | `./relief/` | **Relief** | 3D-Druck-Studio · STL / 3MF (Ländergrenzen, Daten-Relief, Vektor-Prägung, Farbzonen) |
| `SPH-07` | `acoustic.spherium.org` | `./acoustic/` | **Acoustic Earth** | 36 globale Klangstationen in 7 Familien, 7-DSP-Synthese, Xeno-canto/Openverse/Wikimedia & Spektrogramm |
| `SPH-08` | `deeptime.spherium.org` | `./deeptime/` | **Deep Time** | Plattentektonik & Paläogeografie (−300 Ma bis +250 Ma, 15 Platten) |
| `SPH-09` | `skies.spherium.org` | `./skies/` | **Silent Skies** | Globales Vogelzug-Observatorium: 9 Arten, Loop-Flyways, 12-Monats-Phänologie, Höhenprofil & ALAN-Overlay |
| `SPH-10` | `feldbuch.spherium.org` | `./fieldbooks/` | **Feldbücher Atlas** | Naturkundliche Feldbücher (Namibia, Taiwan, Thailand) mit Reader & 3D-Relief-Brücke |
| `EXP-01` | `kora.spherium.org` | `./kora/` | **Expedition Kora** | Interaktive 3D-Ozean-Expedition (Bildungs-Edition) mit Korallenriffen, Abfallbergung & Lexikon |

*Geplant / Demnächst:* `hydro.spherium.org` (**Hydro** — Wasserkreislauf & Gezeiten)

## Lokale Vorschau

```bash
python3 -m http.server 8080
```

Anschließend im Browser öffnen: `http://localhost:8080/`
