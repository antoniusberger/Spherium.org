/* ============================================================================
 * Geo-Relief Studio · app.js
 * Interaktive 2D-Karte (Rechteck, Ländergrenze, Freihand), Three.js-Viewport,
 * Lichtstudie, DE/EN-Lokalisierung & Echtzeit-Steuerung
 * ============================================================================ */
(function (global) {
  'use strict';

  const I18N = {
    de: {
      brandSub: '· 3D-TOPOGRAFIE',
      presetZugspitze: 'Zugspitze',
      presetJapan: 'Japan',
      presetSumatra: 'Sumatra',
      presetSvalbard: 'Spitzbergen',
      searchPlaceholder: 'Land, Insel oder Ort suchen…',
      searchBtn: 'Suchen',
      coordGoTitle: 'Zu Koordinaten springen',
      panelMapTitle: '2D-Karten-Auswahl',
      modeRect: 'Rechteck',
      modeCircle: 'Kreis',
      modeCountry: 'Ländergrenze',
      modeFreehand: 'Freihand',
      styleLight: 'Hell',
      styleTopo: 'Topo',
      styleSat: 'Satellit',
      aspectFree: 'Frei',
      flipTitle: 'Querformat und Hochformat tauschen',
      landscape: 'Querformat',
      portrait: 'Hochformat',
      centerBoxBtn: 'Ausschnitt zentrieren',
      centerBoxTitle: 'Holt den Auswahlrahmen in die aktuelle Kartenmitte',
      countryHint: 'Auf ein Land klicken oder oben nach Land/Insel suchen.',
      countrySelected: 'Aktiv: {name} · Für neues Land auf Karte klicken.',
      resetToRect: 'Zurück zu Rechteck',
      freehandHint: 'Mit gedrückter Maustaste eine Grenze auf der Karte malen.',
      freehandDone: 'Freihand-Grenze aktiv · „Neu zeichnen“ für neue Kontur.',
      drawArmed: 'Zeichnen aktiv',
      drawPaused: 'Karte verschieben',
      clearDraw: 'Neu zeichnen',
      hudExtent: 'Ausdehnung',
      hudTiles: 'Terrarium-Kacheln',
      panel3dTitle: 'Live-3D-Relief & Lichtstudie',
      matPla: 'Matt-PLA',
      matClay: 'Clay-Farbe',
      matNordic: 'Nordic',
      resetCamBtn: 'Ansicht ↺',
      resetCamTitle: 'Kamera auf Standard-Isometrie zurücksetzen',
      retryBtn: 'Neu laden',
      hudPrintDim: 'Druckmaße (B × T × H)',
      hudPeak: 'Höchster Punkt',
      hudParts: 'Druckteile',
      hudScale: 'Maßstab 1:X',
      hudTris: 'Mesh-Dreiecke',
      sunAz: 'Sonnen-Azimut',
      sunEl: 'Sonnenhöhe',
      paramWidth: 'Modellbreite',
      paramExag: 'Überhöhung (Z)',
      paramBase: 'Sockeldicke',
      baseHintNormal: 'Massiver Sockel',
      baseHintZero: 'Ohne Extrasockel',
      baseHintZeroBridge: 'Steg: 0.8 mm',
      paramSmartIsland: 'Insel-Smart-Sockel',
      smartIslandTitle: 'Schneidet offenes Meer weg und verbindet Inseln über einen Küsten-Puffer',
      paramCoastBuffer: 'Küsten-Puffer',
      filterSpecs: 'Streukrümel entfernen',
      paramSeaCut: 'Meeresspiegel-Cut',
      seaCutTitle: 'Klemmt Wasser unterhalb der Schwelle auf 0',
      paramSeaThreshold: 'Schwelle (m)',
      seaCutOnHint: '≤ {t} m → glatte Küste',
      seaCutOffHint: 'Inkl. Meeresboden / Tiefe',
      paramResSmooth: 'Auflösung & Glätt.',
      smoothTitle: '3×3 Gauß-Glättung',
      export3mf: 'Farbiges .3MF laden',
      exportObj: 'Farb-.OBJ',
      exportPng: 'Heightmap .PNG',
      depthLabel: 'Tiefe: {d} mm',
      partSingle: '1 Teil (verbunden)',
      partMulti: '{n} Teile',
      partNone: 'Kein Land aktiv',
      tilesLabel: 'Z{z} · {n} Kacheln',
      tileSingle: 'Z{z} · 1 Kachel',
      loadingBoundary: 'Lade Ländergrenze…',
      loadingElev: 'Lade globale Höhendaten…',
      decodingElev: 'Dekodiere Terrarium-Höhenfeld…',
      searchSearching: 'Suche nach „{q}“…',
      searchEmpty: 'Kein Ort gefunden.',
      searchErr: 'Suche fehlgeschlagen. Koordinaten direkt eingeben.',
      polyTag: 'Grenze',
      generating: 'Generiere…',
      warnTooBig: 'Auswahl sehr groß ({n} Kacheln). Bitte kleineren Ausschnitt wählen.',
      warnFetchFail: 'Höhendaten nicht erreichbar (Netzwerk/CORS).',
      warnPartialTiles: '{f} von {t} Kacheln fehlgeschlagen (Fallback 0 m).',
      warnNoBorder: 'Für diese Stelle wurde keine Ländergrenze gefunden.',
      warnNoLand: 'Keine Landmasse über der Schwelle. Insel-Sockel deaktivieren oder Schwelle senken.',
      saveProjectBtn: 'Projekt ↓',
      saveProjectTitle: 'Alle Parameter, Koordinaten, Kontur & Licht als .JSON speichern',
      loadProjectBtn: 'Laden ↑',
      loadProjectTitle: 'Gespeichertes Projekt (.JSON) laden',
      contourLabel: 'Höhenlinien',
      contourOff: 'Aus',
      filamentModeLabel: '3MF-Farben',
      fmodeDetail: '12 Clay-Zonen',
      fmodeSlots5: '5 Slicer-Slots',
      paramBuildings: '3D-Gebäude (OSM)',
      buildingsTitle: 'Lädt Gebäude-Polygone via Overpass API (ideal für Ausschnitte < 15 km)',
      flattenPads: 'Baugrund abflachen',
      buildingsIdle: 'Aus · < 15 km ideal',
      buildingsLoading: 'Lade OSM-Gebäude…',
      buildingsCount: '{n} Gebäude aktiv',
      buildingsNone: '0 Gebäude im Ausschnitt',
      buildingsTooLarge: '> 15 km · näher zoomen',
      buildingsError: 'Overpass überlastet',
      warnBuildingsTooLarge: 'Ausschnitt zu groß ({km} km > 15 km) für 3D-Gebäude. Bitte näher heranzoomen.',
      warnBuildingsError: 'Overpass API nicht erreichbar / Timeout. Später erneut versuchen.',
      warnProjectInvalid: 'Ungültige Projekt-JSON-Datei.',
      viewGlobe: 'Globus',
      viewMap: '2D-Karte',
      globeHint: 'Globus drehen · Land anklicken · Reinzoomen wechselt zur flachen Karte.',
      switchTo2d: '2D-Detailkarte',
      meshStyleLabel: 'Stil',
      styleStandard: 'Standard',
      styleTerraced: 'Terrassen',
      curvatureBtn: 'Erdkrümmung',
      curvatureTitle: 'Sphärische Erdkrümmung (runder Globus-Ausschnitt auf flachem Boden)',
      paramBorderSmooth: 'Rand-Glättung',
      borderSmoothTitle: 'Glättet Treppenstufen an Ländergrenzen und Küsten',
      paramEdgeFalloff: 'Rand-Abfall',
      edgeFalloffTitle: 'Flacht hohe Berge direkt an der Relief- oder Ländergrenze sanft ab',
      dockRelief: '3D-Relief',
      dockSplit: 'Split',
      dockParams: 'Regler',
      dockHudTitle: 'Unteres Panel ein-/ausblenden',
      hudPeakShort: 'Gipfel',
      cardTuningTitle: 'Relief · Kontur · Licht',
      paramSmoothShort: 'Relief-Glätt.',
      modeCartography: 'Kartografie',
      modeDiorama: 'Diorama',
      targetShowcase: 'Showcase (Digital)',
      targetSingle: '3D-Druck · Einteilig',
      targetKit: '3D-Druck · Steck-Bausatz',
      gizmoDragHint: 'Ziehen zum Verschieben',
      gizmoSwap: 'Tauschen',
      wsFootprint: 'Grundfläche / Plinthe',
      footAuto: 'Auswahl',
      footCircle: 'Kreis',
      footRect: 'Rechteck',
      footOrganic: 'Land/Frei',
      wsPlaque: 'Sockel-Plakette (Ort & Koordinaten)',
      wsStylize: 'Relief-Stilisierung',
      wsWaterStyle: 'Wasser:',
      waterFlat: 'Flach',
      waterBasin: 'Becken',
      wsBiomeOverride: 'Biom-Override',
      biomeAuto: 'Automatisch (Geografie)',
      wsCustomAssets: 'Eigene .GLB-Assets',
      wsLoadFolder: 'Asset-Ordner laden…',
      wsPlate2: 'Bausatz: 2. Druckplatte (Einzelteile)',
      dioCompTitle: 'Komposition & Dichte',
      dioDensityMin: 'Minimal',
      dioDensityMax: 'Lebendig',
      dioReseed: 'Neu arrangieren',
      dioWorkshop: 'Werkstatt ▴',
      dioLightTitle: 'Studio-Lichtstimmung',
      lightAtelier: 'Atelier-Ton',
      lightGolden: 'Goldene Stunde',
      lightMorning: 'Morgennebel',
      lightNordic: 'Nordisch',
      dioInteractHint: 'Klicke auf Tiere, Bäume oder Wolken im 3D-Viewport zum Verschieben, Drehen (R) oder Tauschen.',
      dioExportTitle: 'Diorama-Export',
      rmodeDem: 'Topografie (DEM)',
      rmodeData: 'Daten-Relief (Z)',
      rmodeVectors: 'Vektor-Prägung',
      rmodeZones: 'Farbzonen-Relief',
      ridgeLbl: 'Rippen',
      receivedFrom: 'Empfangen von {mod} · {reg}'
    },
    en: {
      brandSub: '· 3D TOPOGRAPHY',
      presetZugspitze: 'Zugspitze',
      presetJapan: 'Japan',
      presetSumatra: 'Sumatra',
      presetSvalbard: 'Svalbard',
      searchPlaceholder: 'Search country, island or place…',
      searchBtn: 'Search',
      coordGoTitle: 'Jump to coordinates',
      panelMapTitle: '2D Map Selection',
      modeRect: 'Rectangle',
      modeCircle: 'Circle',
      modeCountry: 'Country Border',
      modeFreehand: 'Freehand',
      styleLight: 'Light',
      styleTopo: 'Topo',
      styleSat: 'Satellite',
      aspectFree: 'Free',
      flipTitle: 'Swap landscape and portrait orientation',
      landscape: 'Landscape',
      portrait: 'Portrait',
      centerBoxBtn: 'Center Selection',
      centerBoxTitle: 'Moves the selection box into the current map center',
      countryHint: 'Click any country on the map or search a country/island above.',
      countrySelected: 'Active: {name} · Click map to pick another country.',
      resetToRect: 'Back to Rectangle',
      freehandHint: 'Click and drag on the map to draw a custom boundary.',
      freehandDone: 'Freehand boundary active · Click "Redraw" for a new shape.',
      drawArmed: 'Drawing On',
      drawPaused: 'Pan Map',
      clearDraw: 'Redraw',
      hudExtent: 'Geo Extent',
      hudTiles: 'Terrarium Tiles',
      panel3dTitle: 'Live 3D Relief & Lighting',
      matPla: 'Matte PLA',
      matClay: 'Clay Color',
      matNordic: 'Nordic',
      resetCamBtn: 'Reset ↺',
      resetCamTitle: 'Reset camera to default isometric view',
      retryBtn: 'Retry',
      hudPrintDim: 'Print Size (W × D × H)',
      hudPeak: 'Highest Peak',
      hudParts: 'Print Parts',
      hudScale: 'Scale 1:X',
      hudTris: 'Mesh Triangles',
      sunAz: 'Sun Azimuth',
      sunEl: 'Sun Elevation',
      paramWidth: 'Model Width',
      paramExag: 'Z-Exaggeration',
      paramBase: 'Base Thickness',
      baseHintNormal: 'Solid plinth',
      baseHintZero: 'Zero extra base',
      baseHintZeroBridge: 'Bridge: 0.8 mm',
      paramSmartIsland: 'Smart Island Base',
      smartIslandTitle: 'Cuts away open ocean and connects islands with an organic coast buffer',
      paramCoastBuffer: 'Coast Buffer',
      filterSpecs: 'Remove tiny specks',
      paramSeaCut: 'Sea-Level Cut',
      seaCutTitle: 'Clamps water below threshold flat to 0',
      paramSeaThreshold: 'Threshold (m)',
      seaCutOnHint: '≤ {t} m → crisp coast',
      seaCutOffHint: 'Includes bathymetry / depth',
      paramResSmooth: 'Mesh Res & Smooth',
      smoothTitle: '3×3 Gaussian smoothing passes',
      export3mf: 'Export Color .3MF',
      exportObj: 'Color .OBJ',
      exportPng: 'Heightmap .PNG',
      depthLabel: 'Depth: {d} mm',
      partSingle: '1 part (unified)',
      partMulti: '{n} parts',
      partNone: 'No active land',
      tilesLabel: 'Z{z} · {n} tiles',
      tileSingle: 'Z{z} · 1 tile',
      loadingBoundary: 'Loading country border…',
      loadingElev: 'Fetching global elevation…',
      decodingElev: 'Decoding Terrarium elevation…',
      searchSearching: 'Searching “{q}”…',
      searchEmpty: 'No results found.',
      searchErr: 'Search failed. Try direct coordinates.',
      polyTag: 'Border',
      generating: 'Building…',
      warnTooBig: 'Selection too large ({n} tiles). Zoom in slightly.',
      warnFetchFail: 'Elevation tiles unreachable (Network/CORS).',
      warnPartialTiles: '{f} of {t} tiles failed (0 m fallback).',
      warnNoBorder: 'No country boundary found at this location.',
      warnNoLand: 'No land above threshold. Disable Smart Island Base or lower threshold.',
      saveProjectBtn: 'Project ↓',
      saveProjectTitle: 'Save all parameters, coordinates, boundary & lighting as .JSON',
      loadProjectBtn: 'Load ↑',
      loadProjectTitle: 'Load saved project (.JSON)',
      contourLabel: 'Contours',
      contourOff: 'Off',
      filamentModeLabel: '3MF Colors',
      fmodeDetail: '12 Clay Zones',
      fmodeSlots5: '5 Slicer Slots',
      paramBuildings: '3D Buildings (OSM)',
      buildingsTitle: 'Fetches building footprints via Overpass API (ideal for extents < 15 km)',
      flattenPads: 'Flatten building pads',
      buildingsIdle: 'Off · < 15 km ideal',
      buildingsLoading: 'Fetching OSM buildings…',
      buildingsCount: '{n} buildings active',
      buildingsNone: '0 buildings in area',
      buildingsTooLarge: '> 15 km · zoom in',
      buildingsError: 'Overpass overloaded',
      warnBuildingsTooLarge: 'Selection too large ({km} km > 15 km) for 3D buildings. Please zoom in.',
      warnBuildingsError: 'Overpass API unreachable / timed out. Try again shortly.',
      warnProjectInvalid: 'Invalid project JSON file.',
      viewGlobe: 'Globe',
      viewMap: '2D Map',
      globeHint: 'Spin globe · Click any country · Zoom in to switch to flat map.',
      switchTo2d: '2D Detail Map',
      meshStyleLabel: 'Style',
      styleStandard: 'Standard',
      styleTerraced: 'Terraced',
      curvatureBtn: 'Curvature',
      curvatureTitle: 'Spherical Earth curvature (curved globe cap on a flat printable base)',
      paramBorderSmooth: 'Border Smooth',
      borderSmoothTitle: 'Smooths staircase edges on country borders and coastlines',
      paramEdgeFalloff: 'Edge Taper',
      edgeFalloffTitle: 'Gently tapers tall mountains down to the base along borders',
      dockRelief: '3D Relief',
      dockSplit: 'Split',
      dockParams: 'Controls',
      dockHudTitle: 'Toggle bottom controls deck',
      hudPeakShort: 'Peak',
      cardTuningTitle: 'Relief · Border · Light',
      paramSmoothShort: 'Relief Smooth',
      modeCartography: 'Cartography',
      modeDiorama: 'Diorama',
      targetShowcase: 'Showcase (Digital)',
      targetSingle: '3D Print · Single',
      targetKit: '3D Print · Pin Kit',
      gizmoDragHint: 'Drag to move',
      gizmoSwap: 'Swap',
      wsFootprint: 'Footprint / Plinth',
      footAuto: 'Selection',
      footCircle: 'Circle',
      footRect: 'Rectangle',
      footOrganic: 'Land/Free',
      wsPlaque: 'Base Plaque (Name & Coords)',
      wsStylize: 'Relief Stylization',
      wsWaterStyle: 'Water:',
      waterFlat: 'Flat',
      waterBasin: 'Basin',
      wsBiomeOverride: 'Biome Override',
      biomeAuto: 'Automatic (Geography)',
      wsCustomAssets: 'Custom .GLB Assets',
      wsLoadFolder: 'Load Asset Folder…',
      wsPlate2: 'Kit: Plate 2 (Loose Parts)',
      dioCompTitle: 'Composition & Density',
      dioDensityMin: 'Minimal',
      dioDensityMax: 'Lively',
      dioReseed: 'Rearrange',
      dioWorkshop: 'Workshop ▴',
      dioLightTitle: 'Studio Lighting',
      lightAtelier: 'Atelier Clay',
      lightGolden: 'Golden Hour',
      lightMorning: 'Morning Mist',
      lightNordic: 'Nordic Crisp',
      dioInteractHint: 'Click any animal, tree or cloud in the 3D viewport to move, rotate (R) or swap.',
      dioExportTitle: 'Diorama Export',
      rmodeDem: 'Topography (DEM)',
      rmodeData: 'Data Relief (Z)',
      rmodeVectors: 'Vector Emboss',
      rmodeZones: 'Color Zones',
      ridgeLbl: 'Ridges',
      receivedFrom: 'Received from {mod} · {reg}'
    }
  };

  function init(THREE, OrbitControls) {
    const GT = global.GeoTerrain;
    const GB = global.GeoBuildings;
    const GG = global.GeoGlobe;
    const EX = global.GeoExporters;
    const L = global.L;

    const state = {
      lang: global.SpheriumState ? global.SpheriumState.getLang() : 'de',
      placeName: 'Zugspitze',
      reliefMode: 'dem',       // 'dem' | 'data' | 'vectors' | 'color-zones'
      vectorRidgeMm: 0.8,
      handoff: null,
      workspaceMode: 'globe', // 'globe' | 'map' | 'relief' | 'split'
      mapViewMode: 'globe',   // 'globe' | 'map'
      selectionMode: 'rect', // 'rect' | 'country' | 'freehand'
      bounds: { north: 47.475, south: 47.367, west: 10.866, east: 11.105 },
      aspectKey: '3:2',
      portrait: false,
      mapStyle: 'light',
      activePolygonRings: null,
      freehandArmed: true,

      modelWidthMm: 150,
      zExag: 2.8,
      baseThicknessMm: 2.0,
      seaCut: true,
      seaThreshold: 0,
      smartIsland: false,
      coastBufferKm: 5.0,
      filterSpecs: true,
      resolution: 250,
      smoothing: 1,
      borderSmoothing: 4,
      edgeFalloff: 0,
      shadeMode: 'clay',
      filamentMode: 'detail12', // 'detail12' | 'slots5'
      meshStyle: 'standard',    // 'standard' | 'lowpoly' | 'terraced' | 'voxel'
      earthCurvature: false,
      contourIntervalM: 0,      // 0 | 50 | 100 | 250 | 500

      buildingsEnabled: false,
      flattenBuildingPads: true,
      buildingsData: null,
      buildingCache: new Map(),
      activeBuildingReqId: 0,
      pendingCameraRestore: null,

      sunAzimuth: 315,
      sunElevation: 32,

      elevationSource: null,
      tileCache: new Map(),
      boundaryCache: new Map(),
      activeRequestId: 0,
      meshData: null
    };

    function t(key, vars = {}) {
      let str = (I18N[state.lang] && I18N[state.lang][key]) || I18N.de[key] || key;
      for (const [k, v] of Object.entries(vars)) {
        str = str.replace(`{${k}}`, String(v));
      }
      return str;
    }

    function getTargetAspectValue() {
      if (state.selectionMode === 'circle') return 1;
      const base = GT.ASPECT_RATIOS[state.aspectKey];
      if (!base) return null;
      return state.portrait ? 1 / base : base;
    }

    // =========================================================================
    // 1. DOM-REFERENZEN
    // =========================================================================
    const dom = {
      osShell: document.getElementById('osShell'),
      brandLiveMeta: document.getElementById('brandLiveMeta'),
      sphHandoffWrap: document.getElementById('sphHandoffWrap'),
      sphHandoffDot: document.getElementById('sphHandoffDot'),
      sphHandoffText: document.getElementById('sphHandoffText'),
      sphHandoffClear: document.getElementById('sphHandoffClear'),
      reliefModeBtns: document.querySelectorAll('#reliefModeGroup .gseg-btn'),
      vectorRidgePill: document.getElementById('vectorRidgePill'),
      vectorRidgeSlider: document.getElementById('vectorRidgeSlider'),
      vectorRidgeVal: document.getElementById('vectorRidgeVal'),
      dockBtns: document.querySelectorAll('.dock-btn[data-ws]'),
      toggleHudBtn: document.getElementById('toggleHudBtn'),
      bottomDeck: document.getElementById('bottomDeck'),

      pillBuildings: document.getElementById('pillBuildings'),
      pillBuildingsDot: document.getElementById('pillBuildingsDot'),
      pillBuildingsBadge: document.getElementById('pillBuildingsBadge'),
      pillCurvatureDot: document.getElementById('pillCurvatureDot'),
      pillCurvatureBadge: document.getElementById('pillCurvatureBadge'),
      pillIsland: document.getElementById('pillIsland'),
      pillIslandDot: document.getElementById('pillIslandDot'),
      pillIslandBadge: document.getElementById('pillIslandBadge'),

      langBtns: document.querySelectorAll('#langGroup .gseg-btn'),
      saveProjectBtn: document.getElementById('saveProjectBtn'),
      loadProjectBtn: document.getElementById('loadProjectBtn'),
      loadProjectInput: document.getElementById('loadProjectInput'),
      searchInput: document.getElementById('searchInput'),
      searchBtn: document.getElementById('searchBtn'),
      searchDropdown: document.getElementById('searchDropdown'),
      latInput: document.getElementById('latInput'),
      lonInput: document.getElementById('lonInput'),
      coordGoBtn: document.getElementById('coordGoBtn'),

      selectionModeBtns: document.querySelectorAll('#selectionModeGroup .gseg-btn'),
      mapStyleBtns: document.querySelectorAll('#mapStyleGroup .gseg-btn'),
      subbarGlobe: document.getElementById('subbarGlobe'),
      switchTo2dBtn: document.getElementById('switchTo2dBtn'),
      subbarRect: document.getElementById('subbarRect'),
      subbarCountry: document.getElementById('subbarCountry'),
      subbarFreehand: document.getElementById('subbarFreehand'),
      countryHintText: document.getElementById('countryHintText'),
      freehandHintText: document.getElementById('freehandHintText'),
      clearPolyCountryBtn: document.getElementById('clearPolyCountryBtn'),
      armDrawBtn: document.getElementById('armDrawBtn'),
      clearFreehandBtn: document.getElementById('clearFreehandBtn'),

      aspectBtns: document.querySelectorAll('#aspectGroup .gseg-btn'),
      flipOrientationBtn: document.getElementById('flipOrientationBtn'),
      orientationLabel: document.getElementById('orientationLabel'),
      centerBoxBtn: document.getElementById('centerBoxBtn'),

      mapStage: document.getElementById('mapStage'),
      globeStage: document.getElementById('globeStage'),
      globeCanvas: document.getElementById('globeCanvas'),
      globeTooltip: document.getElementById('globeTooltip'),
      freehandCanvas: document.getElementById('freehandCanvas'),
      cropOverlay: document.getElementById('cropOverlay'),
      cropBox: document.getElementById('cropBox'),
      cropBoxBadge: document.getElementById('cropBoxBadge'),
      shadeTop: document.getElementById('shadeTop'),
      shadeBottom: document.getElementById('shadeBottom'),
      shadeLeft: document.getElementById('shadeLeft'),
      shadeRight: document.getElementById('shadeRight'),

      geoExtentReadout: document.getElementById('geoExtentReadout'),
      tileInfoReadout: document.getElementById('tileInfoReadout'),
      cosLatReadout: document.getElementById('cosLatReadout'),

      viewportCanvas: document.getElementById('viewport3d'),
      shaderBtns: document.querySelectorAll('#shaderGroup .gseg-btn'),
      meshStyleBtns: document.querySelectorAll('#meshStyleGroup .gseg-btn'),
      curvatureBtn: document.getElementById('curvatureBtn'),
      contourBtns: document.querySelectorAll('#contourGroup .gseg-btn'),
      filamentModeBtns: document.querySelectorAll('#filamentModeGroup .gseg-btn'),
      resetCamBtn: document.getElementById('resetCamBtn'),
      dimPrintReadout: document.getElementById('dimPrintReadout'),
      dimPeakReadout: document.getElementById('dimPeakReadout'),
      dimPartsReadout: document.getElementById('dimPartsReadout'),
      partsStatusDot: document.getElementById('partsStatusDot'),
      dimScaleReadout: document.getElementById('dimScaleReadout'),
      dimTrisReadout: document.getElementById('dimTrisReadout'),
      meshStatusDot: document.getElementById('meshStatusDot'),

      sunAzSlider: document.getElementById('sunAzSlider'),
      sunAzVal: document.getElementById('sunAzVal'),
      sunElSlider: document.getElementById('sunElSlider'),
      sunElVal: document.getElementById('sunElVal'),

      loadingOverlay: document.getElementById('loadingOverlay'),
      loaderTitle: document.getElementById('loaderTitle'),
      loaderSub: document.getElementById('loaderSub'),
      loaderProgress: document.getElementById('loaderProgress'),
      tileWarnToast: document.getElementById('tileWarnToast'),
      tileWarnText: document.getElementById('tileWarnText'),
      zoomForBuildingsBtn: document.getElementById('zoomForBuildingsBtn'),
      retryTilesBtn: document.getElementById('retryTilesBtn'),

      widthSlider: document.getElementById('widthSlider'),
      widthVal: document.getElementById('widthVal'),
      depthDerivedSub: document.getElementById('depthDerivedSub'),
      zExagSlider: document.getElementById('zExagSlider'),
      zExagVal: document.getElementById('zExagVal'),
      baseSlider: document.getElementById('baseSlider'),
      baseVal: document.getElementById('baseVal'),
      baseHintSub: document.getElementById('baseHintSub'),

      bufferSlider: document.getElementById('bufferSlider'),
      bufferVal: document.getElementById('bufferVal'),
      filterSpecsToggle: document.getElementById('filterSpecsToggle'),

      seaCutToggle: document.getElementById('seaCutToggle'),
      seaThresholdInput: document.getElementById('seaThresholdInput'),
      flattenPadsToggle: document.getElementById('flattenPadsToggle'),
      buildingsStatusSub: document.getElementById('buildingsStatusSub'),
      resBtns: document.querySelectorAll('#resGroup .gseg-btn'),
      smoothSlider: document.getElementById('smoothSlider'),
      smoothVal: document.getElementById('smoothVal'),
      borderSmoothSlider: document.getElementById('borderSmoothSlider'),
      borderSmoothVal: document.getElementById('borderSmoothVal'),
      edgeFalloffSlider: document.getElementById('edgeFalloffSlider'),
      edgeFalloffVal: document.getElementById('edgeFalloffVal'),

      export3mfBtn: document.getElementById('export3mfBtn'),
      mfSizeEst: document.getElementById('mfSizeEst'),
      exportStlBtn: document.getElementById('exportStlBtn'),
      stlSizeEst: document.getElementById('stlSizeEst'),
      exportObjBtn: document.getElementById('exportObjBtn'),
      exportPngBtn: document.getElementById('exportPngBtn'),
      pngDimEst: document.getElementById('pngDimEst')
    };

    // =========================================================================
    // 2. LEAFLET 2D-KARTE (KEY-FREIE ESRI-KACHELN, FRACTIONAL SMOOTH ZOOM)
    // =========================================================================
    const map = L.map('map', {
      zoomControl: true,
      worldCopyJump: false,
      minZoom: 2,
      maxZoom: 17,
      zoomSnap: 0.25,
      zoomDelta: 0.5,
      wheelPxPerZoomLevel: 90,
      wheelDebounceTime: 25,
      inertia: true,
      inertiaDeceleration: 2400
    }).setView([47.4211, 10.9854], 11);

    const mapLayers = {
      light: L.layerGroup([
        L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
          attribution: 'Tiles &copy; Esri',
          maxNativeZoom: 16,
          maxZoom: 18
        }),
        L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}', {
          maxNativeZoom: 16,
          maxZoom: 18,
          pane: 'overlayPane'
        })
      ]),
      topo: L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}', {
        attribution: 'Tiles &copy; Esri, Garmin, USGS',
        maxNativeZoom: 17,
        maxZoom: 18
      }),
      sat: L.layerGroup([
        L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
          attribution: 'Tiles &copy; Esri, Maxar',
          maxNativeZoom: 17,
          maxZoom: 18
        }),
        L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', {
          maxNativeZoom: 16,
          maxZoom: 18,
          pane: 'overlayPane',
          opacity: 0.78
        })
      ])
    };
    mapLayers.light.addTo(map);

    let activeBoundaryLayer = null;

    function renderBoundaryLayer() {
      if (activeBoundaryLayer) {
        map.removeLayer(activeBoundaryLayer);
        activeBoundaryLayer = null;
      }
      if (!state.activePolygonRings || state.selectionMode === 'rect') return;

      activeBoundaryLayer = L.geoJSON(
        {
          type: 'Feature',
          geometry: { type: 'MultiPolygon', coordinates: state.activePolygonRings }
        },
        {
          style: {
            color: '#2B72BE',
            weight: 2.2,
            fillColor: '#2B72BE',
            fillOpacity: 0.14
          }
        }
      ).addTo(map);
    }

    function setMapStyle(styleKey) {
      if (!mapLayers[styleKey] || styleKey === state.mapStyle) return;
      map.removeLayer(mapLayers[state.mapStyle]);
      mapLayers[styleKey].addTo(map);
      state.mapStyle = styleKey;
      dom.mapStyleBtns.forEach((btn) => btn.classList.toggle('active', btn.dataset.style === styleKey));
    }

    // =========================================================================
    // 3. CROP-BOX, LÄNDERGRENZEN & FREIHAND-ZEICHNEN
    // =========================================================================
    const fhCtx = dom.freehandCanvas.getContext('2d');
    let freehandPts = [];
    let isDrawingFreehand = false;

    function resizeFreehandCanvas() {
      const w = dom.mapStage.clientWidth;
      const h = dom.mapStage.clientHeight;
      if (dom.freehandCanvas.width !== w || dom.freehandCanvas.height !== h) {
        dom.freehandCanvas.width = w;
        dom.freehandCanvas.height = h;
      }
    }

    function clearFreehandCanvas() {
      fhCtx.clearRect(0, 0, dom.freehandCanvas.width, dom.freehandCanvas.height);
    }

    let lastExtentBoundsRef = null;
    function syncCropOverlay() {
      const stageW = dom.mapStage.clientWidth;
      const stageH = dom.mapStage.clientHeight;
      if (stageW === 0 || stageH === 0) return;

      if (lastExtentBoundsRef !== state.bounds) {
        lastExtentBoundsRef = state.bounds;
        const geo = GT.computeGeoMetrics(state.bounds);
        const tileGrid = GT.computeOptimalTileGrid(state.bounds);
        const extentText = `${geo.widthKm.toFixed(1)} × ${geo.heightKm.toFixed(1)} km`;

        dom.geoExtentReadout.textContent = extentText;
        dom.cropBoxBadge.textContent = extentText;
        dom.tileInfoReadout.textContent = tileGrid.count === 1
          ? t('tileSingle', { z: tileGrid.z })
          : t('tilesLabel', { z: tileGrid.z, n: tileGrid.count });
        dom.cosLatReadout.textContent = geo.cosLat.toFixed(4);

        if (document.activeElement !== dom.latInput && document.activeElement !== dom.lonInput) {
          dom.latInput.value = geo.midLat.toFixed(4);
          dom.lonInput.value = geo.midLon.toFixed(4);
        }
      }

      if (state.selectionMode !== 'rect' && state.selectionMode !== 'circle') return;

      const nwPt = map.latLngToContainerPoint([state.bounds.north, state.bounds.west]);
      const sePt = map.latLngToContainerPoint([state.bounds.south, state.bounds.east]);

      const left = Math.min(nwPt.x, sePt.x);
      const top = Math.min(nwPt.y, sePt.y);
      const width = Math.max(12, Math.abs(sePt.x - nwPt.x));
      const height = Math.max(12, Math.abs(sePt.y - nwPt.y));

      dom.cropBox.style.left = `${left}px`;
      dom.cropBox.style.top = `${top}px`;
      dom.cropBox.style.width = `${width}px`;
      dom.cropBox.style.height = `${height}px`;

      const clLeft = Math.max(0, Math.min(stageW, left));
      const clTop = Math.max(0, Math.min(stageH, top));
      const clRight = Math.max(0, Math.min(stageW, left + width));
      const clBottom = Math.max(0, Math.min(stageH, top + height));

      dom.shadeTop.style.cssText = `left:0;top:0;width:${stageW}px;height:${clTop}px;`;
      dom.shadeBottom.style.cssText = `left:0;top:${clBottom}px;width:${stageW}px;height:${Math.max(0, stageH - clBottom)}px;`;
      dom.shadeLeft.style.cssText = `left:0;top:${clTop}px;width:${clLeft}px;height:${Math.max(0, clBottom - clTop)}px;`;
      dom.shadeRight.style.cssText = `left:${clRight}px;top:${clTop}px;width:${Math.max(0, stageW - clRight)}px;height:${Math.max(0, clBottom - clTop)}px;`;
    }

    function syncSelectionUI() {
      const m = state.selectionMode;
      const isGlobe = state.mapViewMode === 'globe';
      if (dom.osShell) dom.osShell.dataset.mapview = state.mapViewMode;
      dom.selectionModeBtns.forEach((b) => b.classList.toggle('active', b.dataset.mode === m));

      const isBoxMode = (m === 'rect' || m === 'circle');
      dom.globeStage.classList.toggle('hidden-globe', !isGlobe);
      dom.subbarGlobe.classList.toggle('hidden', !isGlobe);
      dom.subbarRect.classList.toggle('hidden', isGlobe || !isBoxMode);
      dom.subbarCountry.classList.toggle('hidden', isGlobe || m !== 'country');
      dom.subbarFreehand.classList.toggle('hidden', isGlobe || m !== 'freehand');
      dom.cropOverlay.classList.toggle('hidden', isGlobe || !isBoxMode);
      dom.cropBox.classList.toggle('circle-mode', m === 'circle');

      dom.mapStage.classList.toggle('mode-country', !isGlobe && m === 'country');
      dom.mapStage.classList.toggle('mode-freehand', !isGlobe && m === 'freehand');
      dom.mapStage.classList.toggle('draw-armed', !isGlobe && m === 'freehand' && state.freehandArmed);

      if (!isGlobe && m === 'freehand' && state.freehandArmed) map.dragging.disable();
      else map.dragging.enable();

      if (m === 'country') {
        dom.countryHintText.textContent = state.activePolygonRings
          ? t('countrySelected', { name: state.placeName })
          : t('countryHint');
      }
      if (m === 'freehand') {
        dom.freehandHintText.textContent = state.activePolygonRings
          ? t('freehandDone')
          : t('freehandHint');
      }

      renderBoundaryLayer();
      syncCropOverlay();
    }

    let globeView = null;

    function setWorkspace(ws, focusLatLon = null) {
      const target = ['globe', 'map', 'relief', 'split'].includes(ws) ? ws : 'globe';
      state.workspaceMode = target;
      if (dom.osShell) dom.osShell.dataset.workspace = target;
      dom.dockBtns.forEach((b) => b.classList.toggle('active', b.dataset.ws === target));

      if (target === 'globe') {
        state.mapViewMode = 'globe';
      } else if (target === 'map') {
        state.mapViewMode = 'map';
      }

      if (globeView) {
        const showGlobe = (target === 'globe') || (target === 'split' && state.mapViewMode === 'globe');
        globeView.setVisible(showGlobe);
        if (showGlobe && focusLatLon) {
          globeView.focusLatLon(focusLatLon.lat, focusLatLon.lon, 2.35);
        }
      }

      syncSelectionUI();
      requestAnimationFrame(() => {
        if (target === 'map' || (target === 'split' && state.mapViewMode === 'map')) {
          map.invalidateSize();
          syncCropOverlay();
        }
        if (target === 'relief' || target === 'split') {
          resizeViewport();
          request3DRender(3);
        }
        if (globeView && (target === 'globe' || (target === 'split' && state.mapViewMode === 'globe'))) {
          globeView.resize();
        }
      });
    }

    function setMapViewMode(viewMode, focusLatLon = null) {
      const targetView = viewMode === 'globe' ? 'globe' : 'map';
      state.mapViewMode = targetView;
      if (state.workspaceMode === 'globe' && targetView === 'map') {
        setWorkspace('map', focusLatLon);
      } else if (state.workspaceMode === 'map' && targetView === 'globe') {
        setWorkspace('globe', focusLatLon);
      } else {
        setWorkspace(state.workspaceMode, focusLatLon);
      }
    }

    if (GG && dom.globeCanvas) {
      globeView = GG.createGlobeView({
        THREE,
        OrbitControls,
        canvas: dom.globeCanvas,
        tooltipEl: dom.globeTooltip,
        onCountrySelect: (country) => {
          const extracted = GT.extractCleanPolygons(country.geojson);
          if (!extracted) return;
          const geo = GT.computeGeoMetrics(extracted.bounds);
          const maxKm = Math.max(geo.widthKm, geo.heightKm);
          if (maxKm > 600) {
            state.zExag = Math.min(20, Math.max(6, Math.round(maxKm / 85)));
            syncControlValuesFromState();
          }
          // Direkt in Split-Ansicht wechseln, damit Globus + neues 3D-Relief gleichzeitig sichtbar sind
          if (state.workspaceMode === 'globe') {
            setWorkspace('split');
          }
          applyCountryPolygon(extracted, country.name, true);
        },
        onZoomInToMap: (lat, lon) => {
          setWorkspace('map');
          jumpToRectLocation(lat, lon, `${lat.toFixed(2)}N_${lon.toFixed(2)}E`, null, 60);
        }
      });
    }

    map.on('zoomend', () => {
      if (state.mapViewMode === 'map' && map.getZoom() <= 2) {
        const c = map.getCenter();
        setMapViewMode('globe', { lat: c.lat, lon: c.lng });
      }
    });

    function setSelectionMode(mode) {
      state.selectionMode = mode;
      if (state.mapViewMode === 'globe') {
        setMapViewMode('map');
      }
      if (mode === 'rect' || mode === 'circle') {
        state.activePolygonRings = null;
        if (globeView) globeView.clearSelection();
        clearFreehandCanvas();
        if (mode === 'circle') {
          applyAspectRatioToCurrentBounds();
        }
      } else if (mode === 'freehand') {
        state.freehandArmed = true;
        dom.armDrawBtn.classList.add('active');
        dom.armDrawBtn.textContent = t('drawArmed');
        resizeFreehandCanvas();
      }
      syncSelectionUI();
      if ((mode === 'rect' || mode === 'circle') && state.elevationSource) {
        rebuildReliefGeometry(false);
      }
    }

    map.on('move zoom resize', () => {
      syncCropOverlay();
      resizeFreehandCanvas();
    });

    // Rechteck ziehen & skalieren
    let dragState = null;
    let loadDebounceTimer = null;

    function scheduleElevationLoad(delayMs = 220) {
      clearTimeout(loadDebounceTimer);
      loadDebounceTimer = setTimeout(() => fetchElevationAndBuild(), delayMs);
    }

    dom.cropBox.addEventListener('pointerdown', (e) => {
      const handle = e.target.dataset.handle || 'move';
      const nwPt = map.latLngToContainerPoint([state.bounds.north, state.bounds.west]);
      const sePt = map.latLngToContainerPoint([state.bounds.south, state.bounds.east]);
      const boxW = Math.abs(sePt.x - nwPt.x);
      const boxH = Math.abs(sePt.y - nwPt.y);

      // Wenn man sehr nah rangezoomt ist (> 88% des Bildschirms vom Rahmen bedeckt) oder Shift hält:
      // Ziehen verschiebt die Karte statt dem Rahmen, damit man nie feststeckt!
      if (handle === 'move' && (e.shiftKey || (boxW > dom.mapStage.clientWidth * 0.88 && boxH > dom.mapStage.clientHeight * 0.88))) {
        return; // Event geht sauber an Leaflet zum Verschieben durch
      }

      e.preventDefault();
      e.stopPropagation();

      dragState = {
        mode: handle,
        startX: e.clientX,
        startY: e.clientY,
        nwPt: { x: nwPt.x, y: nwPt.y },
        sePt: { x: sePt.x, y: sePt.y }
      };

      map.dragging.disable();
      dom.cropBox.setPointerCapture(e.pointerId);
    });

    dom.cropBox.addEventListener('pointermove', (e) => {
      if (!dragState) return;
      e.preventDefault();

      const dx = e.clientX - dragState.startX;
      const dy = e.clientY - dragState.startY;
      const minPx = 28;

      let left = dragState.nwPt.x;
      let top = dragState.nwPt.y;
      let right = dragState.sePt.x;
      let bottom = dragState.sePt.y;

      if (dragState.mode === 'move') {
        left += dx; right += dx; top += dy; bottom += dy;
      } else {
        const aspect = getTargetAspectValue();
        if (dragState.mode === 'se') {
          right = Math.max(left + minPx, right + dx);
          bottom = aspect ? top + (right - left) / aspect : Math.max(top + minPx, bottom + dy);
        } else if (dragState.mode === 'nw') {
          left = Math.min(right - minPx, left + dx);
          top = aspect ? bottom - (right - left) / aspect : Math.min(bottom - minPx, top + dy);
        } else if (dragState.mode === 'ne') {
          right = Math.max(left + minPx, right + dx);
          top = aspect ? bottom - (right - left) / aspect : Math.min(bottom - minPx, top + dy);
        } else if (dragState.mode === 'sw') {
          left = Math.min(right - minPx, left + dx);
          bottom = aspect ? top + (right - left) / aspect : Math.max(top + minPx, bottom + dy);
        }
      }

      const newNW = map.containerPointToLatLng([left, top]);
      const newSE = map.containerPointToLatLng([right, bottom]);
      const north = GT.clampLat(Math.max(newNW.lat, newSE.lat));
      const south = GT.clampLat(Math.min(newNW.lat, newSE.lat));
      const west = Math.max(-179.9, Math.min(newNW.lng, newSE.lng));
      const east = Math.min(179.9, Math.max(newNW.lng, newSE.lng));

      if (north - south > 0.001 && east - west > 0.001) {
        state.bounds = { north, south, west, east };
        syncCropOverlay();
      }
    });

    function finishCropDrag() {
      if (!dragState) return;
      dragState = null;
      map.dragging.enable();
      state.placeName = 'Selection';
      scheduleElevationLoad(160);
    }

    dom.cropBox.addEventListener('pointerup', finishCropDrag);
    dom.cropBox.addEventListener('pointercancel', finishCropDrag);

    // Flüssiger, kontinuierlicher Mausrad- & Trackpad-Zoom durch den Auswahlrahmen / Freihand-Canvas
    let wheelRaf = null;
    let wheelPendingDelta = 0;
    let wheelLastClient = { x: 0, y: 0 };

    function forwardWheelZoomToMap(e) {
      e.preventDefault();
      e.stopPropagation();
      const factor = e.ctrlKey ? 0.011 : 0.0028;
      wheelPendingDelta += -e.deltaY * factor;
      wheelLastClient.x = e.clientX;
      wheelLastClient.y = e.clientY;

      if (!wheelRaf) {
        wheelRaf = requestAnimationFrame(() => {
          wheelRaf = null;
          const dz = Math.max(-0.85, Math.min(0.85, wheelPendingDelta));
          wheelPendingDelta = 0;
          if (Math.abs(dz) < 0.005) return;

          const rect = dom.mapStage.getBoundingClientRect();
          const pt = L.point(wheelLastClient.x - rect.left, wheelLastClient.y - rect.top);
          const latlng = map.containerPointToLatLng(pt);
          const nextZoom = Math.max(map.getMinZoom(), Math.min(map.getMaxZoom(), map.getZoom() + dz));
          if (Math.abs(nextZoom - map.getZoom()) > 0.004) {
            map.setZoomAround(latlng, nextZoom, { animate: false });
          }
        });
      }
    }
    dom.cropBox.addEventListener('wheel', forwardWheelZoomToMap, { passive: false });
    dom.freehandCanvas.addEventListener('wheel', forwardWheelZoomToMap, { passive: false });

    function applyAspectRatioToCurrentBounds() {
      const targetAspect = getTargetAspectValue();
      if (!targetAspect) {
        syncCropOverlay();
        return;
      }
      const geo = GT.computeGeoMetrics(state.bounds);
      const area = geo.widthKm * geo.heightKm;
      const newWidthKm = Math.sqrt(area * targetAspect);
      state.bounds = GT.buildBoundsFromCenter(geo.midLat, geo.midLon, newWidthKm, targetAspect);
      syncCropOverlay();
      scheduleElevationLoad(180);
    }

    // Ländergrenzen per Klick oder Suchbegriff
    function applyCountryPolygon(extracted, name, keepCurrentView = false) {
      state.selectionMode = 'country';
      state.placeName = name;
      state.activePolygonRings = extracted.polygons;
      state.bounds = extracted.bounds;

      if (!keepCurrentView && state.mapViewMode === 'globe') {
        setMapViewMode('map');
      }

      map.fitBounds(
        [[state.bounds.south, state.bounds.west], [state.bounds.north, state.bounds.east]],
        { padding: [36, 36], animate: false }
      );
      syncSelectionUI();
      fetchElevationAndBuild();
    }

    async function fetchBoundaryByQuery(query, fallbackBounds = null, displayName = null) {
      const cacheKey = query.toLowerCase();
      if (state.boundaryCache.has(cacheKey)) {
        const cached = state.boundaryCache.get(cacheKey);
        applyCountryPolygon(cached.extracted, displayName || cached.name);
        return true;
      }

      showTileWarning(null);
      showLoader(true, t('loadingBoundary'), query, 25);

      try {
        const url = `https://nominatim.openstreetmap.org/search?format=json&limit=5&polygon_geojson=1&q=${encodeURIComponent(query)}`;
        const resp = await fetch(url, { headers: { Accept: 'application/json' } });
        if (!resp.ok) throw new Error('HTTP ' + resp.status);
        const items = await resp.json();

        const polyItem = (items || []).find(
          (it) => it.geojson && (it.geojson.type === 'Polygon' || it.geojson.type === 'MultiPolygon')
        );
        if (polyItem) {
          const extracted = GT.extractCleanPolygons(polyItem.geojson);
          if (extracted) {
            const name = displayName || polyItem.display_name.split(',')[0];
            state.boundaryCache.set(cacheKey, { extracted, name });
            applyCountryPolygon(extracted, name);
            return true;
          }
        }
      } catch (err) {
        // Fallback weiter unten
      }

      if (fallbackBounds) {
        state.activePolygonRings = null;
        state.bounds = { ...fallbackBounds };
        state.placeName = displayName || query;
        map.fitBounds(
          [[state.bounds.south, state.bounds.west], [state.bounds.north, state.bounds.east]],
          { padding: [36, 36], animate: false }
        );
        syncSelectionUI();
        fetchElevationAndBuild();
        return false;
      }

      showLoader(false);
      showTileWarning(t('warnNoBorder'));
      return false;
    }

    map.on('click', async (e) => {
      if (state.selectionMode !== 'country') return;
      const { lat, lng } = e.latlng;
      showTileWarning(null);
      showLoader(true, t('loadingBoundary'), `${lat.toFixed(2)}, ${lng.toFixed(2)}`, 25);

      try {
        const revUrl = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=3&polygon_geojson=1`;
        const resp = await fetch(revUrl, { headers: { Accept: 'application/json' } });
        if (!resp.ok) throw new Error('HTTP ' + resp.status);
        const data = await resp.json();

        const extracted = GT.extractCleanPolygons(data.geojson);
        const name = (data.address && data.address.country) || (data.display_name ? data.display_name.split(',')[0] : null);

        if (extracted) {
          applyCountryPolygon(extracted, name || 'Country');
          return;
        }
        if (name) {
          await fetchBoundaryByQuery(name);
          return;
        }
      } catch (err) {
        // Warnung unten
      }

      showLoader(false);
      showTileWarning(t('warnNoBorder'));
    });

    // Freihand-Zeichnen
    function drawFreehandStroke() {
      clearFreehandCanvas();
      if (freehandPts.length < 2) return;

      fhCtx.save();
      fhCtx.beginPath();
      fhCtx.moveTo(freehandPts[0].x, freehandPts[0].y);
      for (let i = 1; i < freehandPts.length; i++) {
        fhCtx.lineTo(freehandPts[i].x, freehandPts[i].y);
      }
      fhCtx.closePath();
      fhCtx.fillStyle = 'rgba(43, 114, 190, 0.16)';
      fhCtx.fill();
      fhCtx.strokeStyle = '#2B72BE';
      fhCtx.lineWidth = 2.5;
      fhCtx.setLineDash([6, 4]);
      fhCtx.stroke();
      fhCtx.restore();
    }

    dom.freehandCanvas.addEventListener('pointerdown', (e) => {
      if (state.selectionMode !== 'freehand' || !state.freehandArmed) return;
      e.preventDefault();
      resizeFreehandCanvas();
      const rect = dom.freehandCanvas.getBoundingClientRect();
      freehandPts = [{ x: e.clientX - rect.left, y: e.clientY - rect.top }];
      isDrawingFreehand = true;
      dom.freehandCanvas.setPointerCapture(e.pointerId);
      drawFreehandStroke();
    });

    dom.freehandCanvas.addEventListener('pointermove', (e) => {
      if (!isDrawingFreehand) return;
      e.preventDefault();
      const rect = dom.freehandCanvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const last = freehandPts[freehandPts.length - 1];
      if (Math.hypot(x - last.x, y - last.y) >= 4) {
        freehandPts.push({ x, y });
        drawFreehandStroke();
      }
    });

    function finishFreehandDraw() {
      if (!isDrawingFreehand) return;
      isDrawingFreehand = false;
      clearFreehandCanvas();
      if (freehandPts.length < 4) return;

      const ring = [];
      let north = -90, south = 90, west = 180, east = -180;
      for (const pt of freehandPts) {
        const ll = map.containerPointToLatLng([pt.x, pt.y]);
        const lat = GT.clampLat(ll.lat);
        const lon = Math.max(-179.9, Math.min(179.9, ll.lng));
        ring.push([lon, lat]);
        if (lat > north) north = lat;
        if (lat < south) south = lat;
        if (lon < west) west = lon;
        if (lon > east) east = lon;
      }
      ring.push(ring[0]);
      if (north - south < 0.002 || east - west < 0.002) return;

      state.activePolygonRings = [[ring]];
      state.bounds = { north, south, west, east };
      state.placeName = 'Freehand';
      state.freehandArmed = false;
      dom.armDrawBtn.classList.remove('active');
      dom.armDrawBtn.textContent = t('drawPaused');

      syncSelectionUI();
      fetchElevationAndBuild();
    }

    dom.freehandCanvas.addEventListener('pointerup', finishFreehandDraw);
    dom.freehandCanvas.addEventListener('pointercancel', finishFreehandDraw);

    // =========================================================================
    // 4. HÖHENDATEN-LADER & STATUS-ANZEIGEN
    // =========================================================================
    function showLoader(visible, title, sub, percent) {
      dom.loadingOverlay.classList.toggle('visible', visible);
      dom.meshStatusDot.classList.toggle('loading', visible);
      if (title) dom.loaderTitle.textContent = title;
      if (sub) dom.loaderSub.textContent = sub;
      if (typeof percent === 'number') {
        dom.loaderProgress.style.width = `${Math.max(4, Math.min(100, percent))}%`;
      }
    }

    function showTileWarning(msg, showBuildingZoom = false) {
      if (!msg) {
        dom.tileWarnToast.classList.remove('visible');
        dom.meshStatusDot.classList.remove('warn');
        if (dom.zoomForBuildingsBtn) dom.zoomForBuildingsBtn.classList.add('hidden');
        return;
      }
      dom.tileWarnText.textContent = msg;
      if (dom.zoomForBuildingsBtn) dom.zoomForBuildingsBtn.classList.toggle('hidden', !showBuildingZoom);
      dom.tileWarnToast.classList.add('visible');
      dom.meshStatusDot.classList.add('warn');
    }

    function buildSyntheticElevationSource(bounds, handoff) {
      const W = 128, H = 128;
      const data = new Float32Array(W * H);
      const hasGrid = handoff && Array.isArray(handoff.gridData) && handoff.gridData.length >= 4;
      const gw = hasGrid ? (handoff.gridWidth || Math.round(Math.sqrt(handoff.gridData.length))) : 0;
      const gh = hasGrid ? (handoff.gridHeight || Math.round(handoff.gridData.length / gw)) : 0;
      const isKora = handoff && handoff.origin === 'kora';
      const isDeepTime = handoff && handoff.origin === 'deeptime';
      const minM = (handoff && handoff.meta && Number.isFinite(handoff.meta.minElevM)) ? handoff.meta.minElevM : ((isKora || isDeepTime) ? -520 : 0);
      const maxM = (handoff && handoff.meta && Number.isFinite(handoff.meta.maxElevM)) ? handoff.meta.maxElevM : ((isKora || isDeepTime) ? 2600 : 2800);
      const spanM = Math.max(200, maxM - minM);

      for (let r = 0; r < H; r++) {
        const v = r / (H - 1);
        for (let c = 0; c < W; c++) {
          const u = c / (W - 1);
          if (hasGrid) {
            const fx = u * (gw - 1);
            const fy = v * (gh - 1);
            const x0 = Math.floor(fx), y0 = Math.floor(fy);
            const x1 = Math.min(gw - 1, x0 + 1), y1 = Math.min(gh - 1, y0 + 1);
            const tx = fx - x0, ty = fy - y0;
            const a = handoff.gridData[y0 * gw + x0] || 0;
            const b = handoff.gridData[y0 * gw + x1] || 0;
            const cV = handoff.gridData[y1 * gw + x0] || 0;
            const dV = handoff.gridData[y1 * gw + x1] || 0;
            const val = (a * (1 - tx) + b * tx) * (1 - ty) + (cV * (1 - tx) + dV * tx) * ty;
            data[r * W + c] = minM + val * spanM;
          } else {
            const ridge = Math.sin(u * Math.PI * 3.1) * Math.cos(v * Math.PI * 2.4) * 0.5 + 0.5;
            const peak = Math.exp(-((u - 0.5) ** 2 + (v - 0.5) ** 2) * 5.2);
            data[r * W + c] = 120 + (ridge * 0.45 + peak * 0.55) * 1850;
          }
        }
      }
      return {
        data,
        width: W,
        height: H,
        zoom: 6,
        txMin: 0,
        tyMin: 0,
        isDirectBounds: true,
        bounds: { ...bounds }
      };
    }

    async function fetchElevationAndBuild() {
      const reqId = ++state.activeRequestId;
      const boundsSnapshot = { ...state.bounds };

      // Mars, Kora & Deep Time handoffs: build directly from transferred 64x64 heightfield without querying Earth Terrarium tiles
      if (state.handoff && (state.handoff.planet === 'mars' || state.handoff.origin === 'kora' || state.handoff.origin === 'deeptime') && state.handoff.gridData) {
        state.elevationSource = buildSyntheticElevationSource(boundsSnapshot, state.handoff);
        state.buildingsData = null;
        rebuildReliefGeometry(true);
        showLoader(false);
        return;
      }

      const grid = GT.computeOptimalTileGrid(boundsSnapshot);

      if (grid.count > 64) {
        showTileWarning(t('warnTooBig', { n: grid.count }));
        return;
      }

      showTileWarning(null);
      showLoader(true, t('loadingElev'), `AWS Terrarium Z${grid.z} · 0 / ${grid.count}`, 6);

      const result = await GT.fetchTerrariumElevation(boundsSnapshot, state.tileCache, (p) => {
        if (reqId !== state.activeRequestId) return;
        if (p.stage === 'fetch') {
          const pct = Math.round((p.completed / p.total) * 85);
          showLoader(true, t('loadingElev'), `AWS Terrarium Z${p.zoom} · ${p.completed} / ${p.total}`, pct);
        } else if (p.stage === 'decode') {
          showLoader(true, t('decodingElev'), `${p.stitchedW} × ${p.stitchedH} px`, 92);
        }
      });

      if (reqId !== state.activeRequestId) return;

      if (!result.source) {
        // Offline / CORS fallback: synthesize from handoff data or smooth relief so preview & export stay functional
        state.elevationSource = buildSyntheticElevationSource(boundsSnapshot, state.handoff);
        state.buildingsData = null;
        rebuildReliefGeometry(true);
        showLoader(false);
        if (!state.handoff) showTileWarning(t('warnFetchFail'));
        return;
      }

      if (result.failedCount > 0) {
        showTileWarning(t('warnPartialTiles', { f: result.failedCount, t: result.totalCount }));
      }

      state.elevationSource = result.source;
      state.buildingsData = null;

      if (state.pendingCameraRestore) {
        rebuildReliefGeometry(false);
        const cam = state.pendingCameraRestore;
        state.pendingCameraRestore = null;
        if (Array.isArray(cam.position) && cam.position.length === 3) {
          camera.position.set(cam.position[0], cam.position[1], cam.position[2]);
        }
        if (Array.isArray(cam.target) && cam.target.length === 3) {
          controls.target.set(cam.target[0], cam.target[1], cam.target[2]);
        }
        controls.update();
      } else {
        rebuildReliefGeometry(true);
      }

      showLoader(false);

      if (state.buildingsEnabled) {
        fetchBuildingsIfEnabled();
      }
    }

    function setBuildingsStatus(text, tone = '') {
      dom.buildingsStatusSub.textContent = text;
      dom.buildingsStatusSub.classList.toggle('warn', tone === 'warn');
      dom.buildingsStatusSub.classList.toggle('ok', tone === 'ok');
      syncRightQuickPills(text, tone);
    }

    function syncRightQuickPills(buildingsBadgeOverride = null, buildingsTone = '') {
      // 1. 3D-Gebäude Pill
      if (dom.pillBuildings) {
        dom.pillBuildings.classList.toggle('active', state.buildingsEnabled);
        dom.pillBuildingsDot.className = 'qp-dot' + (buildingsTone ? ` ${buildingsTone}` : (state.buildingsEnabled ? ' active' : ''));
        if (buildingsBadgeOverride !== null) {
          dom.pillBuildingsBadge.textContent = state.buildingsEnabled
            ? (state.meshData && state.meshData.buildingCount > 0 ? formatInt(state.meshData.buildingCount) : buildingsBadgeOverride)
            : t('contourOff');
        } else {
          dom.pillBuildingsBadge.textContent = state.buildingsEnabled
            ? (state.meshData && state.meshData.buildingCount > 0 ? formatInt(state.meshData.buildingCount) : 'An')
            : t('contourOff');
        }
      }

      // 2. Erdkrümmung Pill
      if (dom.curvatureBtn) {
        dom.curvatureBtn.classList.toggle('active', state.earthCurvature);
        if (dom.pillCurvatureBadge) {
          dom.pillCurvatureBadge.textContent = state.earthCurvature ? (state.lang === 'de' ? 'An' : 'On') : t('contourOff');
        }
      }

      // 3. Insel-Sockel Pill
      if (dom.pillIsland) {
        dom.pillIsland.classList.toggle('active', state.smartIsland);
        dom.pillIslandBadge.textContent = state.smartIsland ? `+${state.coastBufferKm.toFixed(0)}km` : t('contourOff');
      }
    }

    async function fetchBuildingsIfEnabled() {
      const bReqId = ++state.activeBuildingReqId;
      if (!state.buildingsEnabled) {
        state.buildingsData = null;
        setBuildingsStatus(t('buildingsIdle'));
        return;
      }

      if (!state.elevationSource || !GB) return;

      const boundsSnapshot = { ...state.elevationSource.bounds };
      const geo = GT.computeGeoMetrics(boundsSnapshot);
      const maxExtentKm = Math.max(geo.widthKm, geo.heightKm);

      if (maxExtentKm > GB.MAX_BUILDING_EXTENT_KM) {
        state.buildingsData = null;
        setBuildingsStatus(t('buildingsTooLarge'), 'warn');
        showTileWarning(t('warnBuildingsTooLarge', { km: maxExtentKm.toFixed(1) }), true);
        rebuildReliefGeometry(false);
        return;
      }

      setBuildingsStatus(t('buildingsLoading'));
      dom.meshStatusDot.classList.add('loading');

      const res = await GB.fetchOsmBuildings(boundsSnapshot, state.buildingCache, (p) => {
        if (bReqId !== state.activeBuildingReqId) return;
        const suffix = p.endpointIndex > 0 ? ` (${p.endpointIndex + 1}/${p.endpointCount})` : '';
        setBuildingsStatus(`${t('buildingsLoading')}${suffix}`);
      });

      if (bReqId !== state.activeBuildingReqId) return;
      dom.meshStatusDot.classList.remove('loading');

      if (res.error || !res.buildings) {
        state.buildingsData = null;
        setBuildingsStatus(t('buildingsError'), 'warn');
        showTileWarning(t('warnBuildingsError'));
        return;
      }

      state.buildingsData = res.buildings;
      rebuildReliefGeometry(false);

      const placed = state.meshData ? state.meshData.buildingCount : res.buildings.length;
      if (placed > 0) {
        setBuildingsStatus(t('buildingsCount', { n: formatInt(placed) }), 'ok');
      } else {
        setBuildingsStatus(t('buildingsNone'));
      }
    }

    // =========================================================================
    // 5. THREE.JS 3D-VIEWPORT & LICHTSTUDIE
    // =========================================================================
    const renderer = new THREE.WebGLRenderer({
      canvas: dom.viewportCanvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(35, 1, 1, 4500);
    camera.position.set(0, 175, 225);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.minDistance = 40;
    controls.maxDistance = 1200;
    controls.target.set(0, 10, 0);

    const hemiLight = new THREE.HemisphereLight(0xFAFBFD, 0xD8D3C6, 0.78);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xFFFDF8, 1.48);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 60;
    sunLight.shadow.camera.far = 1200;
    sunLight.shadow.bias = -0.00045;
    sunLight.shadow.normalBias = 0.30;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0xDCE8F7, 0.28);
    rimLight.position.set(-220, 140, -180);
    scene.add(rimLight);

    // Zeichenbrett-Bodenplatte mit Schattenempfänger & Raster
    const groundGroup = new THREE.Group();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1800, 1800),
      new THREE.ShadowMaterial({ opacity: 0.20 })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.05;
    shadowPlane.receiveShadow = true;
    groundGroup.add(shadowPlane);

    const draftingGrid = new THREE.GridHelper(480, 48, 0xC9C4B7, 0xDDD8CB);
    draftingGrid.position.y = -0.08;
    draftingGrid.material.transparent = true;
    draftingGrid.material.opacity = 0.65;
    groundGroup.add(draftingGrid);
    scene.add(groundGroup);

    const reliefGroup = new THREE.Group();
    scene.add(reliefGroup);

    const contourUniforms = {
      uContourStep: { value: 0.0 }
    };

    const topMaterial = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.89,
      metalness: 0.01
    });

    topMaterial.onBeforeCompile = (shader) => {
      shader.uniforms.uContourStep = contourUniforms.uContourStep;
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
          attribute float aElevM;
          attribute float aIsWater;
          varying float vElevM;
          varying float vIsWater;`
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          vElevM = aElevM;
          vIsWater = aIsWater;`
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform float uContourStep;
          varying float vElevM;
          varying float vIsWater;`
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          if (uContourStep > 0.5 && vIsWater < 0.5) {
            float stepPos = vElevM / uContourStep;
            float fw = max(fwidth(stepPos), 0.0001);
            float distMinor = abs(fract(stepPos - 0.5) - 0.5) / fw;
            float lineMinor = 1.0 - smoothstep(0.55, 1.35, distMinor);

            float majorPos = vElevM / (uContourStep * 5.0);
            float fwMaj = max(fwidth(majorPos), 0.0001);
            float distMajor = abs(fract(majorPos - 0.5) - 0.5) / fwMaj;
            float lineMajor = 1.0 - smoothstep(0.75, 1.65, distMajor);

            vec3 contourInk = vec3(0.14, 0.16, 0.19);
            diffuseColor.rgb = mix(diffuseColor.rgb, contourInk, lineMinor * 0.34);
            diffuseColor.rgb = mix(diffuseColor.rgb, contourInk, lineMajor * 0.58);
          }`
        );
    };

    const wallMaterial = new THREE.MeshStandardMaterial({
      color: 0xE4E0D8,
      roughness: 0.85,
      metalness: 0.01
    });

    const buildingMaterial = new THREE.MeshStandardMaterial({
      color: 0xEFECE5,
      roughness: 0.82,
      metalness: 0.02
    });

    function updateSunLight() {
      const azRad = state.sunAzimuth * GT.DEG2RAD;
      const elRad = state.sunElevation * GT.DEG2RAD;
      const dist = 480;
      sunLight.position.set(
        dist * Math.cos(elRad) * Math.sin(azRad),
        dist * Math.sin(elRad),
        -dist * Math.cos(elRad) * Math.cos(azRad)
      );
      request3DRender(2);
    }

    function disposeReliefGroup() {
      while (reliefGroup.children.length > 0) {
        const child = reliefGroup.children[0];
        reliefGroup.remove(child);
        if (child.geometry) child.geometry.dispose();
      }
    }

    function buildThreeReliefMeshes(md) {
      disposeReliefGroup();

      const {
        nx, ny, cw, ch, cellActive, activeCellCount, wallEdges,
        minRow, minCol, xMm, yMm, zMm, vertColors, widthMm, depthMm, dxMm, dyMm
      } = md;

      const halfW = widthMm * 0.5;
      const halfD = depthMm * 0.5;
      const hasXY = !!(xMm && yMm);
      const txAt = (i, c) => (hasXY ? xMm[i] : (c - minCol) * dxMm) - halfW;
      const tzAt = (i, r) => halfD - (hasXY ? yMm[i] : (depthMm - (r - minRow) * dyMm));

      const wantFlat = !!md.flatShaded;
      if (topMaterial.flatShading !== wantFlat) {
        topMaterial.flatShading = wantFlat;
        topMaterial.needsUpdate = true;
      }

      // 1. Oberseite (weich oder flat-shaded Clay-/PLA-Höhenfeld)
      const topVerts = new Float32Array(nx * ny * 3);
      for (let r = 0; r < ny; r++) {
        const rowOff = r * nx;
        for (let c = 0; c < nx; c++) {
          const i = rowOff + c;
          topVerts[i * 3] = txAt(i, c);
          topVerts[i * 3 + 1] = zMm[i];
          topVerts[i * 3 + 2] = tzAt(i, r);
        }
      }

      const topIndices = new Uint32Array(activeCellCount * 6);
      let ti = 0;
      for (let r = 0; r < ch; r++) {
        const cr = r * cw;
        const r0 = r * nx;
        const r1 = (r + 1) * nx;
        for (let c = 0; c < cw; c++) {
          if (!cellActive[cr + c]) continue;
          const i00 = r0 + c;
          const i10 = i00 + 1;
          const i01 = r1 + c;
          const i11 = i01 + 1;

          topIndices[ti++] = i00;
          topIndices[ti++] = i01;
          topIndices[ti++] = i11;

          topIndices[ti++] = i00;
          topIndices[ti++] = i11;
          topIndices[ti++] = i10;
        }
      }

      const topGeo = new THREE.BufferGeometry();
      topGeo.setAttribute('position', new THREE.BufferAttribute(topVerts, 3));
      topGeo.setAttribute('color', new THREE.BufferAttribute(vertColors, 3));
      topGeo.setAttribute('aElevM', new THREE.BufferAttribute(md.working, 1));

      const isWaterAttr = new Float32Array(nx * ny);
      if (md.effectiveSeaCut && md.landVertMask) {
        for (let i = 0; i < nx * ny; i++) {
          isWaterAttr[i] = md.landVertMask[i] === 0 ? 1.0 : 0.0;
        }
      }
      topGeo.setAttribute('aIsWater', new THREE.BufferAttribute(isWaterAttr, 1));
      topGeo.setIndex(new THREE.BufferAttribute(topIndices, 1));
      topGeo.computeVertexNormals();

      const topMesh = new THREE.Mesh(topGeo, topMaterial);
      topMesh.castShadow = true;
      topMesh.receiveShadow = true;
      reliefGroup.add(topMesh);

      // 2. Scharfkantige Seitenwände + Boden
      const wallPos = new Float32Array((wallEdges * 2 + activeCellCount * 2) * 9);
      let wp = 0;
      const pushTri = (ax, ay, az, bx, by, bz, cx, cy, cz) => {
        wallPos[wp++] = ax; wallPos[wp++] = ay; wallPos[wp++] = az;
        wallPos[wp++] = bx; wallPos[wp++] = by; wallPos[wp++] = bz;
        wallPos[wp++] = cx; wallPos[wp++] = cy; wallPos[wp++] = cz;
      };

      for (let r = 0; r < ch; r++) {
        const cr = r * cw;
        const r0 = r * nx;
        const r1 = (r + 1) * nx;

        for (let c = 0; c < cw; c++) {
          if (!cellActive[cr + c]) continue;
          const i00 = r0 + c;
          const i10 = i00 + 1;
          const i01 = r1 + c;
          const i11 = i01 + 1;

          const x00 = txAt(i00, c),     z00 = tzAt(i00, r),     y00 = zMm[i00];
          const x10 = txAt(i10, c + 1), z10 = tzAt(i10, r),     y10 = zMm[i10];
          const x01 = txAt(i01, c),     z01 = tzAt(i01, r + 1), y01 = zMm[i01];
          const x11 = txAt(i11, c + 1), z11 = tzAt(i11, r + 1), y11 = zMm[i11];

          if (r === 0 || !cellActive[cr - cw + c]) {
            pushTri(x00, y00, z00, x10, y10, z10, x10, 0, z10);
            pushTri(x00, y00, z00, x10, 0, z10, x00, 0, z00);
          }
          if (r === ch - 1 || !cellActive[cr + cw + c]) {
            pushTri(x11, y11, z11, x01, y01, z01, x01, 0, z01);
            pushTri(x11, y11, z11, x01, 0, z01, x11, 0, z11);
          }
          if (c === 0 || !cellActive[cr + c - 1]) {
            pushTri(x01, y01, z01, x00, y00, z00, x00, 0, z00);
            pushTri(x01, y01, z01, x00, 0, z00, x01, 0, z01);
          }
          if (c === cw - 1 || !cellActive[cr + c + 1]) {
            pushTri(x10, y10, z10, x11, y11, z11, x11, 0, z11);
            pushTri(x10, y10, z10, x11, 0, z11, x10, 0, z10);
          }

          pushTri(x00, 0, z00, x10, 0, z10, x11, 0, z11);
          pushTri(x00, 0, z00, x11, 0, z11, x01, 0, z01);
        }
      }

      const wallGeo = new THREE.BufferGeometry();
      wallGeo.setAttribute('position', new THREE.BufferAttribute(wallPos, 3));
      wallGeo.computeVertexNormals();

      wallMaterial.color.set(
        state.shadeMode === 'pla' ? '#EEECE7'
          : state.shadeMode === 'nordic' ? '#DFDDD7' : '#E4E0D8'
      );

      const wallMesh = new THREE.Mesh(wallGeo, wallMaterial);
      wallMesh.castShadow = true;
      wallMesh.receiveShadow = true;
      reliefGroup.add(wallMesh);

      // 3. Optionale 3D-Gebäude (OSM) im Architektur-Clay-/PLA-Look
      if (md.buildingsMesh && md.buildingsMesh.triCount > 0) {
        const bv = md.buildingsMesh.verts;
        const bi = md.buildingsMesh.indices;
        const bPos = new Float32Array(bi.length * 3);
        for (let i = 0; i < bi.length; i++) {
          const vi = bi[i] * 3;
          const ex = bv[vi];
          const ey = bv[vi + 1];
          const ez = bv[vi + 2];
          bPos[i * 3] = ex - halfW;
          bPos[i * 3 + 1] = ez;
          bPos[i * 3 + 2] = halfD - ey;
        }
        const bGeo = new THREE.BufferGeometry();
        bGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3));
        bGeo.computeVertexNormals();

        const pal = GT.getActivePalette(state.shadeMode, state.filamentMode, true);
        const bMatIdx = Math.min(pal.length - 1, GT.getBuildingMatIdx(state.shadeMode, state.filamentMode));
        buildingMaterial.color.set(pal[bMatIdx].hex);

        const bMesh3D = new THREE.Mesh(bGeo, buildingMaterial);
        bMesh3D.castShadow = true;
        bMesh3D.receiveShadow = true;
        reliefGroup.add(bMesh3D);
      }

      const extent = Math.max(widthMm, depthMm) * 0.78 + md.maxTotalHeightMm * 0.5;
      sunLight.shadow.camera.left = -extent;
      sunLight.shadow.camera.right = extent;
      sunLight.shadow.camera.top = extent;
      sunLight.shadow.camera.bottom = -extent;
      sunLight.shadow.camera.updateProjectionMatrix();
      request3DRender(3);
    }

    function resetCameraToModel() {
      const md = state.meshData;
      const span = md ? Math.max(md.widthMm, md.depthMm) : 150;
      const h = md ? md.maxTotalHeightMm : 20;
      camera.position.set(span * 0.14, span * 0.96 + h, span * 1.24);
      controls.target.set(0, h * 0.25, 0);
      controls.update();
      request3DRender(4);
    }

    let render3dDirty = 35;
    function request3DRender(frames = 35) {
      render3dDirty = Math.max(render3dDirty, frames);
    }

    controls.dampingFactor = 0.065;
    controls.zoomSpeed = 1.1;
    controls.panSpeed = 0.9;
    controls.addEventListener('change', () => request3DRender(35));
    renderer.domElement.addEventListener('pointerdown', () => request3DRender(35));
    renderer.domElement.addEventListener('wheel', () => request3DRender(35), { passive: true });

    function resizeViewport() {
      const parent = dom.viewportCanvas.parentElement;
      if (!parent) return;
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      request3DRender(3);
    }

    new ResizeObserver(resizeViewport).observe(dom.viewportCanvas.parentElement);

    function animate() {
      requestAnimationFrame(animate);
      const is3DVisible = (state.workspaceMode === 'relief' || state.workspaceMode === 'split');
      if (!is3DVisible) return;
      const moved = controls.update();
      if (moved || render3dDirty > 0) {
        if (render3dDirty > 0) render3dDirty--;
        renderer.render(scene, camera);
      }
    }

    // =========================================================================
    // 6. TELEMETRIE, LOKALISIERUNG & ECHTZEIT-UPDATE
    // =========================================================================
    function formatInt(n) {
      return new Intl.NumberFormat(state.lang === 'de' ? 'de-DE' : 'en-US').format(n);
    }

    function updateBaseHint() {
      if (state.baseThicknessMm === 0) {
        dom.baseHintSub.textContent = (state.smartIsland && state.coastBufferKm > 0)
          ? t('baseHintZeroBridge')
          : t('baseHintZero');
      } else {
        dom.baseHintSub.textContent = t('baseHintNormal');
      }
    }

    function updateSeaCutHint() {
      // Meeresspiegel-Cut-Status wird direkt über die Eingabe angezeigt
    }

    function updateReadouts(md) {
      if (!md) return;
      dom.dimPrintReadout.textContent =
        `${md.widthMm.toFixed(1)} × ${md.depthMm.toFixed(1)} × ${md.maxTotalHeightMm.toFixed(1)} mm`;
      if (dom.brandLiveMeta) {
        dom.brandLiveMeta.textContent =
          `${state.placeName} · ${Math.round(md.widthMm)}×${Math.round(md.depthMm)} mm · 1:${formatInt(md.scaleDenom)}`;
      }
      dom.dimPeakReadout.textContent = `${formatInt(Math.round(md.peakM))} m`;
      dom.dimScaleReadout.textContent = `1 : ${formatInt(md.scaleDenom)}`;
      dom.dimTrisReadout.textContent = `${formatInt(md.triangleCount)} △`;
      dom.depthDerivedSub.textContent = t('depthLabel', { d: md.depthMm.toFixed(1) });

      if (md.partCount === 1) {
        dom.dimPartsReadout.textContent = t('partSingle');
        dom.partsStatusDot.classList.remove('warn');
      } else if (md.partCount > 1) {
        dom.dimPartsReadout.textContent = t('partMulti', { n: md.partCount });
        dom.partsStatusDot.classList.add('warn');
      } else {
        dom.dimPartsReadout.textContent = t('partNone');
        dom.partsStatusDot.classList.add('warn');
      }

      const stlBytes = 84 + md.triangleCount * 50;
      dom.stlSizeEst.textContent = `${(stlBytes / (1024 * 1024)).toFixed(1)} MB`;
      dom.pngDimEst.textContent = `${md.nx}×${md.ny} px`;
      const modeTag = state.filamentMode === 'slots5' ? '5S' : '12Z';
      dom.mfSizeEst.textContent = state.shadeMode === 'pla'
        ? 'PLA'
        : `${state.shadeMode === 'nordic' ? 'Nordic' : 'Clay'} · ${modeTag}`;
    }

    function applyTranslations() {
      document.documentElement.lang = state.lang;
      document.querySelectorAll('[data-i18n]').forEach((el) => {
        el.textContent = t(el.dataset.i18n);
      });
      document.querySelectorAll('[data-i18n-title]').forEach((el) => {
        el.title = t(el.dataset.i18nTitle);
      });
      document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
        el.placeholder = t(el.dataset.i18nPlaceholder);
      });

      dom.orientationLabel.textContent = t(state.portrait ? 'portrait' : 'landscape');
      dom.armDrawBtn.textContent = t(state.freehandArmed ? 'drawArmed' : 'drawPaused');
      updateSeaCutHint();
      updateBaseHint();
      if (!state.buildingsEnabled) {
        setBuildingsStatus(t('buildingsIdle'));
      } else if (state.meshData && state.meshData.buildingCount > 0) {
        setBuildingsStatus(t('buildingsCount', { n: formatInt(state.meshData.buildingCount) }), 'ok');
      }
      syncSelectionUI();
      if (state.meshData) updateReadouts(state.meshData);
    }

    function rebuildReliefGeometry(reframeCamera = false) {
      const md = GT.computeProcessedHeightfield(state.elevationSource, {
        resolution: state.resolution,
        selectionMode: state.selectionMode,
        activePolygonRings: state.activePolygonRings,
        seaThreshold: state.seaThreshold,
        coastBufferKm: state.coastBufferKm,
        smartIsland: state.smartIsland,
        filterSpecs: state.filterSpecs,
        seaCut: state.seaCut,
        smoothing: state.smoothing,
        borderSmoothing: state.borderSmoothing,
        edgeFalloff: state.edgeFalloff,
        modelWidthMm: state.modelWidthMm,
        baseThicknessMm: state.baseThicknessMm,
        zExag: state.zExag,
        shadeMode: state.shadeMode,
        filamentMode: state.filamentMode,
        meshStyle: state.meshStyle,
        contourIntervalM: state.contourIntervalM,
        earthCurvature: state.earthCurvature,
        buildings: state.buildingsEnabled ? state.buildingsData : null,
        flattenBuildingPads: state.flattenBuildingPads,
        reliefMode: state.reliefMode,
        vectorRidgeMm: state.vectorRidgeMm,
        handoff: state.handoff
      });

      if (!md) {
        if (state.elevationSource) showTileWarning(t('warnNoLand'));
        return;
      }

      showTileWarning(null);
      state.meshData = md;
      buildThreeReliefMeshes(md);
      updateReadouts(md);
      if (reframeCamera) resetCameraToModel();
    }

    // =========================================================================
    // 7. ORTSSUCHE (NOMINATIM) & PRESETS
    // =========================================================================
    async function runNominatimSearch() {
      const q = dom.searchInput.value.trim();
      if (!q) return;

      dom.searchDropdown.innerHTML = `<div class="search-item"><span class="search-item-meta">${t('searchSearching', { q })}</span></div>`;
      dom.searchDropdown.classList.add('open');

      try {
        const url = `https://nominatim.openstreetmap.org/search?format=json&limit=5&polygon_geojson=1&q=${encodeURIComponent(q)}`;
        const resp = await fetch(url, { headers: { Accept: 'application/json' } });
        if (!resp.ok) throw new Error('HTTP ' + resp.status);
        const items = await resp.json();

        if (!items || items.length === 0) {
          dom.searchDropdown.innerHTML = `<div class="search-item"><span class="search-item-meta">${t('searchEmpty')}</span></div>`;
          return;
        }

        dom.searchDropdown.innerHTML = '';
        for (const item of items) {
          const el = document.createElement('div');
          el.className = 'search-item';
          const shortName = item.display_name.split(',')[0];
          const lat = parseFloat(item.lat);
          const lon = parseFloat(item.lon);
          const hasPoly = item.geojson && (item.geojson.type === 'Polygon' || item.geojson.type === 'MultiPolygon');

          el.innerHTML = `
            <div class="search-item-head">
              <span class="search-item-name">${shortName}</span>
              ${hasPoly ? `<span class="search-poly-tag">${t('polyTag')}</span>` : ''}
            </div>
            <span class="search-item-meta mono">${lat.toFixed(3)}, ${lon.toFixed(3)} · ${item.display_name}</span>
          `;

          el.addEventListener('click', () => {
            dom.searchDropdown.classList.remove('open');
            dom.searchInput.value = shortName;

            if (hasPoly && (state.selectionMode === 'country' || item.class === 'boundary' || item.type === 'island' || item.type === 'administrative')) {
              const extracted = GT.extractCleanPolygons(item.geojson);
              if (extracted) {
                applyCountryPolygon(extracted, shortName);
                return;
              }
            }
            jumpToRectLocation(lat, lon, shortName, item.boundingbox);
          });
          dom.searchDropdown.appendChild(el);
        }
      } catch (err) {
        dom.searchDropdown.innerHTML = `<div class="search-item"><span class="search-item-meta">${t('searchErr')}</span></div>`;
      }
    }

    function jumpToRectLocation(lat, lon, name, nominatimBbox = null, defaultWidthKm = 20) {
      state.selectionMode = 'rect';
      state.activePolygonRings = null;
      state.placeName = name || 'Selection';
      if (state.mapViewMode === 'globe') {
        setMapViewMode('map');
      }
      if (globeView) globeView.clearSelection();

      let widthKm = defaultWidthKm;
      if (nominatimBbox && nominatimBbox.length === 4) {
        const s = parseFloat(nominatimBbox[0]);
        const n = parseFloat(nominatimBbox[1]);
        const w = parseFloat(nominatimBbox[2]);
        const e = parseFloat(nominatimBbox[3]);
        const approxW = (e - w) * GT.DEG2RAD * GT.EARTH_RADIUS_KM * Math.max(0.1, Math.cos(lat * GT.DEG2RAD));
        const approxH = (n - s) * GT.DEG2RAD * GT.EARTH_RADIUS_KM;
        widthKm = Math.max(6, Math.min(220, Math.max(approxW, approxH) * 1.15));
      }

      const aspect = getTargetAspectValue() || 1.5;
      state.bounds = GT.buildBoundsFromCenter(lat, lon, widthKm, aspect);

      map.fitBounds(
        [[state.bounds.south, state.bounds.west], [state.bounds.north, state.bounds.east]],
        { padding: [46, 46], animate: false }
      );
      syncSelectionUI();
      fetchElevationAndBuild();
    }

    function syncControlValuesFromState() {
      dom.widthSlider.value = String(state.modelWidthMm);
      dom.widthVal.textContent = `${state.modelWidthMm} mm`;

      dom.zExagSlider.value = String(state.zExag);
      dom.zExagVal.textContent = `${state.zExag.toFixed(1)}×`;

      dom.baseSlider.value = String(state.baseThicknessMm);
      dom.baseVal.textContent = `${state.baseThicknessMm.toFixed(1)} mm`;
      updateBaseHint();

      dom.seaCutToggle.checked = state.seaCut;
      dom.seaThresholdInput.value = String(state.seaThreshold);
      dom.seaThresholdInput.disabled = !state.seaCut && !state.smartIsland;

      dom.bufferSlider.value = String(state.coastBufferKm);
      dom.filterSpecsToggle.checked = state.filterSpecs;
      dom.filterSpecsToggle.disabled = !state.smartIsland;
      dom.bufferVal.textContent = state.smartIsland ? `+${state.coastBufferKm.toFixed(1)} km` : 'Aus';

      dom.flattenPadsToggle.checked = state.flattenBuildingPads;
      dom.flattenPadsToggle.disabled = !state.buildingsEnabled;
      if (!state.buildingsEnabled) {
        setBuildingsStatus(t('buildingsIdle'));
      }

      dom.resBtns.forEach((b) => b.classList.toggle('active', Number(b.dataset.res) === state.resolution));
      dom.smoothSlider.value = String(state.smoothing);
      dom.smoothVal.textContent = `${state.smoothing}×`;
      dom.borderSmoothSlider.value = String(state.borderSmoothing);
      dom.borderSmoothVal.textContent = `${state.borderSmoothing}×`;
      if (dom.edgeFalloffSlider) {
        dom.edgeFalloffSlider.value = String(state.edgeFalloff);
        dom.edgeFalloffVal.textContent = `${state.edgeFalloff}%`;
      }

      dom.shaderBtns.forEach((b) => b.classList.toggle('active', b.dataset.shade === state.shadeMode));
      dom.meshStyleBtns.forEach((b) => b.classList.toggle('active', b.dataset.mstyle === state.meshStyle));
      dom.curvatureBtn.classList.toggle('active', state.earthCurvature);
      dom.filamentModeBtns.forEach((b) => b.classList.toggle('active', b.dataset.fmode === state.filamentMode));
      dom.contourBtns.forEach((b) => b.classList.toggle('active', Number(b.dataset.contour) === state.contourIntervalM));
      contourUniforms.uContourStep.value = state.contourIntervalM;

      dom.sunAzSlider.value = String(state.sunAzimuth);
      dom.sunAzVal.textContent = `${state.sunAzimuth}°`;
      dom.sunElSlider.value = String(state.sunElevation);
      dom.sunElVal.textContent = `${state.sunElevation}°`;
      updateSunLight();

      dom.aspectBtns.forEach((b) => b.classList.toggle('active', b.dataset.aspect === state.aspectKey));
      dom.orientationLabel.textContent = t(state.portrait ? 'portrait' : 'landscape');
      syncRightQuickPills();
    }

    function serializeProject() {
      return {
        app: 'Geo-Relief Studio',
        version: 1,
        savedAt: new Date().toISOString(),
        placeName: state.placeName,
        lang: state.lang,
        selectionMode: state.selectionMode,
        bounds: { ...state.bounds },
        aspectKey: state.aspectKey,
        portrait: state.portrait,
        mapStyle: state.mapStyle,
        activePolygonRings: state.activePolygonRings,
        modelWidthMm: state.modelWidthMm,
        zExag: state.zExag,
        baseThicknessMm: state.baseThicknessMm,
        seaCut: state.seaCut,
        seaThreshold: state.seaThreshold,
        smartIsland: state.smartIsland,
        coastBufferKm: state.coastBufferKm,
        filterSpecs: state.filterSpecs,
        resolution: state.resolution,
        smoothing: state.smoothing,
        borderSmoothing: state.borderSmoothing,
        edgeFalloff: state.edgeFalloff,
        shadeMode: state.shadeMode,
        filamentMode: state.filamentMode,
        meshStyle: state.meshStyle,
        earthCurvature: state.earthCurvature,
        mapViewMode: state.mapViewMode,
        contourIntervalM: state.contourIntervalM,
        buildingsEnabled: state.buildingsEnabled,
        flattenBuildingPads: state.flattenBuildingPads,
        sunAzimuth: state.sunAzimuth,
        sunElevation: state.sunElevation,
        camera: {
          position: camera.position.toArray(),
          target: controls.target.toArray()
        }
      };
    }

    function applyLoadedProject(data) {
      if (!data || typeof data !== 'object' || !data.bounds) {
        showTileWarning(t('warnProjectInvalid'));
        return;
      }
      const b = data.bounds;
      if (![b.north, b.south, b.west, b.east].every(Number.isFinite)) {
        showTileWarning(t('warnProjectInvalid'));
        return;
      }

      if (data.lang === 'de' || data.lang === 'en') {
        state.lang = data.lang;
        dom.langBtns.forEach((btn) => btn.classList.toggle('active', btn.dataset.lang === state.lang));
      }

      state.placeName = typeof data.placeName === 'string' && data.placeName.trim() ? data.placeName.trim() : 'Project';
      state.selectionMode = ['rect', 'circle', 'country', 'freehand'].includes(data.selectionMode) ? data.selectionMode : 'rect';
      state.bounds = {
        north: GT.clampLat(b.north),
        south: GT.clampLat(b.south),
        west: Math.max(-179.9, Math.min(179.9, b.west)),
        east: Math.max(-179.9, Math.min(179.9, b.east))
      };
      state.aspectKey = GT.ASPECT_RATIOS[data.aspectKey] !== undefined ? data.aspectKey : '3:2';
      state.portrait = !!data.portrait;
      state.activePolygonRings = Array.isArray(data.activePolygonRings) ? data.activePolygonRings : null;
      state.freehandArmed = state.selectionMode === 'freehand' && !state.activePolygonRings;

      if (data.mapStyle && mapLayers[data.mapStyle]) {
        setMapStyle(data.mapStyle);
      }

      if (Number.isFinite(data.modelWidthMm)) state.modelWidthMm = Math.max(50, Math.min(300, data.modelWidthMm));
      if (Number.isFinite(data.zExag)) state.zExag = Math.max(1.0, Math.min(25.0, data.zExag));
      if (Number.isFinite(data.baseThicknessMm)) state.baseThicknessMm = Math.max(0.0, Math.min(10.0, data.baseThicknessMm));
      state.seaCut = data.seaCut !== undefined ? !!data.seaCut : true;
      if (Number.isFinite(data.seaThreshold)) state.seaThreshold = data.seaThreshold;
      state.smartIsland = !!data.smartIsland;
      if (Number.isFinite(data.coastBufferKm)) state.coastBufferKm = Math.max(0, Math.min(35, data.coastBufferKm));
      state.filterSpecs = data.filterSpecs !== undefined ? !!data.filterSpecs : true;
      if ([150, 250, 350, 450].includes(Number(data.resolution))) state.resolution = Number(data.resolution);
      if (Number.isFinite(data.smoothing)) state.smoothing = Math.max(0, Math.min(5, Math.round(data.smoothing)));
      if (Number.isFinite(data.borderSmoothing)) state.borderSmoothing = Math.max(0, Math.min(10, Math.round(data.borderSmoothing)));
      if (Number.isFinite(data.edgeFalloff)) state.edgeFalloff = Math.max(0, Math.min(100, Math.round(data.edgeFalloff)));
      if (['pla', 'clay', 'nordic'].includes(data.shadeMode)) state.shadeMode = data.shadeMode;
      if (['detail12', 'slots5'].includes(data.filamentMode)) state.filamentMode = data.filamentMode;
      if (['standard', 'lowpoly', 'terraced', 'voxel'].includes(data.meshStyle)) state.meshStyle = data.meshStyle;
      state.earthCurvature = !!data.earthCurvature;
      if (data.mapViewMode === 'globe' || data.mapViewMode === 'map') state.mapViewMode = data.mapViewMode;
      if ([0, 50, 100, 250, 500].includes(Number(data.contourIntervalM))) state.contourIntervalM = Number(data.contourIntervalM);

      state.buildingsEnabled = !!data.buildingsEnabled;
      state.flattenBuildingPads = data.flattenBuildingPads !== undefined ? !!data.flattenBuildingPads : true;
      state.buildingsData = null;

      if (Number.isFinite(data.sunAzimuth)) state.sunAzimuth = Math.max(0, Math.min(360, data.sunAzimuth));
      if (Number.isFinite(data.sunElevation)) state.sunElevation = Math.max(10, Math.min(80, data.sunElevation));
      state.pendingCameraRestore = data.camera && Array.isArray(data.camera.position) ? data.camera : null;

      syncControlValuesFromState();
      applyTranslations();

      map.fitBounds(
        [[state.bounds.south, state.bounds.west], [state.bounds.north, state.bounds.east]],
        { padding: [40, 40], animate: false }
      );
      syncSelectionUI();
      fetchElevationAndBuild();
    }

    // =========================================================================
    // 8. EXPORT-WRAPPER & EVENT-BINDINGS
    // =========================================================================
    function runExportWithBusy(btn, taskFn) {
      if (!state.meshData) return;
      btn.disabled = true;
      const labelEl = btn.firstElementChild;
      const prev = labelEl.textContent;
      labelEl.textContent = t('generating');
      requestAnimationFrame(() => {
        try {
          taskFn(state.meshData);
        } finally {
          labelEl.textContent = prev;
          btn.disabled = false;
        }
      });
    }

    dom.langBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.lang = btn.dataset.lang;
        dom.langBtns.forEach((b) => b.classList.toggle('active', b === btn));
        applyTranslations();
      });
    });

    dom.saveProjectBtn.addEventListener('click', () => {
      EX.downloadProjectJSON(serializeProject(), state.placeName);
    });

    dom.loadProjectBtn.addEventListener('click', () => {
      dom.loadProjectInput.value = '';
      dom.loadProjectInput.click();
    });

    dom.loadProjectInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || ''));
          applyLoadedProject(parsed);
        } catch (err) {
          showTileWarning(t('warnProjectInvalid'));
        }
      };
      reader.readAsText(file);
    });

    dom.searchBtn.addEventListener('click', runNominatimSearch);
    dom.searchInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') runNominatimSearch(); });
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.search-wrap')) dom.searchDropdown.classList.remove('open');
    });

    function handleCoordJump() {
      const lat = parseFloat(dom.latInput.value);
      const lon = parseFloat(dom.lonInput.value);
      if (Number.isFinite(lat) && Number.isFinite(lon)) {
        jumpToRectLocation(GT.clampLat(lat), Math.max(-179.9, Math.min(179.9, lon)), `${lat.toFixed(2)}N_${lon.toFixed(2)}E`);
      }
    }
    dom.coordGoBtn.addEventListener('click', handleCoordJump);
    dom.latInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') handleCoordJump(); });
    dom.lonInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') handleCoordJump(); });

    dom.dockBtns.forEach((btn) => {
      btn.addEventListener('click', () => setWorkspace(btn.dataset.ws));
    });

    if (dom.toggleHudBtn && dom.bottomDeck) {
      dom.toggleHudBtn.addEventListener('click', () => {
        const collapsed = dom.bottomDeck.classList.toggle('collapsed');
        dom.toggleHudBtn.classList.toggle('active', !collapsed);
      });
    }

    if (dom.pillBuildings) {
      dom.pillBuildings.addEventListener('click', () => {
        state.buildingsEnabled = !state.buildingsEnabled;
        dom.flattenPadsToggle.disabled = !state.buildingsEnabled;
        if (!state.buildingsEnabled) {
          state.activeBuildingReqId++;
          state.buildingsData = null;
          setBuildingsStatus(t('buildingsIdle'));
          scheduleMeshRebuild();
        } else {
          syncRightQuickPills();
          fetchBuildingsIfEnabled();
        }
      });
    }

    if (dom.pillIsland) {
      dom.pillIsland.addEventListener('click', () => {
        state.smartIsland = !state.smartIsland;
        dom.filterSpecsToggle.disabled = !state.smartIsland;
        dom.seaThresholdInput.disabled = !state.seaCut && !state.smartIsland;
        dom.bufferVal.textContent = state.smartIsland ? `+${state.coastBufferKm.toFixed(1)} km` : 'Aus';
        updateBaseHint();
        syncRightQuickPills();
        scheduleMeshRebuild();
      });
    }

    dom.switchTo2dBtn.addEventListener('click', () => setMapViewMode('map'));

    dom.selectionModeBtns.forEach((btn) => {
      btn.addEventListener('click', () => setSelectionMode(btn.dataset.mode));
    });

    dom.clearPolyCountryBtn.addEventListener('click', () => setSelectionMode('rect'));

    dom.armDrawBtn.addEventListener('click', () => {
      state.freehandArmed = !state.freehandArmed;
      dom.armDrawBtn.classList.toggle('active', state.freehandArmed);
      dom.armDrawBtn.textContent = t(state.freehandArmed ? 'drawArmed' : 'drawPaused');
      syncSelectionUI();
    });

    dom.clearFreehandBtn.addEventListener('click', () => {
      state.activePolygonRings = null;
      state.freehandArmed = true;
      dom.armDrawBtn.classList.add('active');
      dom.armDrawBtn.textContent = t('drawArmed');
      clearFreehandCanvas();
      syncSelectionUI();
    });

    dom.aspectBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.aspectKey = btn.dataset.aspect;
        dom.aspectBtns.forEach((b) => b.classList.toggle('active', b === btn));
        applyAspectRatioToCurrentBounds();
      });
    });

    dom.flipOrientationBtn.addEventListener('click', () => {
      state.portrait = !state.portrait;
      dom.orientationLabel.textContent = t(state.portrait ? 'portrait' : 'landscape');
      if (state.aspectKey === 'free') {
        const geo = GT.computeGeoMetrics(state.bounds);
        state.bounds = GT.buildBoundsFromCenter(geo.midLat, geo.midLon, geo.heightKm, geo.heightKm / geo.widthKm);
        syncCropOverlay();
        scheduleElevationLoad(160);
      } else {
        applyAspectRatioToCurrentBounds();
      }
    });

    dom.mapStyleBtns.forEach((btn) => {
      btn.addEventListener('click', () => setMapStyle(btn.dataset.style));
    });

    dom.centerBoxBtn.addEventListener('click', () => {
      const center = map.getCenter();
      const mapBounds = map.getBounds();
      const mapGeo = GT.computeGeoMetrics({
        north: mapBounds.getNorth(),
        south: mapBounds.getSouth(),
        west: mapBounds.getWest(),
        east: mapBounds.getEast()
      });
      const targetAspect = getTargetAspectValue() || 1.5;
      const fitWidthKm = Math.min(mapGeo.widthKm * 0.62, mapGeo.heightKm * 0.62 * targetAspect);

      state.bounds = GT.buildBoundsFromCenter(center.lat, center.lng, fitWidthKm, targetAspect);
      state.placeName = 'Selection';
      syncCropOverlay();
      fetchElevationAndBuild();
    });

    dom.shaderBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.shadeMode = btn.dataset.shade;
        dom.shaderBtns.forEach((b) => b.classList.toggle('active', b === btn));
        scheduleMeshRebuild();
      });
    });

    dom.meshStyleBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.meshStyle = btn.dataset.mstyle || 'standard';
        dom.meshStyleBtns.forEach((b) => b.classList.toggle('active', b === btn));
        scheduleMeshRebuild();
      });
    });

    dom.curvatureBtn.addEventListener('click', () => {
      state.earthCurvature = !state.earthCurvature;
      syncRightQuickPills();
      scheduleMeshRebuild();
    });

    dom.contourBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.contourIntervalM = Number(btn.dataset.contour) || 0;
        dom.contourBtns.forEach((b) => b.classList.toggle('active', b === btn));
        contourUniforms.uContourStep.value = state.contourIntervalM;
        syncRightQuickPills();
        // Aktivierte Höhenlinien stufen das Relief automatisch wie Reisfelder ab
        scheduleMeshRebuild();
      });
    });

    dom.filamentModeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.filamentMode = btn.dataset.fmode === 'slots5' ? 'slots5' : 'detail12';
        dom.filamentModeBtns.forEach((b) => b.classList.toggle('active', b === btn));
        syncRightQuickPills();
        scheduleMeshRebuild();
      });
    });

    dom.resetCamBtn.addEventListener('click', resetCameraToModel);
    dom.retryTilesBtn.addEventListener('click', () => {
      if (state.buildingsEnabled && state.elevationSource) {
        fetchBuildingsIfEnabled();
      } else {
        fetchElevationAndBuild();
      }
    });

    if (dom.zoomForBuildingsBtn) {
      dom.zoomForBuildingsBtn.addEventListener('click', () => {
        const geo = GT.computeGeoMetrics(state.bounds);
        state.selectionMode = 'rect';
        state.activePolygonRings = null;
        if (globeView) globeView.clearSelection();
        const aspect = getTargetAspectValue() || 1.5;
        state.bounds = GT.buildBoundsFromCenter(geo.midLat, geo.midLon, 3.0, aspect);
        setWorkspace('split');
        setMapViewMode('map');
        map.fitBounds(
          [[state.bounds.south, state.bounds.west], [state.bounds.north, state.bounds.east]],
          { padding: [46, 46], animate: false }
        );
        syncSelectionUI();
        fetchElevationAndBuild();
      });
    }

    dom.sunAzSlider.addEventListener('input', () => {
      state.sunAzimuth = Number(dom.sunAzSlider.value);
      dom.sunAzVal.textContent = `${state.sunAzimuth}°`;
      updateSunLight();
    });

    dom.sunElSlider.addEventListener('input', () => {
      state.sunElevation = Number(dom.sunElSlider.value);
      dom.sunElVal.textContent = `${state.sunElevation}°`;
      updateSunLight();
    });

    let paramRaf = null;
    function scheduleMeshRebuild() {
      if (paramRaf) return;
      paramRaf = requestAnimationFrame(() => {
        paramRaf = null;
        rebuildReliefGeometry(false);
      });
    }

    dom.widthSlider.addEventListener('input', () => {
      state.modelWidthMm = Number(dom.widthSlider.value);
      dom.widthVal.textContent = `${state.modelWidthMm} mm`;
      scheduleMeshRebuild();
    });

    dom.zExagSlider.addEventListener('input', () => {
      state.zExag = Number(dom.zExagSlider.value);
      dom.zExagVal.textContent = `${state.zExag.toFixed(1)}×`;
      scheduleMeshRebuild();
    });

    dom.baseSlider.addEventListener('input', () => {
      state.baseThicknessMm = Number(dom.baseSlider.value);
      dom.baseVal.textContent = `${state.baseThicknessMm.toFixed(1)} mm`;
      updateBaseHint();
      scheduleMeshRebuild();
    });

    dom.bufferSlider.addEventListener('input', () => {
      state.coastBufferKm = Number(dom.bufferSlider.value);
      if (!state.smartIsland && state.coastBufferKm > 0) {
        state.smartIsland = true;
        dom.filterSpecsToggle.disabled = false;
        dom.seaThresholdInput.disabled = false;
      }
      dom.bufferVal.textContent = state.smartIsland ? `+${state.coastBufferKm.toFixed(1)} km` : 'Aus';
      updateBaseHint();
      syncRightQuickPills();
      scheduleMeshRebuild();
    });

    dom.filterSpecsToggle.addEventListener('change', () => {
      state.filterSpecs = dom.filterSpecsToggle.checked;
      scheduleMeshRebuild();
    });

    dom.seaCutToggle.addEventListener('change', () => {
      state.seaCut = dom.seaCutToggle.checked;
      dom.seaThresholdInput.disabled = !state.seaCut && !state.smartIsland;
      scheduleMeshRebuild();
    });

    dom.seaThresholdInput.addEventListener('input', () => {
      const val = parseFloat(dom.seaThresholdInput.value);
      if (Number.isFinite(val)) {
        state.seaThreshold = val;
        scheduleMeshRebuild();
      }
    });

    dom.flattenPadsToggle.addEventListener('change', () => {
      state.flattenBuildingPads = dom.flattenPadsToggle.checked;
      if (state.buildingsEnabled && state.buildingsData) {
        scheduleMeshRebuild();
      }
    });

    dom.resBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.resolution = Number(btn.dataset.res);
        dom.resBtns.forEach((b) => b.classList.toggle('active', b === btn));
        scheduleMeshRebuild();
      });
    });

    dom.smoothSlider.addEventListener('input', () => {
      state.smoothing = Number(dom.smoothSlider.value);
      dom.smoothVal.textContent = `${state.smoothing}×`;
      scheduleMeshRebuild();
    });

    dom.borderSmoothSlider.addEventListener('input', () => {
      state.borderSmoothing = Number(dom.borderSmoothSlider.value);
      dom.borderSmoothVal.textContent = `${state.borderSmoothing}×`;
      scheduleMeshRebuild();
    });

    if (dom.edgeFalloffSlider) {
      dom.edgeFalloffSlider.addEventListener('input', () => {
        state.edgeFalloff = Number(dom.edgeFalloffSlider.value);
        dom.edgeFalloffVal.textContent = `${state.edgeFalloff}%`;
        scheduleMeshRebuild();
      });
    }

    dom.export3mfBtn.addEventListener('click', () => {
      runExportWithBusy(dom.export3mfBtn, (md) => EX.download3MF(md, state.shadeMode, state.placeName, state.filamentMode));
    });
    dom.exportStlBtn.addEventListener('click', () => {
      runExportWithBusy(dom.exportStlBtn, (md) => EX.downloadBinarySTL(md, state.shadeMode, state.placeName, state.filamentMode));
    });
    dom.exportObjBtn.addEventListener('click', () => {
      runExportWithBusy(dom.exportObjBtn, (md) => EX.downloadOBJ(md, state.shadeMode, state.placeName, state.filamentMode));
    });
    dom.exportPngBtn.addEventListener('click', () => {
      if (state.meshData) EX.downloadHeightmapPNG(state.meshData, state.placeName);
    });

    // Tastaturkürzel für schnelle Navigation (1=Globus, 2=2D-Karte, 3=3D-Relief, 4=Split, 0=Kamera-Reset)
    window.addEventListener('keydown', (e) => {
      if (document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === '1') setWorkspace('globe');
      else if (e.key === '2') setWorkspace('map');
      else if (e.key === '3') setWorkspace('relief');
      else if (e.key === '4') setWorkspace('split');
      else if (e.key === '0') resetCameraToModel();
    });

    // =========================================================================
    // 9. SPHERIUM 4-MODI HUB, HANDOFF-EMPFANG & INITIALISIERUNG
    // =========================================================================
    function syncReliefModeUI() {
      dom.reliefModeBtns.forEach((b) => {
        b.classList.toggle('active', b.dataset.rmode === state.reliefMode);
      });
      if (dom.vectorRidgePill) {
        dom.vectorRidgePill.classList.toggle('visible', state.reliefMode === 'vectors');
      }
      if (dom.vectorRidgeVal) {
        dom.vectorRidgeVal.textContent = `+${state.vectorRidgeMm.toFixed(1)} mm`;
      }
    }

    function updateHandoffBadge() {
      if (!dom.sphHandoffWrap) return;
      if (state.handoff) {
        dom.sphHandoffDot.style.background = state.handoff.accentColor || '#10B981';
        dom.sphHandoffText.textContent = t('receivedFrom', {
          mod: state.handoff.moduleTitle || state.handoff.origin,
          reg: state.handoff.regionName || ''
        });
        dom.sphHandoffWrap.classList.add('visible');
      } else {
        dom.sphHandoffWrap.classList.remove('visible');
      }
    }

    dom.reliefModeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.reliefMode = btn.dataset.rmode || 'dem';
        syncReliefModeUI();
        if (state.elevationSource) rebuildReliefGeometry(false);
      });
    });

    if (dom.vectorRidgeSlider) {
      dom.vectorRidgeSlider.addEventListener('input', () => {
        state.vectorRidgeMm = Number(dom.vectorRidgeSlider.value);
        syncReliefModeUI();
        scheduleMeshRebuild();
      });
    }

    if (dom.sphHandoffClear) {
      dom.sphHandoffClear.addEventListener('click', () => {
        state.handoff = null;
        state.reliefMode = 'dem';
        if (global.SpheriumBridge) global.SpheriumBridge.clearReliefHandoff();
        updateHandoffBadge();
        syncReliefModeUI();
        fetchElevationAndBuild();
      });
    }

    const backHomeLink = document.getElementById('sphBackHomeLink');
    if (backHomeLink && global.SpheriumState) {
      backHomeLink.addEventListener('click', (e) => {
        e.preventDefault();
        global.SpheriumState.navigateTo('home');
      });
    }

    // Mount unified SPHERIUM top-left animated dropdown + bottom-left module switcher dock
    if (global.SpheriumShell) {
      global.SpheriumShell.mount({
        module: 'relief',
        title: 'RELIEF',
        showBrand: true,
        showSearch: false,
        showTopRight: false,
        showSendToRelief: false,
        showTelemetry: false,
        showDock: true
      });
    }

    // Sync DE/EN language toggle with SpheriumState
    if (global.SpheriumState) {
      document.querySelectorAll('#langGroup .gseg-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          global.SpheriumState.setLang(btn.dataset.lang, true);
          updateHandoffBadge();
        });
      });
      global.addEventListener('spherium:langchange', (e) => {
        if (e.detail && e.detail.lang && e.detail.lang !== state.lang) {
          state.lang = e.detail.lang;
          applyTranslations();
          updateHandoffBadge();
        }
      });
    }

    // Sync map center back to SpheriumState when panning/zooming on Earth
    map.on('moveend', () => {
      if (!global.SpheriumState) return;
      if (state.handoff && state.handoff.planet === 'mars') return;
      const c = map.getCenter();
      const geo = GT.computeGeoMetrics(state.bounds);
      const z = global.SpheriumState.spanKmToZoom(Math.max(15, geo.widthKm));
      global.SpheriumState.saveView({
        lat: c.lat,
        lon: c.lng,
        zoom: z,
        regionName: state.placeName,
        planet: 'earth'
      });
    });

    updateSunLight();
    resizeViewport();
    resizeFreehandCanvas();
    applyTranslations();
    animate();

    requestAnimationFrame(() => {
      map.invalidateSize();

      const incomingHandoff = global.SpheriumBridge ? global.SpheriumBridge.receiveReliefHandoff() : null;
      const initView = global.SpheriumState ? global.SpheriumState.getInitialView({ module: 'relief' }) : null;

      if (incomingHandoff) {
        state.handoff = incomingHandoff;
        state.reliefMode = incomingHandoff.reliefMode || 'dem';
        state.placeName = incomingHandoff.countryName || incomingHandoff.regionName || incomingHandoff.moduleTitle || 'SPHERIUM';
        const isDirectHeightWorld = incomingHandoff.planet === 'mars' || incomingHandoff.origin === 'kora' || incomingHandoff.origin === 'deeptime';
        if (isDirectHeightWorld || incomingHandoff.reliefMode === 'data') {
          state.seaCut = false;
        }
        const spanKm = Math.max(18, Math.min(2800, incomingHandoff.spanKm || 650));
        const fallbackBounds = GT.buildBoundsFromCenter(incomingHandoff.lat, incomingHandoff.lon, spanKm, 1.5);
        state.bounds = fallbackBounds;
        setWorkspace(isDirectHeightWorld ? 'relief' : 'split', { lat: incomingHandoff.lat, lon: incomingHandoff.lon });
        map.fitBounds(
          [[state.bounds.south, state.bounds.west], [state.bounds.north, state.bounds.east]],
          { padding: [46, 46], animate: false }
        );
        updateHandoffBadge();
        syncReliefModeUI();
        syncControlValuesFromState();

        // Automatically render with Country Border (Ländergrenze) when a country was selected!
        if (!isDirectHeightWorld && Array.isArray(incomingHandoff.countryRings) && incomingHandoff.countryRings.length > 0) {
          const geojson = {
            type: 'MultiPolygon',
            coordinates: incomingHandoff.countryRings.map((ring) => [ring])
          };
          const extracted = GT.extractCleanPolygons(geojson);
          if (extracted) {
            state.selectionMode = 'country';
            applyCountryPolygon(extracted, state.placeName, false);
            return;
          }
        }
        if (!isDirectHeightWorld && incomingHandoff.countryName) {
          state.selectionMode = 'country';
          syncSelectionUI();
          fetchBoundaryByQuery(incomingHandoff.countryName, fallbackBounds, incomingHandoff.countryName);
          return;
        }

        syncSelectionUI();
        fetchElevationAndBuild();
      } else if (initView && initView.countryName) {
        const spanKm = Math.max(18, Math.min(2800, global.SpheriumState.zoomToSpanKm(initView.zoom)));
        const fallbackBounds = GT.buildBoundsFromCenter(initView.lat, initView.lon, spanKm, 1.5);
        state.placeName = initView.countryName;
        state.bounds = fallbackBounds;
        state.selectionMode = 'country';
        setWorkspace('split', { lat: initView.lat, lon: initView.lon });
        map.fitBounds(
          [[state.bounds.south, state.bounds.west], [state.bounds.north, state.bounds.east]],
          { padding: [46, 46], animate: false }
        );
        syncReliefModeUI();
        syncControlValuesFromState();
        syncSelectionUI();
        fetchBoundaryByQuery(initView.countryName, fallbackBounds, initView.countryName);
      } else if (initView && initView.fromUrl) {
        const spanKm = Math.max(18, Math.min(2800, global.SpheriumState.zoomToSpanKm(initView.zoom)));
        state.placeName = initView.regionName || global.SpheriumState.formatCoords(initView.lat, initView.lon);
        state.bounds = GT.buildBoundsFromCenter(initView.lat, initView.lon, spanKm, 1.5);
        setWorkspace('globe', { lat: initView.lat, lon: initView.lon });
        map.fitBounds(
          [[state.bounds.south, state.bounds.west], [state.bounds.north, state.bounds.east]],
          { padding: [46, 46], animate: false }
        );
        syncReliefModeUI();
        syncControlValuesFromState();
        syncSelectionUI();
        fetchElevationAndBuild();
      } else {
        setWorkspace('globe', { lat: 47.42, lon: 10.98 });
        state.bounds = GT.buildBoundsFromCenter(47.4211, 10.9854, 18.0, 1.5);
        map.fitBounds(
          [[state.bounds.south, state.bounds.west], [state.bounds.north, state.bounds.east]],
          { padding: [46, 46], animate: false }
        );
        syncReliefModeUI();
        syncControlValuesFromState();
        syncSelectionUI();
        fetchElevationAndBuild();
      }
    });
  }

  global.GeoApp = { init };
})(window);