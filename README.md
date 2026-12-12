# SPHERIUM — Earth & Planetary System Portal (`spherium.org`)

Interaktives WebGL- & Kartografie-Portal zur Erkundung planetarer Systeme — gebündelt unter einem einheitlichen Dieter-Rams- / Matt-Glas-Designsystem mit synchronisiertem Viewport, automatischer Ländergrenzen-Übergabe und direkter 3D-Druck-Brücke zum **Relief Studio**.

## Subdomains & Ordnerstruktur

| Subdomain | Ordner | Modul | Beschreibung |
| :--- | :--- | :--- | :--- |
| `relief.spherium.org` | `./relief/` | **Relief** | 3D-Druck-Studio · STL / 3MF (Ländergrenzen, Daten-Relief, Vektor-Prägung, Farbzonen) |
| `bios.spherium.org` | `./bios/` | **Duality** | Biodiversität vs. Gelände |
| `rail.spherium.org` | `./rail/` | **Rail** | Globales Schienennetz, A*-Routing & Länder-Fokus |
| `ocean.spherium.org` | `./ocean/` | **Ocean** | Ozean-Belastungs-Atlas (3D-Relief & Szenarien) |
| `nexus.spherium.org` | `./nexus/` | **Nexus** | 400+ Arten, ökologische Kaskaden & Lebensbaum |
| `mars.spherium.org` | `./mars/` | **Mars** | Hochauflösendes MOLA-Relief & Paläo-Ozean |

*Geplant / Demnächst:* `hydro.spherium.org` (**Hydro** — Wasserkreislauf & Gezeiten) · `kora.spherium.org` (**Kora** — Expedition & Ozean-Simulation)

## Lokale Vorschau

```bash
python3 -m http.server 8080
```

Anschließend im Browser öffnen: `http://localhost:8080/`
