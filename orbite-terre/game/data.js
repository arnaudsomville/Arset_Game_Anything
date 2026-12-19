/* ORBITE — données du jeu, dérivées des transcripts NASA ARSET
   (dépôt arnaudsomville/Arset_program, resources/notes/transcripts). */

const BAND_LABELS_FR = {
  blue: 'Bleu',
  green: 'Vert',
  red: 'Rouge',
  nir: 'Proche infrarouge',
  swir: 'SWIR',
};

const BAND_SHORT = {
  blue: 'B', green: 'V', red: 'R', nir: 'NIR', swir: 'SWIR',
};

const CLASS_META_FR = {
  water: {
    name: 'Eau',
    color: '#38bdf8',
    desc: "L'eau absorbe presque tout le rayonnement solaire : sa réflectance est très faible sur toutes les bandes, avec un léger pic dans le bleu.",
  },
  vegetation: {
    name: 'Végétation saine',
    color: '#4ade80',
    desc: 'La chlorophylle absorbe fortement le bleu et le rouge, tandis que la structure des feuilles réfléchit fortement le proche infrarouge (NIR).',
  },
  soil: {
    name: 'Sol sec',
    color: '#d6a35c',
    desc: 'Sa réflectance est intermédiaire et augmente progressivement du visible vers le proche infrarouge puis le SWIR.',
  },
  burned: {
    name: 'Zone brûlée',
    color: '#f97316',
    desc: "La végétation verte a disparu : le proche infrarouge chute fortement et le SWIR reste relativement élevé.",
  },
};

const CLASS_ORDER = ['water', 'vegetation', 'soil', 'burned'];

const RADAR_PATTERN = [
  'MFWMMWM',
  'MMWMFWM',
  'FMWMMWM',
  'MMFWWFM',
  'MMMFMMM',
];

const RADAR_GRID = (() => {
  const cells = [];
  for (let r = 0; r < RADAR_PATTERN.length; r++) {
    for (let c = 0; c < RADAR_PATTERN[r].length; c++) {
      const ch = RADAR_PATTERN[r][c];
      const jitter = ((r * 7 + c * 13) % 11) / 100;
      let kind, value;
      if (ch === 'W') {
        kind = 'water';
        value = 0.05 + jitter * 0.6;
      } else if (ch === 'F') {
        kind = 'flooded';
        value = 0.86 + jitter;
      } else {
        kind = 'forest';
        value = 0.34 + jitter * 1.4;
      }
      cells.push({ r, c, kind, value: Math.min(0.98, value) });
    }
  }
  return cells;
})();


const RULES_FR = {
  K1: 'Capteurs & résolutions',
  K2: 'Indice NDVI',
  K3: 'Signatures spectrales',
  K4: 'Radar & inondations',
  K5: "Qualité de l'eau",
  K6: 'Feux de forêt',
  K7: 'Évaluation ML',
};

const MISSION_RULES_FR = {
  fire: ['K6', 'K3'],
  drought: ['K2', 'K1'],
  flood: ['K4'],
  bloom: ['K1', 'K5'],
  ml: ['K3', 'K7'],
};

const GAME_META_FR = {
  brand: 'ORBITE',
  title: 'ORBITE',
  opus: 'Volet original',
  eyebrow: "NASA ARSET · Console d'observation de la Terre",
  lead: "Prenez la garde au centre d'observation de la Terre. Cinq alertes, cinq terrains : feux de forêt, sécheresse, crue sous la canopée, bloom algal et cartographie par apprentissage automatique.",
  introSub: "Choisissez le bon capteur, lisez les signatures spectrales et le signal radar, puis tranchez comme un analyste. Tout est fondé sur les transcripts de formation NASA ARSET.",
  facts: [
    { value: '5', label: 'alertes sur le terrain' },
    { value: '35', label: 'transcripts ARSET synthétisés' },
    { value: '1', label: 'garde à tenir' },
  ],
  minutes: 10,
  theme: 'sky',
  endTitle: 'Yeux de la Terre',
  sourceShort: 'Transcripts NASA ARSET · dépôt arnaudsomville/Arset_program',
  sourcesHtml: 'Les règles et les cas de ce jeu sont tirés des notes de formation du dépôt <code>arnaudsomville/Arset_program</code> : Fundamentals of Remote Sensing (aquatique &amp; terrestre), Spectral Indices, Wildland Fire &amp; FIRMS, SAR for Flood Mapping, Remote Sensing of Harmful Algal Blooms et Fundamentals of Machine Learning for Earth Science.',
};

const MISSIONS_FR = [
  {
    id: 'fire',
    code: 'ALERTE 01',
    title: 'Front de feu en Californie',
    tag: 'Feux de forêt',
    coords: '38,6° N · 121,3° O',
    accent: '#fb923c',
    icon: 'fire',
    briefing:
      "Un front de feu progresse dans une forêt de pins. Des nuages bas recouvrent une partie de la zone et le poste de commandement veut localiser les points chauds actifs dans l'heure.",
    objective:
      "Choisis le bon outil, lis les signatures spectrales et prépare la carte post-incendie.",
    sources: [
      'NASA ARSET — Fundamentals of Remote Sensing, Part 2 : Satellites, Data and Tools for Land Management and Wildfires',
      'NASA ARSET — Introduction to Satellite-Based Active Fire Detection Using FIRMS',
      'NASA ARSET — Post-Fire Mapping',
    ],
    debrief: [
      'MODIS et VIIRS détectent les anomalies thermiques dans l\u2019infrarouge moyen et alimentent FIRMS en quasi temps réel.',
      'Une zone brûlée se reconnaît à l\u2019effondrement du NIR par rapport à la végétation saine.',
      'Le produit Burned Area MODIS (MCD64) combine réflectance quotidienne et détection de changement sur une grille de 500 m.',
    ],
    beats: [
      {
        id: 'fire-b1',
        type: 'choice',
        rule: 'K6',
        prompt:
          'Quel produit utiliser pour repérer les points chauds actifs, maintenant, malgré les nuages ?',
        options: [
          {
            id: 'fire-firms',
            label: 'Anomalies thermiques MODIS / VIIRS via FIRMS',
            meta: ['MODIS · VIIRS', 'Infrarouge moyen', 'Quasi temps réel'],
            correct: true,
            feedback:
              "Exact. MODIS (Terra/Aqua, 36 bandes) et VIIRS (Suomi NPP, 375 m pour les feux actifs) détectent les anomalies thermiques dans l'infrarouge moyen. FIRMS diffuse ces points chauds en quasi temps réel.",
          },
          {
            id: 'fire-landsat',
            label: 'Image Landsat 8 OLI',
            meta: ['Optique', '30 m', 'Revisite 16 jours'],
            correct: false,
            feedback:
              "Landsat 8 offre une belle résolution (30 m), mais il ne repasse que tous les 16 jours et le signal optique est bloqué par les nuages. Trop lent pour une alerte en cours.",
          },
          {
            id: 'fire-sentinel2',
            label: 'Image Sentinel-2 MSI',
            meta: ['Optique', '10 m', 'Revisite 5 jours'],
            correct: false,
            feedback:
              "Sentinel-2 est optique : les nuages bas masquent le sol, et sa revisite de 5 jours reste moins adaptée qu'une détection thermique quotidienne pour un front actif.",
          },
        ],
      },
      {
        id: 'fire-b2',
        type: 'classify',
        rule: 'K3',
        prompt:
          "Deux pixels ont été échantillonnés avant et après le passage du feu. Identifie leur classe à partir de leur signature spectrale.",
        classes: ['water', 'vegetation', 'burned'],
        items: [
          {
            name: 'Pixel A',
            spectrum: { blue: 0.04, green: 0.09, red: 0.06, nir: 0.48, swir: 0.18 },
            correct: 'vegetation',
          },
          {
            name: 'Pixel B',
            spectrum: { blue: 0.06, green: 0.07, red: 0.09, nir: 0.10, swir: 0.24 },
            correct: 'burned',
          },
        ],
        feedbackCorrect:
          "Pixel A est une végétation saine (fort NIR, faible rouge). Pixel B est une zone brûlée : le NIR s'est effondré et le SWIR domine.",
        feedbackWrong:
          "Ce n'est pas la bonne classe : {desc} Relis les barres de la signature.",
      },
      {
        id: 'fire-b3',
        type: 'choice',
        rule: 'K6',
        prompt:
          "Le feu est éteint : 4 200 ha ont brûlé. Quel produit utiliser pour estimer l'étendue et la date approximative du brûlage ?",
        options: [
          {
            id: 'fire-ba',
            label: 'Produit « Burned Area » MODIS (MCD64)',
            meta: ['Grille 500 m', 'Réflectance quotidienne', 'Détection de changement'],
            correct: true,
            feedback:
              "Oui. Le produit de zone brûlée MODIS combine la réflectance de surface quotidienne et une détection de changement pour estimer l'étendue et la date approximative du brûlage sur une grille de 500 m.",
          },
          {
            id: 'fire-ndvi-one',
            label: "Le NDVI d'une seule image Landsat du jour",
            meta: ['Une seule date', 'Indice de végétation'],
            correct: false,
            feedback:
              "Un NDVI isolé ne date pas le brûlage, et une image Landsat peut être masquée par les nuages. Il faut comparer avant/après ou utiliser un produit de changement.",
          },
          {
            id: 'fire-sar-one',
            label: 'Une image radar Sentinel-1',
            meta: ['Radar', 'Structure de surface'],
            correct: false,
            feedback:
              "Le radar mesure la structure et l'humidité de surface ; il ne remplace pas la détection optique de changement de réflectance utilisée pour cartographier les cicatrices de brûlis.",
          },
        ],
      },
    ],
  },
  {
    id: 'drought',
    code: 'ALERTE 02',
    title: 'Sécheresse au Sahel',
    tag: 'Végétation & sécheresse',
    coords: '14,5° N · 14,0° O',
    accent: '#fbbf24',
    icon: 'leaf',
    briefing:
      "La saison des pluies a été déficitaire. Le ministère de l'Agriculture veut mesurer l'état de la végétation et repérer les zones en stress hydrique.",
    objective:
      "Construis l'indice NDVI, interprète son anomalie et choisis le produit de suivi.",
    sources: [
      'NASA ARSET — Spectral Indices for Land and Aquatic Applications, Part 1 : NDVI',
      'NASA ARSET — Fundamentals of Remote Sensing, Part 2 : Land-Cover Mapping and Vegetation Indices',
      'NASA ARSET — Fundamentals of Machine Learning for Earth Science, Part 2',
    ],
    debrief: [
      'NDVI = (NIR − Rouge) / (NIR + Rouge) ; il varie de −1 à 1 et mesure la verdeur de la végétation.',
      'Sur Landsat 8 : rouge = bande 4, NIR = bande 5. Sur Sentinel-2 : bandes 4 et 8.',
      'Une anomalie négative par rapport à la moyenne saisonnière révèle un stress hydrique ; les composites MODIS 16 jours à 250 m sont un standard de suivi.',
    ],
    beats: [
      {
        id: 'drought-b1',
        type: 'ndvi',
        rule: 'K2',
        prompt:
          "Un pixel de Landsat 8 a été échantillonné. Sélectionne les deux bandes de la formule NDVI = (NIR − Rouge) / (NIR + Rouge), puis calcule l'indice.",
        values: { blue: 0.04, green: 0.08, red: 0.10, nir: 0.42, swir: 0.25 },
        requiredBands: ['red', 'nir'],
        feedbackCorrect:
          "NDVI = (0,42 − 0,10) / (0,42 + 0,10) = 0,62. Sur Landsat 8, le rouge est la bande 4 et le NIR la bande 5 (Sentinel-2 : bandes 4 et 8). Une valeur élevée indique une végétation dense et saine.",
        feedbackWrong:
          "La formule du NDVI n'utilise que le rouge et le proche infrarouge (NIR). La chlorophylle absorbe le rouge et les feuilles réfléchissent le NIR. Réessaie avec ces deux bandes.",
      },
      {
        id: 'drought-b2',
        type: 'choice',
        rule: 'K2',
        prompt:
          "Deux mois plus tard, le NDVI du même pixel tombe à 0,21. La moyenne historique de la saison est 0,55. Que conclus-tu ?",
        options: [
          {
            id: 'drought-anomaly',
            label:
              'La végétation est nettement moins verte que la normale : anomalie négative, compatible avec une sécheresse',
            meta: ['Anomalie −0,34', 'Stress hydrique probable'],
            correct: true,
            feedback:
              "Exact. Anomalie = 0,21 − 0,55 = −0,34. Une anomalie négative de NDVI indique une végétation moins verte que la moyenne, souvent liée à un stress hydrique ou à une sécheresse.",
          },
          {
            id: 'drought-up',
            label: 'Le NDVI a augmenté, la végétation se porte mieux',
            meta: ['0,21 > 0'],
            correct: false,
            feedback:
              "Non : le NDVI est passé de 0,62 à 0,21, il a fortement baissé. Et 0,21 est bien en dessous de la moyenne saisonnière de 0,55.",
          },
          {
            id: 'drought-range',
            label: "Rien d'anormal : le NDVI est toujours compris entre 0 et 1",
            meta: ['NDVI ∈ [−1 ; 1]'],
            correct: false,
            feedback:
              "Le NDVI varie de −1 à 1, pas de 0 à 1. Surtout, c'est l'écart à la moyenne (l'anomalie) qui signale le stress : ici −0,34.",
          },
        ],
      },
      {
        id: 'drought-b3',
        type: 'choice',
        rule: 'K1',
        prompt:
          "Pour suivre la reprise de la végétation sur tout le Sahel tous les 16 jours à 250 m, quel produit choisis-tu ?",
        options: [
          {
            id: 'drought-modis',
            label: 'Produit MODIS NDVI/EVI composite 16 jours, 250 m',
            meta: ['MODIS', '16 jours', '250 m'],
            correct: true,
            feedback:
              "Oui. Les produits MODIS NDVI/EVI sont des composites de 16 jours à 250 m : l'algorithme garde le meilleur pixel (peu de nuages, angle de visée faible, NDVI le plus élevé).",
          },
          {
            id: 'drought-landsat',
            label: 'Toutes les scènes Landsat 8 à 30 m',
            meta: ['30 m', 'Fauchée 185 km', 'Revisite 16 jours'],
            correct: false,
            feedback:
              "Landsat 8 est fin (30 m) mais chaque scène ne couvre que 185 km : pour un suivi continu à l'échelle du Sahel, le composite MODIS 250 m tous les 16 jours est plus adapté.",
          },
          {
            id: 'drought-sar',
            label: 'Sentinel-1 SAR',
            meta: ['Radar', 'Humidité / structure'],
            correct: false,
            feedback:
              "Le SAR est utile pour l'humidité du sol et la structure, mais il ne mesure pas directement la verdeur de la végétation comme le NDVI.",
          },
        ],
      },
    ],
  },
  {
    id: 'flood',
    code: 'ALERTE 03',
    title: 'Crue sous la canopée amazonienne',
    tag: 'Inondations & radar',
    coords: '3,2° S · 60,0° O',
    accent: '#38bdf8',
    icon: 'wave',
    briefing:
      "Une crue exceptionnelle touche une forêt tropicale. Une couverture nuageuse épaisse persiste depuis dix jours. Il faut cartographier l'eau libre et l'inondation sous la canopée.",
    objective:
      "Choisis le radar adapté, lis le retour radar et évite le piège du double rebond.",
    sources: [
      'NASA ARSET — SAR for Flood Mapping, Session 2/4',
      'NASA ARSET — SAR for Disasters and Hydrological Applications',
    ],
    debrief: [
      'Le radar observe de jour, de nuit et à travers presque tous les temps ; la bande L (~23 cm) pénètre la canopée dense.',
      'Eau calme = réflexion spéculaire = pixel très sombre ; végétation inondée = double rebond eau/tronc = pixel très brillant.',
      'Les zones urbaines produisent aussi un double rebond : toujours croiser avec le contexte.',
    ],
    beats: [
      {
        id: 'flood-b1',
        type: 'choice',
        rule: 'K4',
        prompt: 'Quel capteur utiliser dans ces conditions ?',
        options: [
          {
            id: 'flood-optical',
            label: 'Sentinel-2 MSI',
            meta: ['Optique', 'Bloqué par les nuages'],
            correct: false,
            feedback:
              "Optique = bloqué par les nuages épais et l'obscurité. Les dix jours de couverture nuageuse rendent l'image inexploitable.",
          },
          {
            id: 'flood-xband',
            label: 'Radar SAR bande X',
            meta: ['SAR', 'Longueur d\u2019onde ~3 cm'],
            correct: false,
            feedback:
              "Le radar voit à travers les nuages, mais la bande X (~3 cm) pénètre mal une canopée dense : le retour est dominé par la diffusion volumique des feuilles.",
          },
          {
            id: 'flood-lband',
            label: 'Radar SAR bande L (ex. ALOS-2 PALSAR-2)',
            meta: ['SAR', 'Longueur d\u2019onde ~23 cm', 'Pénètre la canopée'],
            correct: true,
            feedback:
              "Exact. Le radar observe de jour comme de nuit et à travers presque tous les temps. La bande L (~23 cm) est la plus adaptée pour détecter l'inondation sous une forêt dense : le signal atteint le sol et crée un double rebond eau/tronc très brillant.",
          },
        ],
      },
      {
        id: 'flood-b2',
        type: 'radar',
        rule: 'K4',
        prompt:
          "Voici une image radar de la zone inondée. Le gris clair indique un retour fort, le gris foncé un retour faible.",
        cells: RADAR_GRID,
        cols: 7,
        steps: [
          {
            target: 'water',
            prompt: "Étape 1/2 — Sélectionne un pixel d'EAU LIBRE",
            hint:
              "Une surface d'eau calme est lisse : le signal part en réflexion spéculaire loin du capteur.",
            wrong:
              "Ce pixel n'est pas de l'eau libre : l'eau calme apparaît très sombre (faible retour, réflexion spéculaire). Cherche un pixel presque noir.",
            done: "Bien joué : l'eau libre est presque noire.",
          },
          {
            target: 'flooded',
            prompt: 'Étape 2/2 — Sélectionne un pixel de FORÊT INONDÉE',
            hint:
              "De l'eau sous des troncs verticaux forme un coin à angle droit : double rebond, retour très fort.",
            wrong:
              "Ce n'est pas un pixel de forêt inondée : le double rebond eau/tronc renvoie beaucoup d'énergie, ces pixels sont très brillants (presque blancs).",
            done: 'Exact : le double rebond eau/tronc crée un retour très brillant.',
          },
        ],
      },
      {
        id: 'flood-b3',
        type: 'choice',
        rule: 'K4',
        prompt:
          'Un pixel très brillant longe le fleuve. Quelle précaution prends-tu avant de conclure à une forêt inondée ?',
        options: [
          {
            id: 'flood-verify',
            label:
              'Vérifier le contexte : les zones urbaines produisent aussi un double rebond très brillant',
            meta: ['Contexte cartographique', 'Double rebond ambigu'],
            correct: true,
            feedback:
              "Oui. Le double rebond caractérise l'eau sous végétation, mais aussi les bâtiments et routes : un pixel brillant isolé ne suffit pas. On croise avec le contexte cartographique et la polarisation.",
          },
          {
            id: 'flood-allbright',
            label: 'Rien : un pixel brillant est toujours une forêt inondée',
            meta: ['Automatique'],
            correct: false,
            feedback:
              "Trop rapide : les zones urbaines (routes + bâtiments) produisent le même double rebond très brillant. Il faut vérifier le contexte.",
          },
          {
            id: 'flood-ndvi',
            label: 'Convertir le pixel en NDVI pour confirmer',
            meta: ['NDVI', 'Bandes optiques'],
            correct: false,
            feedback:
              "Le NDVI se calcule à partir de bandes optiques rouge et NIR, indisponibles sous les nuages ; le radar mesure un coefficient de rétrodiffusion, pas une réflectance.",
          },
        ],
      },
    ],
  },
  {
    id: 'bloom',
    code: 'ALERTE 04',
    title: 'Bloom algal dans la baie',
    tag: "Qualité de l'eau",
    coords: '41,7° N · 82,7° O',
    accent: '#34d399',
    icon: 'drop',
    briefing:
      "Des habitants signalent une eau anormalement verte dans une baie de 2 km de large. L'agence de l'eau veut savoir s'il s'agit d'un bloom de phytoplancton et pouvoir le suivre.",
    objective:
      "Choisis le capteur adapté à l'échelle de la baie, interprète le spectre de l'eau et sécurise l'alerte.",
    sources: [
      'NASA ARSET — Fundamentals of Aquatic Remote Sensing',
      'NASA ARSET — Introduction to Remote Sensing of Harmful Algal Blooms, Part 2/4',
      'NASA ARSET — SAT for Water Quality Monitoring',
    ],
    debrief: [
      'Le phytoplancton réfléchit relativement plus dans le vert (~550 nm) ; CDOM = eau sombre, sédiments = eau plus claire.',
      'Landsat 8 OLI (30 m, bande côtière) convient aux petites baies ; MODIS (250 m–1 km) est trop grossier pour 2 km.',
      'Une alerte robuste compare la chlorophylle-a à la moyenne des 2–3 derniers mois et se valide par des mesures in situ.',
    ],
    beats: [
      {
        id: 'bloom-b1',
        type: 'choice',
        rule: 'K1',
        prompt:
          "Quel capteur utiliser pour observer une baie côtière de 2 km de large tous les 16 jours ?",
        options: [
          {
            id: 'bloom-modis',
            label: 'MODIS (Terra/Aqua)',
            meta: ['250 m – 1 km', 'Quotidien'],
            correct: false,
            feedback:
              "MODIS observe quotidiennement, mais ses pixels de 250 m à 1 km sont trop grossiers pour une baie de 2 km : l'essentiel du pixel serait terrestre ou mélangé.",
          },
          {
            id: 'bloom-landsat',
            label: 'Landsat 8 OLI',
            meta: ['30 m', 'Revisite 16 jours', 'Bande côtière'],
            correct: true,
            feedback:
              "Oui. Landsat 8 OLI offre 30 m de résolution spatiale et une bande côtière/aérosol adaptée aux zones littorales, avec une revisite de 16 jours. MODIS, plus fréquent, serait trop grossier pour une baie de 2 km.",
          },
          {
            id: 'bloom-sar',
            label: 'Sentinel-1 SAR',
            meta: ['Radar', 'Rugosité de surface'],
            correct: false,
            feedback:
              "Le radar mesure la rugosité et la géométrie de la surface, pas les pigments de l'eau. Pour la couleur de l'eau et la chlorophylle, il faut un capteur optique.",
          },
        ],
      },
      {
        id: 'bloom-b2',
        type: 'choice',
        rule: 'K5',
        prompt:
          "Le spectre de l'eau montré ci-dessous présente un pic dans le vert (~550 nm). Quel constituant explique le mieux ce signal ?",
        chart: {
          title: "Réflectance de l'eau échantillonnée",
          bands: { blue: 0.03, green: 0.14, red: 0.05, nir: 0.06, swir: 0.03 },
          peak: 'green',
        },
        options: [
          {
            id: 'bloom-phyto',
            label: 'Du phytoplancton / chlorophylle-a',
            meta: ['Pic vert ~550 nm', 'Eau sombre par ailleurs'],
            correct: true,
            feedback:
              "Exact. Le phytoplancton réfléchit relativement plus dans le vert (~550 nm) et absorbe le bleu et le rouge ; l'eau reste globalement sombre. La chlorophylle-a est un proxy de la biomasse de phytoplancton.",
          },
          {
            id: 'bloom-cdom',
            label: 'De la matière organique dissoute colorée (CDOM)',
            meta: ['Absorbe fort', 'Eau sombre'],
            correct: false,
            feedback:
              "Le CDOM absorbe fortement la lumière et rétrodiffuse peu : il rend l'eau plus sombre, sans créer ce pic vert. C'est plutôt un signal de phytoplancton.",
          },
          {
            id: 'bloom-sediment',
            label: 'Des sédiments en suspension',
            meta: ['Eau plus claire', 'Réflectance élevée'],
            correct: false,
            feedback:
              "Les sédiments rendent l'eau plus claire et augmentent la réflectance sur plusieurs bandes, pas seulement un pic étroit dans le vert.",
          },
        ],
      },
      {
        id: 'bloom-b3',
        type: 'choice',
        rule: 'K5',
        prompt:
          "Le bloom est détecté sur cette image. Quelle démarche rend l'alerte la plus robuste ?",
        options: [
          {
            id: 'bloom-anomaly',
            label:
              'Comparer la chlorophylle-a à la moyenne des 2–3 derniers mois et confirmer avec une mesure in situ',
            meta: ['Anomalie de chlorophylle', 'Moyenne 2–3 mois', 'Validation in situ'],
            correct: true,
            feedback:
              "Oui. On surveille l'anomalie de chlorophylle-a par rapport à une moyenne de 2–3 mois, avec la température de surface comme indicateur complémentaire, et on valide les estimations avec des mesures in situ proches du passage du satellite.",
          },
          {
            id: 'bloom-single',
            label: "Déclarer l'alerte sur cette seule image, sans validation",
            meta: ['Une image', 'La couleur suffit'],
            correct: false,
            feedback:
              "Insuffisant : une correction atmosphérique imparfaite peut fausser la chlorophylle, le CDOM ou les sédiments. Il faut l'anomalie temporelle et une validation in situ.",
          },
          {
            id: 'bloom-sst',
            label: 'Se fier uniquement à la température de surface',
            meta: ['Température seule'],
            correct: false,
            feedback:
              "La température de surface est un indicateur complémentaire (l'eau chaude favorise les blooms), mais elle ne prouve pas la présence ni la toxicité d'un bloom.",
          },
        ],
      },
    ],
  },
  {
    id: 'ml',
    code: 'ALERTE 05',
    title: "Cartographier l'occupation des sols",
    tag: 'Machine learning',
    coords: 'Laboratoire · orbite basse',
    accent: '#c084fc',
    icon: 'grid',
    briefing:
      "Le gouvernement veut une carte d'occupation des sols issue de l'imagerie multispectrale. Un premier modèle annonce 92 % d'accuracy. Avant publication, vérifie ses prédictions.",
    objective:
      'Classe trois pixels par leur signature, puis évalue le modèle comme un vrai analyste.',
    sources: [
      'NASA ARSET — Fundamentals of Machine Learning for Earth Science, Parts 1–3',
      'NASA ARSET — Training Data and Land Cover Classification Example',
      'NASA ARSET — Spectral Indices for Land and Aquatic Applications',
    ],
    debrief: [
      'Les signatures spectrales séparent eau (très sombre), végétation (fort NIR) et sol sec (croissant vers le SWIR).',
      'L\u2019accuracy globale cache les erreurs par classe : regarde précision, rappel, F1 et la matrice de confusion.',
      'Un test aléatoire ne garantit pas le transfert spatial ou saisonnier : valide sur d\u2019autres zones et dates.',
    ],
    beats: [
      {
        id: 'ml-b1',
        type: 'classify',
        rule: 'K3',
        prompt:
          'Attribue à chaque pixel la classe qui correspond à sa signature spectrale.',
        classes: ['water', 'vegetation', 'soil'],
        items: [
          {
            name: 'Pixel 1',
            spectrum: { blue: 0.05, green: 0.04, red: 0.03, nir: 0.02, swir: 0.01 },
            correct: 'water',
          },
          {
            name: 'Pixel 2',
            spectrum: { blue: 0.12, green: 0.18, red: 0.24, nir: 0.30, swir: 0.38 },
            correct: 'soil',
          },
          {
            name: 'Pixel 3',
            spectrum: { blue: 0.03, green: 0.08, red: 0.04, nir: 0.45, swir: 0.15 },
            correct: 'vegetation',
          },
        ],
        feedbackCorrect:
          'Les trois signatures sont bien séparées : eau très sombre, sol sec croissant vers le SWIR, végétation saine avec un NIR très élevé.',
        feedbackWrong:
          "Ce n'est pas la bonne classe : {desc} Relis les barres de la signature.",
      },
      {
        id: 'ml-b2',
        type: 'choice',
        rule: 'K7',
        prompt:
          "La matrice de confusion montre que pour la classe « eau », la précision est de 96 % mais le rappel de 58 % : beaucoup de pixels d'eau sont ratés. Que fais-tu ?",
        options: [
          {
            id: 'ml-errors',
            label:
              'Examiner les erreurs, vérifier la représentativité des labels et ajuster le modèle avant publication',
            meta: ['Faux négatifs', 'Labels représentatifs', 'Inspection visuelle'],
            correct: true,
            feedback:
              "Oui. L'accuracy globale cache les erreurs par classe. Le rappel mesure la part des vrais positifs détectés : ici 42 % des pixels d'eau échappent au modèle. On inspecte la matrice de confusion, on ajoute des labels représentatifs et on vérifie la carte visuellement.",
          },
          {
            id: 'ml-publish',
            label: "Publier : 92 % d'accuracy suffit, la matrice est un détail",
            meta: ['Score global'],
            correct: false,
            feedback:
              "Non : une accuracy élevée peut cacher des erreurs systématiques sur une classe minoritaire comme l'eau. Les métriques par classe (précision, rappel, F1) et l'inspection spatiale sont essentielles.",
          },
          {
            id: 'ml-drop',
            label: "Supprimer la classe « eau » pour améliorer le score",
            meta: ['Masquer le problème'],
            correct: false,
            feedback:
              "Cacher une classe qui performe mal ne corrige pas le modèle : cela produit une carte trompeuse pour les décideurs.",
          },
        ],
      },
      {
        id: 'ml-b3',
        type: 'choice',
        rule: 'K7',
        prompt:
          "Le modèle a été entraîné et testé sur des pixels d'une seule région et d'une seule saison, avec un découpage aléatoire 80/20. Quel est le risque principal ?",
        options: [
          {
            id: 'ml-transfer',
            label:
              "Un faible transfert spatial et saisonnier : il faut tester sur une autre région et une autre année",
            meta: ['Transfert spatial', 'Transfert saisonnier', 'Validation indépendante'],
            correct: true,
            feedback:
              "Exact. Un bon score sur un test aléatoire ne garantit pas la généralisation à d'autres lieux, saisons ou conditions de capteur. On évalue sur des zones et des dates indépendantes, et on documente les limites et l'incertitude.",
          },
          {
            id: 'ml-none',
            label: 'Aucun : 92 % sur un test indépendant garantit le transfert partout',
            meta: ['Score élevé'],
            correct: false,
            feedback:
              "Le test aléatoire mélange des pixels de la même région et de la même saison : il ne mesure pas le transfert spatial ou temporel.",
          },
          {
            id: 'ml-notest',
            label: 'Réentraîner sur le jeu de test pour obtenir 100 %',
            meta: ['Fuite de données'],
            correct: false,
            feedback:
              "Jamais : le jeu de test doit rester indépendant jusqu'à l'évaluation finale. L'utiliser pour entraîner gonfle le score sans améliorer le modèle.",
          },
        ],
      },
    ],
  },
];

const INTRO_FACTS = [
  { value: '5', label: 'alertes sur le terrain' },
  { value: '35', label: 'transcripts ARSET synthétisés' },
  { value: '1', label: 'garde à tenir' },
];
