# Übergabe: Expedition Kora nach Spherium.org

Stand 23.12.2026, Spielversion `index-B-nJEuLy.js`. Diese Datei ersetzt `UEBERGABE_Webseite/README_Integration_Spherium_Webseite.md` vom 14.12. Der Ordner `UEBERGABE_Webseite/spiel` ist veraltet, bitte nicht mehr verwenden.

**Ziel:** Die alte Fassung unter https://antoniusberger.github.io/Spherium.org/kora/ durch den neuen Stand ersetzen. Bisher ist nichts hochgeladen. Das Hochladen macht Antonius selbst.

## Einbauen
`<Spherium>` steht für den lokalen Ordner der Webseite (der Ordner mit `index.html`, `shared/` und `kora/`).

1. **Alten Ordner sichern.** `<Spherium>/kora` aus dem Webseitenordner heraus verschieben, zum Beispiel als `kora_alt_2026-12-23` auf den Schreibtisch. Nicht darüber kopieren, sonst bleiben alte Dateien liegen.
2. **Neuen Ordner erzeugen**, im Terminal:
   ```
   cd ~/Documents/expedition-kora-2d/web
   node tools/spherium/einbauen.mjs <Spherium>/kora
   ```
   Falls `node` nicht gefunden wird: `../node-v26.13.1-darwin-arm64/bin/node` davor verwenden.
   Erwartete Ausgabe: `2338 Dateien, 150 MB` und `Start: assets/index-B-nJEuLy.js`.
3. **Lokal ansehen:**
   ```
   cd <Spherium> && python3 -m http.server 8080
   ```
   Dann http://localhost:8080/kora/ öffnen und die Prüfliste unten durchgehen.
4. **Hochladen**, erst wenn alles stimmt: Änderungen im Ordner `kora/` committen und pushen. GitHub Pages braucht danach einige Minuten.

**Zurück zum alten Stand:** neuen Ordner `kora` herausnehmen, den gesicherten zurücklegen, erneut pushen.

## Was das Skript macht
`web/tools/spherium/einbauen.mjs` kopiert `web/dist` und ergänzt die Startdatei. Es löscht und überschreibt nichts und bricht ab, wenn der Zielordner nicht leer ist.

| Ergänzung | Grund |
|---|---|
| Seitentitel „SPHERIUM · Kora — Expedition & Ozean-Simulation“ | wie bisher online |
| `../shared/spherium-shell.css`, `spherium-state.js`, `spherium-bridge.js` | Auswahl „SPHERIUM · KORA“ mit allen Modulen und Rückweg zur Startseite |
| Auswahl nur im Start- und Hauptmenü | im Spiel steht links oben jetzt das Ziel |
| Sprache in beide Richtungen | Webseite nutzt `spherium-lang`, das Spiel `kora-lang` |

Die Ergänzungen stehen in `web/tools/spherium/kopf.html` und `fuss.html`. Ohne `shared/` läuft das Spiel trotzdem, nur die Auswahl fehlt.

**Nicht übernommen** aus der alten `kora/index.html`:
- die langen CSS-Anpassungen: Sie verschieben Knöpfe der alten Oberfläche und würden die neue stören.
- die Google-Schriften: Das Spiel verspricht „100 % lokal & ohne Tracking“.
- die Weitergabe des Start-Orts von der Startseite: Kora beginnt immer im Heimathafen.

## Wichtig
- **`web/dist` nicht neu bauen.** Die Modelle darin sind nachträglich komprimiert. Ein einfaches `npm run build` ersetzt sie durch die großen Originale (rund 250 statt 166 MB). Nach Änderungen am Spiel liefert Claude ein neues `dist`.
- **`sw.js` nicht von Hand ändern.** Der Cache-Name kommt aus dem Bau. Besucher der alten Fassung bekommen so den neuen Stand, spätestens beim zweiten Öffnen.
- Der Service Worker löscht jetzt nur noch Kora-Caches. Vorher hätte er auch Caches anderer Spherium-Seiten entfernt.
- Größe: 150 MB, keine Datei über 4 MB. Die Grenzen von GitHub Pages (100 MB je Datei, 1 GB je Seite) sind eingehalten. Der Verlauf des Repos wächst mit jedem Stand.

## Technik kurz
- Rein statisch, alle Pfade relativ, kein Server nötig, keine besonderen Header.
- Daten bleiben im Browser: IndexedDB `expedition-kora` und `localStorage` mit `kora…`. Keine Anfragen an fremde Server.
- Bild, Ton und Modelle laufen lokal, Hinweise zur Musik in `kora/audio/LIZENZEN.md`.
- Arbeitsblätter liegen unter `kora/unterricht/` und öffnen sich über „Für Lehrkräfte“.

## Startseite anpassen (Vorschlag)
Die Kachel 05 verspricht noch „Inselwelten drucken“. Den Knopf „An Geo-Relief senden“ gibt es in der neuen Oberfläche nicht mehr. Vorschlag für `descKora`:
- **DE:** Expedition & Ozean-Simulation: Mit Schiff, U-Boot und Ballon Müll bergen, Riffe retten und Tiere fotografieren.
- **EN:** Expedition & ocean simulation: collect rubbish, save reefs and photograph animals by ship, submarine and balloon.

## Prüfliste nach dem Einbau
- [ ] Startbild erscheint, „Neues Spiel“ führt bis ins Boot
- [ ] „SPHERIUM · KORA“ steht unter dem Spieltitel, klappt auf, Wechsel zu einem Modul und zurück geht
- [ ] Im Spiel ist die Auswahl weg, im Hauptmenü (drei Punkte) wieder da
- [ ] Englisch auf der Startseite gewählt: Kora startet auf Englisch, und umgekehrt
- [ ] Entwicklerkonsole ohne rote 404-Zeilen
- [ ] Handy hoch und quer, iPad, Windows-Rechner

## Was schon geprüft ist
| Punkt | Ergebnis |
|---|---|
| Neues Spiel bis Finale, Bot | ohne Fehler, im gepackten Stand vom 23.12. |
| Fertiger Ordner unter `/Spherium.org/kora/` auf einem Testserver | startet, neues Spiel läuft, keine Skriptfehler, keine fremden Server |
| Fehlende Dateien dabei | nur die drei aus `shared/`, die auf dem Testserver nicht lagen |
| Auswahl, Sprachwechsel, Ausblenden im Spiel | am Mac mit den echten `shared/`-Dateien geprüft, im Hochformat |

## Offen
1. Auf der echten Webseite noch nicht getestet, ebenso kein echtes Handy, iPad oder Windows-Rechner.
2. Spielstände der alten Online-Fassung liegen in derselben Datenbank. Ob sie sauber weiterlaufen, ist nicht getestet. Im Zweifel hilft „Neues Spiel“.
3. Arbeitsblätter gibt es nur auf Deutsch.
4. Impressum und Datenschutz verlinkt das Spiel nicht selbst, sie sind über die Startseite erreichbar.
5. Weitere Punkte zum Spiel stehen in `STATUS.md` unter „Mängelliste“.
