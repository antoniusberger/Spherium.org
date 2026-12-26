/**
 * SPHERIUM / Euro-Rail Relief — Main Application Controller
 * Features: Biosphäre OS HUD, clickable railway lines & countries with 3D border highlight,
 * auto-stop rotation on focus, A* fastest-train routing, telemetry strip, and full DE/EN i18n.
 */
(function (TW) {
  const I18N = {
    de: {
      searchPlaceholder: 'Bahnhof, Stadt oder Land suchen…',
      routeBtn: 'Route A-B',
      filterAll: 'Alle',
      catFern: 'Fernverkehr',
      catRegio: 'Regional',
      catNah: 'Nahverkehr',
      catEst: 'Geschätzt',
      examples: 'Beispiele',
      navGlobe: 'Globus',
      navRoute: 'Route',
      navFleet: 'Flotte',
      navMarks: 'Merkliste',
      navCountries: 'Länder',
      navData: 'Daten',
      drawerRoute: 'Route A — B',
      drawerFleet: 'Fahrzeuge & Hersteller',
      drawerMarks: 'Favoriten & Gesehen',
      drawerCountries: 'Länder-Statistik',
      drawerData: 'Daten & Quellen',
      fleetSearchPlaceholder: 'Modell, Hersteller, Betreiber…',
      onlyFav: 'Favoriten',
      onlySeen: 'Gesehen',
      marksAll: 'Alle',
      startLabel: 'Startbahnhof',
      destLabel: 'Zielbahnhof',
      fromPlaceholder: 'Berlin, Zürich, Tokio…',
      toPlaceholder: 'Paris, Mailand, Rom…',
      calcRoute: 'Route berechnen',
      clear: 'Leeren',
      pause: 'Pause',
      resume: 'Weiter',
      focus: 'Fokus',
      travelTime: 'Reisezeit',
      distance: 'Distanz',
      avgSpeed: 'Ø Tempo',
      filterCountry: 'Land filtern…',
      sortTotal: 'Gesamt-km',
      sortFern: 'Fernverkehr',
      sortRegio: 'Regional',
      sortNah: 'Nahverkehr',
      sortDensity: 'km / 1 Mio. Einw.',
      dataDesc: 'Douglas-Peucker-Vereinfachung (±300 m), Zusammenführung paralleler Gleise (~450 m), Filterung von Industrie-/Werkhofgleisen, topologische Lückenschätzung und Int16-Delta-Binärkompression.',
      sourcesTitle: 'Quellen & Lizenzen',
      borders: 'Grenzen',
      cardShare: 'NETZ-VERTEILUNG',
      cardTop: 'TOP-SCHIENENLÄNDER',
      cardComp: 'KOMPRESSION',
      linkSources: 'Quellen',
      linkImprint: 'Impressum',
      linkPrivacy: 'Datenschutz',
      countriesUnit: 'Länder',
      popUnit: 'Mio. Einw.',
      densityLbl: 'Dichte',
      totalLbl: 'Gesamtnetz',
      badgeCountry: 'LAND',
      badgeTrack: 'SCHIENENLINIE',
      trackLen: 'Abschnittslänge',
      trackSpeed: 'Richtgeschwindigkeit',
      trackCountry: 'Land',
      trackStation: 'Nächster Bahnhof',
      setAsStart: 'Als Start A setzen',
      noRailCountry: 'Kein erfasstes Schienennetz in diesem Land.',
      pickHintA: 'Auf den Globus klicken, um Start A zu setzen.',
      pickHintB: 'Auf den Globus klicken, um Ziel B zu setzen.',
      errNeedBoth: 'Bitte Start- und Zielbahnhof auswählen.',
      errNoRoute: 'Keine durchgehende Schienenverbindung gefunden.',
      errNoTrackNear: 'Kein Schienenknoten in der Nähe gefunden.',
      corridorDirect: 'Fernverkehr-Direktkorridor',
      corridorMixed: 'Kombinierter Fern-/Regionalkorridor',
      corridorEst: 'Korridor inkl. geschätztem Übergang',
      corridorRegio: 'Regional- & Nahverkehrsverbindung',
      pipeRaw: 'Rohdaten (GeoJSON)',
      pipeBin: 'Gzip Binär',
      pipeRatio: 'Kompressionsrate',
      pipeAcc: 'Genauigkeit',
      pipeTracks: 'Strecken',
      pipeBridges: 'Geschätzte Lücken',
      pipeNodes: 'Routing-Knoten',
      pipePts: 'Vektorpunkte',
      typeCountry: 'Land',
      typeStation: 'Bahnhof',
      reachableHeader: 'Erreichbare Ziele',
      connectedCount: 'verbunden',
      noConnected: 'Keine weiteren verbundenen Bahnhöfe gefunden.'
    },
    en: {
      searchPlaceholder: 'Search station, city, or country…',
      routeBtn: 'Route A-B',
      filterAll: 'All',
      catFern: 'Long-Distance',
      catRegio: 'Regional',
      catNah: 'Commuter',
      catEst: 'Estimated',
      examples: 'Examples',
      navGlobe: 'Globe',
      navRoute: 'Route',
      navFleet: 'Fleet',
      navMarks: 'Saved',
      navCountries: 'Countries',
      navData: 'Data',
      drawerRoute: 'Route A — B',
      drawerFleet: 'Vehicles & Manufacturers',
      drawerMarks: 'Favorites & Seen',
      drawerCountries: 'Country Statistics',
      drawerData: 'Data & Sources',
      fleetSearchPlaceholder: 'Model, manufacturer, operator…',
      onlyFav: 'Favorites',
      onlySeen: 'Seen',
      marksAll: 'All',
      startLabel: 'Origin Station',
      destLabel: 'Destination Station',
      fromPlaceholder: 'Berlin, Zurich, Tokyo…',
      toPlaceholder: 'Paris, Milan, Rome…',
      calcRoute: 'Calculate Route',
      clear: 'Clear',
      pause: 'Pause',
      resume: 'Play',
      focus: 'Focus',
      travelTime: 'Travel Time',
      distance: 'Distance',
      avgSpeed: 'Avg Speed',
      filterCountry: 'Filter country…',
      sortTotal: 'Total km',
      sortFern: 'Long-Distance',
      sortRegio: 'Regional',
      sortNah: 'Commuter',
      sortDensity: 'km / 1M pop.',
      dataDesc: 'Douglas-Peucker simplification (±300 m), parallel track merging (~450 m), filtering of industrial/yard tracks, topological gap estimation, and Int16 delta binary compression.',
      sourcesTitle: 'Sources & Licenses',
      borders: 'Borders',
      cardShare: 'NETWORK SHARE',
      cardTop: 'TOP RAIL COUNTRIES',
      cardComp: 'COMPRESSION',
      linkSources: 'Sources',
      linkImprint: 'Imprint',
      linkPrivacy: 'Privacy',
      countriesUnit: 'Countries',
      popUnit: 'M pop.',
      densityLbl: 'Density',
      totalLbl: 'Total Network',
      badgeCountry: 'COUNTRY',
      badgeTrack: 'RAILWAY LINE',
      trackLen: 'Segment Length',
      trackSpeed: 'Nominal Speed',
      trackCountry: 'Country',
      trackStation: 'Nearest Station',
      setAsStart: 'Set as Start A',
      noRailCountry: 'No mapped rail network in this country.',
      pickHintA: 'Click on the globe to place Start A.',
      pickHintB: 'Click on the globe to place Destination B.',
      errNeedBoth: 'Please select both origin and destination.',
      errNoRoute: 'No continuous rail connection found.',
      errNoTrackNear: 'No rail node found near this point.',
      corridorDirect: 'Direct Long-Distance Corridor',
      corridorMixed: 'Combined Long-Distance / Regional Corridor',
      corridorEst: 'Corridor incl. Estimated Bridge',
      corridorRegio: 'Regional & Commuter Connection',
      pipeRaw: 'Raw Data (GeoJSON)',
      pipeBin: 'Gzip Binary',
      pipeRatio: 'Compression',
      pipeAcc: 'Accuracy',
      pipeTracks: 'Tracks',
      pipeBridges: 'Estimated Gaps',
      pipeNodes: 'Routing Nodes',
      pipePts: 'Vector Points',
      typeCountry: 'Country',
      typeStation: 'Station',
      reachableHeader: 'Reachable Destinations',
      connectedCount: 'connected',
      noConnected: 'No other connected stations found.'
    }
  };

  const SPEED_BY_CLS = { 0: 185, 1: 95, 2: 55, 3: 80 };

  const STATE = {
    lang: 'de',
    meta: null,
    tracks: null,
    graph: null,
    activeView: 'globe', // 'globe' | 'route' | 'countries' | 'data'
    fromPoint: null,
    toPoint: null,
    pickMode: null, // 'A' | 'B' | null
    lastRoute: null,
    selectedCountryIso: null,
    selectedTrack: null,
    previewCache: {},
    countryLookup: {}, // iso -> country stat object
    compIds: null      // Int32Array: nodeId -> connected component ID
  };

  function t(key) {
    return (I18N[STATE.lang] && I18N[STATE.lang][key]) || I18N.de[key] || key;
  }

  function loc() { return STATE.lang === 'en' ? 'en-US' : 'de-DE'; }
  function fmtKm(n) { return Math.round(n).toLocaleString(loc()) + ' km'; }
  function fmtShortKm(n) {
    if (n >= 1000) return Math.round(n / 1000).toLocaleString(loc()) + 'k km';
    return Math.round(n) + ' km';
  }
  function fmtInt(n) { return Math.round(n).toLocaleString(loc()); }
  function countryName(c) { return STATE.lang === 'en' ? (c.name_en || c.name_de) : (c.name_de || c.name_en); }

  function catName(cls) {
    if (cls === 0) return t('catFern');
    if (cls === 1) return t('catRegio');
    if (cls === 2) return t('catNah');
    return t('catEst');
  }

  function fmtDuration(hours) {
    const totalMin = Math.round(hours * 60);
    const h = Math.floor(totalMin / 60);
    const m = totalMin % 60;
    const hUnit = STATE.lang === 'en' ? 'h' : 'Std.';
    if (h === 0) return `${m} min`;
    return `${h} ${hUnit} ${m < 10 ? '0' : ''}${m} min`;
  }

  function classifyCorridor(res) {
    const tot = Math.max(0.1, res.totalKm);
    const fernShare = res.breakdown.fern / tot;
    if (fernShare >= 0.85) return t('corridorDirect');
    if (fernShare >= 0.50) return t('corridorMixed');
    if (res.breakdown.est > 0.5) return t('corridorEst');
    return t('corridorRegio');
  }

  function setLoader(pct, msg) {
    const fill = document.getElementById('loader-progress');
    const txt = document.getElementById('loader-status');
    if (fill) fill.style.width = pct + '%';
    if (txt && msg) txt.textContent = msg;
  }

  // === Geometry helpers for Country & Line Hit-Testing ===
  function pointInRing(lon, lat, ring) {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const xi = ring[i][0], yi = ring[i][1];
      const xj = ring[j][0], yj = ring[j][1];
      if (((yi > lat) !== (yj > lat)) && (lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-12) + xi)) {
        inside = !inside;
      }
    }
    return inside;
  }

  function findCountryAt(lon, lat) {
    const polys = STATE.meta.countryPolys;
    if (!polys) return null;
    const isos = Object.keys(polys);
    for (let k = 0; k < isos.length; k++) {
      const iso = isos[k];
      const rings = polys[iso];
      for (let r = 0; r < rings.length; r++) {
        if (pointInRing(lon, lat, rings[r])) return iso;
      }
    }
    return null;
  }

  function pointSegDistKm(px, py, ax, ay, bx, by) {
    const cosLat = Math.cos(py * Math.PI / 180);
    const x0 = px * cosLat * 111.32, y0 = py * 110.574;
    const x1 = ax * cosLat * 111.32, y1 = ay * 110.574;
    const x2 = bx * cosLat * 111.32, y2 = by * 110.574;
    const dx = x2 - x1, dy = y2 - y1;
    const l2 = dx * dx + dy * dy;
    if (l2 < 1e-10) return Math.hypot(x0 - x1, y0 - y1);
    const u = Math.max(0, Math.min(1, ((x0 - x1) * dx + (y0 - y1) * dy) / l2));
    return Math.hypot(x0 - (x1 + u * dx), y0 - (y1 + u * dy));
  }

  function findTrackAt(lon, lat) {
    if (!STATE.tracks || !STATE.tracks.trackList) return null;
    const camDist = TW.getCameraDist();
    // Tighter hit threshold when zoomed in, generous when zoomed out
    const maxKm = Math.max(12, Math.min(44, (camDist - 1.1) * 28));
    const padDeg = maxKm / 70.0;

    let bestTrack = null;
    let bestD = maxKm;
    const list = STATE.tracks.trackList;

    for (let i = 0; i < list.length; i++) {
      const tr = list[i];
      const b = tr.bbox;
      if (lon < b[0] - padDeg || lon > b[2] + padDeg || lat < b[1] - padDeg || lat > b[3] + padDeg) {
        continue;
      }
      const pts = tr.pts;
      for (let j = 0; j < pts.length - 1; j++) {
        const d = pointSegDistKm(lon, lat, pts[j][0], pts[j][1], pts[j + 1][0], pts[j + 1][1]);
        if (d < bestD) {
          bestD = d;
          bestTrack = tr;
        }
      }
    }
    return bestTrack;
  }

  function findNearestStation(lon, lat, maxKm = 180) {
    let best = null;
    let bestD = maxKm;
    const stations = STATE.meta.stations;
    for (let i = 0; i < stations.length; i++) {
      const s = stations[i];
      const d = Math.hypot((s.lon - lon) * Math.cos(lat * Math.PI / 180) * 111.3, (s.lat - lat) * 110.6);
      if (d < bestD) {
        bestD = d;
        best = s;
      }
    }
    return best;
  }

  // === Boot ===
  async function boot() {
    try {
      setLoader(10, 'Initialisiere 2K-Relief-Globus…');
      const [data] = await Promise.all([
        TW.loadAllData(setLoader),
        TW.initGlobe(handleGlobeClick, syncRotateButton)
      ]);

      STATE.meta = data.meta;
      STATE.tracks = data.tracks;
      STATE.graph = data.graph;
      STATE.compIds = TW.computeConnectedComponents(data.graph);

      data.meta.countries.forEach(c => { STATE.countryLookup[c.iso] = c; });

      setLoader(95, 'Zeichne 3D-Schienenbänder & Ländergrenzen…');
      TW.addCountryBorders(data.meta.countryPolys);
      TW.addRailwayLayers(data.tracks.byClass);

      await TW.initVehicles({
        getLang: () => STATE.lang,
        onSelectCountry: (iso) => selectCountryByIso(iso),
        onHighlightCountries: (isos) => highlightMultipleCountries(isos),
        onOpenFleet: (view) => setView(view || 'fleet')
      });

      renderAllMetrics();
      bindUI();
      const initLang = window.SpheriumState ? window.SpheriumState.getLang() : 'de';
      applyLanguage(initLang);
      initSpheriumIntegration();

      setLoader(100, 'Bereit.');
      setTimeout(() => {
        document.getElementById('loader').classList.add('hidden');
      }, 220);
    } catch (err) {
      console.error(err);
      setLoader(100, 'Fehler: ' + (err && err.message ? err.message : 'Unbekannt'));
    }
  }

  function syncRotateButton(isRotating) {
    const btn = document.getElementById('toggle-rotate');
    if (btn) btn.classList.toggle('active', Boolean(isRotating));
  }

  // === Language Switch (DE / EN) ===
  function applyLanguage(lang) {
    STATE.lang = lang;
    document.documentElement.lang = lang;
    document.querySelectorAll('.lang-btn').forEach(b => b.classList.toggle('active', b.dataset.lang === lang));

    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (I18N[lang][key]) el.textContent = I18N[lang][key];
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (I18N[lang][key]) el.placeholder = I18N[lang][key];
    });

    updateDrawerTitle();
    renderAllMetrics();
    if (TW.onLanguageChangedVehicles) TW.onLanguageChangedVehicles();
    if (STATE.lastRoute) renderRouteResult(STATE.lastRoute);
    if (STATE.selectedTrack) showTrackInspector(STATE.selectedTrack);
    else if (STATE.selectedCountryIso) showCountryInspector(STATE.selectedCountryIso);
  }

  function renderAllMetrics() {
    if (!STATE.meta) return;
    const g = STATE.meta.global;
    const p = STATE.meta.pipeline;

    // Top-left subtitle
    document.getElementById('brand-kpi-sub').textContent =
      `${fmtKm(g.total_km)} · ${STATE.meta.countries.length} ${t('countriesUnit')}`;

    // Right layer pills km
    document.getElementById('km-fern').textContent = fmtShortKm(g.fern_km);
    document.getElementById('km-regio').textContent = fmtShortKm(g.regio_km);
    document.getElementById('km-nah').textContent = fmtShortKm(g.nah_km);
    document.getElementById('km-est').textContent = fmtShortKm(g.est_km);
    document.getElementById('cnt-countries').textContent = STATE.meta.countries.length;

    // Bottom Card 1: Donut Share
    const tot = Math.max(1, g.total_km);
    const pFern = (g.fern_km / tot) * 100;
    const pRegio = (g.regio_km / tot) * 100;
    const pNah = (g.nah_km / tot) * 100;
    const pEst = Math.max(0, 100 - pFern - pRegio - pNah);

    const rFern = document.getElementById('ring-fern');
    const rRegio = document.getElementById('ring-regio');
    const rNah = document.getElementById('ring-nah');
    rFern.setAttribute('stroke-dasharray', `${pFern.toFixed(1)} ${(100 - pFern).toFixed(1)}`);
    rFern.setAttribute('stroke-dashoffset', '25');
    rRegio.setAttribute('stroke-dasharray', `${pRegio.toFixed(1)} ${(100 - pRegio).toFixed(1)}`);
    rRegio.setAttribute('stroke-dashoffset', (25 - pFern).toFixed(1));
    rNah.setAttribute('stroke-dasharray', `${pNah.toFixed(1)} ${(100 - pNah).toFixed(1)}`);
    rNah.setAttribute('stroke-dashoffset', (25 - pFern - pRegio).toFixed(1));

    document.getElementById('share-grid').innerHTML = `
      <div class="share-item"><span class="share-lbl"><i class="dot dot-fern"></i>${t('catFern')}</span><span class="share-pct">${Math.round(pFern)}%</span></div>
      <div class="share-item"><span class="share-lbl"><i class="dot dot-regio"></i>${t('catRegio')}</span><span class="share-pct">${Math.round(pRegio)}%</span></div>
      <div class="share-item"><span class="share-lbl"><i class="dot dot-nah"></i>${t('catNah')}</span><span class="share-pct">${Math.round(pNah)}%</span></div>
      <div class="share-item"><span class="share-lbl"><i class="dot dot-est"></i>${t('catEst')}</span><span class="share-pct">${pEst.toFixed(1)}%</span></div>
    `;

    // Bottom Card 2: Top 10 Countries vertical bars
    const top10 = STATE.meta.countries.slice(0, 10);
    const maxKm = top10[0] ? top10[0].total_km : 1;
    document.getElementById('bar-stat-label').textContent = `${fmtInt(p.track_count)} ${t('pipeTracks')}`;
    const barsEl = document.getElementById('top-bars');
    barsEl.innerHTML = top10.map(c => {
      const hPct = Math.max(18, Math.round((c.total_km / maxKm) * 100));
      return `
        <div class="vbar-col" data-iso="${c.iso}" title="${countryName(c)}: ${fmtKm(c.total_km)}">
          <div class="vbar-pill" style="height:${hPct}%"></div>
          <span class="vbar-lbl">${c.iso}</span>
        </div>
      `;
    }).join('');
    barsEl.querySelectorAll('.vbar-col').forEach(col => {
      col.addEventListener('click', () => selectCountryByIso(col.dataset.iso));
    });

    // Bottom Card 3: Compression
    document.getElementById('sys-comp-pct').textContent = `${p.gzip_compression_ratio_pct.toFixed(1)}%`;
    const rawMB = (p.raw_geojson_bytes / (1024 * 1024)).toFixed(1);
    const gzKB = Math.round((p.rail_bin_gz_bytes + p.graph_bin_gz_bytes) / 1024);
    document.getElementById('sys-sub-line').textContent =
      `${rawMB} MB -> ${gzKB} KB · ±${p.tolerance_m} m`;

    renderCountryList();
    renderPipelineMetrics();
  }

  function renderPipelineMetrics() {
    const p = STATE.meta.pipeline;
    const rawMB = (p.raw_geojson_bytes / (1024 * 1024)).toFixed(1);
    const gzKB = Math.round((p.rail_bin_gz_bytes + p.graph_bin_gz_bytes) / 1024);
    const items = [
      { val: `${rawMB} MB`, lbl: t('pipeRaw') },
      { val: `${gzKB} KB`, lbl: t('pipeBin') },
      { val: `-${p.gzip_compression_ratio_pct}%`, lbl: t('pipeRatio') },
      { val: `±${p.tolerance_m} m`, lbl: t('pipeAcc') },
      { val: fmtInt(p.track_count), lbl: t('pipeTracks') },
      { val: fmtInt(p.estimated_bridges), lbl: t('pipeBridges') },
      { val: fmtInt(p.graph_nodes), lbl: t('pipeNodes') },
      { val: fmtInt(p.simplified_points), lbl: t('pipePts') }
    ];
    document.getElementById('pipeline-metrics').innerHTML = items.map(it => `
      <div class="pipe-stat"><strong>${it.val}</strong><span>${it.lbl}</span></div>
    `).join('');
  }

  function renderCountryList() {
    const q = (document.getElementById('country-search').value || '').trim().toLowerCase();
    const sortKey = document.getElementById('country-sort').value;

    let list = STATE.meta.countries.slice();
    if (q) {
      list = list.filter(c =>
        c.name_de.toLowerCase().includes(q) ||
        c.name_en.toLowerCase().includes(q) ||
        c.iso.toLowerCase() === q
      );
    }

    list.sort((a, b) => {
      if (sortKey === 'density') {
        const da = a.pop > 0 ? (a.total_km / (a.pop / 1e6)) : 0;
        const db = b.pop > 0 ? (b.total_km / (b.pop / 1e6)) : 0;
        return db - da;
      }
      return (b[sortKey] || 0) - (a[sortKey] || 0);
    });

    const container = document.getElementById('country-list');
    container.innerHTML = list.map((c, idx) => {
      let valTxt = fmtKm(c.total_km);
      if (sortKey === 'fern_km') valTxt = fmtKm(c.fern_km);
      else if (sortKey === 'regio_km') valTxt = fmtKm(c.regio_km);
      else if (sortKey === 'nah_km') valTxt = fmtKm(c.nah_km);
      else if (sortKey === 'density') {
        const dens = c.pop > 0 ? Math.round(c.total_km / (c.pop / 1e6)) : 0;
        valTxt = `${dens.toLocaleString(loc())} km/M`;
      }
      const active = c.iso === STATE.selectedCountryIso ? ' active' : '';
      return `
        <div class="country-row${active}" data-iso="${c.iso}">
          <div class="cr-left">
            <span class="cr-rank">${idx + 1}.</span>
            <span class="cr-name">${countryName(c)}</span>
          </div>
          <span class="cr-km">${valTxt}</span>
        </div>
      `;
    }).join('');

    container.querySelectorAll('.country-row').forEach(row => {
      row.addEventListener('click', () => selectCountryByIso(row.dataset.iso));
    });
  }

  // === Selection & Inspector (Country & Railway Line) ===
  function selectCountryByIso(iso) {
    if (!iso) return;
    STATE.selectedCountryIso = iso;
    STATE.selectedTrack = null;

    TW.setAutoRotate(false);
    TW.clearTrackHighlight();

    const rings = STATE.meta.countryPolys[iso];
    if (rings) TW.highlightCountryBorders(rings);

    const c = STATE.countryLookup[iso];
    if (c) {
      TW.focusCameraOn(c.lon, c.lat, 1.66);
      if (window.SpheriumState) {
        window.SpheriumState.saveView({
          lat: c.lat, lon: c.lon, zoom: 5.5,
          regionName: countryName(c),
          countryName: countryName(c),
          planet: 'earth'
        }, true);
      }
    } else if (rings && rings[0] && rings[0].length) {
      const p = rings[0][Math.floor(rings[0].length / 2)];
      TW.focusCameraOn(p[0], p[1], 1.72);
    }

    showCountryInspector(iso);
    renderCountryList();
  }

  function highlightMultipleCountries(isos) {
    if (!isos || !isos.length || !STATE.meta || !STATE.meta.countryPolys) return;
    TW.setAutoRotate(false);
    TW.clearTrackHighlight();
    const allRings = [];
    let focusC = null;
    isos.forEach(iso => {
      const r = STATE.meta.countryPolys[iso];
      if (r) r.forEach(ring => allRings.push(ring));
      if (!focusC && STATE.countryLookup[iso]) focusC = STATE.countryLookup[iso];
    });
    if (allRings.length) TW.highlightCountryBorders(allRings);
    if (focusC) TW.focusCameraOn(focusC.lon, focusC.lat, isos.length > 2 ? 2.05 : 1.72);
  }

  function showCountryInspector(iso) {
    const c = STATE.countryLookup[iso];
    const insp = document.getElementById('inspector');
    insp.classList.remove('hidden');

    const badgeEl = document.getElementById('insp-badge');
    badgeEl.textContent = t('badgeCountry');
    badgeEl.style.background = '';
    badgeEl.style.color = '';

    if (!c) {
      document.getElementById('insp-title').textContent = iso;
      document.getElementById('insp-sub').textContent = '—';
      document.getElementById('insp-body').innerHTML = `<p class="data-desc">${t('noRailCountry')}</p>`;
      return;
    }

    document.getElementById('insp-title').textContent = countryName(c);
    document.getElementById('insp-sub').textContent =
      `${c.continent} · ${c.pop > 0 ? (c.pop / 1e6).toFixed(1) + ' ' + t('popUnit') : '—'}`;

    const tot = Math.max(0.1, c.total_km);
    const dens = c.pop > 0 ? Math.round(c.total_km / (c.pop / 1e6)) : 0;
    const vehSnippet = TW.buildCountryVehiclesSnippet ? TW.buildCountryVehiclesSnippet(iso) : '';

    const bodyEl = document.getElementById('insp-body');
    bodyEl.innerHTML = `
      <div class="bar-track">
        <div style="width:${(c.fern_km / tot) * 100}%;background:var(--col-fern)"></div>
        <div style="width:${(c.regio_km / tot) * 100}%;background:var(--col-regio)"></div>
        <div style="width:${(c.nah_km / tot) * 100}%;background:var(--col-nah)"></div>
        <div style="width:${(c.est_km / tot) * 100}%;background:var(--col-est)"></div>
      </div>
      <div class="insp-grid">
        <div class="insp-kv"><span>${t('totalLbl')}</span><strong>${fmtKm(c.total_km)}</strong></div>
        <div class="insp-kv"><span>${t('densityLbl')}</span><strong>${dens.toLocaleString(loc())} km/M</strong></div>
        <div class="insp-kv"><span>${t('catFern')}</span><strong>${fmtKm(c.fern_km)}</strong></div>
        <div class="insp-kv"><span>${t('catRegio')}</span><strong>${fmtKm(c.regio_km)}</strong></div>
        <div class="insp-kv"><span>${t('catNah')}</span><strong>${fmtKm(c.nah_km)}</strong></div>
        <div class="insp-kv"><span>${t('catEst')}</span><strong>${fmtKm(c.est_km)}</strong></div>
      </div>
      ${vehSnippet}
    `;
    if (vehSnippet && TW.wireCountryVehiclesSnippet) {
      TW.wireCountryVehiclesSnippet(bodyEl);
    }
  }

  function showTrackInspector(track) {
    STATE.selectedTrack = track;
    STATE.selectedCountryIso = null;
    TW.clearCountryHighlight();
    TW.highlightTrack(track.pts);

    const mid = track.pts[Math.floor(track.pts.length / 2)];
    const iso = findCountryAt(mid[0], mid[1]);
    const c = iso ? STATE.countryLookup[iso] : null;
    const nearSt = findNearestStation(mid[0], mid[1], 160);
    const spd = SPEED_BY_CLS[track.cls] || 95;

    const insp = document.getElementById('inspector');
    insp.classList.remove('hidden');
    document.getElementById('insp-badge').textContent = t('badgeTrack');
    document.getElementById('insp-title').textContent = catName(track.cls);
    document.getElementById('insp-sub').textContent =
      c ? `${countryName(c)} · #${track.id}` : `#${track.id}`;

    document.getElementById('insp-body').innerHTML = `
      <div class="insp-grid">
        <div class="insp-kv"><span>${t('trackLen')}</span><strong>${fmtKm(track.lenKm)}</strong></div>
        <div class="insp-kv"><span>${t('trackSpeed')}</span><strong>${spd} km/h</strong></div>
        <div class="insp-kv"><span>${t('trackCountry')}</span><strong>${c ? countryName(c) : '—'}</strong></div>
        <div class="insp-kv"><span>${t('trackStation')}</span><strong>${nearSt ? nearSt.name : '—'}</strong></div>
      </div>
      <button id="insp-start-btn" class="primary-btn">${t('setAsStart')}</button>
    `;

    document.getElementById('insp-start-btn').addEventListener('click', () => {
      const hit = TW.findNearestGraphNode(STATE.graph, mid[0], mid[1], 120);
      if (hit.nodeId !== -1) {
        const pt = {
          name: nearSt ? nearSt.name : `${mid[1].toFixed(2)}°, ${mid[0].toFixed(2)}°`,
          lon: STATE.graph.nodeLon[hit.nodeId],
          lat: STATE.graph.nodeLat[hit.nodeId],
          node: hit.nodeId
        };
        setView('route');
        setEndpoint('A', pt);
      }
    });
  }

  function closeInspector() {
    const hadCountry = Boolean(STATE.selectedCountryIso);
    STATE.selectedCountryIso = null;
    STATE.selectedTrack = null;
    document.getElementById('inspector').classList.add('hidden');
    TW.clearCountryHighlight();
    TW.clearTrackHighlight();
    if (window.SpheriumState) {
      window.SpheriumState.saveView({ countryName: '' });
    }
    // Smoothly animate camera back out to full globe view when closing country info panel
    if (hadCountry && TW.getCameraState && TW.CAM_BOUNDS) {
      const cam = TW.getCameraState();
      TW.focusCameraOn(cam.lon, Math.max(-42, Math.min(42, cam.lat * 0.55)), TW.CAM_BOUNDS.defaultDist);
    }
    renderCountryList();
  }

  // === Globe Click Handler (Pick Mode OR Line Click OR Country Click) ===
  function handleGlobeClick(lon, lat) {
    if (STATE.pickMode) {
      const hit = TW.findNearestGraphNode(STATE.graph, lon, lat, 260);
      if (hit.nodeId === -1) {
        showRouteError(t('errNoTrackNear'));
        return;
      }
      const nLon = STATE.graph.nodeLon[hit.nodeId];
      const nLat = STATE.graph.nodeLat[hit.nodeId];
      const nearSt = findNearestStation(nLon, nLat, 60);
      const pt = {
        name: nearSt ? nearSt.name : `${nLat.toFixed(2)}°, ${nLon.toFixed(2)}°`,
        lon: nLon,
        lat: nLat,
        node: hit.nodeId
      };
      const which = STATE.pickMode;
      setEndpoint(which, pt);
      setPickMode(null);
      if (STATE.fromPoint && STATE.toPoint) computeRoute();
      return;
    }

    // 1. Try railway line click first
    const track = findTrackAt(lon, lat);
    if (track) {
      showTrackInspector(track);
      return;
    }

    // 2. Otherwise check country polygon click
    const iso = findCountryAt(lon, lat);
    if (iso) {
      selectCountryByIso(iso);
    }
  }

  // === Drawer & Views ===
  function updateDrawerTitle() {
    const el = document.getElementById('drawer-title');
    if (STATE.activeView === 'route') el.textContent = t('drawerRoute');
    else if (STATE.activeView === 'fleet') el.textContent = t('drawerFleet');
    else if (STATE.activeView === 'marks') el.textContent = t('drawerMarks');
    else if (STATE.activeView === 'countries') el.textContent = t('drawerCountries');
    else if (STATE.activeView === 'data') el.textContent = t('drawerData');
  }

  function setView(view) {
    STATE.activeView = view;
    document.querySelectorAll('.rail-btn').forEach(b => b.classList.toggle('active', b.dataset.view === view));

    const drawer = document.getElementById('drawer');
    if (view === 'globe') {
      drawer.classList.add('hidden');
      drawer.classList.remove('wide');
      return;
    }
    drawer.classList.remove('hidden');
    drawer.classList.toggle('wide', view === 'fleet' || view === 'marks');
    updateDrawerTitle();
    document.querySelectorAll('.drawer-pane').forEach(p => p.classList.toggle('active', p.id === 'pane-' + view));
    if (view === 'marks' && TW.renderMarksView) TW.renderMarksView();
  }

  // === Routing ===
  function getReachableStations(anchorPt, query) {
    const q = (query || '').trim().toLowerCase();
    const stations = STATE.meta.stations;
    const anchorComp = (anchorPt && STATE.compIds && anchorPt.node >= 0) ? STATE.compIds[anchorPt.node] : -1;

    const starts = [];
    const contains = [];
    let totalConnected = 0;

    for (let i = 0; i < stations.length; i++) {
      const s = stations[i];
      if (anchorPt && s.node === anchorPt.node) continue;
      if (anchorComp !== -1 && STATE.compIds[s.node] !== anchorComp) continue;
      totalConnected++;

      if (!q) {
        starts.push(s);
      } else {
        const n = s.name.toLowerCase();
        if (n.startsWith(q)) starts.push(s);
        else if (n.includes(q) || (s.country && s.country.toLowerCase().includes(q))) contains.push(s);
      }
    }
    return {
      items: starts.concat(contains).slice(0, 40),
      totalConnected,
      filteredByAnchor: anchorComp !== -1
    };
  }

  function searchStations(query) {
    return getReachableStations(null, query).items.slice(0, 8);
  }

  function findStationByName(name) {
    const q = (name || '').trim().toLowerCase();
    if (!q) return null;
    return STATE.meta.stations.find(s => s.name.toLowerCase() === q) ||
           STATE.meta.stations.find(s => s.name.toLowerCase().startsWith(q)) ||
           STATE.meta.stations.find(s => s.name.toLowerCase().includes(q));
  }

  function renderStationDropdown(listEl, which, query) {
    const anchor = which === 'B' ? STATE.fromPoint : STATE.toPoint;
    const { items, totalConnected, filteredByAnchor } = getReachableStations(anchor, query);

    if (!filteredByAnchor && !query.trim()) {
      listEl.classList.remove('open');
      return;
    }

    let html = '';
    if (filteredByAnchor) {
      html += `<div class="ac-header"><span>${t('reachableHeader')}</span><span>${totalConnected} ${t('connectedCount')}</span></div>`;
    }

    if (!items.length) {
      html += `<div class="ac-empty">${t('noConnected')}</div>`;
    } else {
      html += items.map((s, idx) => `
        <div class="ac-item" data-idx="${idx}">
          <strong>${s.name}</strong>
          <span class="ac-sub">${s.country}</span>
        </div>
      `).join('');
    }

    listEl.innerHTML = html;
    listEl.classList.add('open');

    listEl.querySelectorAll('.ac-item').forEach((el, idx) => {
      el.addEventListener('mousedown', (e) => {
        e.preventDefault();
        listEl.classList.remove('open');
        setEndpoint(which, items[idx], true);
      });
    });
  }

  function setupStationAutocomplete(inputId, listId, which) {
    const input = document.getElementById(inputId);
    const listEl = document.getElementById(listId);

    input.addEventListener('focus', () => {
      renderStationDropdown(listEl, which, input.value);
    });

    input.addEventListener('input', () => {
      if (which === 'A') STATE.fromPoint = null;
      else STATE.toPoint = null;
      renderStationDropdown(listEl, which, input.value);
    });

    input.addEventListener('blur', () => setTimeout(() => listEl.classList.remove('open'), 170));
  }

  function setupGlobalSearch() {
    const input = document.getElementById('global-search');
    const listEl = document.getElementById('global-ac');

    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      if (!q) { listEl.classList.remove('open'); return; }

      const items = [];
      STATE.meta.countries.forEach(c => {
        if (items.length < 3 && (c.name_de.toLowerCase().includes(q) || c.name_en.toLowerCase().includes(q))) {
          items.push({ kind: 'country', label: countryName(c), sub: t('typeCountry'), data: c });
        }
      });
      searchStations(q).slice(0, 4).forEach(s => {
        items.push({ kind: 'station', label: s.name, sub: `${t('typeStation')} · ${s.country}`, data: s });
      });
      if (TW.searchVehiclesAndMans) {
        TW.searchVehiclesAndMans(q, 5).forEach(v => items.push(v));
      }

      if (!items.length) { listEl.classList.remove('open'); return; }
      listEl.innerHTML = items.map((it, idx) => `
        <div class="ac-item" data-idx="${idx}">
          <strong>${it.label}</strong>
          <span class="ac-sub">${it.sub}</span>
        </div>
      `).join('');
      listEl.classList.add('open');

      listEl.querySelectorAll('.ac-item').forEach((el, idx) => {
        el.addEventListener('mousedown', (e) => {
          e.preventDefault();
          const chosen = items[idx];
          input.value = chosen.label;
          listEl.classList.remove('open');
          if (chosen.kind === 'country') {
            selectCountryByIso(chosen.data.iso);
          } else if (chosen.kind === 'man') {
            TW.openFleetFilteredByMan(chosen.data.name);
          } else if (chosen.kind === 'vehicle') {
            TW.openVehicleDetail(chosen.data.id);
          } else {
            TW.setAutoRotate(false);
            TW.focusCameraOn(chosen.data.lon, chosen.data.lat, 1.58);
            setView('route');
            setEndpoint('A', chosen.data);
          }
        });
      });
    });

    // Pressing Enter in search immediately focuses the top matching country/station & opens its info panel
    input.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      const q = input.value.trim().toLowerCase();
      if (!q) return;
      listEl.classList.remove('open');
      const matchedCountry = findCountryByQuery(q);
      if (matchedCountry) {
        input.value = countryName(matchedCountry);
        selectCountryByIso(matchedCountry.iso);
        return;
      }
      const st = findStationByName(q);
      if (st) {
        input.value = st.name;
        TW.setAutoRotate(false);
        TW.focusCameraOn(st.lon, st.lat, 1.58);
        setView('route');
        setEndpoint('A', st);
      }
    });

    input.addEventListener('blur', () => setTimeout(() => listEl.classList.remove('open'), 160));
  }

  function findCountryByQuery(q) {
    if (!q || !STATE.meta || !STATE.meta.countries) return null;
    const ql = q.trim().toLowerCase();
    return STATE.meta.countries.find(c =>
      (c.name_de && c.name_de.toLowerCase() === ql) ||
      (c.name_en && c.name_en.toLowerCase() === ql) ||
      (c.iso && c.iso.toLowerCase() === ql)
    ) || STATE.meta.countries.find(c =>
      (c.name_de && c.name_de.toLowerCase().startsWith(ql)) ||
      (c.name_en && c.name_en.toLowerCase().startsWith(ql))
    ) || STATE.meta.countries.find(c =>
      (c.name_de && c.name_de.toLowerCase().includes(ql)) ||
      (c.name_en && c.name_en.toLowerCase().includes(ql))
    ) || null;
  }

  function setEndpoint(which, pt, fromDropdown = false) {
    if (which === 'A') {
      STATE.fromPoint = pt;
      document.getElementById('input-from').value = pt.name;
      TW.setBeacon('A', pt.lon, pt.lat, true);

      // Clear destination B if it is not rail-connected to the new Start A
      if (STATE.toPoint && STATE.compIds && STATE.compIds[STATE.toPoint.node] !== STATE.compIds[pt.node]) {
        STATE.toPoint = null;
        document.getElementById('input-to').value = '';
        TW.setBeacon('B', 0, 0, false);
        TW.clearRouteVisual();
      }

      // Automatically open connected reachable-destinations window when Start A is chosen!
      if (!STATE.toPoint) {
        const toInput = document.getElementById('input-to');
        const toList = document.getElementById('ac-to');
        if (toInput && toList) {
          toInput.value = '';
          setTimeout(() => {
            toInput.focus();
            renderStationDropdown(toList, 'B', '');
          }, 40);
        }
      } else if (fromDropdown) {
        computeRoute();
      }
    } else {
      STATE.toPoint = pt;
      document.getElementById('input-to').value = pt.name;
      TW.setBeacon('B', pt.lon, pt.lat, true);
      if (STATE.fromPoint && fromDropdown) {
        computeRoute();
      }
    }
  }

  function setPickMode(mode) {
    STATE.pickMode = mode;
    const stage = document.getElementById('stage');
    const hint = document.getElementById('pick-hint');
    document.getElementById('pick-from-btn').classList.toggle('active', mode === 'A');
    document.getElementById('pick-to-btn').classList.toggle('active', mode === 'B');

    if (mode) {
      stage.classList.add('picking');
      hint.textContent = mode === 'A' ? t('pickHintA') : t('pickHintB');
      hint.classList.remove('hidden');
    } else {
      stage.classList.remove('picking');
      hint.classList.add('hidden');
    }
  }

  function showRouteError(msg) {
    const el = document.getElementById('route-error');
    el.textContent = msg;
    el.classList.remove('hidden');
    document.getElementById('route-result').classList.add('hidden');
  }

  function renderRouteResult(res) {
    document.getElementById('route-result').classList.remove('hidden');
    document.getElementById('res-title').textContent = `${STATE.fromPoint.name} — ${STATE.toPoint.name}`;
    document.getElementById('res-corridor').textContent = classifyCorridor(res);
    document.getElementById('res-time').textContent = fmtDuration(res.totalHours);
    document.getElementById('res-dist').textContent = fmtKm(res.totalKm);
    const avgSpd = res.totalHours > 0 ? Math.round(res.totalKm / res.totalHours) : 0;
    document.getElementById('res-speed').textContent = `${avgSpd} km/h`;

    const tot = Math.max(0.1, res.totalKm);
    const b = res.breakdown;
    document.getElementById('res-bar').innerHTML = `
      <div style="width:${(b.fern / tot) * 100}%;background:var(--col-fern)"></div>
      <div style="width:${(b.regio / tot) * 100}%;background:var(--col-regio)"></div>
      <div style="width:${(b.nah / tot) * 100}%;background:var(--col-nah)"></div>
      <div style="width:${(b.est / tot) * 100}%;background:var(--col-est)"></div>
    `;

    const parts = [];
    if (b.fern > 0.5) parts.push(`<span><i class="dot dot-fern"></i>${t('catFern')} ${fmtKm(b.fern)}</span>`);
    if (b.regio > 0.5) parts.push(`<span><i class="dot dot-regio"></i>${t('catRegio')} ${fmtKm(b.regio)}</span>`);
    if (b.nah > 0.5) parts.push(`<span><i class="dot dot-nah"></i>${t('catNah')} ${fmtKm(b.nah)}</span>`);
    if (b.est > 0.5) parts.push(`<span><i class="dot dot-est"></i>${t('catEst')} ${fmtKm(b.est)}</span>`);
    document.getElementById('res-breakdown').innerHTML = parts.join('');
    document.getElementById('toggle-train-btn').textContent = TW.isRoutePaused() ? t('resume') : t('pause');
  }

  function computeRoute() {
    document.getElementById('route-error').classList.add('hidden');
    if (!STATE.fromPoint) {
      const s = findStationByName(document.getElementById('input-from').value);
      if (s) setEndpoint('A', s);
    }
    if (!STATE.toPoint) {
      const s = findStationByName(document.getElementById('input-to').value);
      if (s) setEndpoint('B', s);
    }
    if (!STATE.fromPoint || !STATE.toPoint) {
      showRouteError(t('errNeedBoth'));
      return;
    }

    const res = TW.findFastestRoute(STATE.graph, STATE.fromPoint.node, STATE.toPoint.node);
    if (!res) {
      TW.clearRouteVisual();
      showRouteError(t('errNoRoute'));
      return;
    }

    STATE.lastRoute = res;
    TW.showRouteVisual(res.pathLonLat);
    renderRouteResult(res);
  }

  function clearRoute() {
    STATE.fromPoint = null;
    STATE.toPoint = null;
    STATE.lastRoute = null;
    document.getElementById('input-from').value = '';
    document.getElementById('input-to').value = '';
    document.getElementById('route-result').classList.add('hidden');
    document.getElementById('route-error').classList.add('hidden');
    TW.clearPreviewVisual();
    TW.clearRouteVisual();
    TW.setBeacon('A', 0, 0, false);
    TW.setBeacon('B', 0, 0, false);
  }

  function previewPreset(fromName, toName) {
    const key = `${fromName}->${toName}`;
    let path = STATE.previewCache[key];
    if (!path) {
      const a = findStationByName(fromName);
      const b = findStationByName(toName);
      if (!a || !b) return;
      const res = TW.findFastestRoute(STATE.graph, a.node, b.node);
      if (!res) return;
      path = res.pathLonLat;
      STATE.previewCache[key] = path;
    }
    TW.showPreviewVisual(path);
  }

  // === Bind UI Events ===
  function bindUI() {
    // Language switch
    document.querySelectorAll('.lang-btn').forEach(btn => {
      btn.addEventListener('click', () => applyLanguage(btn.dataset.lang));
    });

    // Left rail navigation
    document.querySelectorAll('.rail-btn').forEach(btn => {
      btn.addEventListener('click', () => setView(btn.dataset.view));
    });
    document.getElementById('drawer-close').addEventListener('click', () => setView('globe'));
    document.getElementById('open-route-btn').addEventListener('click', () => setView('route'));
    const topMarksBtn = document.getElementById('top-marks-btn');
    if (topMarksBtn) topMarksBtn.addEventListener('click', () => setView('marks'));

    // Inspector close
    document.getElementById('insp-close').addEventListener('click', closeInspector);

    // Search & Autocomplete
    setupGlobalSearch();
    setupStationAutocomplete('input-from', 'ac-from', 'A');
    setupStationAutocomplete('input-to', 'ac-to', 'B');

    // Top filter pills
    document.querySelectorAll('.filter-pill[data-filter]').forEach(pill => {
      pill.addEventListener('click', () => {
        const f = pill.dataset.filter;
        document.querySelectorAll('.filter-pill[data-filter]').forEach(p => p.classList.toggle('active', p === pill));
        for (let cls = 0; cls < 4; cls++) {
          const show = (f === 'all') || (String(cls) === f);
          TW.setLayerVisible(cls, show);
          const chip = document.querySelector(`.layer-chip[data-layer="${cls}"]`);
          if (chip) chip.classList.toggle('active', show);
        }
      });
    });

    // Examples dropdown
    const exToggle = document.getElementById('examples-toggle');
    const exMenu = document.getElementById('examples-menu');
    exToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      exMenu.classList.toggle('hidden');
    });
    document.addEventListener('click', () => exMenu.classList.add('hidden'));

    document.querySelectorAll('.preset-item').forEach(item => {
      item.addEventListener('mouseenter', () => {
        if (!STATE.lastRoute) previewPreset(item.dataset.from, item.dataset.to);
      });
      item.addEventListener('mouseleave', () => TW.clearPreviewVisual());
      item.addEventListener('click', () => {
        exMenu.classList.add('hidden');
        TW.clearPreviewVisual();
        const a = findStationByName(item.dataset.from);
        const b = findStationByName(item.dataset.to);
        if (a && b) {
          setView('route');
          setEndpoint('A', a);
          setEndpoint('B', b);
          computeRoute();
        }
      });
    });

    // Right layer chips
    document.querySelectorAll('.layer-chip[data-layer]').forEach(chip => {
      chip.addEventListener('click', () => {
        const active = chip.classList.toggle('active');
        TW.setLayerVisible(Number(chip.dataset.layer), active);
      });
    });
    document.getElementById('toggle-borders').addEventListener('click', (e) => {
      const active = e.currentTarget.classList.toggle('active');
      TW.setBordersVisible(active);
    });

    // Route controls
    document.getElementById('pick-from-btn').addEventListener('click', () => setPickMode(STATE.pickMode === 'A' ? null : 'A'));
    document.getElementById('pick-to-btn').addEventListener('click', () => setPickMode(STATE.pickMode === 'B' ? null : 'B'));
    document.getElementById('swap-btn').addEventListener('click', () => {
      const tmp = STATE.fromPoint;
      STATE.fromPoint = STATE.toPoint;
      STATE.toPoint = tmp;
      document.getElementById('input-from').value = STATE.fromPoint ? STATE.fromPoint.name : '';
      document.getElementById('input-to').value = STATE.toPoint ? STATE.toPoint.name : '';
      if (STATE.fromPoint && STATE.toPoint) computeRoute();
    });
    document.getElementById('calc-route-btn').addEventListener('click', computeRoute);
    document.getElementById('clear-route-btn').addEventListener('click', clearRoute);
    document.getElementById('toggle-train-btn').addEventListener('click', () => {
      TW.setRoutePaused(!TW.isRoutePaused());
      document.getElementById('toggle-train-btn').textContent = TW.isRoutePaused() ? t('resume') : t('pause');
    });
    document.getElementById('focus-route-btn').addEventListener('click', () => {
      if (STATE.lastRoute) TW.showRouteVisual(STATE.lastRoute.pathLonLat);
    });

    // Country search & sort
    document.getElementById('country-search').addEventListener('input', renderCountryList);
    document.getElementById('country-sort').addEventListener('change', renderCountryList);

    // Top-right rotation & reset + zoom
    document.getElementById('toggle-rotate').addEventListener('click', () => {
      TW.setAutoRotate(!TW.isAutoRotating());
    });
    document.getElementById('reset-cam').addEventListener('click', () => {
      closeInspector();
      clearRoute();
      TW.focusCameraOn(11.0, 47.0, 2.38);
      TW.setAutoRotate(true);
    });
    document.getElementById('zoom-in').addEventListener('click', () => TW.zoomCameraBy(-0.28));
    document.getElementById('zoom-out').addEventListener('click', () => TW.zoomCameraBy(0.28));
  }

  function sendTrainWorldToRelief() {
    if (!window.SpheriumBridge || !window.SpheriumState) return;
    const cam = TW.getCameraState ? TW.getCameraState() : { lat: 47, lon: 11, zoom: 4.5 };
    const spanKm = window.SpheriumState.zoomToSpanKm(cam.zoom);
    const cosLat = Math.max(0.2, Math.cos(cam.lat * Math.PI / 180));
    const dLat = (spanKm / 1.5) / 111.32;
    const dLon = spanKm / (111.32 * cosLat);
    const north = Math.min(84, cam.lat + dLat * 0.5);
    const south = Math.max(-84, cam.lat - dLat * 0.5);
    const west = cam.lon - dLon * 0.5;
    const east = cam.lon + dLon * 0.5;

    const vectors = [];
    const list = (STATE.tracks && STATE.tracks.trackList) ? STATE.tracks.trackList : [];
    for (let i = 0; i < list.length; i++) {
      const tr = list[i];
      const bb = tr.bbox;
      if (!bb) continue;
      if (bb[2] < west || bb[0] > east || bb[3] < south || bb[1] > north) continue;
      // Clip/keep points within slightly padded viewport
      const pts = [];
      for (let k = 0; k < tr.pts.length; k++) {
        const pt = tr.pts[k];
        if (pt[0] >= west - dLon * 0.15 && pt[0] <= east + dLon * 0.15 && pt[1] >= south - dLat * 0.15 && pt[1] <= north + dLat * 0.15) {
          pts.push([pt[0], pt[1]]);
        }
      }
      if (pts.length >= 2) {
        vectors.push({ cls: tr.cls, weight: tr.cls === 0 ? 1.2 : 0.85, pts });
      }
      if (vectors.length >= 600) break;
    }

    // Include active A-B route with highest priority weight if present
    if (STATE.lastRoute && STATE.lastRoute.pathLonLat && STATE.lastRoute.pathLonLat.length >= 2) {
      vectors.unshift({ cls: 0, weight: 1.5, pts: STATE.lastRoute.pathLonLat });
    }

    const activeCountryObj = STATE.selectedCountryIso ? STATE.countryLookup[STATE.selectedCountryIso] : null;
    const activeCountry = activeCountryObj ? countryName(activeCountryObj) : '';
    const activeCountryRings = (STATE.selectedCountryIso && STATE.meta && STATE.meta.countryPolys)
      ? STATE.meta.countryPolys[STATE.selectedCountryIso]
      : null;
    const regionName = activeCountry || window.SpheriumState.getCurrentView().regionName || window.SpheriumState.formatCoords(cam.lat, cam.lon);

    window.SpheriumBridge.sendToRelief({
      origin: 'rail',
      moduleTitle: 'Rail',
      accentColor: '#C84B31',
      regionName,
      countryName: activeCountry,
      countryIso: STATE.selectedCountryIso || '',
      countryRings: activeCountryRings,
      lat: cam.lat,
      lon: cam.lon,
      zoom: cam.zoom,
      spanKm,
      planet: 'earth',
      reliefMode: 'vectors',
      vectors,
      meta: {
        trackCount: vectors.length,
        hasActiveRoute: Boolean(STATE.lastRoute)
      }
    });
  }

  function initSpheriumIntegration() {
    if (!window.SpheriumShell || !window.SpheriumState) return;
    const totalKm = STATE.meta && STATE.meta.global ? fmtShortKm(STATE.meta.global.total_km) : '1.3M km';
    const railShell = window.SpheriumShell.mount({
      module: 'rail',
      title: 'RAIL',
      metricLabel: STATE.lang === 'en' ? 'RAIL NETWORK' : 'SCHIENENNETZ',
      initialMetric: totalKm,
      searchPlaceholder: { de: 'Land, Bahnhof oder Zug suchen…', en: 'Search country, station or train…' },
      customSearch: (q) => {
        const ql = q.trim().toLowerCase();
        if (!ql || !STATE.meta) return [];
        const out = [];
        STATE.meta.countries.forEach((c) => {
          if (out.length < 4 && (c.name_de.toLowerCase().includes(ql) || c.name_en.toLowerCase().includes(ql))) {
            out.push({
              name: countryName(c),
              sub: t('typeCountry'),
              lat: c.lat, lon: c.lon,
              isCountry: true,
              countryName: countryName(c),
              onSelect: () => selectCountryByIso(c.iso)
            });
          }
        });
        searchStations(ql).slice(0, 3).forEach((s) => {
          out.push({
            name: s.name,
            sub: `${t('typeStation')} · ${s.country}`,
            lat: s.lat, lon: s.lon,
            onSelect: () => {
              TW.setAutoRotate(false);
              TW.focusCameraOn(s.lon, s.lat, 1.58);
              setView('route');
              setEndpoint('A', s);
            }
          });
        });
        if (TW.searchVehiclesAndMans) {
          TW.searchVehiclesAndMans(ql, 3).forEach((v) => {
            out.push({
              name: v.label,
              sub: v.sub,
              onSelect: () => {
                if (v.kind === 'man') TW.openFleetFilteredByMan(v.data.name);
                else if (v.kind === 'vehicle') TW.openVehicleDetail(v.data.id);
              }
            });
          });
        }
        return out;
      },
      onSendToRelief: sendTrainWorldToRelief
    });

    // If opened with a country parameter from Landingpage or another module, focus it cleanly
    const initV = window.SpheriumState.getInitialView({ module: 'rail' });
    if (initV && initV.countryName) {
      const c = findCountryByQuery(initV.countryName);
      if (c) setTimeout(() => selectCountryByIso(c.iso), 260);
    }

    window.addEventListener('spherium:flyto', (e) => {
      if (!e.detail) return;
      TW.setAutoRotate(false);
      // Try matching a country by query/regionName or coordinates -> highlight, dim rest of globe & open Info menu
      const byQuery = findCountryByQuery(e.detail.query || e.detail.regionName || '');
      if (byQuery && e.detail.autoOpenInfo !== false) {
        selectCountryByIso(byQuery.iso);
        return;
      }
      const isoAtPt = findCountryAt(e.detail.lon, e.detail.lat);
      if (isoAtPt && e.detail.autoOpenInfo) {
        selectCountryByIso(isoAtPt);
        return;
      }
      const b = TW.CAM_BOUNDS || { minDist: 1.22, maxDist: 5.2, defaultDist: 3.82 };
      const dist = window.SpheriumState.zoomToDistance(e.detail.zoom || 5.0, b.minDist, b.maxDist, b.defaultDist);
      TW.focusCameraOn(e.detail.lon, e.detail.lat, dist);
    });

    window.addEventListener('spherium:search-enter', (e) => {
      if (!e.detail || !e.detail.query) return;
      const byQuery = findCountryByQuery(e.detail.query);
      if (byQuery) selectCountryByIso(byQuery.iso);
    });

    window.addEventListener('spherium:zoom', (e) => {
      if (!e.detail) return;
      TW.setAutoRotate(false);
      TW.zoomCameraBy(e.detail.delta > 0 ? -0.35 : 0.35);
    });

    window.addEventListener('spherium:langchange', (e) => {
      if (e.detail && e.detail.lang && e.detail.lang !== STATE.lang) {
        applyLanguage(e.detail.lang);
        if (railShell) railShell.setMetric(totalKm, e.detail.lang === 'en' ? 'RAIL NETWORK' : 'SCHIENENNETZ');
      }
    });
    if (window.SpheriumCore && typeof window.SpheriumCore.signalReady === 'function') {
      requestAnimationFrame(() => requestAnimationFrame(() => window.SpheriumCore.signalReady({ module: 'rail' })));
    }
  }

  window.addEventListener('DOMContentLoaded', boot);
})(window.TrainWorld);
