# Blender-Assets (Claude, 13.12.2026) – für Antigravity zum Einbinden
Erzeugt mit Blender 5.3 per Skript (Quelle: tools/blender/*.py, `python3 -I build.py` bzw. `subdiver.py`; benötigt `pip install bpy`).
Alle Modelle: geschlossene Volumen (keine offenen Flächen), Clay-Look (weich schattiert), Farben aus DESIGNBOOK_Farbwelt.md, je Teil eigenes Material (Grundfarbe, keine Textur), Ursprung unten mittig (Boden = y 0), glTF Y-up, ohne Draco. Vorschau: _Vorschau_Blender_Assets.png.

## Meeresgrund-Bausatz (für instanzierte Muster, Block 8)
| Datei | Dreiecke | Hinweis |
|---|---|---|
| Coral_Branch_A/B/C | ~1900 | Geweihkoralle, A Koralle #E86A58, B Gold #EBB04D, C Violett #8F5E96 |
| Coral_Fan_A/B/C | ~2500 | Gorgonie/Fächer, flach (Tiefe 0,12): quer zur Strömung ausrichten |
| Coral_Brain_A/B/C | ~1840 | Hirnkoralle, flach-rund |
| Coral_Table_A/B/C | 800 | Tischkoralle |
| Coral_Tube_A/B/C | 840 | Röhrenkoralle-Gruppe |
| Sponge_Barrel_A/B | 432 | Fassschwamm (Gold / Terrakotta) |
| Anemone_A/B | ~1120 | Fuß + Tentakel (Tentakel als eigenes Teil -> Vertex-Sway nur oben) |
| Urchin | ~500 | Seeigel |
| Kelp_Tall / Kelp_Short | ~1340 | Stamm + Blätter, Pivot am Boden; Höhe an Wassertiefe kappen (nie über die Oberfläche) |
| Seagrass_Tuft | 180 | Seegrasbüschel, ideal für große Instanzzahlen |
| Rock_A/B/C | ~300 | Steine (Vulkan, Basalt, Kalk) |

Tot/gebleicht: keine eigenen Dateien – im Shader über die Tot-Rampe des Designbooks mischen (Korallen gebleicht #A6A196 / Skelett #B8B3A6).
Empfehlung Budget: Seegras/Steine dicht, Korallen in Gruppen (Muster/Patches), zusammen ≥ 50 sichtbare Instanzen; LOD: Fan/Branch in der Ferne durch Brain/Table ersetzen.

## Verschmutzung
| GhostNet_Floor | 3700 | Geisternetz am Grund mit Schwimmern, flach aufliegend |
| DriftNet_Surface | 3660 | Treibnetz: Schwimmerring liegt auf y 0 = Wasserlinie (Pivot NICHT am Boden), Netzbeutel hängt bis −0,64 darunter. Im Spiel auf Wasserhöhe setzen, nicht anheben. |

## Fahrzeug
| Submarine_Diver | ~6700 | Kopie von models/Submarine.glb mit offener Ausstiegsluke (Ring + aufgeklappter Deckel). Wird automatisch genutzt, wenn nach public/custom/Submarine_Diver.glb kopiert (Diver-Code sucht diesen Namen). |

Einbinden: Dateien liegen in public/custom/blender/. Für den Meeresgrund in models.ts/Manifest registrieren oder direkt per GLTFLoader laden und als InstancedMesh je Teil (Material) verteilen.

## Zonen-Bausatz (Runde 2, biologisch zugeordnet – siehe BIOLOGIE_Zonen.md im Projektordner)
Präfix = Zone: Trop_, Med_, Cool_, Arc_, Ant_ (Antarktis). Vorschau: _Vorschau_Zonen_Assets.png.
- Meeresgrund: Med_Posidonia, Med_PinnaNobilis, Med_RedCoral, Med_Gorgonian_Red, Med_Cystoseira, Med_Urchin_Purple, Trop_Urchin_Diadema, Trop_Seastar_Red, Cool_Eelgrass, Arc_Laminaria, Arc_Lophelia, Arc_SoftCoral_Gersemia, Arc_Anemone_Metridium, Arc_Urchin_Green, Arc_Seastar_Orange, Arc_Sponge
- Land: Trop_Mangrove, Trop_Pandanus, Trop_SeaGrape, Med_Olive, Med_Cypress, Med_Macchia, Cool_Spruce, Cool_Birch, Cool_Marram, Cool_Heather, Arc_DwarfWillow, Arc_Cottongrass, Arc_Saxifrage, Arc_LichenRock
- Tiere: Ant_Penguin_Emperor (Höhe ≈ 1,1 m real -> im Spiel ca. Kora-Größe), Ant_Penguin_Adelie (≈ 0,7), Ant_Penguin_Swim (liegend, Kopf nach −Z/vorn)
Alle 180–2400 Dreiecke, geschlossene Volumen, Ursprung unten mittig.
Hinweis Zuordnung Bausatz 1: Coral_* nur Tropen; Kelp_Tall/Short nur kühl-gemäßigt; Anemone_A/B Tropen (mit Clownfisch); Sponge_Barrel Tropen.

## Runde 3: Welt-Bausatz (Claude, 13.12.2026 abends) – 83 Modelle
Vorschauen: _Vorschau_Bauten_Ruinen_Schaetze.png, _Vorschau_Schiffe_Verschmutzung_Wetter.png, _Vorschau_Inseln_Landschaft.png. Skripte: tools/blender/build_world_a.py (Bauten), _b (Schiffe/Wracks/Verschmutzung/Wolken/Wetter), _c (Inseln/Landschaft), prims.py.
Maßstab der Dateien ist relativ; im Spiel per `length` skalieren. Richtwerte (Kora-Schiff = 5,6 Einheiten): Ship_ContainerBig 16–20, Ship_Tanker 14–16, Ship_Trawler 5, Ship_Tug 3, Ship_Sailboat 3, Ship_Rowboat 1,2; Häuser 3–4; Harbor_Lighthouse 6–8.
Schiffe: Bug zeigt nach +X (glTF: +X), Wasserlinie ≈ Rumpfhöhe·0,4 über dem Ursprung – im Spiel ca. 0,35·Höhe absenken.

### Hafen & Bauten (je Zone)
Harbor_Pier_Wood (Stegsegment, kachelbar 1,15 × 1,2), Harbor_Quay_Stone (Kaimauer mit Pollern/Fendern), Harbor_Bollard, Harbor_Crane, Harbor_Lighthouse, Harbor_Boathouse, Harbor_FuelTank
Häuser: Med_House, Med_House_Tower (Kalk + Terrakotta), Trop_House_Stilt (Pfahlhaus, Palmdach), Cool_House_Timber (rotes Holzhaus, Schieferdach), Cool_FisherHut, Arc_Station (orange Forschungsstation auf Stelzen), Ant_Station (Röhrenmodule, nur Südpol)
Fundamente (gegen Häuser im Hang!): Foundation_Stone (Sockel mit Treppe), Foundation_Stilts (Pfahlplattform, für Hang/Wasser), Foundation_Terrace (gestufte Steinterrasse)
### Ruinen (kulturell passend)
Ruin_Med_Temple, Ruin_Med_Arch, Ruin_Column (Mittelmeer, auch versunken nutzbar), Ruin_Cool_Tower (Rundturm), Ruin_Trop_Marae (polynesische Steinplattform), Ruin_Wall (überall)
### Schätze (Taucher-Funde)
Treasure_Chest, Treasure_Chest_Open, Treasure_Coins, Treasure_Amphora, Treasure_Bottle (Flaschenpost), Treasure_Anchor, Treasure_Cannon
### Schiffe & Wracks
Ship_Trawler, Ship_Sailboat, Ship_ContainerBig, Ship_Tanker, Ship_Tug, Ship_Rowboat; Wreck_Sailboat, Wreck_Trawler, Wreck_HullSection, Wreck_ShipBig (alle gekippt, mit Bewuchs – für den Meeresgrund)
### Verschmutzung (Designbook-Farben)
Pollution_Barrel_Rusty, Pollution_Barrel_Toxic, Pollution_Bottles, Pollution_Bag, Pollution_Tire, Pollution_Crate, Pollution_OilSlick (flach, Petrol-Schwarz + Irisier-Saum, auf Wasserhöhe), Pollution_TrashRaft (Treibgut-Teppich, Wasserhöhe), Pollution_Microplastic, Pollution_SixPack
### Wolken & Wetter
Cloud_Cumulus_A/B/C, Cloud_Storm, Cloud_Stratus, Weather_RainCloud, Weather_FogBank, Weather_Lightning, Weather_Rainbow, Weather_Waterspout, Weather_SnowDrift. Wolken mit flacher Unterseite; Ursprung nicht auf den Boden gesetzt.
### Inseln & Landschaft (Ursprung = WASSERLINIE bei Islet_*, Land_SeaStack, Land_Basalt_Columns, Land_Iceberg_Small, Land_IceFloe; Sockel reicht unter Wasser)
Islet_Trop_Palm, Islet_Trop_Atoll, Islet_Trop_Volcano, Islet_Med_Limestone, Islet_Med_Rock, Islet_Cool_Rocky, Islet_Arc_Glacier, Islet_Ant_Ice – als kleine Nebeninseln/Felsen im offenen Ozean (die großen Inseln bleiben prozedural).
Land_SeaStack_Limestone (Med), Land_Basalt_Columns + Land_Cliff_Basalt (Arktis/kühl), Land_Cliff_Med, Land_Rock_Arch (Med), Land_TidePool, Land_Dune (kühl/Med), Land_CoralRubble + Land_Shells (Tropen-Strand), Land_Volcanic_Boulders (Tropen-Vulkan), Land_Driftwood, Land_Wrackline (Spülsaum, alle Strände), Land_Iceberg_Small, Land_IceFloe (Polar).

## Runde 4 (Claude, 13.12.2026 abends) – höherer Detailgrad, Koras Schiff & U-Boot modular, Tiere & Algen
**Detailgrad:** ALLE Modelle neu erzeugt mit KORA_DETAIL=1,5 (mehr Segmente, weichere Rundungen, 3-stufige Fasen, feinere Röhren). Dreiecke dadurch ca. ×1,5–2. Für das iPad bei Bedarf mit `KORA_DETAIL=1.0 python3 -I build_*.py` eine leichtere Fassung erzeugen (z. B. als LOD für Fernsicht).
Vorschauen (ersetzen alle älteren): _Vorschau_0_Kora_Schiff_UBoot_Upgrades.png, _Vorschau_1_Meeresgrund.png, _Vorschau_2_Zonen_Tiere_Pflanzen_Algen.png, _Vorschau_3_Bauten_Ruinen_Schaetze.png, _Vorschau_4_Schiffe_Verschmutzung_Wetter.png, _Vorschau_5_Inseln_Landschaft.png

### Koras Schiff – modular (KoraShip_T{1,2,3}_*)
Alle Teile einer Stufe haben DENSELBEN Ursprung (Rumpfmitte auf der Wasserlinie, Bug = +X) -> einfach als Kinder an dieselbe Gruppe hängen und ein-/ausblenden, keine Versätze nötig.
- KoraShip_T1/T2/T3_Hull (Länge 2,0 / 2,4 / 2,8 in Datei-Einheiten; T2 mit Brückenaufbau, T3 zusätzlich Bugkran). Im Spiel einheitlich skalieren (Faktor = Kora-Länge / 2,0), damit Stufe 2/3 sichtbar größer sind.
- _Funnel (Schornstein – ausblenden, sobald `edrive` gekauft ist)
- Upgrades = UpgradeId aus content/world.ts: _Up_Skimmer (Saugrechen am Bug), _Up_CatchNet (Ausleger mit Netzen), _Up_Deck (Frachtregal am Heck), _Up_Biofilter (grüne Tanks), _Up_EDrive (Solarpaneele + E-Pod am Heck), _Up_Sonar (Kuppel auf dem Mast), _Up_Biorock (Labor mit Zuchtbecken am Vordeck), _Up_Icebreaker (Stahl-Rammbug)
- Ladung „Boot voll“ sichtbar: _Cargo_1 (~⅓), _Cargo_2 (~⅔), _Cargo_3 (voll, mit Netzplane) – je nach Füllstand einblenden.
- Deckfigur: Kora steht auf dem freien Achterdeck bei x ≈ −0,36·s (s = Länge/2; Frachtregal und Ladung liegen ganz hinten bei −0,7·s), y = 0, z = Deckhöhe (T1 0,27 / T2 0,32 / T3 0,38 in Datei-Einheiten).
### Koras U-Boot – modular (KoraSub_*)
Gemeinsamer Ursprung (Rumpfmitte), Bug = +X: KoraSub_Hull, KoraSub_Hatch_Closed / KoraSub_Hatch_Open (Taucher draußen), Upgrades: _Up_Lights (Scheinwerfer, Tiefe/Nacht), _Up_Arm (Greifarm: Fässer/Netze am Grund), _Up_Battery (Reichweite), _Up_DepthHull (Druckringe: tiefere Zonen), _Up_CoralTray (Setzling-Schale unter dem Rumpf), _Up_Sonar.
Diese U-Boot-Upgrades gibt es im Spiel noch nicht – Vorschlag siehe AUFTRAG_Antigravity_Runde4.md.
### Neue Tiere (Zonen-Präfix, schwimmend: Ursprung Körpermitte, Kopf = +X)
Trop_Fish_Parrotfish, Trop_Shark_Blacktip, Trop_Moray, Trop_Crab, Trop_SeaCucumber, Trop_Nudibranch, Trop_Bird_Frigate; Med_Fish_Grouper, Med_Fish_Tuna, Med_Moray, Med_Lobster_Spiny; Cool_Fish_Cod, Cool_Lobster, Cool_Seal_Harbour, Cool_SeaOtter (nur Nordpazifik-Küsten), Cool_Bird_Cormorant; Arc_SnowCrab, Arc_Bird_Tern; Ant_Seal_Leopard, Ant_Seal_Weddell, Ant_Fish_Toothfish, Ant_Krill_Swarm
### Neue Algen & Wirbellose
Trop_Alga_Sargassum (treibt an der Oberfläche!), Trop_Alga_Halimeda, Trop_Alga_Caulerpa; Med_Alga_Padina, Med_Alga_Acetabularia; Cool_Alga_Ulva, Cool_Alga_Fucus (Gezeitenzone), Cool_BullKelp, Cool_SeaPen; All_Alga_Coralline (Kalkrotalgen-Krusten auf Steinen, alle Zonen)

## Runde 5 (Claude, 13.12.2026 abends) – Kliffe, Spitzbergen, Gletscher, Antarktis-Eis, Unterwasser-Relief (31 Modelle)
Vorschau: _Vorschau_6_Kliffe_Gletscher_Eis_Unterwasser.png · Skript: tools/blender/build_terrain_kit.py
Ursprung bei ALLEN Teilen = Wasserlinie (y 0), nicht der Boden; Sockel reicht unter Wasser. Diese Teile sind „Hero“-Geländestücke (5 000–13 500 Dreiecke) -> sparsam als Landmarken setzen, mit Distanz-Ausblendung; für viele Kopien `KORA_DETAIL=1.0` neu erzeugen (Claude macht das auf Zuruf).
- Steinkliffe (Meerseite = −Z im Spiel / −Y in Blender, Land = +Z): Cliff_Med_Limestone_A/B, Cliff_Med_Terracotta, Cliff_Cool_Granite_A/B, Cliff_Arc_Basalt (mit Schneekante), Cliff_Trop_Volcanic – je 6 × 3 Einheiten, 3,2–4,5 hoch, gebrochene Blöcke am Fuß. Nebeneinander reihbar (Seiten grob gleich hoch).
- Buchten: Cove_Med, Cove_Cool (halbrunde Steilbucht mit kleinem Sandstrand)
- Gebrochene Küsten: Coast_Boulders_Med/Cool/Arc/Trop (Blockfelder im Brandungssaum), SeaStack_Broken_Med/Cool (Felsnadel aus Bruchstein)
- Arktis/Spitzbergen: Arc_Svalbard_Mountain_A/B (Bergkette, horizontale Gesteinsbänder, Schnee in Rinnen und Gipfeln), Arc_Svalbard_Peak (Einzelgipfel), Arc_Glacier_Tongue (Gletscher im Tal mit Spalten, blaue Kalbungsfront zum Meer bei +X, Eisbrocken davor)
- Antarktis: Ant_Iceberg_Tabular_A/B (Tafeleisberge – nur ~⅓ über Wasser sichtbar, Rest reicht realistisch tief), Ant_Iceberg_Pinnacle (Zinnen-Eisberg), Ant_Floe_Field (Schollenfeld, flach auf Wasser), Ant_IceShelf_Edge (Schelfeiskante, 10 breit)
- Unterwasser: UW_Trench_Segment (Tiefseegraben-Stück mit Absätzen, reihbar entlang X), UW_Seamount_Volcano (unterseeischer Vulkan mit Krater und Schwarzen Rauchern), UW_Scree (Geröllhang mit Bewuchs), UW_Pillow_Lava (Kissenlava)
- Über Wasser: Volcano_Island (Vulkaninsel mit Krater, Grünstreifen, Lavarand), Scree_Dry_Med, Scree_Dry_Arc (Geröllhänge)
