/* ATELIER CARTO — données de jeu fondées sur les transcripts NASA ARSET. */

const GAME_META_FR = {
  title: 'ATELIER CARTO',
  tagline: 'Peins la carte satellite',
  eyebrow: 'NASA ARSET · Salle de cartographie',
  lead: "Quatre scènes satellite, quatre cartes à reconstituer. Change de bande, lis les indices, choisis ta classe et peins chaque pixel. Certaines scènes cachent leur vérité dans le radar ou la thermographie.",
  sub: "Ici, pas de quiz : tu observes les couches, tu interprètes et tu construis ta carte. Les relevés terrain sont limités.",
  hintsPerScene: 2,
  passThreshold: 0.9,
};

const CLASS_DEFS_FR = {
  water: {
    name: 'Eau libre', short: 'Eau', color: '#38bdf8',
    blue: 0.06, green: 0.05, red: 0.04, nir: 0.02, swir: 0.02, radar: 0.08, lst: 0.15,
  },
  forest: {
    name: 'Forêt', short: 'Forêt', color: '#22c55e',
    blue: 0.03, green: 0.08, red: 0.04, nir: 0.46, swir: 0.16, radar: 0.44, lst: 0.35,
  },
  soil: {
    name: 'Sol nu', short: 'Sol', color: '#d6a35c',
    blue: 0.12, green: 0.18, red: 0.24, nir: 0.30, swir: 0.38, radar: 0.30, lst: 0.55,
  },
  burned: {
    name: 'Zone brûlée', short: 'Brûlis', color: '#fb923c',
    blue: 0.06, green: 0.07, red: 0.09, nir: 0.11, swir: 0.24, radar: 0.32, lst: 0.70,
  },
  flooded: {
    name: 'Forêt inondée', short: 'Inondée', color: '#c084fc',
    blue: 0.04, green: 0.09, red: 0.05, nir: 0.42, swir: 0.18, radar: 0.92, lst: 0.30,
  },
  hot: {
    name: 'Cœur urbain chaud', short: 'Chaud', color: '#ef4444',
    blue: 0.14, green: 0.15, red: 0.17, nir: 0.18, swir: 0.24, radar: 0.70, lst: 0.92,
  },
  mid: {
    name: 'Banlieue', short: 'Banlieue', color: '#facc15',
    blue: 0.06, green: 0.11, red: 0.08, nir: 0.30, swir: 0.20, radar: 0.50, lst: 0.52,
  },
  cool: {
    name: 'Parc / eau fraîche', short: 'Frais', color: '#60a5fa',
    blue: 0.04, green: 0.12, red: 0.05, nir: 0.45, swir: 0.12, radar: 0.25, lst: 0.12,
  },
};

const LAYERS_FR = {
  ndvi: { name: 'NDVI', sub: 'Végétation', ramp: 'ndvi', min: -1, max: 1, lowLabel: 'nu / eau', highLabel: 'forêt' },
  ndwi: { name: 'NDWI', sub: 'Eau libre', ramp: 'ndwi', min: -1, max: 1, lowLabel: 'sec', highLabel: 'eau' },
  blue: { name: 'Bleu', sub: 'Bande visible', ramp: '#3b82f6', min: 0, max: 0.3, lowLabel: 'sombre', highLabel: 'clair' },
  green: { name: 'Vert', sub: 'Bande visible', ramp: '#22c55e', min: 0, max: 0.3, lowLabel: 'sombre', highLabel: 'clair' },
  red: { name: 'Rouge', sub: 'Bande visible', ramp: '#ef4444', min: 0, max: 0.35, lowLabel: 'sombre', highLabel: 'clair' },
  nir: { name: 'NIR', sub: 'Proche infrarouge', ramp: '#e879f9', min: 0, max: 0.5, lowLabel: 'absorbé', highLabel: 'réfléchi' },
  swir: { name: 'SWIR', sub: 'Infrarouge court', ramp: '#fbbf24', min: 0, max: 0.45, lowLabel: 'sombre', highLabel: 'clair' },
  radar: { name: 'Radar SAR', sub: 'Rétrodiffusion', ramp: 'gray', min: 0, max: 1, lowLabel: 'lisse / noir', highLabel: 'double rebond' },
  lst: { name: 'Thermique', sub: 'Température de surface', ramp: 'heat', min: 0, max: 1, lowLabel: 'frais', highLabel: 'chaud' },
};

const SCENES_FR = [
  {
    id: 'coast',
    code: 'SCÈNE 01',
    title: 'Le littoral',
    subtitle: 'Eau · forêt · sol nu',
    classes: ['water', 'forest', 'soil'],
    layers: ['ndvi', 'ndwi', 'blue', 'green', 'red', 'nir', 'swir'],
    rows: [
      'WWWWFFF',
      'WWWFFFS',
      'WWFFSSS',
      'WFFSSSS',
      'WWFSSSS',
    ],
    brief: "Une côte sauvage mêle lagune, forêt et dunes. Utilise le NDVI et le NDWI pour séparer l'eau de la végétation et du sable.",
    hintText: "NDVI élevé = forêt ; NDWI positif = eau ; le sol nu a une réflectance qui monte vers le SWIR.",
    fact: "Le NDVI = (NIR − Rouge)/(NIR + Rouge) est élevé pour la végétation saine ; le NDWI = (Vert − NIR)/(Vert + NIR) est positif sur l'eau libre. Le sol nu augmente régulièrement vers le SWIR.",
    sources: ['NASA ARSET — Spectral Indices for Land and Aquatic Applications, Part 1/3', 'NASA ARSET — Fundamentals of Remote Sensing, Part 2'],
  },
  {
    id: 'fire',
    code: 'SCÈNE 02',
    title: 'Après l’incendie',
    subtitle: 'Eau · forêt · brûlis · sol nu',
    classes: ['water', 'forest', 'burned', 'soil'],
    layers: ['ndvi', 'ndwi', 'blue', 'green', 'red', 'nir', 'swir'],
    rows: [
      'FFFBBSS',
      'FFBBBSS',
      'FBBWWWS',
      'SBBWWSS',
      'SSSSSSS',
    ],
    brief: "Un feu a traversé la forêt et une rivière longe la cicatrice. Repère la zone brûlée : son proche infrarouge s'est effondré.",
    hintText: "Forêt = fort NIR + NDVI élevé ; brûlis = NIR bas et SWIR haut ; rivière = NDWI positif.",
    fact: "Une zone brûlée se distingue par la chute du proche infrarouge et un SWIR relativement élevé ; le produit MODIS Burned Area s'appuie sur la réflectance quotidienne et la détection de changement.",
    sources: ['NASA ARSET — Post-Fire Mapping', 'NASA ARSET — Satellites, Data and Tools for Land Management and Wildfires'],
  },
  {
    id: 'flood',
    code: 'SCÈNE 03',
    title: 'La forêt inondée',
    subtitle: 'Forêt · forêt inondée · eau libre',
    classes: ['forest', 'flooded', 'water'],
    layers: ['ndvi', 'blue', 'green', 'red', 'nir', 'swir', 'radar'],
    rows: [
      'FFFFFFF',
      'FFRRRFF',
      'FRWWWRF',
      'FRWRRFF',
      'FFRRRFF',
    ],
    brief: "Sous la canopée, l'eau est invisible en optique. La forêt et la forêt inondée se ressemblent : active la couche Radar (SAR) pour les séparer.",
    hintText: "Radar : eau libre = presque noire (spéculaire) ; forêt inondée = très brillante (double rebond eau/tronc) ; forêt = intermédiaire.",
    fact: "En radar SAR, l'eau calme est sombre (réflexion spéculaire) et la végétation inondée très brillante (double rebond eau/tronc). Le radar voit à travers les nuages et de nuit.",
    sources: ['NASA ARSET — SAR for Flood Mapping, Session 2/4', 'NASA ARSET — SAR for Detecting and Monitoring Floods, Sea Ice and Subsidence'],
  },
  {
    id: 'heat',
    code: 'SCÈNE 04',
    title: 'Îlot de chaleur',
    subtitle: 'Cœur urbain chaud · banlieue · parc frais',
    classes: ['hot', 'mid', 'cool'],
    layers: ['lst', 'ndvi', 'blue', 'green', 'red', 'nir', 'swir'],
    rows: [
      'MMHHHMM',
      'MHHHHHM',
      'MHHCCHM',
      'MHHHHHM',
      'MMCHCMM',
    ],
    brief: "Une ville en canicule : le béton du centre surchauffe, les parcs et l'eau rafraîchissent. La couche Thermique (LST) révèle directement les contrastes.",
    hintText: "Thermique (LST) : cœur minéralisé = rouge, banlieue = jaune, parc/eau = bleu. Le NDVI confirme la végétation des zones fraîches.",
    fact: "La télédétection thermique (bande 10 de Landsat, ECOSTRESS, MODIS) mesure la température de surface (LST). La végétation et l'eau rafraîchissent par évapotranspiration et ombrage ; l'îlot de chaleur frappe surtout les surfaces minéralisées.",
    sources: ['NASA ARSET — Thermal Remote Sensing and Urban Heat Island Mapping', 'NASA ARSET — Measuring Urban Heat Islands and Constructing Heat Vulnerability Indices, Part 3/4'],
  },
];

function sceneCells(scene) {
  const cells = [];
  const n = scene.rows[0].length;
  for (let r = 0; r < scene.rows.length; r++) {
    for (let c = 0; c < n; c++) {
      const ch = scene.rows[r][c];
      const clsKey = { W: 'water', F: 'forest', S: 'soil', B: 'burned', R: 'flooded', H: 'hot', M: 'mid', C: 'cool' }[ch];
      const def = CLASS_DEFS_FR[clsKey];
      const k = scene.classes.indexOf(clsKey);
      const jitter = (((r * 7 + c * 13 + k * 5) % 11) - 5) / 5; // -1..1
      const vals = {};
      for (const b of ['blue', 'green', 'red', 'nir', 'swir']) {
        vals[b] = Math.max(0.01, Math.min(0.55, def[b] + jitter * 0.022));
      }
      vals.radar = Math.max(0, Math.min(1, def.radar + jitter * 0.035));
      vals.lst = Math.max(0, Math.min(1, def.lst + jitter * 0.035));
      vals.ndvi = (vals.nir - vals.red) / (vals.nir + vals.red);
      vals.ndwi = (vals.green - vals.nir) / (vals.green + vals.nir);
      cells.push({ i: r * n + c, r, c, trueClass: clsKey, vals });
    }
  }
  return cells;
}

const SCENE_DATA = {};
SCENES_FR.forEach((sc) => { SCENE_DATA[sc.id] = sceneCells(sc); });
