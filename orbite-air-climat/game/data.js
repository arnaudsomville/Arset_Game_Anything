/* ORBITE — Air & Climat : données dérivées des transcripts NASA ARSET
   (Air Quality & Health, Climate). Dépôt arnaudsomville/Arset_program. */

const BAND_LABELS_FR = {
  blue: 'Bleu',
  green: 'Vert',
  red: 'Rouge',
  nir: 'Proche infrarouge',
  swir: 'SWIR',
};

const BAND_SHORT = { blue: 'B', green: 'V', red: 'R', nir: 'NIR', swir: 'SWIR' };

const CLASS_META_FR = {
  water: {
    name: 'Eau',
    color: '#38bdf8',
    desc: "L'eau absorbe presque tout le rayonnement : réflectance très faible sur toutes les bandes, avec un léger pic dans le bleu.",
  },
  vegetation: {
    name: 'Végétation saine',
    color: '#4ade80',
    desc: 'La chlorophylle absorbe le bleu et le rouge, tandis que les feuilles réfléchissent fortement le proche infrarouge (NIR).',
  },
  soil: {
    name: 'Sol sec',
    color: '#d6a35c',
    desc: 'Réflectance intermédiaire qui augmente progressivement du visible vers le NIR puis le SWIR.',
  },
  burned: {
    name: 'Zone brûlée',
    color: '#f97316',
    desc: 'La végétation verte a disparu : le NIR chute et le SWIR reste élevé.',
  },
  mangrove: {
    name: 'Mangrove',
    color: '#2dd4bf',
    desc: 'La mangrove a une signature de végétation saine (faible rouge, fort NIR), sur la zone intertidale côtière.',
  },
  mud: {
    name: 'Vasière / sol nu',
    color: '#d6a35c',
    desc: 'La vasière a une réflectance intermédiaire qui augmente vers le NIR et le SWIR.',
  },
};

function buildCells(pattern, kinds) {
  const cells = [];
  for (let r = 0; r < pattern.length; r++) {
    for (let c = 0; c < pattern[r].length; c++) {
      const k = kinds[pattern[r][c]];
      const jitter = ((r * 7 + c * 13) % 11) / 100;
      cells.push({
        r, c,
        kind: k.kind,
        value: Math.max(0, Math.min(1, k.value + (jitter - 0.05) * (k.spread == null ? 0.08 : k.spread))),
      });
    }
  }
  return cells;
}

const RULES_FR = {
  K1: 'Capteurs atmosphériques',
  K2: 'AOD, PM2.5 & AERONET',
  K3: 'Méthane & imagerie spectrale',
  K4: 'XCO2 & budgets carbone',
  K5: 'Santé & climat',
  K6: 'Carbone bleu',
};

const MISSION_RULES_FR = {
  no2: ['K1'],
  aerosols: ['K2'],
  methane: ['K3'],
  carbon: ['K4'],
  malaria: ['K5'],
  bluecarbon: ['K6'],
};

const GAME_META_FR = {
  brand: 'ORBITE',
  title: 'ORBITE',
  opus: 'Air & Climat',
  eyebrow: "NASA ARSET · Console d'observation de l'atmosphère",
  lead: "Prenez la garde au centre d'observation de l'atmosphère et du climat. Six alertes : dioxyde d'azote urbain, aérosols, fuite de méthane, comptabilité du carbone, paludisme et carbone bleu.",
  introSub: "Choisissez le capteur, lisez les panaches et les spectres, croisez satellites, modèles et mesures au sol. Tout est fondé sur les transcripts de formation NASA ARSET (Air Quality & Health, Climate).",
  facts: [
    { value: '6', label: 'alertes atmosphère & climat' },
    { value: '22', label: 'décisions' },
    { value: '~10', label: 'minutes de garde' },
  ],
  minutes: 10,
  theme: 'air',
  endTitle: 'Atmosphère sous surveillance',
  sourceShort: 'Transcripts NASA ARSET · Air Quality & Health, Climate',
  sourcesHtml: 'Les règles et les cas de ce jeu sont tirés des notes de formation du dépôt <code>arnaudsomville/Arset_program</code> : How NASA Measures Nitrogen Dioxide, High Resolution NO2 Monitoring with TROPOMI, NASA Aerosol Products for Particulate Matter, Introduction to AERONET, Methane Observations with EMIT, XCO2 with OCO-2/OCO-3, Top-Down Budgets and Bottom-Up Inventories, Remote Sensing for Climate-Sensitive Infectious Diseases et Earth Observations of Blue Carbon Ecosystems.',
};

const MISSIONS_FR = [
  {
    id: 'no2',
    code: 'ALERTE 01',
    title: 'Panache de NO2 au-dessus de la ville',
    tag: "Qualité de l'air · NO2",
    coords: '40,7° N · 74,0° O',
    accent: '#fbbf24',
    icon: 'wind',
    briefing:
      "Une ville dense veut comprendre l'origine d'un panache de dioxyde d'azote observé au-dessus de son centre. Les mesures au sol sont rares et le trafic varie au fil de la journée.",
    objective:
      "Choisis le capteur adapté, repère le panache et distingue activité humaine et fond naturel.",
    sources: [
      'NASA ARSET — How NASA Measures Nitrogen Dioxide (NO2)',
      'NASA ARSET — Introducing TROPOMI: High Resolution NO2 Observations from Space, Part 2/3',
    ],
    debrief: [
      "Le NO2 troposphérique provient surtout de la combustion d'énergies fossiles (voitures, centrales) et a une durée de vie courte près de la surface.",
      "TROPOMI (Sentinel-5P, 2017) a une résolution d'environ 5,5 × 3,5 km, bien plus fine que l'OMI (13 × 24 km), avec une couverture mondiale quotidienne.",
      "Les capteurs géostationnaires (TEMPO, GOES, Sentinel-4, GEMS) offrent une très haute résolution temporelle pour suivre les variations diurnes.",
    ],
    beats: [
      {
        id: 'no2-b1',
        type: 'choice',
        rule: 'K1',
        prompt:
          'Pour cartographier finement le NO2 au-dessus d’une ville chaque jour, quel instrument est le plus adapté ?',
        options: [
          {
            id: 'no2-tropomi',
            label: 'TROPOMI à bord de Sentinel-5P',
            meta: ['Sentinel-5P', '≈ 5,5 × 3,5 km', 'Quotidien'],
            correct: true,
            feedback:
              "Oui. TROPOMI mesure l'UV, le visible, le proche et le court infrarouge avec plus de 2 000 canaux et une résolution d'environ 5,5 × 3,5 km (7,7 × 3,5 km selon la bande). Il survole l'équateur vers 13 h 30 et fournit une couverture mondiale quotidienne.",
          },
          {
            id: 'no2-omi',
            label: 'OMI à bord d’Aura',
            meta: ['Aura', '13 × 24 km', 'Quotidien'],
            correct: false,
            feedback:
              "OMI a ouvert la voie avec 740 bandes, mais son pixel de 13 × 24 km est trop grossier pour distinguer un quartier ou un axe routier dans une ville. TROPOMI a environ 6 fois plus de résolution spatiale.",
          },
          {
            id: 'no2-modis',
            label: 'MODIS (Terra/Aqua)',
            meta: ['36 bandes', 'Nuages & aérosols'],
            correct: false,
            feedback:
              "MODIS est un instrument remarquable (36 bandes, 250 m–1 km), mais il ne mesure pas la colonne de NO2 : il fournit surtout des informations sur les nuages et les aérosols.",
          },
        ],
      },
      {
        id: 'no2-b2',
        type: 'grid',
        rule: 'K1',
        palette: 'heat',
        cols: 7,
        cells: buildCells(
          [
            'CCMMMCC',
            'CMHHHMC',
            'CMHHHMC',
            'CMMHHMC',
            'CCMMMCC',
          ],
          {
            H: { kind: 'hot', value: 0.9, spread: 0.12 },
            M: { kind: 'mid', value: 0.45, spread: 0.15 },
            C: { kind: 'clean', value: 0.14, spread: 0.1 },
          },
        ),
        legend: { low: 'faible', high: 'fort' },
        prompt:
          "Voici la colonne de NO2 observée par TROPOMI au-dessus de la ville (couleur chaude = concentration forte, bleu = faible).",
        steps: [
          {
            target: 'hot',
            prompt: 'Étape 1/2 — Clique sur le cœur du panache de NO2',
            hint: "La combustion fossile urbaine concentre le NO2 au-dessus du trafic et des zones denses.",
            wrong:
              "Ce pixel est en périphérie : cherche la zone la plus intense, au centre du panache (couleur la plus chaude).",
            done: 'Bien vu : le cœur du panache est au-dessus de la ville.',
          },
          {
            target: 'clean',
            prompt: 'Étape 2/2 — Clique sur un pixel de fond rural, loin du panache',
            hint: "On compare le panache urbain à une zone de fond peu peuplée.",
            wrong:
              "Ce pixel est encore dans le panache ou sa périphérie (couleurs jaunes/orange). Cherche un pixel bleu foncé, loin de la ville.",
            done: 'Exact : ce pixel de fond sert de référence pour quantifier le panache.',
          },
        ],
        feedbackTitle: 'Lecture du panache réussie',
        feedbackCorrect:
          "Vous avez identifié le panache urbain et son fond rural. Le NO2 a une durée de vie courte près de la surface : les panaches restent proches des sources, et la chimie hivernale peut allonger sa durée de vie.",
      },
      {
        id: 'no2-b3',
        type: 'choice',
        rule: 'K1',
        prompt:
          'Le maire veut maintenant savoir si le NO2 baisse le week-end et pendant les pics de trafic. Quel complément de données choisis-tu ?',
        options: [
          {
            id: 'no2-geo',
            label: 'Les observations géostationnaires à haute fréquence (TEMPO, GOES, Sentinel-4, GEMS)',
            meta: ['Géostationnaire', 'Plusieurs fois par jour'],
            correct: true,
            feedback:
              "Oui. Les missions géostationnaires comme TEMPO (Amérique du Nord), GEMS (Asie) ou Sentinel-4 (Europe/Afrique) mesurent les gaz traces avec une très haute résolution temporelle. Elles permettent de suivre les variations diurnes que TROPOMI (un seul passage vers 13 h 30) ne voit pas.",
          },
          {
            id: 'no2-wait',
            label: 'Rien : le passage quotidien de TROPOMI à 13 h 30 suffit pour la variation horaire',
            meta: ['Une mesure par jour'],
            correct: false,
            feedback:
              "TROPOMI ne passe qu'une fois par jour vers 13 h 30 : il ne peut pas capturer l'évolution horaire du trafic. Il faut un capteur géostationnaire ou des mesures au sol.",
          },
          {
            id: 'no2-omi2',
            label: 'Ajouter OMI pour avoir plus de mesures par jour',
            meta: ['OMI', 'Orbite basse'],
            correct: false,
            feedback:
              "OMI est aussi en orbite basse et ne fournit pas de mesures horaires continues ; sa résolution spatiale est en plus plus grossière que celle de TROPOMI.",
          },
        ],
      },
    ],
  },
  {
    id: 'aerosols',
    code: 'ALERTE 02',
    title: 'Brume de particules sur la vallée',
    tag: "Qualité de l'air · Aérosols",
    coords: '36,7° N · 119,8° O',
    accent: '#fb923c',
    icon: 'cloud',
    briefing:
      "Une vallée agricole connaît un épisode de particules fines. Les capteurs au sol sont peu nombreux ; l'agence veut estimer l'exposition de la population à partir des satellites.",
    objective:
      "Distingue AOD et PM2.5, valide avec le réseau au sol et choisis la bonne stratégie.",
    sources: [
      'NASA ARSET — NASA Aerosol Products for Particulate Matter Air Quality, Part 3/5',
      'NASA ARSET — Introduction to the AERONET Network, Part 1/5',
      "NASA ARSET — Satellite Remote Sensing for Air Quality Applications",
    ],
    debrief: [
      "L'AOD est une mesure optique intégrée sur toute la colonne atmosphérique, sans unité ; la PM2.5 est une concentration massique en surface (µg/m³).",
      "La relation AOD–PM2.5 varie dans l'espace et le temps : profil vertical, humidité, type d'aérosol et qualité de la restitution satellite.",
      'AERONET (plus de 400 photomètres solaires) fournit des mesures au sol standardisées pour valider les produits satellites et modèles.',
    ],
    beats: [
      {
        id: 'aero-b1',
        type: 'choice',
        rule: 'K2',
        prompt:
          "Que représente l'AOD (épaisseur optique des aérosols) mesurée par un satellite ?",
        options: [
          {
            id: 'aod-column',
            label: "La quantité d'aérosols intégrée sur toute la colonne atmosphérique, une mesure optique sans unité",
            meta: ['Colonne intégrée', 'Sans unité'],
            correct: true,
            feedback:
              "Exact. L'AOD est une mesure optique sans unité de la charge en aérosols sur toute la colonne, du sol au sommet de l'atmosphère. Elle n'est pas une concentration en surface.",
          },
          {
            id: 'aod-surface',
            label: 'La concentration de particules en surface, en µg/m³',
            meta: ['Concentration en surface', 'µg/m³'],
            correct: false,
            feedback:
              "Non : c'est la PM2.5 qui est une concentration massique en surface (µg/m³). L'AOD intègre toute la colonne et n'a pas d'unité.",
          },
          {
            id: 'aod-proportional',
            label: "La concentration de surface, car l'AOD est directement proportionnelle à la PM2.5 partout",
            meta: ['Relation fixe'],
            correct: false,
            feedback:
              "La relation AOD–PM2.5 existe mais varie fortement dans l'espace et le temps : profil vertical des aérosols, humidité, type d'aérosol et qualité de la restitution. Elle n'est pas universelle.",
          },
        ],
      },
      {
        id: 'aero-b2',
        type: 'choice',
        rule: 'K2',
        prompt:
          "Avant d'utiliser l'AOD pour estimer la PM2.5, quel réseau de mesures au sol choisis-tu comme référence ?",
        options: [
          {
            id: 'aero-aeronet',
            label: 'AERONET — photomètres solaires mesurant l’AOD en continu',
            meta: ['> 400 stations', 'Photomètres solaires', 'AOD directe'],
            correct: true,
            feedback:
              "Oui. AERONET est une fédération de réseaux au sol avec plus de 400 photomètres solaires qui mesurent l'AOD en continu, avec une standardisation des instruments, de la calibration et des algorithmes. C'est la référence pour valider les restitutions satellites.",
          },
          {
            id: 'aero-smap',
            label: 'SMAP — radiomètre micro-ondes pour l’humidité des sols',
            meta: ['Micro-ondes', 'Humidité du sol'],
            correct: false,
            feedback: "SMAP mesure l'humidité du sol, pas l'AOD atmosphérique.",
          },
          {
            id: 'aero-pandora',
            label: 'PANDORA — réseau de spectromètres pour les gaz traces',
            meta: ['Gaz traces', 'NO2 / ozone'],
            correct: false,
            feedback:
              "PANDORA mesure bien des colonnes de gaz traces (NO2, ozone…), mais pas l'AOD des aérosols comme AERONET. Ici il faut valider l'AOD.",
          },
        ],
      },
      {
        id: 'aero-b3',
        type: 'choice',
        rule: 'K2',
        prompt:
          "L'AOD est élevée sur toute la vallée. Quel raisonnement adoptes-tu pour produire une carte de PM2.5 en surface ?",
        options: [
          {
            id: 'aero-model',
            label:
              "Combiner l'AOD satellite avec un profil vertical d'aérosols modélisé et une relation AOD–PM2.5 évaluée localement",
            meta: ['Profil vertical', 'Modèle + AOD', 'Relation locale'],
            correct: true,
            feedback:
              "Exact. L'AOD seule ne donne pas la PM2.5 en surface. On combine l'AOD satellite avec un profil vertical modélisé et une relation AOD–PM2.5 calibrée et validée localement, en écartant les zones nuageuses ou de faible qualité.",
          },
          {
            id: 'aero-constant',
            label: "Multiplier l'AOD par un facteur constant pour obtenir la PM2.5 partout",
            meta: ['Conversion fixe'],
            correct: false,
            feedback:
              "La relation AOD–PM2.5 change avec le profil vertical, l'humidité, le type d'aérosol et la qualité de l'AOD. Un facteur unique donnerait des erreurs importantes.",
          },
          {
            id: 'aero-publish',
            label: "Publier l'AOD telle quelle comme carte de PM2.5",
            meta: ['AOD = PM2.5'],
            correct: false,
            feedback:
              "Non : l'AOD est une mesure de colonne sans unité, pas une concentration massique en surface. Il faut la relier à la PM2.5 avec un modèle et une validation.",
          },
        ],
      },
    ],
  },
  {
    id: 'methane',
    code: 'ALERTE 03',
    title: 'La fuite invisible',
    tag: 'Climat · Méthane',
    coords: '35,1° N · 106,6° O',
    accent: '#fb7185',
    icon: 'cloud',
    briefing:
      "Un opérateur de gaz déclare une fuite mineure sur un site de stockage. Des images satellites montrent un panache de méthane au-dessus des cuves. Le méthane est un gaz à effet de serre puissant, invisible à l'œil nu.",
    objective:
      "Choisis l'imageur spectral adapté, localise le panache et propose la bonne suite.",
    sources: [
      'NASA ARSET — Methane Observations for Large Emission Event Detection and Monitoring, Parts 1–2 (EMIT)',
      'NASA ARSET — U.S. Greenhouse Gas Center',
    ],
    debrief: [
      "EMIT, imageur spectral embarqué sur la Station spatiale internationale, détecte les panaches de méthane ponctuels en mesurant les enhancements au-dessus du fond.",
      "Les sources ponctuelles incluent l'industrie pétrolière et gazière, les décharges et certaines activités agricoles ; ces observations révèlent aussi des fuites absentes des inventaires.",
      "Une réponse rapide permet d'attribuer la fuite à une infrastructure précise et de déclencher des actions d'atténuation (capture, réparation).",
    ],
    beats: [
      {
        id: 'ch4-b1',
        type: 'choice',
        rule: 'K3',
        prompt:
          "Quel instrument utiliser pour rendre visible un panache de méthane ponctuel au-dessus d'un site industriel ?",
        options: [
          {
            id: 'ch4-emit',
            label: 'EMIT, imageur spectral à bord de la Station spatiale internationale',
            meta: ['Imageur spectral', 'ISS', 'Détection ponctuelle'],
            correct: true,
            feedback:
              "Exact. EMIT est un imageur spectral qui détecte les enhancements de méthane au-dessus du fond comme un panache visible, avec une résolution permettant de le rattacher à une infrastructure précise (cuves, torchères, décharges…).",
          },
          {
            id: 'ch4-modis',
            label: 'MODIS en bandes larges',
            meta: ['MODIS', '36 bandes'],
            correct: false,
            feedback:
              "MODIS observe le méthane de manière intégrée et grossière, mais il ne permet pas de voir un panache ponctuel et de l'attribuer à une installation précise comme l'imagerie spectrale d'EMIT.",
          },
          {
            id: 'ch4-ndvi',
            label: 'Un indice NDVI calculé sur une image Sentinel-2',
            meta: ['NDVI', 'Optique visible'],
            correct: false,
            feedback:
              "Le NDVI mesure la végétation dans le visible/proche infrarouge ; il n'est pas sensible au méthane, un gaz incolore dans ces longueurs d'onde.",
          },
        ],
      },
      {
        id: 'ch4-b2',
        type: 'grid',
        rule: 'K3',
        palette: 'heat',
        cols: 7,
        cells: buildCells(
          [
            'CCMMMCC',
            'CMHHHMC',
            'CMHHHMC',
            'CMMHHMC',
            'CCMMMCC',
          ],
          {
            H: { kind: 'hot', value: 0.92, spread: 0.1 },
            M: { kind: 'mid', value: 0.48, spread: 0.15 },
            C: { kind: 'clean', value: 0.14, spread: 0.1 },
          },
        ),
        legend: { low: 'fond', high: 'enhancement' },
        prompt:
          "Voici la carte d'enhancement du méthane au-dessus du site. Le panache s'étire sous le vent de l'installation.",
        steps: [
          {
            target: 'hot',
            prompt: 'Étape 1/2 — Clique sur le cœur du panache de méthane',
            hint: "Les concentrations les plus élevées apparaissent au-dessus de la source ou juste sous le vent.",
            wrong:
              "Ce pixel est en bordure ou dans le fond : cherche la zone où l'enhancement est le plus fort (rouge/orange).",
            done: 'Bien joué : le cœur du panache est localisé.',
          },
          {
            target: 'clean',
            prompt: 'Étape 2/2 — Clique sur un pixel de fond, loin du panache',
            hint: "On compare l'enhancement au fond atmosphérique pour confirmer que le panache vient du site.",
            wrong:
              "Ce pixel est encore influencé par le panache (jaune/vert). Cherche un pixel bleu foncé, à l'écart.",
            done: 'Exact : ce pixel de fond sert de référence.',
          },
        ],
        feedbackTitle: 'Panache de méthane localisé',
        feedbackCorrect:
          "Le panache se détache nettement du fond et peut être rattaché au site. Les observations EMIT permettent de repérer des fuites ponctuelles, y compris celles absentes des inventaires, puis de suivre leur évolution dans le temps.",
      },
      {
        id: 'ch4-b3',
        type: 'choice',
        rule: 'K3',
        prompt:
          "Le panache est confirmé au-dessus des cuves. Quelle action est la plus utile pour l'opérateur ?",
        options: [
          {
            id: 'ch4-mitigate',
            label:
              "Localiser l'équipement précis, alerter l'opérateur et suivre la fuite sur plusieurs acquisitions",
            meta: ['Attribution', 'Réparation', 'Suivi'],
            correct: true,
            feedback:
              "Oui. L'imageur spectral relie le panache à une infrastructure (cuve, vanne, torchère) ; on peut alors réparer ou capturer le méthane et vérifier l'arrêt de la fuite sur les images suivantes. C'est un levier d'atténuation rapide.",
          },
          {
            id: 'ch4-wait',
            label: "Attendre le prochain inventaire annuel",
            meta: ['Rien'],
            correct: false,
            feedback:
              "Le méthane est un puissant gaz à effet de serre : une fuite ponctuelle peut être fortement réduite par une intervention rapide. Attendre l'inventaire annuel retarde l'action et la fuite continue.",
          },
          {
            id: 'ch4-deny',
            label: "Ignorer : le méthane est invisible, l'image satellite est forcément un artefact",
            meta: ['Invisible à l’œil nu'],
            correct: false,
            feedback:
              "Le méthane est invisible à l'œil nu mais possède des signatures spectrales caractéristiques dans l'infrarouge, mesurées par les imageurs spectraux comme EMIT. Le panache est un signal physique, pas un artefact.",
          },
        ],
      },
    ],
  },
  {
    id: 'carbon',
    code: 'ALERTE 04',
    title: 'Comptabilité du carbone',
    tag: 'Climat · CO2 & budgets',
    coords: '34,0° N · 118,2° O',
    accent: '#60a5fa',
    icon: 'pulse',
    briefing:
      "Une ville veut vérifier que son plan climat réduit réellement ses émissions. Elle dispose d'un inventaire bottom-up et de mesures satellitaires de CO2. Le conseil municipal veut un chiffre fiable.",
    objective:
      "Comprends la mesure XCO2, distingue top-down et bottom-up et choisis comment les combiner.",
    sources: [
      'NASA ARSET — An Introduction to XCO2 with OCO-2 and OCO-3, Part 1/4',
      'NASA ARSET — Top-Down Budgets and Bottom-Up Inventories to Support the Global Stocktake, Part 3/3',
      'NASA ARSET — CO2 Measurements over a Large Urban Area, Part 3/3',
    ],
    debrief: [
      "OCO-2 (2014, orbite héliosynchrone, passage vers 13 h 30) et OCO-3 (2019, sur l'ISS) mesurent la colonne de CO2 (XCO2).",
      "Un budget bottom-up additionne les émissions par activité ; un budget top-down part des concentrations observées et remonte aux flux avec un modèle de transport.",
      "Les deux approches sont complémentaires : les inventaires servent de point de départ, les budgets top-down vérifient et complètent.",
    ],
    beats: [
      {
        id: 'carbon-b1',
        type: 'choice',
        rule: 'K4',
        prompt: 'Que mesure un instrument comme OCO-2 ou OCO-3 ?',
        options: [
          {
            id: 'carbon-xco2',
            label:
              "La fraction molaire moyenne de CO2 (XCO2) intégrée sur la colonne atmosphérique, à partir du spectre solaire réfléchi",
            meta: ['Colonne intégrée', 'XCO2', 'OCO-2 : 2014 · OCO-3 : 2019'],
            correct: true,
            feedback:
              "Oui. OCO-2 et OCO-3 mesurent XCO2, la concentration moyenne de CO2 sur toute la colonne, en analysant le spectre de la lumière solaire réfléchie par la surface. OCO-2 a été lancé en 2014 sur une orbite héliosynchrone avec un passage vers 13 h 30 ; OCO-3 vole sur l'ISS depuis 2019.",
          },
          {
            id: 'carbon-surface',
            label: 'La concentration de CO2 à la surface du sol uniquement',
            meta: ['Une seule altitude'],
            correct: false,
            feedback:
              "Non : les satellites mesurent une colonne intégrée (XCO2), pas une valeur ponctuelle à la surface. Les mesures de surface et les profils verticaux complètent l'information.",
          },
          {
            id: 'carbon-flux',
            label: 'Les émissions anthropiques directes en tonnes de carbone',
            meta: ['Émissions directes'],
            correct: false,
            feedback:
              "Le satellite mesure une concentration (XCO2), pas directement les émissions. Il faut un modèle de transport et une inversion pour en déduire des flux.",
          },
        ],
      },
      {
        id: 'carbon-b2',
        type: 'choice',
        rule: 'K4',
        line: {
          title: 'XCO2 observé au-dessus de la région (ppm)',
          caption: 'OCO-2/3 · valeurs schématiques',
          x: ['2019', '2020', '2021', '2022', '2023', '2024'],
          yMin: 405,
          yMax: 428,
          yFormat: (v) => v.toFixed(0),
          series: [
            { name: 'XCO2 observé', color: '#38bdf8', data: [408, 412, 414.5, 417.5, 420.5, 424] },
          ],
        },
        prompt:
          "Apport d'un budget top-down : en combinant XCO2 observé et modèle de transport, que peut-on faire que l'inventaire bottom-up seul ne permet pas ?",
        options: [
          {
            id: 'carbon-topdown',
            label:
              "Vérifier dans l'atmosphère si les émissions réelles correspondent à l'inventaire déclaré, et localiser des écarts",
            meta: ['Observation atmosphérique', 'Inversion', 'Vérification'],
            correct: true,
            feedback:
              "Exact. Le budget top-down part des concentrations observées (ici XCO2) et utilise un modèle de transport pour estimer les flux nets. Il fournit un contrôle indépendant et peut révéler des écarts avec l'inventaire bottom-up.",
          },
          {
            id: 'carbon-stack',
            label: 'Mesurer directement les émissions de chaque cheminée et de chaque voiture',
            meta: ['Chaque source'],
            correct: false,
            feedback:
              "Un satellite de colonne comme OCO-2/3 ne résout pas chaque source individuelle. Le budget top-down estime des flux agrégés à l'échelle régionale ou nationale ; l'inventaire détaille les secteurs.",
          },
          {
            id: 'carbon-useless',
            label: "Rien : le budget top-down est inutile puisque l'inventaire bottom-up est déjà complet",
            meta: ['Inventaire suffit'],
            correct: false,
            feedback:
              "Les inventaires bottom-up ont leurs forces (détail par secteur, action politique), mais ils reposent sur des facteurs d'émission et des déclarations. Le top-down apporte une vérification atmosphérique indépendante et révèle des écarts.",
          },
        ],
      },
      {
        id: 'carbon-b3',
        type: 'choice',
        rule: 'K4',
        prompt: 'Le maire demande une méthodologie pour suivre son plan climat. Quelle approche recommandes-tu ?',
        options: [
          {
            id: 'carbon-combine',
            label:
              "Combiner inventaire bottom-up et budgets top-down, et documenter les incertitudes et les écarts",
            meta: ['Bottom-up + top-down', 'Transparence', 'Incertitudes'],
            correct: true,
            feedback:
              "Oui. Les deux méthodes sont complémentaires : l'inventaire bottom-up détaille les secteurs et sert de point de départ, tandis que le budget top-down vérifie les résultats dans l'atmosphère. On documente les incertitudes et on compare les deux approches pour un suivi transparent.",
          },
          {
            id: 'carbon-inventory-only',
            label: "Utiliser uniquement l'inventaire bottom-up déclaré par les secteurs",
            meta: ['Déclaratif'],
            correct: false,
            feedback:
              "L'inventaire seul dépend des facteurs d'émission et des déclarations ; il ne vérifie pas ce qui est réellement dans l'atmosphère. Le top-down comble ce manque.",
          },
          {
            id: 'carbon-sat-only',
            label: 'Utiliser uniquement les images satellite brutes, sans modèle ni inventaire',
            meta: ['Satellite seul'],
            correct: false,
            feedback:
              "Le XCO2 brut n'est pas une émission : il faut un modèle de transport et des hypothèses pour faire une inversion, et l'inventaire fournit un a priori utile. Les approches doivent être combinées.",
          },
        ],
      },
    ],
  },
  {
    id: 'malaria',
    code: 'ALERTE 05',
    title: 'Alerte paludisme dans les hauts plateaux',
    tag: 'Santé & climat',
    coords: '11,6° N · 37,4° E',
    accent: '#34d399',
    icon: 'heart',
    briefing:
      "Dans les hauts plateaux éthiopiens, les cas de paludisme augmentent. Le programme Epidemia veut anticiper les flambées à partir de données environnementales satellites et de la surveillance sanitaire.",
    objective:
      "Comprends ce que le satellite peut — et ne peut pas — mesurer, puis construis une alerte utile.",
    sources: [
      'NASA ARSET — Case Study: Use of Remote Sensing for Climate-Sensitive Infectious Diseases, Part 2/2 (paludisme, Epidemia)',
      'NASA ARSET — Remote Sensing for Climate-Sensitive Infectious Diseases, Part 1/2',
    ],
    debrief: [
      "Les satellites ne détectent pas directement les pathogènes : on suit des variables environnementales (température, humidité, précipitations, eau de surface) qui pilotent le cycle du vecteur.",
      "Le décalage temporel entre conditions environnementales et cas humains donne une fenêtre d'alerte précoce.",
      "Le risque combine aléa environnemental, exposition (où vivent les gens) et vulnérabilité (accès aux soins, facteurs socio-économiques), avec la surveillance des cas récents.",
    ],
    beats: [
      {
        id: 'malaria-b1',
        type: 'choice',
        rule: 'K5',
        prompt: 'Que peuvent mesurer les satellites pour une alerte paludisme ?',
        options: [
          {
            id: 'malaria-proxy',
            label:
              "Des variables environnementales proxies : température, humidité, précipitations, eau de surface et végétation",
            meta: ['Température', 'Précipitations', 'Végétation'],
            correct: true,
            feedback:
              "Oui. Les satellites ne voient pas les parasites ni les moustiques directement. Ils fournissent des variables environnementales qui contrôlent le cycle du vecteur : température, humidité, précipitations (sources de gîtes larvaires), état de la végétation et eau de surface.",
          },
          {
            id: 'malaria-direct',
            label: "La présence directe des parasites Plasmodium dans les flaques d'eau",
            meta: ['Détection des parasites'],
            correct: false,
            feedback:
              "Les capteurs satellites ne détectent pas les pathogènes. On utilise des proxys environnementaux et, pour le risque, des données de surveillance sanitaire et socio-économiques.",
          },
          {
            id: 'malaria-rain',
            label: 'Uniquement la pluie du jour, sans température ni humidité',
            meta: ['Pluie seule'],
            correct: false,
            feedback:
              "La pluie est cruciale pour les gîtes larvaires, mais la température et l'humidité contrôlent aussi la reproduction, la survie et la transmission du parasite dans le moustique. Il faut plusieurs variables et un décalage temporel.",
          },
        ],
      },
      {
        id: 'malaria-b2',
        type: 'choice',
        rule: 'K5',
        line: {
          title: 'Anomalie environnementale et cas de paludisme (valeurs relatives)',
          caption: 'Décalage temporel',
          x: ['Sem. 1', 'Sem. 3', 'Sem. 5', 'Sem. 7', 'Sem. 9', 'Sem. 11', 'Sem. 13'],
          yMin: 0,
          yMax: 1.3,
          yFormat: (v) => v.toFixed(1),
          series: [
            { name: 'Température / pluie', color: '#38bdf8', data: [0.2, 0.5, 0.9, 1.2, 1.0, 0.6, 0.2] },
            { name: 'Cas déclarés', color: '#fb7185', data: [0.1, 0.15, 0.2, 0.4, 0.8, 1.1, 0.9] },
          ],
        },
        prompt:
          "Le graphe montre un décalage entre le pic environnemental et le pic de cas humains. Pourquoi est-ce utile pour une alerte précoce ?",
        options: [
          {
            id: 'malaria-lag',
            label: "Le décalage donne une fenêtre pour anticiper les interventions avant le pic des cas",
            meta: ['Décalage temporel', "Fenêtre d'action"],
            correct: true,
            feedback:
              "Exact. Les fluctuations environnementales mettent du temps à se répercuter sur les cas humains (cycle du parasite chez le moustique, incubation, accès aux soins). En suivant température, humidité et pluie en quasi temps réel, on peut prévoir le pic et agir avant.",
          },
          {
            id: 'malaria-instant',
            label: 'Rien : la température et la pluie du jour prédisent exactement les cas du jour',
            meta: ['Réaction immédiate'],
            correct: false,
            feedback:
              "Le lien n'est pas instantané : il existe un décalage entre les conditions environnementales et l'apparition des cas. Ce décalage est justement ce qui rend la prévision utile.",
          },
          {
            id: 'malaria-nolink',
            label: "Le graphe montre que le climat n'a aucun effet sur le paludisme",
            meta: ['Pas de lien'],
            correct: false,
            feedback:
              "Au contraire : les deux courbes se suivent avec un décalage. La température, l'humidité et la pluie pilotent fortement le cycle du vecteur et du parasite.",
          },
        ],
      },
      {
        id: 'malaria-b3',
        type: 'choice',
        rule: 'K5',
        prompt:
          "Epidemia combine données satellites et surveillance des cas. Quel facteur complémentaire faut-il intégrer pour passer de l'aléa au risque ?",
        options: [
          {
            id: 'malaria-risk',
            label:
              "L'exposition de la population et sa vulnérabilité (accès aux soins, conditions socio-économiques, conflits)",
            meta: ['Exposition', 'Vulnérabilité', 'Accès aux soins'],
            correct: true,
            feedback:
              "Oui. Le risque sanitaire combine aléa (conditions favorables au vecteur), exposition (où vivent les personnes) et vulnérabilité (accès aux soins, statut socio-économique, conflits). Les modèles de prévision combinent aussi la détection précoce des cas récents.",
          },
          {
            id: 'malaria-climate-only',
            label: "Le climat suffit : inutile de regarder où vivent les gens ou l'accès aux soins",
            meta: ['Climat seul'],
            correct: false,
            feedback:
              "Le climat décrit l'aléa, pas le risque complet. Sans exposition ni vulnérabilité, on ne sait pas qui sera affecté ni où prioriser les interventions.",
          },
          {
            id: 'malaria-drop-cases',
            label: 'Se passer des cas déclarés et ne garder que les données satellites',
            meta: ['Se passer des cas'],
            correct: false,
            feedback:
              "La surveillance des cas récents apporte une détection précoce complémentaire aux prévisions environnementales ; les deux se combinent dans Epidemia.",
          },
        ],
      },
    ],
  },
  {
    id: 'bluecarbon',
    code: 'ALERTE 06',
    title: 'Carbone bleu menacé',
    tag: 'Climat · Carbone bleu',
    coords: '14,3° N · 16,1° O',
    accent: '#2dd4bf',
    icon: 'tree',
    briefing:
      "Un projet d'aquaculture menace une mangrove côtière. L'État veut cartographier les mangroves, les marais salants et les herbiers, et estimer le carbone stocké avant de statuer.",
    objective:
      "Choisis la bonne imagerie, cartographie les écosystèmes de carbone bleu et recommande la décision.",
    sources: [
      'NASA ARSET — Earth Observations of Blue Carbon Ecosystems: Mapping Mangrove Ecosystems, Part 1/2',
      'NASA ARSET — Mapping Salt Marsh and Seagrass with Earth Observations, Part 2/2',
    ],
    debrief: [
      "Les écosystèmes de carbone bleu — mangroves, marais salants, herbiers marins — sont très denses en carbone, surtout dans les sédiments.",
      "Les images multispectrales Sentinel-2 et Landsat (10 à 30 m) cartographient leur étendue et leur évolution ; les masques d'élévation et de marée améliorent la classification.",
      "Préserver ces écosystèmes garde le carbone hors de l'atmosphère et rend aussi des services (protection contre les tempêtes, pêche, qualité de l'eau).",
    ],
    beats: [
      {
        id: 'bc-b1',
        type: 'choice',
        rule: 'K6',
        prompt:
          "Quelles données choisir pour cartographier l'étendue des mangroves, marais salants et herbiers côtiers à 10–30 m de résolution ?",
        options: [
          {
            id: 'bc-sentinel',
            label: 'Archives multispectrales Sentinel-2 et Landsat à 10–30 m, avec masques de marée et de relief',
            meta: ['Sentinel-2 / Landsat', '10–30 m', 'Séries temporelles'],
            correct: true,
            feedback:
              "Oui. Les images Sentinel-2 et Landsat (10 à 30 m) sont adaptées pour cartographier l'étendue de la végétation côtière et ses changements. On combine plusieurs dates (marée, phénologie) et des masques d'élévation pour séparer la mangrove, les marais et les herbiers.",
          },
          {
            id: 'bc-modis',
            label: 'MODIS à 250 m–1 km',
            meta: ['MODIS', '250 m – 1 km'],
            correct: false,
            feedback:
              "MODIS est trop grossier pour la mosaïque côtière fine des mangroves, marais et herbiers ; Sentinel-2 et Landsat à 10–30 m sont appropriés.",
          },
          {
            id: 'bc-sar',
            label: 'Une seule image radar SAR, sans données optiques ni contexte de marée',
            meta: ['SAR seul'],
            correct: false,
            feedback:
              "Le SAR est utile, mais la cartographie des types de végétation côtière et de leur changement repose surtout sur les archives multispectrales Sentinel-2/Landsat, complétées par des masques de marée et d'élévation.",
          },
        ],
      },
      {
        id: 'bc-b2',
        type: 'classify',
        rule: 'K6',
        prompt:
          "Trois pixels du littoral ont été extraits d'une image Sentinel-2. Identifie la mangrove, l'eau et la vasière.",
        classes: ['water', 'mangrove', 'mud'],
        items: [
          {
            name: 'Pixel A',
            spectrum: { blue: 0.05, green: 0.04, red: 0.03, nir: 0.02, swir: 0.01 },
            correct: 'water',
          },
          {
            name: 'Pixel B',
            spectrum: { blue: 0.04, green: 0.10, red: 0.04, nir: 0.48, swir: 0.20 },
            correct: 'mangrove',
          },
          {
            name: 'Pixel C',
            spectrum: { blue: 0.12, green: 0.18, red: 0.24, nir: 0.30, swir: 0.38 },
            correct: 'mud',
          },
        ],
        feedbackCorrect:
          "Pixel B est la mangrove (fort NIR), Pixel A l'eau (très sombre) et Pixel C la vasière/sol nu (réflectance croissante vers le SWIR).",
        feedbackWrong:
          "Ce n'est pas la bonne classe : {desc} Relis les barres de la signature.",
      },
      {
        id: 'bc-b3',
        type: 'choice',
        rule: 'K6',
        prompt:
          "La carte confirme que 1 200 ha de mangrove seraient convertis. Que recommandes-tu au gouvernement ?",
        options: [
          {
            id: 'bc-protect',
            label:
              "Protéger la mangrove : elle stocke un carbone dense dans les sédiments et protège aussi la côte",
            meta: ['Carbone sédimentaire', 'Services écosystémiques', 'Éviter la conversion'],
            correct: true,
            feedback:
              "Exact. Les mangroves, marais et herbiers stockent un carbone très dense, en particulier dans les sédiments. Les convertir relâcherait ce carbone et ferait perdre d'autres services (protection contre les tempêtes et l'érosion, nurseries de pêche, qualité de l'eau).",
          },
          {
            id: 'bc-convert',
            label: 'Convertir : seuls les arbres comptent, le sol ne stocke pas de carbone',
            meta: ['Peu de carbone'],
            correct: false,
            feedback:
              "Faux : le carbone bleu est surtout stocké dans les sédiments, en grande quantité et sur de longues durées. La conversion libère ce carbone.",
          },
          {
            id: 'bc-nomap',
            label: 'Reporter la décision : les satellites ne peuvent pas cartographier ces écosystèmes',
            meta: ['Pas de données'],
            correct: false,
            feedback:
              "Si : les archives Sentinel-2/Landsat permettent de cartographier mangroves, marais salants et herbiers à 10–30 m et de suivre leur évolution. La carte fournit une base solide pour décider.",
          },
        ],
      },
    ],
  },
];
