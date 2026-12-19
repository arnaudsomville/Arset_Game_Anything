/* ORBITE — Vivant & Terres : données dérivées des transcripts NASA ARSET
   (Agriculture, Ecological Conservation, Self-Paced / Hyperspectral & SDG).
   Dépôt arnaudsomville/Arset_program. */

const BAND_LABELS_FR = {
  blue: 'Bleu',
  green: 'Vert',
  red: 'Rouge',
  nir: 'Proche infrarouge',
  swir: 'SWIR',
};
const BAND_SHORT = { blue: 'B', green: 'V', red: 'R', nir: 'NIR', swir: 'SWIR' };

const CLASS_META_FR = {
  water: { name: 'Eau', color: '#38bdf8', desc: "L'eau absorbe presque tout le rayonnement : réflectance très faible, léger pic dans le bleu." },
  vegetation: { name: 'Végétation saine', color: '#4ade80', desc: 'La chlorophylle absorbe le bleu et le rouge, les feuilles réfléchissent fortement le NIR.' },
  soil: { name: 'Sol nu', color: '#d6a35c', desc: 'Le sol nu a une réflectance intermédiaire qui augmente progressivement vers le NIR puis le SWIR.' },
  burned: { name: 'Zone brûlée', color: '#f97316', desc: 'La végétation verte a disparu : le NIR chute et le SWIR reste élevé.' },
  invasive: {
    name: 'Graminée envahissante',
    color: '#c084fc',
    desc: "Sa signature est proche des graminées natives, mais des différences fines (pigments, teneur en eau, structure) sont révélées par l'hyperspectral.",
  },
  native: {
    name: 'Graminée native',
    color: '#4ade80',
    desc: 'La graminée native est une végétation saine (faible rouge, fort NIR), avec une signature spectrale un peu différente de l’envahissante.',
  },
};

const RULES_FR = {
  K1: 'Cultures & séries temporelles',
  K2: 'Évapotranspiration & ESI',
  K3: 'Humidité du sol & SMAP',
  K4: 'Lidar GEDI & biomasse',
  K5: 'Hyperspectral & espèces',
  K6: 'Eau douce & Freshwater Health Index',
  K7: 'Villes durables & ODD',
};

const MISSION_RULES_FR = {
  crops: ['K1'],
  et: ['K2', 'K3'],
  forest: ['K4'],
  invasive: ['K5'],
  freshwater: ['K6'],
  cities: ['K7'],
};

const GAME_META_FR = {
  brand: 'ORBITE',
  title: 'ORBITE',
  opus: 'Vivant & Terres',
  eyebrow: "NASA ARSET · Console d'observation des terres et du vivant",
  lead: "Prenez la garde au centre d'observation des terres et du vivant. Six alertes : cultures sous les nuages, stress hydrique, biomasse forestière, espèces envahissantes, eau douce et villes durables.",
  introSub: "Lisez la phénologie, la température de surface, les profils lidar et les signatures hyperspectrales, puis éclairez les décisions d'aménagement. Contenu fondé sur les transcripts NASA ARSET (Agriculture, Ecological Conservation, Self-Paced).",
  facts: [
    { value: '6', label: 'alertes terres & vivant' },
    { value: '20', label: 'décisions' },
    { value: '~10', label: 'minutes de garde' },
  ],
  minutes: 10,
  theme: 'earth',
  endTitle: 'Le vivant sous surveillance',
  sourceShort: 'Transcripts NASA ARSET · Agriculture, Ecological Conservation, Hyperspectral, ODD',
  sourcesHtml: "Les règles et les cas de ce jeu sont tirés des notes de formation du dépôt <code>arnaudsomville/Arset_program</code> : Agricultural Crop Classification with SAR and Optical RS, Evapotranspiration & Evaporative Stress Index, Soil Moisture with SMAP, GEDI Full-Waveform Lidar, Hyperspectral Data for Land and Coastal Systems, Invasive Species Monitoring, Freshwater Health Index, EO Toolkit for Sustainable Cities and SDGs.",
};

const MISSIONS_FR = [
  {
    id: 'crops',
    code: 'ALERTE 01',
    title: 'Cultures sous les nuages',
    tag: 'Agriculture · Cartographie des cultures',
    coords: '50,0° N · 96,0° O',
    accent: '#a3e635',
    icon: 'wheat',
    briefing:
      "La saison des pluies et des nuages couvre une plaine agricole. Le ministère veut une carte des cultures (blé, maïs, soja) avant la récolte.",
    objective:
      "Choisis les capteurs adaptés, lis les courbes de croissance et valide la classification.",
    sources: [
      'NASA ARSET — Operational Crop Classification Roadmap Using Optical and SAR Imagery, Parts 4–5',
      'NASA ARSET — Agricultural Crop Classification with SAR and Optical Remote Sensing',
    ],
    debrief: [
      "Les cultures ont des signatures temporelles (phénologie) distinctes : suivre la végétation ou le signal radar au fil des semaines aide à les séparer.",
      "Le radar SAR (Sentinel-1) observe à travers les nuages et complète l'optique (Sentinel-2, Landsat) pendant les périodes nuageuses ; les séries temporelles combinées améliorent la classification.",
      "Random Forest et SVM sont supervisés : ils exigent des données d'entraînement de qualité et une validation indépendante ; le modèle doit souvent être réentraîné pour un autre site ou une autre année.",
    ],
    beats: [
      {
        id: 'crops-b1',
        type: 'choice',
        rule: 'K1',
        prompt:
          "La plaine est couverte de nuages pendant plusieurs semaines. Quelle combinaison de données choisir pour cartographier les cultures ?",
        options: [
          {
            id: 'crop-combo',
            label: 'Combiner des séries temporelles Sentinel-1 (SAR) et Sentinel-2 (optique)',
            meta: ['Sentinel-1 SAR', 'Sentinel-2 optique', 'Séries temporelles'],
            correct: true,
            feedback:
              "Oui. Le SAR de Sentinel-1 voit à travers les nuages et de nuit ; combiné aux séries temporelles optiques de Sentinel-2 (et Landsat) quand le ciel est clair, il fournit un suivi continu de la croissance des cultures, indispensable à la classification.",
          },
          {
            id: 'crop-optical-only',
            label: 'Uniquement des images optiques Sentinel-2',
            meta: ['Optique seule', 'Bloquée par les nuages'],
            correct: false,
            feedback:
              "Avec des semaines de nuages, les images optiques sont manquantes ou masquées. Le SAR Sentinel-1 comble les trous et améliore la séparation des cultures.",
          },
          {
            id: 'crop-single-date',
            label: 'Une seule image Sentinel-2 de la saison',
            meta: ['Une seule date'],
            correct: false,
            feedback:
              "Une image isolée ne capture pas la phénologie des cultures ; il faut des séries temporelles pour distinguer blé, maïs et soja.",
          },
        ],
      },
      {
        id: 'crops-b2',
        type: 'choice',
        rule: 'K1',
        line: {
          title: 'Indice de végétation au cours de la saison (valeurs schématiques)',
          caption: 'Phénologie des cultures',
          x: ['Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep'],
          yMin: 0,
          yMax: 0.9,
          yFormat: (v) => v.toFixed(1),
          series: [
            { name: 'Culture A', color: '#a3e635', data: [0.15, 0.35, 0.8, 0.85, 0.6, 0.25] },
            { name: 'Culture B', color: '#fbbf24', data: [0.1, 0.12, 0.2, 0.55, 0.82, 0.45] },
          ],
        },
        prompt:
          "Les deux courbes montrent des cultures qui culminent à des moments différents. Pourquoi cette information est-elle utile pour les distinguer ?",
        options: [
          {
            id: 'crop-phenology',
            label:
              "Chaque culture a un calendrier de croissance propre : la forme et la date du pic de végétation aident à les séparer",
            meta: ['Phénologie', 'Séries temporelles', 'Séparation des classes'],
            correct: true,
            feedback:
              "Exact. La phénologie (reprise, pic, sénescence) est un signal temporel caractéristique de chaque culture. Les séries temporelles permettent de distinguer des cultures qui se ressemblent à une date donnée.",
          },
          {
            id: 'crop-same',
            label: "Les deux cultures sont identiques : la date du pic n'a aucun intérêt",
            meta: ['Même signature'],
            correct: false,
            feedback:
              "Les dates de pic diffèrent nettement : c'est un signal phénologique qui aide à classer les cultures.",
          },
          {
            id: 'crop-color',
            label: "Seule la couleur d'une image d'août suffit à identifier toutes les cultures",
            meta: ['Couleur seule'],
            correct: false,
            feedback:
              "À une date donnée, deux cultures peuvent avoir une signature proche. C'est l'évolution temporelle complète qui les sépare.",
          },
        ],
      },
      {
        id: 'crops-b3',
        type: 'choice',
        rule: 'K1',
        prompt:
          "Vous utilisez un modèle Random Forest pour classer les cultures. Quelle pratique adopter ?",
        options: [
          {
            id: 'crop-validate',
            label:
              "Des données d'entraînement rigoureusement contrôlées et un jeu de validation indépendant ; réentraîner le modèle pour un autre site ou une autre année",
            meta: ['Entraînement de qualité', 'Validation indépendante', 'Réentraînement'],
            correct: true,
            feedback:
              "Oui. Random Forest et SVM sont supervisés : la qualité des données de référence est cruciale. Le jeu de validation doit être indépendant et contrôlé. Les études montrent qu'un modèle entraîné sur un site ou une année doit généralement être réentraîné pour une autre région ou une autre période de croissance.",
          },
          {
            id: 'crop-kmeans',
            label: "Un clustering K-means non supervisé, sans données d'entrée ni validation",
            meta: ['K-means seul', 'Sans labels'],
            correct: false,
            feedback:
              "K-means peut explorer des groupes, mais il ne nomme pas les cultures et ne remplace pas des classes d'entraînement contrôlées et une validation indépendante.",
          },
          {
            id: 'crop-validate-train',
            label: "Valider le modèle sur les mêmes données que l'entraînement",
            meta: ['Même jeu'],
            correct: false,
            feedback:
              "Non : valider sur les données d'entraînement surestime la performance. Le jeu de validation doit être indépendant.",
          },
        ],
      },
    ],
  },
  {
    id: 'et',
    code: 'ALERTE 02',
    title: 'Stress hydrique dans la vallée',
    tag: 'Agriculture · Eau & stress',
    coords: '36,0° N · 120,0° O',
    accent: '#fbbf24',
    icon: 'drop',
    briefing:
      "Dans une vallée irriguée, des parcelles montrent un jaunissement précoce. L'agence veut savoir lesquelles souffrent d'un stress hydrique et combien d'eau elles consomment.",
    objective:
      "Comprends l'évapotranspiration, lis l'indice de stress hydrique et choisis le bon produit d'humidité du sol.",
    sources: [
      'NASA ARSET — Evapotranspiration & Evaporative Stress Index for Agricultural Applications, Part 4/4',
      'NASA ARSET — Soil Moisture for Agricultural Applications, Part 2/4 (SMAP)',
    ],
    debrief: [
      "L'évapotranspiration (ET) réunit l'évaporation du sol et la transpiration des plantes ; elle est pilotée par la température de surface et l'énergie disponible (modèles comme ALEXI, balance d'énergie à deux sources).",
      "L'evaporative stress index (ESI) compare l'ET réelle à une référence : une anomalie négative révèle un stress hydrique de la végétation.",
      "SMAP est un radiomètre micro-ondes (9–36 km, revisite ~3 jours) qui mesure l'humidité du sol à travers les nuages ; il complète les mesures ponctuelles au sol.",
    ],
    beats: [
      {
        id: 'et-b1',
        type: 'choice',
        rule: 'K2',
        prompt:
          "Quelle grandeur mesure l'eau qui s'évapore du sol et transpire par les plantes ?",
        options: [
          {
            id: 'et-def',
            label:
              "L'évapotranspiration (ET), estimée à partir de la température de surface et de l'énergie disponible",
            meta: ['Évaporation + transpiration', "Balance d'énergie"],
            correct: true,
            feedback:
              "Oui. L'évapotranspiration réunit l'évaporation du sol et la transpiration des végétaux. Des modèles comme ALEXI (balance d'énergie à deux sources, pilotée par la température de surface thermique) l'estiment depuis l'espace.",
          },
          {
            id: 'et-rain',
            label: 'La pluie quotidienne',
            meta: ['Pluie'],
            correct: false,
            feedback:
              "La pluie est l'entrée en eau, pas la consommation réelle des plantes et du sol. L'ET est un flux de sortie vers l'atmosphère.",
          },
          {
            id: 'et-ndvi',
            label: 'Le NDVI seul',
            meta: ['NDVI'],
            correct: false,
            feedback:
              "Le NDVI décrit la verdeur de la végétation, pas directement le flux d'eau évaporé/transpiré. L'ET nécessite la température de surface et l'énergie (ALEXI).",
          },
        ],
      },
      {
        id: 'et-b2',
        type: 'choice',
        rule: 'K2',
        line: {
          title: 'Indice de stress hydrique (ESI) de trois parcelles',
          caption: 'Anomalies schématiques',
          x: ['Mai', 'Juin', 'Juil', 'Août', 'Sep'],
          yMin: -2,
          yMax: 1,
          yFormat: (v) => v.toFixed(1),
          series: [
            { name: 'Parcelle A', color: '#4ade80', data: [0.2, 0.1, 0.0, -0.1, -0.2] },
            { name: 'Parcelle B', color: '#fbbf24', data: [0.1, -0.2, -0.5, -0.7, -0.4] },
            { name: 'Parcelle C', color: '#e879f9', data: [0.0, -0.6, -1.3, -1.8, -1.5] },
          ],
        },
        prompt:
          "Une valeur d'ESI négative indique que la parcelle transpire moins que la référence. Quelle parcelle est la plus en stress hydrique en août ?",
        options: [
          {
            id: 'et-parcel-c',
            label: 'La parcelle C (ESI ≈ −1,8)',
            meta: ['ESI le plus négatif', 'Stress le plus fort'],
            correct: true,
            feedback:
              "Exact. Plus l'ESI est négatif, plus la végétation restreint sa transpiration par rapport à la référence : la parcelle C est la plus stressée, la parcelle A reste proche de la normale.",
          },
          {
            id: 'et-parcel-a',
            label: 'La parcelle A (ESI ≈ 0)',
            meta: ['ESI proche de 0'],
            correct: false,
            feedback:
              "La parcelle A est proche de 0 : son ET est proche de la référence, elle n'est pas en stress marqué.",
          },
          {
            id: 'et-parcel-b',
            label: 'La parcelle B (ESI ≈ −0,7)',
            meta: ['Stress modéré'],
            correct: false,
            feedback:
              "La parcelle B est modérément stressée, mais la parcelle C a un ESI beaucoup plus négatif (−1,8) : c'est elle la plus en stress.",
          },
        ],
      },
      {
        id: 'et-b3',
        type: 'choice',
        rule: 'K3',
        prompt:
          "L'agence veut une carte d'humidité du sol à l'échelle de la vallée, à travers les nuages, tous les 2–3 jours. Quel produit choisir ?",
        options: [
          {
            id: 'et-smap',
            label: "SMAP — radiomètre micro-ondes mesurant l'humidité du sol",
            meta: ['Micro-ondes', '9–36 km', 'Revisite ~3 jours'],
            correct: true,
            feedback:
              "Oui. SMAP utilise un radiomètre micro-ondes sensible à l'humidité du sol, qui fonctionne de jour comme de nuit et à travers les nuages. La résolution est de 9 à 36 km avec une revisite d'environ 3 jours (passages vers 6 h / 18 h locales). Les mesures au sol ponctuelles ne représentent pas l'hétérogénéité du paysage.",
          },
          {
            id: 'et-landsat-moist',
            label: "Une image Landsat optique pour l'humidité du sol",
            meta: ['Optique', '30 m'],
            correct: false,
            feedback:
              "L'optique ne mesure pas directement l'humidité du sol et est bloquée par les nuages ; SMAP, en micro-ondes, est adapté.",
          },
          {
            id: 'et-stations',
            label: 'Les seules stations au sol',
            meta: ['Stations ponctuelles'],
            correct: false,
            feedback:
              "Les stations au sol sont ponctuelles et ne capturent pas l'hétérogénéité spatiale d'une vallée ; SMAP fournit une couverture spatiale régulière.",
          },
        ],
      },
    ],
  },
  {
    id: 'forest',
    code: 'ALERTE 03',
    title: 'La forêt en trois dimensions',
    tag: 'Écologie · GEDI & biomasse',
    coords: '2,0° S · 60,0° O',
    accent: '#34d399',
    icon: 'tree',
    briefing:
      "Un pays veut quantifier la biomasse et la structure verticale de sa forêt pour un programme carbone. Les images optiques ne donnent que la canopée supérieure : une mission lidar sur la Station spatiale internationale apporte l'information en 3D.",
    objective:
      "Choisis le bon capteur de structure, lis le profil lidar et combine-le avec d'autres données.",
    sources: [
      'NASA ARSET — Introduction to Full-Waveform Lidar, Part 1/2',
      'NASA ARSET — Introduction to the GEDI Mission and Its Derived Products, Part 2/2',
      'NASA ARSET — Estimating Biomass and Change with GEDI and the OB1 API',
    ],
    debrief: [
      "GEDI est un lidar à forme d'onde embarqué sur l'ISS ; il émet des impulsions laser proche infrarouge (~1064 nm) et enregistre le retour de la canopée jusqu'au sol.",
      "Le profil du retour donne la hauteur de canopée, la structure verticale et la biomasse ; GEDI échantillonne le long de pistes et se combine avec l'optique/SAR et des outils comme OB1.",
      "ICESat-2 utilise un lidar à comptage de photons (laser vert 532 nm) pour l'élévation et la bathymétrie ; il ne remplace pas GEDI pour la structure des forêts.",
    ],
    beats: [
      {
        id: 'forest-b1',
        type: 'choice',
        rule: 'K4',
        prompt:
          "Quel instrument choisir pour mesurer la hauteur de canopée et la structure verticale de la forêt depuis l'espace ?",
        options: [
          {
            id: 'forest-gedi',
            label: "GEDI — lidar à forme d'onde sur la Station spatiale internationale",
            meta: ["Lidar forme d'onde", 'ISS', 'Canopée & sol'],
            correct: true,
            feedback:
              "Oui. GEDI émet un laser proche infrarouge (~1064 nm) et enregistre le profil de retour du sommet de la canopée jusqu'au sol : le temps de parcours donne la distance, le profil complet donne la structure verticale et la hauteur de canopée, utilisées pour estimer la biomasse.",
          },
          {
            id: 'forest-ndvi',
            label: 'Le NDVI Sentinel-2',
            meta: ['NDVI', 'Visible / NIR'],
            correct: false,
            feedback:
              "Le NDVI mesure la verdure mais sature en forêt dense et ne voit pas la structure verticale ni la hauteur des arbres. Il faut un lidar (GEDI), qu'on peut combiner avec l'optique/SAR.",
          },
          {
            id: 'forest-sar',
            label: 'Une image radar Sentinel-1 seule',
            meta: ['SAR seul'],
            correct: false,
            feedback:
              "Le SAR apporte de l'information utile (humidité, structure), mais la mesure directe de la hauteur et du profil vertical de la canopée vient du lidar GEDI.",
          },
        ],
      },
      {
        id: 'forest-b2',
        type: 'choice',
        rule: 'K4',
        line: {
          title: 'Profil de retour lidar GEDI (intensité relative)',
          caption: 'Écho du sol et de la canopée',
          x: ['Sol 0', '5 m', '10 m', '15 m', '20 m', '25 m', '30 m'],
          yMin: 0,
          yMax: 1,
          yFormat: (v) => v.toFixed(1),
          series: [
            { name: 'Retour lidar', color: '#34d399', data: [0.9, 0.1, 0.05, 0.12, 0.35, 0.85, 0.4] },
          ],
        },
        prompt:
          "Le profil lidar montre un pic au sol (0 m) et un pic dans la canopée. Quelle hauteur de canopée en déduit-on ?",
        options: [
          {
            id: 'forest-height-25',
            label: 'Environ 25 mètres',
            meta: ['Pic canopée ≈ 25 m', 'Écart sol-canopée'],
            correct: true,
            feedback:
              "Exact. Le premier pic correspond au retour du sol, le second au sommet de la canopée. L'écart entre les deux (environ 25 m ici) donne la hauteur de canopée ; la forme complète du profil renseigne sur la structure verticale et la biomasse.",
          },
          {
            id: 'forest-height-0',
            label: "0 mètre, car le pic le plus fort est au sol",
            meta: ['Pic du sol'],
            correct: false,
            feedback:
              "Le pic au sol indique seulement la position du sol. La hauteur de canopée est l'écart entre le retour du sol et le retour de la canopée, pas la position du sol.",
          },
          {
            id: 'forest-height-40',
            label: 'Environ 40 mètres, car le signal continue au-delà',
            meta: ['Valeur maximale de l’axe'],
            correct: false,
            feedback:
              "Le signal s'arrête vers 30 m et le pic de canopée est vers 25 m. La hauteur se mesure entre le sol et le sommet de la canopée, pas au bord de l'axe.",
          },
        ],
      },
      {
        id: 'forest-b3',
        type: 'choice',
        rule: 'K4',
        prompt:
          "GEDI fournit des mesures le long de pistes et non une carte continue. Quelle stratégie adopter pour produire une carte de biomasse complète ?",
        options: [
          {
            id: 'forest-combine',
            label:
              "Combiner les échantillons GEDI avec l'imagerie optique/SAR et des modèles (ex. OB1) pour extrapoler la biomasse à l'échelle du paysage",
            meta: ['GEDI + optique/SAR', 'Échantillonnage', 'OB1'],
            correct: true,
            feedback:
              "Exact. GEDI échantillonne la structure le long de pistes (empreintes d'environ 25 m) : ce n'est pas une couverture continue. On l'utilise comme référence pour caler des modèles et extrapoler avec l'optique (Sentinel-2, Landsat) et le SAR, via des outils comme l'API OB1, en documentant l'incertitude.",
          },
          {
            id: 'forest-direct-map',
            label: 'Utiliser GEDI seul pour une carte pixel par pixel de tout le pays',
            meta: ['GEDI seul'],
            correct: false,
            feedback:
              "GEDI est un échantillonnage par pistes : il ne couvre pas chaque pixel. Il faut le combiner avec d'autres données pour une carte continue.",
          },
          {
            id: 'forest-ignore',
            label: 'Ignorer GEDI et utiliser seulement un NDVI comme mesure de biomasse',
            meta: ['NDVI seul'],
            correct: false,
            feedback:
              "Le NDVI sature en forêt dense et ne mesure ni la hauteur ni la structure. GEDI apporte la dimension verticale manquante.",
          },
        ],
      },
    ],
  },
  {
    id: 'invasive',
    code: 'ALERTE 04',
    title: 'L’envahisseuse invisible',
    tag: 'Écologie · Hyperspectral',
    coords: '43,6° N · 116,2° O',
    accent: '#c084fc',
    icon: 'bug',
    briefing:
      "Une graminée envahissante colonise les prairies d'un parc. Sur les images multispectrales classiques, elle ressemble aux espèces natives. Un avion hyperspectral a été déployé pour la cartographier.",
    objective:
      "Comprends l'apport de l'hyperspectral, identifie les espèces et choisis la stratégie de suivi.",
    sources: [
      'NASA ARSET — Mapping Invasive Grassland Plant Species with Hyperspectral Remote Sensing, Part 3/3',
      'NASA ARSET — Hyperspectral Data for Land and Coastal Systems (Self-Paced), Parts 1–3',
    ],
    debrief: [
      "Un capteur hyperspectral mesure des centaines de bandes étroites et contiguës ; un capteur multispectral n'en capture que quelques-unes, plus larges.",
      "Cette résolution spectrale fine permet de détecter pigments et différences subtiles entre espèces, végétation envahissante, sol et eau ; agrégée en bandes multispectrales, l'information peut être perdue.",
      "Les capteurs satellites hyperspectraux sont rares (Hyperion, HICO, PACE, EMIT, PRISMA…) ; les campagnes aéroportées et les drones complètent la cartographie à fine échelle.",
    ],
    beats: [
      {
        id: 'inv-b1',
        type: 'choice',
        rule: 'K5',
        prompt:
          "Pourquoi choisir un capteur hyperspectral plutôt qu'un capteur multispectral pour cartographier une graminée envahissante ?",
        options: [
          {
            id: 'inv-hyper',
            label:
              "Il mesure des centaines de bandes étroites et contiguës, capables de séparer des signatures spectrales très proches",
            meta: ['Centaines de bandes', 'Étroites et contiguës', 'Pigments & espèces'],
            correct: true,
            feedback:
              "Oui. L'hyperspectral enregistre des centaines de bandes étroites et contiguës, ce qui permet de détecter des pigments et des différences spectrales fines entre espèces. En regroupant ces bandes en un petit nombre de bandes multispectrales, on peut perdre le contraste entre la plante envahissante et les natives.",
          },
          {
            id: 'inv-big-bands',
            label: 'Un capteur multispectral suffit car il a plus de pixels',
            meta: ['Bandes larges', 'Plus de pixels'],
            correct: false,
            feedback:
              "La résolution spatiale n'est pas le problème : c'est la résolution spectrale. Les bandes larges du multispectral mélangent les signatures, alors que l'hyperspectral les sépare.",
          },
          {
            id: 'inv-radar',
            label: 'Un radar SAR est hyperspectral par nature',
            meta: ['Radar', 'Structure'],
            correct: false,
            feedback:
              "Non : le SAR mesure la rétrodiffusion micro-ondes (structure, rugosité, humidité), pas des centaines de bandes spectrales dans le visible/infrarouge.",
          },
        ],
      },
      {
        id: 'inv-b2',
        type: 'classify',
        rule: 'K5',
        prompt:
          "Trois pixels extraits de l'image hyperspectral aérienne. Identifie la graminée envahissante, la graminée native et le sol nu.",
        classes: ['invasive', 'native', 'soil'],
        items: [
          {
            name: 'Pixel A',
            spectrum: { blue: 0.05, green: 0.13, red: 0.09, nir: 0.50, swir: 0.27 },
            correct: 'invasive',
          },
          {
            name: 'Pixel B',
            spectrum: { blue: 0.04, green: 0.09, red: 0.05, nir: 0.38, swir: 0.17 },
            correct: 'native',
          },
          {
            name: 'Pixel C',
            spectrum: { blue: 0.12, green: 0.18, red: 0.24, nir: 0.30, swir: 0.38 },
            correct: 'soil',
          },
        ],
        feedbackCorrect:
          "Pixel A est la graminée envahissante (NIR et SWIR plus élevés), Pixel B la graminée native et Pixel C le sol nu. En conditions réelles, l'hyperspectral sépare ces signatures par des différences encore plus fines que ces 5 bandes simplifiées.",
        feedbackWrong:
          "Ce n'est pas la bonne classe : {desc} Relis les barres de la signature.",
      },
      {
        id: 'inv-b3',
        type: 'choice',
        rule: 'K5',
        prompt: "Le parc veut surveiller l'invasion les années suivantes. Quelle stratégie est la plus réaliste ?",
        options: [
          {
            id: 'inv-monitor',
            label:
              "Combiner des campagnes hyperspectrales aéroportées ou par drone sur les zones à risque et des satellites multispectraux pour le suivi large",
            meta: ['Hyperspectral aéroporté / drones', 'Surveillance ciblée', 'Satellites rares'],
            correct: true,
            feedback:
              "Oui. Les capteurs hyperspectraux satellites restent rares (Hyperion, HICO, PACE, EMIT, PRISMA…) et les données aéroportées/par drone sont coûteuses mais très riches. On cible les zones sensibles avec l'hyperspectral aéroporté et on assure un suivi large et fréquent avec Sentinel-2/Landsat, en vérifiant les espèces sur le terrain.",
          },
          {
            id: 'inv-daily-global',
            label: 'Un satellite hyperspectral mondial quotidien et gratuit existe partout',
            meta: ['Hyperspectral quotidien'],
            correct: false,
            feedback:
              "Les capteurs hyperspectraux spatiaux sont peu nombreux et souvent limités en couverture ou en durée ; il n'existe pas de couverture hyperspectrale mondiale quotidienne gratuite. Les campagnes aéroportées/drones complètent.",
          },
          {
            id: 'inv-no-field',
            label: "Se fier à l'image sans jamais vérifier sur le terrain",
            meta: ['Pas de terrain'],
            correct: false,
            feedback:
              "Comme pour toute classification, la validation terrain reste nécessaire : elle contrôle les erreurs et confirme l'identification des espèces.",
          },
        ],
      },
    ],
  },
  {
    id: 'freshwater',
    code: 'ALERTE 05',
    title: "La santé d'un bassin versant",
    tag: 'Écologie · Eau douce & FHI',
    coords: '12,0° N · 105,0° E',
    accent: '#38bdf8',
    icon: 'drop',
    briefing:
      "Un bassin versant d'Asie du Sud-Est subit barrages, prélèvements agricoles et déforestation. L'équipe veut évaluer la santé de ses écosystèmes d'eau douce avec l'indice FHI (Freshwater Health Index).",
    objective:
      "Comprends les composantes du FHI, choisis les indicateurs satellites et construis une évaluation utile.",
    sources: [
      'NASA ARSET — Overview of the Freshwater Health Index (FHI), Part 3/3',
      'NASA ARSET — Overview of the Riverscape Analysis Project (RAP), Part 2/3',
      'NASA ARSET — Review of Aquatic Remote Sensing for Freshwater Habitats, Part 1/3',
    ],
    debrief: [
      "Le Freshwater Health Index (FHI) évalue un bassin comme un système socio-écologique selon trois composantes : vitalité écosystémique, services écosystémiques et gouvernance.",
      "Il combine des indicateurs satellites (étendue et dynamique de l'eau, végétation, qualité de l'eau), des données locales et un processus avec les parties prenantes.",
      "Le Riverscape Analysis Project (RAP) aide à évaluer la vulnérabilité des espèces d'eau douce sensibles et la connectivité des habitats.",
    ],
    beats: [
      {
        id: 'fw-b1',
        type: 'choice',
        rule: 'K6',
        prompt: 'Quelles sont les trois composantes du Freshwater Health Index (FHI) ?',
        options: [
          {
            id: 'fw-components',
            label: 'Vitalité écosystémique, services écosystémiques et gouvernance',
            meta: ['Vitalité', 'Services', 'Gouvernance'],
            correct: true,
            feedback:
              "Exact. Le FHI évalue la santé d'un bassin selon trois composantes : la vitalité de l'écosystème, les services que l'écosystème rend aux populations et la gouvernance (cadre social et décisionnel). Chaque composante contient jusqu'à quatre indicateurs majeurs, adaptables localement.",
          },
          {
            id: 'fw-rain-flow',
            label: 'Précipitations et débit uniquement',
            meta: ['Débit + pluie'],
            correct: false,
            feedback:
              "Le débit et la pluie sont des indicateurs possibles, mais le FHI est un cadre plus large en trois composantes (vitalité, services, gouvernance) avec des indicateurs écologiques, sociaux et institutionnels.",
          },
          {
            id: 'fw-quality-only',
            label: "Qualité de l'eau seule",
            meta: ["Qualité de l'eau"],
            correct: false,
            feedback:
              "La qualité de l'eau est un indicateur de vitalité, mais le FHI inclut aussi les services écosystémiques et la gouvernance.",
          },
        ],
      },
      {
        id: 'fw-b2',
        type: 'choice',
        rule: 'K6',
        prompt:
          "Le bassin veut suivre l'étendue des zones humides et des eaux de surface, la végétation riveraine et la qualité optique de l'eau. Quelles données utiliser ?",
        options: [
          {
            id: 'fw-sat',
            label:
              "Des séries temporelles Landsat/Sentinel-2 pour l'eau, la végétation et la qualité optique, complétées par des mesures in situ",
            meta: ['Landsat / Sentinel-2', 'Séries temporelles', 'Diagnostic in situ'],
            correct: true,
            feedback:
              "Oui. Les archives Landsat/Sentinel-2 permettent de suivre l'étendue et la dynamique des eaux de surface, la végétation riveraine et des zones humides ainsi que certains paramètres optiques (turbidité, algues). Les mesures in situ et les données socio-économiques complètent les indicateurs du FHI.",
          },
          {
            id: 'fw-one-scene',
            label: 'Une seule image ancienne de 2005',
            meta: ['Image unique'],
            correct: false,
            feedback:
              "Une image unique ne montre ni la dynamique saisonnière ni les changements récents ; il faut des séries temporelles et des données actuelles.",
          },
          {
            id: 'fw-sat-only',
            label:
              "Les satellites suffisent : la gouvernance et les services n'ont pas besoin de données de terrain",
            meta: ['Satellite seul'],
            correct: false,
            feedback:
              "Le FHI inclut des indicateurs sociaux et de gouvernance (usagers, gestion, cadre institutionnel) et un processus participatif avec les parties prenantes ; les satellites ne suffisent pas.",
          },
        ],
      },
      {
        id: 'fw-b3',
        type: 'choice',
        rule: 'K6',
        prompt:
          "L'indice montre une vitalité fragile dans le delta, mais une bonne gouvernance locale. Quelle conclusion et action privilégier ?",
        options: [
          {
            id: 'fw-restore',
            label:
              "Cibler la restauration des zones humides et la connectivité des habitats en s'appuyant sur la gouvernance existante",
            meta: ['Vitalité faible', 'Gouvernance favorable', 'Restauration ciblée'],
            correct: true,
            feedback:
              "Exact. Le FHI parle par composantes : une vitalité faible avec une gouvernance solide signale qu'il faut agir sur la restauration et la gestion des habitats (zones humides, débits, connectivité via RAP) en s'appuyant sur le cadre de gouvernance disponible, plutôt que de tout reconstruire.",
          },
          {
            id: 'fw-nothing',
            label: "Ne rien faire : la bonne gouvernance suffit à restaurer l'écosystème",
            meta: ['Rien à faire'],
            correct: false,
            feedback:
              "La gouvernance est un levier, pas un substitut à la restauration écologique : si la vitalité est faible, il faut des actions concrètes sur les habitats et les pressions.",
          },
          {
            id: 'fw-dams',
            label: 'Construire de nouveaux barrages pour augmenter les services écosystémiques',
            meta: ['Barrages'],
            correct: false,
            feedback:
              "Les barrages peuvent au contraire fragmenter les habitats et dégrader la connectivité et la vitalité ; l'évaluation doit considérer les compromis entre services et santé écologique.",
          },
        ],
      },
    ],
  },
  {
    id: 'cities',
    code: 'ALERTE 06',
    title: 'La ville et ses objectifs',
    tag: 'Self-Paced · Villes durables & ODD',
    coords: '1,3° S · 36,8° E',
    accent: '#60a5fa',
    icon: 'building',
    briefing:
      "Une ville à forte croissance doit rapporter ses progrès sur les objectifs de développement durable (ODD 11) : logement adéquat, accès aux transports, espaces verts, risque de catastrophes. Le bureau national de la statistique veut compléter son recensement.",
    objective:
      "Choisis la bonne méthode de définition urbaine, compare les populations et construis un indicateur ODD.",
    sources: [
      'NASA ARSET — Applications of the EO Toolkit to Measure and Analyze SDGs, Part 2/3',
      'NASA ARSET — Introduction to the EO Toolkit for Sustainable Cities and Human Settlements, Part 1/3',
      'NASA ARSET — Use Cases from the National and City Level, Part 3/3',
    ],
    debrief: [
      "Le Earth Observations Toolkit for Sustainable Cities and Human Settlements fournit méthodes et données pour les indicateurs ODD 11 (logement, transports, catastrophes, espaces verts).",
      "La « degree of urbanization » classe un territoire en villes, bourgs et zones rurales à partir de grilles de population et d'occupation des sols, avec une définition harmonisée qui permet de comparer les pays.",
      "Les jeux de données de population griddée varient en précision ; les observations de la Terre complètent les recensements et statistiques officielles, sans les remplacer.",
    ],
    beats: [
      {
        id: 'city-b1',
        type: 'choice',
        rule: 'K7',
        prompt:
          "Pour comparer la part de population urbaine entre pays sur l'ODD 11, pourquoi le degré d'urbanisation (Degree of Urbanization) est-il utile ?",
        options: [
          {
            id: 'city-dou',
            label:
              "Il applique une méthode harmonisée qui classe les territoires en villes, bourgs et zones rurales à partir de populations et d'occupation des sols",
            meta: ['Définition harmonisée', 'Villes / bourgs / rural', 'Comparaison internationale'],
            correct: true,
            feedback:
              "Oui. Les définitions nationales de l'urbain varient (seuils de population ou de densité), ce qui rend les comparaisons difficiles. Le degré d'urbanisation propose une méthode commune, compatible avec l'EO, qui classe les mailles en villes, bourgs et zones rurales et facilite le suivi des ODD 11.",
          },
          {
            id: 'city-national',
            label: "Il suffit d'utiliser les définitions nationales, différentes pour chaque pays",
            meta: ['Définitions nationales'],
            correct: false,
            feedback:
              "Les définitions nationales varient fortement et rendent les comparaisons internationales difficiles ; c'est précisément pourquoi une méthode harmonisée a été développée.",
          },
          {
            id: 'city-nightlights',
            label: 'Il repose uniquement sur les lumières nocturnes',
            meta: ['Lumières nocturnes seules'],
            correct: false,
            feedback:
              "Le degré d'urbanisation combine grilles de population et occupation urbaine, pas seulement les lumières nocturnes. Les lumières sont un complément utile mais pas une définition harmonisée.",
          },
        ],
      },
      {
        id: 'city-b2',
        type: 'choice',
        rule: 'K7',
        prompt:
          "Deux jeux de données de population griddée donnent des estimations différentes pour un même quartier informel. Que faire pour l'indicateur ODD 11.1.1 sur le logement adéquat ?",
        options: [
          {
            id: 'city-validate',
            label:
              "Comparer la précision des jeux de données, les croiser avec des données locales et documenter l'incertitude",
            meta: ['Comparer les datasets', 'Précision locale', 'Données officielles'],
            correct: true,
            feedback:
              "Exact. Les jeux de données de population griddée ont des précisions et des biais différents, ce qui affecte les estimations d'indicateurs comme 11.1.1 (logement) ou 11.5.1 (personnes affectées par les catastrophes). Le toolkit recommande de comparer, de valider avec des données locales et de rendre l'incertitude transparente.",
          },
          {
            id: 'city-first',
            label: 'Prendre le premier jeu de données sans se poser de question',
            meta: ['Premier dataset'],
            correct: false,
            feedback:
              "Les résultats varient selon le jeu de données ; choisir sans évaluer la précision compromet la fiabilité de l'indicateur.",
          },
          {
            id: 'city-average',
            label: 'Ignorer les données locales et publier la moyenne des deux, sans contrôle',
            meta: ['Moyenne aveugle'],
            correct: false,
            feedback:
              "Une moyenne aveugle masque les biais et l'incertitude. Il faut comparer les méthodes, valider localement et documenter.",
          },
        ],
      },
      {
        id: 'city-b3',
        type: 'choice',
        rule: 'K7',
        prompt:
          "Le maire veut suivre simultanément l'étalement urbain, les espaces verts, l'exposition à la chaleur et l'accès aux transports. Quelle approche adopter ?",
        options: [
          {
            id: 'city-integrate',
            label:
              "Associer plusieurs sources d'observation de la Terre (occupation des sols, température de surface, végétation, mobilité) aux données de recensement et aux enquêtes",
            meta: ['Plateformes multi-données', 'Couplage socio-éco', 'Décisions urbaines'],
            correct: true,
            feedback:
              "Oui. Les ODD urbains sont multidimensionnels : on combine différentes observations (occupation des sols, LST, NDVI, transport, population griddée) avec les statistiques locales. Le EO Toolkit aide à relier ces données aux indicateurs, à évaluer leur précision et à éclairer les décisions urbaines.",
          },
          {
            id: 'city-single',
            label: "Utiliser une seule carte d'occupation des sols pour tous les indicateurs",
            meta: ['Une seule couche'],
            correct: false,
            feedback:
              "Une seule couche d'occupation des sols ne mesure ni la chaleur, ni la végétation, ni l'accès aux transports. Les indicateurs ODD 11 exigent plusieurs sources.",
          },
          {
            id: 'city-no-census',
            label: 'Remplacer complètement le recensement par les images satellites',
            meta: ['Sans recensement'],
            correct: false,
            feedback:
              "Les observations de la Terre complètent les recensements et enquêtes ; elles ne les remplacent pas : la population et les conditions de vie nécessitent des données socio-économiques.",
          },
        ],
      },
    ],
  },
];
