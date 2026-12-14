EIGENE ASSETS (optional) – einfach hier ablegen, kein Code nötig. Fehlt eine Datei, nutzt das Spiel den eingebauten Platzhalter.

Kora_Figure.glb      Spielfigur zu Fuß (Kora). Stehend, Blick nach +Z, Höhe = längste Kante (wird auf 0,95 Einheiten skaliert), Füße unten.
Kora_Diver.glb       Taucher-Variante der Figur (schwimmend/horizontal nutzbar, Blick +Z, wird auf 1,1 Einheiten Länge skaliert).
Submarine_Diver.glb  U-Boot mit offener Ausstiegsluke; ersetzt das U-Boot, solange der Taucher draußen ist (Länge wird auf die des U-Boots skaliert).

Format: GLB (Draco erlaubt). Texturen werden übernommen, das Spiel legt den Clay-Look darüber. Animationen: der erste Clip läuft als Schleife.

STAND 13.12.2026: Kora_Figure.glb (Meeresforscher) und Kora_Diver.glb (Taucher) sind aus den Meshy-Dateien erzeugt (Texturen auf 1024 px verkleinert).
Clips: Figur Idle_11 / Walking / Running / walking_2_inplace; Taucher Swim_Idle / Swim_Forward. Auswahl per userData.playClip (models.ts), gesteuert in walker.ts / diver.ts.
Fehlt noch: Submarine_Diver.glb.
