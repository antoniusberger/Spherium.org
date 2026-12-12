export type PollutantId = 'plastic' | 'ghost_nets' | 'chem_oil' | 'barrels';

export interface BilingualText {
  de: string;
  en: string;
}

export interface PollutantLayer {
  id: PollutantId;
  label: BilingualText;
  shortLabel: BilingualText;
  color: string;
  annualEstimate: BilingualText;
  annualSourceIds: string[];
  persistence: BilingualText;
  persistenceSourceIds: string[];
  depthRange: BilingualText;
  primarySource: BilingualText;
  summary: BilingualText;
  summarySourceIds: string[];
  modelImage: string;
  riskTag: BilingualText;
}

export interface HotspotZone {
  id: string;
  code: string;
  name: BilingualText;
  region: BilingualText;
  lon: number;
  lat: number;
  radiusDeg: number;
  dominantPollutant: PollutantId;
  modelImage: string;
  summary: BilingualText;
  facts: {
    label: BilingualText;
    value: BilingualText;
    sourceIds: string[];
  }[];
  findings: {
    text: BilingualText;
    sourceIds: string[];
  }[];
  measure: {
    title: BilingualText;
    description: BilingualText;
    sourceIds: string[];
  };
}

export const POLLUTANT_LAYERS: PollutantLayer[] = [
  {
    id: 'plastic',
    label: { de: 'Plastik', en: 'Plastics' },
    shortLabel: { de: 'Plastik', en: 'Plastics' },
    color: '#34BFA6',
    annualEstimate: { de: '≈ 11 Mio. t / Jahr (2016)', en: '≈ 11 Mt / year (2016)' },
    annualSourceIds: ['pew2020'],
    persistence: {
      de: 'Jahrzehnte bis Jahrhunderte – stark material- & umgebungsabhängig',
      en: 'Decades to centuries — strongly polymer- & environment-dependent',
    },
    persistenceSourceIds: ['chamas2020'],
    depthRange: { de: '0 – 10.900 m', en: '0 – 10,900 m' },
    primarySource: {
      de: 'Flussmündungen, Verpackungen, Abrieb',
      en: 'River outflows, packaging, abrasion',
    },
    summary: {
      de: 'Makro- und Mikroplastik sammelt sich in den fünf großen subtropischen Müllwirbeln sowie in Tiefsee-Sedimenten. Durch UV-Strahlung und Wellenschlag zerfällt es in immer kleinere Fragmente.',
      en: 'Macro- and microplastics accumulate in the five subtropical gyres and deep-sea sediments. UV light and wave action fragment polymers into ever smaller particles.',
    },
    summarySourceIds: ['vansebille2015', 'eriksen2023', 'meijer2021'],
    modelImage: './assets/models/PlasticWasteCluster.usdz.png',
    riskTag: { de: 'Globale Ausbreitung', en: 'Global dispersal' },
  },
  {
    id: 'ghost_nets',
    label: { de: 'Geisternetze', en: 'Ghost Nets' },
    shortLabel: { de: 'Geisternetze', en: 'Ghost Nets' },
    color: '#E86A58',
    annualEstimate: { de: '≈ 640.000 t / Jahr', en: '≈ 640,000 t / year' },
    annualSourceIds: ['macfadyen2009'],
    persistence: {
      de: 'Synthetische Fasern extrem langlebig; jährliche Verlustraten: 5,7 % Netze / 8,6 % Fallen / 29 % Leinen',
      en: 'Synthetic gear highly persistent; annual loss rates: 5.7% nets / 8.6% traps / 29% lines',
    },
    persistenceSourceIds: ['richardson2019'],
    depthRange: { de: '0 – Schelf & Tiefsee', en: '0 – Shelf & Deep Sea' },
    primarySource: {
      de: 'Verlorene & aufgegebene Fischereigeräte (ALDFG)',
      en: 'Abandoned, lost or discarded fishing gear (ALDFG)',
    },
    summary: {
      de: 'Verlorene oder gekappte Netze, Reusen und Langleinen fangen jahrzehntelang weiter („Ghost Fishing“). Im Nordpazifik-Wirbel machen Fischereinetze rund 46 % der schwimmenden Plastikmasse aus.',
      en: 'Lost or discarded nets, traps, and lines continue catching marine life for decades. In the North Pacific Garbage Patch, fishing nets account for roughly 46% of floating plastic mass.',
    },
    summarySourceIds: ['macfadyen2009', 'richardson2019', 'lebreton2018'],
    modelImage: './assets/models/OceanDriftNet.usdz.png',
    riskTag: { de: 'Verhedderungsgefahr', en: 'Entanglement risk' },
  },
  {
    id: 'chem_oil',
    label: { de: 'Chemie & Öl', en: 'Chem & Oil' },
    shortLabel: { de: 'Chemie & Öl', en: 'Chem & Oil' },
    color: '#E6AD47',
    annualEstimate: { de: '≈ 1,3 Mio. t Öl / Jahr', en: '≈ 1.3 Mt oil / year' },
    annualSourceIds: ['nrc2003'],
    persistence: {
      de: 'Chronische Nährstoff- & Sauerstoffdefizite; > 400 Todeszonen (~245.000 km²)',
      en: 'Chronic nutrient & oxygen deficits; > 400 dead zones (~245,000 km²)',
    },
    persistenceSourceIds: ['diaz2008'],
    depthRange: { de: 'Küstenschelf & Sauerstoffminima', en: 'Coastal shelf & oxygen minima' },
    primarySource: {
      de: 'Düngemittel, Abwässer, Schifffahrt, Ölförderung',
      en: 'Fertilizers, wastewater, shipping, oil extraction',
    },
    summary: {
      de: 'Nährstoffeinträge aus Landwirtschaft und Abwässern lösen Algenblüten und sauerstoffarme Todeszonen aus; seit 1960 hat der offene Ozean rund 2 % seines Sauerstoffs verloren. Chronische Öleinträge belasten Küsten und Seewege.',
      en: 'Nutrient runoff drives algal blooms and hypoxic dead zones; the open ocean has lost ~2% of its oxygen since 1960. Chronic oil inputs burden coastal habitats and shipping lanes.',
    },
    summarySourceIds: ['diaz2008', 'breitburg2018', 'nrc2003'],
    modelImage: './assets/models/OilTanker.usdz.png',
    riskTag: { de: 'Hypoxie & Toxizität', en: 'Hypoxia & toxicity' },
  },
  {
    id: 'barrels',
    label: { de: 'Fässer & Altlasten', en: 'Barrels & Legacy' },
    shortLabel: { de: 'Fässer & Altlasten', en: 'Barrels & Legacy' },
    color: '#F2ECE1',
    annualEstimate: {
      de: '≈ 1,6 Mio. t Munition (dt. Gewässer)',
      en: '≈ 1.6 Mt munitions (German waters)',
    },
    annualSourceIds: ['boettcher2011'],
    persistence: {
      de: 'Korrodierende Metallgebinde & Kampfstoffe am Meeresboden; ~85 PBq radioaktive Abfälle (1946–1993)',
      en: 'Corroding drums & chemical munitions on seabed; ~85 PBq radioactive waste dumped (1946–1993)',
    },
    persistenceSourceIds: ['helcom2013', 'iaea1999'],
    depthRange: { de: '20 – 4.500 m (Meeresboden)', en: '20 – 4,500 m (Seabed)' },
    primarySource: {
      de: 'Historische Verklappung (1945–1982 / 1993)',
      en: 'Historical ocean dumping (1945–1982 / 1993)',
    },
    summary: {
      de: 'Nach dem Zweiten Weltkrieg und während des Kalten Krieges wurden Munition, chemische Kampfstoffe, DDT-Fässer (etwa im San-Pedro-Becken) und schwachradioaktive Abfälle gezielt im Meer versenkt.',
      en: 'Following WWII and during the Cold War, munitions, chemical warfare agents, DDT drums (such as in the San Pedro Basin), and radioactive wastes were dumped at sea.',
    },
    summarySourceIds: ['boettcher2011', 'helcom2013', 'iaea1999', 'kivenson2019'],
    modelImage: './assets/models/ToxicWasteBarrels.usdz.png',
    riskTag: { de: 'Meeresboden-Altlast', en: 'Seabed legacy site' },
  },
];

export const HOTSPOT_ZONES: HotspotZone[] = [
  {
    id: 'north-pacific',
    code: 'NP-01',
    name: { de: 'Nordpazifik-Wirbel', en: 'North Pacific Gyre' },
    region: { de: 'Great Pacific Garbage Patch', en: 'Great Pacific Garbage Patch' },
    lon: -145,
    lat: 32,
    radiusDeg: 14,
    dominantPollutant: 'plastic',
    modelImage: './assets/models/GarbagePatch.usdz.png',
    summary: {
      de: 'Die größte subtropische Konvergenzzone für schwimmenden Kunststoff zwischen Hawaii und Kalifornien.',
      en: 'The largest subtropical convergence zone for floating plastics between Hawaii and California.',
    },
    facts: [
      {
        label: { de: 'Schwimmende Masse', en: 'Floating plastic mass' },
        value: { de: '≈ 79.000 t (45.000–129.000 t)', en: '≈ 79,000 t (45,000–129,000 t)' },
        sourceIds: ['lebreton2018'],
      },
      {
        label: { de: 'Ausdehnung', en: 'Surface area' },
        value: { de: '1,6 Mio. km²', en: '1.6M km²' },
        sourceIds: ['lebreton2018'],
      },
      {
        label: { de: 'Netze & Leinen', en: 'Nets & ropes' },
        value: { de: '46 % der Masse', en: '46% of total mass' },
        sourceIds: ['lebreton2018'],
      },
      {
        label: { de: 'Nordpazifik gesamt', en: 'North Pacific total' },
        value: { de: '96.400 t', en: '96,400 t' },
        sourceIds: ['eriksen2014'],
      },
    ],
    findings: [
      {
        text: {
          de: 'Mikroplastik stellt nur 8 % der Gesamtmasse, aber rund 94 % der geschätzten 1,8 Billionen Einzelteile.',
          en: 'Microplastics account for only 8% of mass, yet ~94% of the estimated 1.8 trillion floating pieces.',
        },
        sourceIds: ['lebreton2018'],
      },
      {
        text: {
          de: 'Langzeitdaten zeigen, dass die Kunststoffkonzentration im GPGP schneller steigt als in umliegenden Gewässern.',
          en: 'Long-term surveys show plastic concentration in the GPGP is increasing exponentially.',
        },
        sourceIds: ['lebreton2018'],
      },
    ],
    measure: {
      title: {
        de: 'Hochsee-Bergung & landseitige Vermeidung',
        en: 'Offshore recovery & upstream prevention',
      },
      description: {
        de: 'Kombination aus Fanggeräte-Kennzeichnung gegen neue Geisternetze und systemischer Plastikreduktion an Land.',
        en: 'Combining gear-marking schemes to curb new ghost nets with upstream land-based plastic reduction.',
      },
      sourceIds: ['pew2020', 'fao2019gear'],
    },
  },
  {
    id: 'mediterranean',
    code: 'MED-02',
    name: { de: 'Mittelmeer-Becken', en: 'Mediterranean Basin' },
    region: { de: 'Halbgeschlossenes Binnenmeer', en: 'Semi-enclosed Sea' },
    lon: 18,
    lat: 36.5,
    radiusDeg: 8,
    dominantPollutant: 'plastic',
    modelImage: './assets/models/OceanDriftNet.usdz.png',
    summary: {
      de: 'Dicht besiedelte Küsten, intensiver Tourismus und Schiffsverkehr machen das Mittelmeer zu einem der am stärksten belasteten Meeresbecken.',
      en: 'Densely populated coastlines, intense tourism, and maritime traffic make the Mediterranean one of the most heavily burdened basins.',
    },
    facts: [
      {
        label: { de: 'Jährlicher Eintrag', en: 'Annual plastic inflow' },
        value: { de: '≈ 229.000 t / Jahr', en: '≈ 229,000 t / year' },
        sourceIds: ['iucn2020'],
      },
      {
        label: { de: 'Schwimmende Masse', en: 'Floating plastic mass' },
        value: { de: '23.150 t', en: '23,150 t' },
        sourceIds: ['eriksen2014'],
      },
    ],
    findings: [
      {
        text: {
          de: 'Als halbgeschlossenes Becken mit sehr langsamem Wasseraustausch reichert sich eingetragenes Plastik dauerhaft im Mittelmeer an.',
          en: 'As a semi-enclosed basin with slow water exchange, incoming plastic accumulates persistently inside the Mediterranean.',
        },
        sourceIds: ['iucn2020'],
      },
    ],
    measure: {
      title: {
        de: 'Kommunale Abfall-Infrastruktur & Hafen-Rücknahme',
        en: 'Municipal waste capture & port reception',
      },
      description: {
        de: 'Schließung von Abfall-Lücken an Küstenstädten und verbindliche Netzsammelstellen in Fischereihäfen.',
        en: 'Closing municipal waste leakage along coastal cities and providing port collection for fishing gear.',
      },
      sourceIds: ['iucn2020', 'pew2020'],
    },
  },
  {
    id: 'north-atlantic',
    code: 'NA-03',
    name: { de: 'Nordatlantik-Wirbel', en: 'North Atlantic Gyre' },
    region: { de: 'Sargassosee-Konvergenz', en: 'Sargasso Convergence' },
    lon: -55,
    lat: 30,
    radiusDeg: 12,
    dominantPollutant: 'plastic',
    modelImage: './assets/models/PlasticWasteCluster.usdz.png',
    summary: {
      de: 'Subtropisches Konvergenzgebiet im westlichen Nordatlantik mit jahrzehntelangen Langzeit-Messreihen.',
      en: 'Subtropical convergence zone in the western North Atlantic backed by multi-decade net-tow records.',
    },
    facts: [
      {
        label: { de: 'Schwimmende Masse', en: 'Floating plastic mass' },
        value: { de: '56.470 t', en: '56,470 t' },
        sourceIds: ['eriksen2014'],
      },
      {
        label: { de: 'Spitzendichten', en: 'Peak concentrations' },
        value: { de: '> 200.000 Teile / km²', en: '> 200,000 pieces / km²' },
        sourceIds: ['law2010'],
      },
    ],
    findings: [
      {
        text: {
          de: 'Eine 22-jährige Messreihe aus 6.136 Planktonnetz-Schleppproben dokumentiert die stabile Konvergenzzone um 30° N.',
          en: 'A 22-year time series of 6,136 surface net tows maps the persistent accumulation band centered around 30° N.',
        },
        sourceIds: ['law2010'],
      },
    ],
    measure: {
      title: {
        de: 'Eintragsreduktion & Verpackungskreisläufe',
        en: 'Upstream reduction & circular packaging',
      },
      description: {
        de: 'Reduktion von Einweg-Polymeren und Mikrofasern entlang der nordatlantischen Küsten- und Fluss-Einzugsgebiete.',
        en: 'Cutting single-use polymers and microfiber shedding across North Atlantic watersheds.',
      },
      sourceIds: ['pew2020'],
    },
  },
  {
    id: 'north-baltic',
    code: 'NB-04',
    name: { de: 'Nord- & Ostsee', en: 'North & Baltic Seas' },
    region: { de: 'Munitionsaltlasten & Eutrophierung', en: 'Legacy Munitions & Hypoxia' },
    lon: 12,
    lat: 56.5,
    radiusDeg: 6,
    dominantPollutant: 'barrels',
    modelImage: './assets/models/ToxicWasteBarrels.usdz.png',
    summary: {
      de: 'Flache Randmeere mit großen Mengen versenkter Weltkriegsmunition und starker Nährstoff- bzw. Sauerstoffbelastung.',
      en: 'Shallow shelf seas holding large quantities of dumped post-war munitions alongside severe nutrient-driven hypoxia.',
    },
    facts: [
      {
        label: { de: 'Munition (dt. Gewässer)', en: 'Munitions (German waters)' },
        value: { de: '≈ 1,6 Mio. t', en: '≈ 1.6 Mt' },
        sourceIds: ['boettcher2011'],
      },
      {
        label: { de: 'Chem. Kampfmittel (Ostsee)', en: 'Chemical munitions (Baltic)' },
        value: { de: '≈ 40.000 t', en: '≈ 40,000 t' },
        sourceIds: ['helcom2013'],
      },
    ],
    findings: [
      {
        text: {
          de: 'Die Ostsee zählt weltweit zu den größten vom Menschen mitverursachten sauerstoffarmen Meeresgebieten.',
          en: 'The Baltic Sea ranks among the largest human-driven hypoxic marine dead zones worldwide.',
        },
        sourceIds: ['diaz2008'],
      },
    ],
    measure: {
      title: {
        de: 'Sofortprogramm Munitionsbergung & Nährstoff-Reduktion',
        en: 'Munitions salvage program & nutrient reduction',
      },
      description: {
        de: 'Pilotbergung und sichere Entsorgung korrodierender Munition durch spezialisierte Plattformen sowie Minderung landwirtschaftlicher Nährstoffeinträge.',
        en: 'Pilot salvage and neutralization of corroding munitions alongside sharp cuts in agricultural nutrient runoff.',
      },
      sourceIds: ['bmuv2023', 'diaz2008'],
    },
  },
  {
    id: 'indian-ocean',
    code: 'IO-05',
    name: { de: 'Golf von Bengalen & Nordindik', en: 'Bay of Bengal & N. Indian Ocean' },
    region: { de: 'Monsun-Ausstrom & Sauerstoffminima', en: 'Monsoon Outflow & Hypoxia' },
    lon: 88,
    lat: 14,
    radiusDeg: 8,
    dominantPollutant: 'chem_oil',
    modelImage: './assets/models/OilTanker.usdz.png',
    summary: {
      de: 'Starke Fluss-Einträge während des Monsuns treffen auf ausgedehnte Sauerstoffminimumzonen und intensive Schifffahrtsrouten.',
      en: 'Heavy monsoon river outflows intersect expansive oxygen minimum zones and major global shipping corridors.',
    },
    facts: [
      {
        label: { de: 'Indik schwimmend (gesamt)', en: 'Indian Ocean floating' },
        value: { de: '59.130 t', en: '59,130 t' },
        sourceIds: ['eriksen2014'],
      },
    ],
    findings: [
      {
        text: {
          de: 'Süd- und Südostasien stellen einen Großteil der weltweiten flussbasierten Plastik-Emissionen ins Meer.',
          en: 'South and Southeast Asia account for a major share of global riverine plastic emissions to the ocean.',
        },
        sourceIds: ['meijer2021'],
      },
      {
        text: {
          de: 'Sowohl im Arabischen Meer als auch im Golf von Bengalen erstrecken sich ausgeprägte Sauerstoffminimumzonen.',
          en: 'Extensive oxygen minimum zones span both the Arabian Sea and the Bay of Bengal.',
        },
        sourceIds: ['breitburg2018'],
      },
    ],
    measure: {
      title: {
        de: 'Fluss-Abfangsysteme & Abwasser-Ausbau',
        en: 'River interception & wastewater expansion',
      },
      description: {
        de: 'Gezielte Maßnahmen an den wichtigsten emittierenden Flusssystemen sowie kommunale Abfall- und Klär-Infrastruktur.',
        en: 'Targeted intervention across top emitting rivers paired with municipal solid-waste and sewage collection.',
      },
      sourceIds: ['meijer2021', 'pew2020'],
    },
  },
  {
    id: 'coral-triangle',
    code: 'CT-06',
    name: { de: 'Korallendreieck', en: 'Coral Triangle' },
    region: { de: 'Indopazifischer Archipel', en: 'Indo-Pacific Archipelago' },
    lon: 122,
    lat: 2,
    radiusDeg: 10,
    dominantPollutant: 'plastic',
    modelImage: './assets/models/BleachedCoral.usdz.png',
    summary: {
      de: 'Das artenreichste Korallengebiet der Erde liegt inmitten besonders starker küsten- und flussnaher Kunststoffeinträge.',
      en: 'Earth’s most biodiverse coral region sits directly within high-emission coastal and riverine plastic corridors.',
    },
    facts: [
      {
        label: { de: 'Krankheitsrisiko Korallen', en: 'Coral disease risk' },
        value: { de: '4 % → 89 % bei Kontakt', en: '4% → 89% on contact' },
        sourceIds: ['lamb2018'],
      },
      {
        label: { de: 'Plastik auf Riffen (Asien-Pazifik)', en: 'Plastics on reefs (APAC)' },
        value: { de: '≈ 11,1 Mrd. Teile', en: '≈ 11.1B items' },
        sourceIds: ['lamb2018'],
      },
      {
        label: { de: 'Fluss-Anteil Philippinen', en: 'Philippines river share' },
        value: { de: '≈ 36 % global', en: '≈ 36% of global total' },
        sourceIds: ['meijer2021'],
      },
      {
        label: { de: 'Korallen-Artenvielfalt', en: 'Coral species richness' },
        value: { de: '≈ 76 % aller Arten', en: '≈ 76% of all species' },
        sourceIds: ['veron2009'],
      },
    ],
    findings: [
      {
        text: {
          de: 'Plastikteile scheuern Korallengewebe auf, schneiden Licht ab und begünstigen Skelettband-Krankheiten.',
          en: 'Plastic debris abrades coral tissue, blocks light, and promotes skeletal-eroding diseases.',
        },
        sourceIds: ['lamb2018'],
      },
    ],
    measure: {
      title: {
        de: 'Insel- & Fluss-Abfallmanagement + Riffschutz',
        en: 'Archipelago waste capture & reef protection',
      },
      description: {
        de: 'Ausbau der Abfallsammlung auf dicht besiedelten Archipelen und Reduktion von Einwegplastik schützen Riffe vor Erreger-Kontakt.',
        en: 'Scaling solid-waste collection across dense archipelagos and cutting single-use plastics protects reefs from pathogen contact.',
      },
      sourceIds: ['pew2020', 'meijer2021'],
    },
  },
  {
    id: 'arctic-fram',
    code: 'AR-07',
    name: { de: 'Arktis & Framstraße', en: 'Arctic & Fram Strait' },
    region: { de: 'Polare Drift- & Tiefseesenke', en: 'Polar Drift & Deep Sink' },
    lon: 2,
    lat: 79,
    radiusDeg: 7,
    dominantPollutant: 'plastic',
    modelImage: './assets/models/ArchIceberg.usdz.png',
    summary: {
      de: 'Meeresströmungen und atmosphärische Transporte tragen Mikroplastik selbst in entlegene arktische Meereis- und Tiefseeregionen.',
      en: 'Ocean currents and atmospheric transport carry microplastics into remote Arctic sea ice and deep-sea sediments.',
    },
    facts: [
      {
        label: { de: 'Mikroplastik im Meereis', en: 'Microplastics in sea ice' },
        value: { de: 'bis 12.000 Partikel / L', en: 'up to 12,000 particles / L' },
        sourceIds: ['peeken2018'],
      },
    ],
    findings: [
      {
        text: {
          de: 'Mikroplastikpartikel wurden auch im arktischen Schnee nachgewiesen – ein Hinweis auf atmosphärischen Ferntransport.',
          en: 'Microplastic particles were detected in Arctic snow, demonstrating long-range atmospheric transport.',
        },
        sourceIds: ['bergmann2019'],
      },
      {
        text: {
          de: 'Am Tiefsee-Observatorium HAUSGARTEN (2.500 m Tiefe) nehmen Müllablagerungen über die Jahre weiter zu.',
          en: 'At the HAUSGARTEN deep-sea observatory (2,500 m depth), seafloor litter densities continue to rise.',
        },
        sourceIds: ['tekman2017'],
      },
    ],
    measure: {
      title: {
        de: 'Globale Reduktion des Ferntransports',
        en: 'Cutting long-range upstream transport',
      },
      description: {
        de: 'Da ein Großteil der Partikel aus südlicheren Regionen herangetragen wird, entlasten globale Eintrags-Reduktionen und Faserfilter auch die Arktis.',
        en: 'Because most Arctic plastics arrive via long-range transport, global inflow reductions and fiber controls directly protect polar waters.',
      },
      sourceIds: ['pew2020'],
    },
  },
];

export interface DepthZoneData {
  id: string;
  name: BilingualText;
  depthLabel: string;
  lightLevel: BilingualText;
  dominantThreat: BilingualText;
  accentColor: string;
  summary: BilingualText;
  keyFacts: {
    text: BilingualText;
    sourceIds: string[];
  }[];
  modelImage: string;
}

export const DEPTH_ZONES: DepthZoneData[] = [
  {
    id: 'epipelagic',
    name: { de: 'Epipelagial · Sonnenlichtzone', en: 'Epipelagic · Sunlight Zone' },
    depthLabel: '0 – 200 m',
    lightLevel: { de: 'Photosynthese aktiv', en: 'Active photosynthesis' },
    dominantThreat: { de: 'Schwimmplastik, Geisternetze & Ölfilme', en: 'Floating plastic, ghost nets & oil slicks' },
    accentColor: '#34BFA6',
    summary: {
      de: 'Obwohl sich ein großer Teil des Forschungsinteresses auf die Oberfläche richtet, verbleibt nur rund 1 % des jährlichen Kunststoff-Eintrags langfristig schwimmend an der Meeresoberfläche.',
      en: 'While surface patches draw the most attention, only roughly 1% of annual plastic inflow remains floating at the ocean surface long-term.',
    },
    keyFacts: [
      {
        text: {
          de: '15 bis 51 Billionen Mikroplastik-Partikel an der Oberfläche (Stand 2014).',
          en: '15 to 51 trillion microplastic particles afloat at the surface (2014 estimate).',
        },
        sourceIds: ['vansebille2015'],
      },
      {
        text: {
          de: 'Aktualisierte Schätzung: über 171 Billionen schwimmende Plastikpartikel (Stand 2019).',
          en: 'Updated estimate: over 171 trillion floating plastic particles (2019 estimate).',
        },
        sourceIds: ['eriksen2023'],
      },
    ],
    modelImage: './assets/models/GarbagePatch.usdz.png',
  },
  {
    id: 'mesopelagic',
    name: { de: 'Mesopelagial · Dämmerungszone', en: 'Mesopelagic · Twilight Zone' },
    depthLabel: '200 – 1.000 m',
    lightLevel: { de: 'Schwachlicht · Vertikalwanderung', en: 'Dim light · Diel migration' },
    dominantThreat: { de: 'Absinkendes Mikroplastik & Fasern', en: 'Sinking microplastics & fibers' },
    accentColor: '#66D1BE',
    summary: {
      de: 'Durch Biofilm-Bewuchs werden leichte Kunststoffe schwerer und sinken in die Dämmerungszone. Vertikal wandernde Fische und Filterorganismen nehmen Partikel direkt dort auf.',
      en: 'Biofouling weighs down buoyant plastics into the twilight zone, where vertically migrating fish and filter feeders ingest particles at depth.',
    },
    keyFacts: [
      {
        text: {
          de: 'Bis zu 73 % untersuchter mesopelagischer Fische im Nordwestatlantik enthielten Mikroplastik.',
          en: 'Up to 73% of sampled mesopelagic fish in the Northwest Atlantic contained microplastics.',
        },
        sourceIds: ['wieczorek2018'],
      },
      {
        text: {
          de: 'Messungen in der Monterey Bay zeigen besonders hohe Partikelkonzentrationen zwischen 200 und 600 m Tiefe.',
          en: 'Depth profiles in Monterey Bay reveal peak microplastic concentrations between 200 and 600 m depth.',
        },
        sourceIds: ['choy2019'],
      },
    ],
    modelImage: './assets/models/OceanDriftNet.usdz.png',
  },
  {
    id: 'bathypelagic',
    name: { de: 'Bathypelagial · Mitternachtszone', en: 'Bathypelagic · Midnight Zone' },
    depthLabel: '1.000 – 4.000 m',
    lightLevel: { de: 'Dunkel · ~4 °C · Hoher Druck', en: 'Dark · ~4 °C · High pressure' },
    dominantThreat: { de: 'Mikrofasern & Kontinentalhang-Sediment', en: 'Microfibers & slope sediments' },
    accentColor: '#E6AD47',
    summary: {
      de: 'Unterseeische Canyons und Tiefenströmungen transportieren Fasern und dichtere Polymere über die Kontinentalhänge bis in die Tiefseesedimente.',
      en: 'Submarine canyons and deep currents channel synthetic fibers and denser polymers down continental slopes into deep-sea sediments.',
    },
    keyFacts: [
      {
        text: {
          de: 'Tiefseesedimente weisen bis zu vier Größenordnungen höhere Mikrofaser-Konzentrationen auf als belastete Oberflächengewässer.',
          en: 'Deep-sea sediments harbor microplastic fiber concentrations up to four orders of magnitude higher than contaminated surface waters.',
        },
        sourceIds: ['woodall2014'],
      },
    ],
    modelImage: './assets/models/OilTanker.usdz.png',
  },
  {
    id: 'abyssal',
    name: { de: 'Abyssal & Hadal · Tiefseeboden', en: 'Abyssal & Hadal · Seafloor' },
    depthLabel: '4.000 – 10.900 m',
    lightLevel: { de: 'Stockdunkel · Extremdruck', en: 'Pitch dark · Extreme pressure' },
    dominantThreat: { de: 'Einweg-Plastik & persistente Chemikalien', en: 'Single-use plastics & persistent toxins' },
    accentColor: '#E86A58',
    summary: {
      de: 'Selbst in den tiefsten Gräben des Planeten lagern Kunststoffe und langlebige Industriechemikalien sowohl im Sediment als auch in der Tiefseefauna.',
      en: 'Even inside the deepest ocean trenches on Earth, plastics and persistent industrial chemicals accumulate in sediments and benthic fauna.',
    },
    keyFacts: [
      {
        text: {
          de: 'Einweg-Plastiktüte im Marianengraben in 10.898 m Tiefe dokumentiert.',
          en: 'Single-use plastic bag documented at 10,898 m depth in the Mariana Trench.',
        },
        sourceIds: ['chiba2018'],
      },
      {
        text: {
          de: 'Hohe PCB-Konzentrationen in Flohkrebsen aus über 10.000 m Tiefe im Marianen- und Kermadecgraben nachgewiesen.',
          en: 'Extraordinary PCB levels measured in amphipods sampled below 10,000 m in the Mariana and Kermadec trenches.',
        },
        sourceIds: ['jamieson2017'],
      },
    ],
    modelImage: './assets/models/ToxicWasteBarrels.usdz.png',
  },
];

export interface TrophicNode {
  id: string;
  level: number;
  name: BilingualText;
  role: BilingualText;
  facts: {
    text: BilingualText;
    sourceIds: string[];
  }[];
  modelImage: string;
  accent: string;
}

export const TROPHIC_NODES: TrophicNode[] = [
  {
    id: 'reef',
    level: 1,
    name: { de: 'Korallenriffe & Küstenökosysteme', en: 'Coral Reefs & Coastal Habitats' },
    role: { de: 'Basis mariner Biodiversität', en: 'Foundation of marine biodiversity' },
    facts: [
      {
        text: {
          de: 'Bei Kontakt mit Plastik steigt die Wahrscheinlichkeit von Korallen-Erkrankungen von 4 % auf 89 %.',
          en: 'Plastic contact increases the likelihood of coral disease from 4% to 89%.',
        },
        sourceIds: ['lamb2018'],
      },
      {
        text: {
          de: 'Rund 275 Mio. Menschen leben innerhalb von 30 km Entfernung zu Korallenriffen.',
          en: 'Approximately 275 million people live within 30 km of coral reefs.',
        },
        sourceIds: ['burke2011'],
      },
    ],
    modelImage: './assets/models/CoralReefCluster.usdz.png',
    accent: '#34BFA6',
  },
  {
    id: 'turtle',
    level: 2,
    name: { de: 'Meeresschildkröten', en: 'Sea Turtles' },
    role: { de: 'Quallen- & Seegras-Konsumenten', en: 'Jellyfish & seagrass grazers' },
    facts: [
      {
        text: {
          de: 'Global haben schätzungsweise rund 52 % aller Meeresschildkröten bereits Plastik verschluckt.',
          en: 'Globally, an estimated ~52% of all sea turtles have ingested plastic debris.',
        },
        sourceIds: ['schuyler2016'],
      },
      {
        text: {
          de: 'Bereits 14 aufgenommene Kunststoffteile sind statistisch mit einer Sterbewahrscheinlichkeit von 50 % verknüpft.',
          en: 'Ingesting 14 plastic items is associated with a 50% probability of mortality.',
        },
        sourceIds: ['wilcox2018'],
      },
    ],
    modelImage: './assets/models/Turtle.usdz.png',
    accent: '#E86A58',
  },
  {
    id: 'albatross',
    level: 3,
    name: { de: 'Seevögel · Albatros', en: 'Seabirds · Albatross' },
    role: { de: 'Oberflächen-Jäger', en: 'Surface foragers' },
    facts: [
      {
        text: {
          de: 'Schätzungsweise 90 % aller Seevögel haben heute Kunststoff im Magen.',
          en: 'An estimated 90% of seabirds today have ingested plastic.',
        },
        sourceIds: ['wilcox2015'],
      },
      {
        text: {
          de: 'Ohne Gegenmaßnahmen könnten bis 2050 bis zu 99 % aller Seevogelarten betroffen sein.',
          en: 'Without mitigation, plastic ingestion could affect up to 99% of seabird species by 2050.',
        },
        sourceIds: ['wilcox2015'],
      },
    ],
    modelImage: './assets/models/Albatross.usdz.png',
    accent: '#E6AD47',
  },
  {
    id: 'whale',
    level: 4,
    name: { de: 'Wale & Meeressäuger', en: 'Whales & Marine Mammals' },
    role: { de: 'Filterfresser & Großsäuger', en: 'Filter feeders & cetaceans' },
    facts: [
      {
        text: {
          de: 'Über 300.000 Wale, Delfine und Schweinswale sterben jährlich als Beifang bzw. in Fischereigerät.',
          en: 'Over 300,000 whales, dolphins, and porpoises die annually in fisheries gear entanglement.',
        },
        sourceIds: ['read2006'],
      },
      {
        text: {
          de: 'Blauwale nehmen beim Filtrieren in belasteten Gewässern bis zu rund 10 Millionen Mikroplastikteile pro Tag auf.',
          en: 'Filter-feeding blue whales can ingest up to ~10 million microplastic particles per day.',
        },
        sourceIds: ['kahane2022'],
      },
    ],
    modelImage: './assets/models/HumpbackWhale.usdz.png',
    accent: '#34BFA6',
  },
  {
    id: 'predator-human',
    level: 5,
    name: { de: 'Spitzenprädatoren & Mensch', en: 'Apex Predators & Humans' },
    role: { de: 'Ende der Nahrungskette', en: 'Top of the food web' },
    facts: [
      {
        text: {
          de: 'Persistente Schadstoffe wie PCB reichern sich selbst in der tiefsten Ozeanfauna stark an.',
          en: 'Persistent organic pollutants such as PCBs bioaccumulate even in the deepest ocean fauna.',
        },
        sourceIds: ['jamieson2017'],
      },
      {
        text: {
          de: 'Mikroplastik wurde in 77 % untersuchter menschlicher Blutproben sowie in menschlichem Plazentagewebe nachgewiesen.',
          en: 'Microplastics have been quantified in 77% of tested human blood samples and detected in human placenta tissue.',
        },
        sourceIds: ['leslie2022', 'ragusa2021'],
      },
    ],
    modelImage: './assets/models/HammerheadShark.usdz.png',
    accent: '#E86A58',
  },
];
