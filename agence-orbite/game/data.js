/* AGENCE ORBITE — données du jeu de stratégie, fondées sur les transcripts NASA ARSET. */

const GAME_META_FR = {
  title: 'AGENCE ORBITE',
  tagline: 'Directeur des missions',
  eyebrow: 'NASA ARSET · Conseil des programmes',
  lead: "Vous dirigez une jeune agence d'observation de la Terre. Cinq crises vont tomber ; à chaque tour, un seul programme peut être financé. Reconnaissez la bonne capacité, arbitrez votre budget et gardez la confiance publique.",
  sub: "Un jeu de stratégie : votre flotte est votre portefeuille de capteurs. Chaque crise a une réponse scientifiquement juste — encore faut-il posséder la mission qui la rend possible.",
  turns: 5,
  startCredits: 9,
  income: 3,
  startTrust: 60,
  strongTrust: 18,
  weakTrust: 12,
  strongCredits: 2,
};

const PROGRAMS_FR = [
  {
    id: 'modis', name: 'Œil Quotidien', sub: 'MODIS · Terra/Aqua', cost: 3, color: '#fb923c', icon: 'fire',
    caps: ['quotidien', 'thermique', 'aerosols'],
    capLabels: ['Quotidien', 'Thermique / feux', 'Aérosols AOD'],
    blurb: '36 bandes, anomalies thermiques et AOD chaque jour, 250 m–1 km.',
  },
  {
    id: 'landsat', name: 'Lentille 30 m', sub: 'Landsat 8 · OLI/TIRS', cost: 3, color: '#fbbf24', icon: 'grid',
    caps: ['optique30', 'cote', 'archive', 'lst'],
    capLabels: ['Optique 30 m', 'Bande côtière', 'Thermique LST', 'Archive'],
    blurb: '30 m, revisite 16 jours, bande côtière et bande thermique 10.',
  },
  {
    id: 'radar', name: 'Radar Sentinel', sub: 'Sentinel-1 · SAR C-band', cost: 4, color: '#38bdf8', icon: 'wave',
    caps: ['radar', 'nuages', 'inondation', 'insar'],
    capLabels: ['Radar SAR', 'Nuages & nuit', 'Inondations', 'InSAR'],
    blurb: 'Voit à travers nuages et nuit ; eau libre, forêt inondée et subsidence.',
  },
  {
    id: 'smap', name: 'Humidimètre', sub: 'SMAP · micro-ondes', cost: 2, color: '#f59e0b', icon: 'drop',
    caps: ['humidite'],
    capLabels: ['Humidité du sol', 'Micro-ondes', 'Nuages'],
    blurb: 'Humidité du sol à travers les nuages, 9–36 km, revisite ~3 jours.',
  },
  {
    id: 'gedi', name: 'Lidar 3D', sub: 'GEDI · Station spatiale', cost: 4, color: '#34d399', icon: 'tree',
    caps: ['lidar', 'biomasse'],
    capLabels: ['Lidar', 'Biomasse', 'Structure 3D'],
    blurb: 'Lidar à forme d’onde : profil sol-canopée, hauteur, biomasse.',
  },
  {
    id: 'emit', name: 'Spectro-Méthane', sub: 'EMIT · imageur spectral', cost: 4, color: '#c084fc', icon: 'cloud',
    caps: ['methane'],
    capLabels: ['Méthane', 'Panaches', 'Hyperspectral'],
    blurb: 'Détecte les panaches ponctuels de méthane au-dessus des sites.',
  },
  {
    id: 'altimetry', name: 'Altimètre', sub: 'SWOT · Jason · S3/6', cost: 3, color: '#22d3ee', icon: 'level',
    caps: ['altimetrie'],
    capLabels: ['Altimétrie', 'Hauteur d’eau', 'Niveaux'],
    blurb: 'Hauteur des lacs, réservoirs et océans par altimétrie radar.',
  },
  {
    id: 'gpm', name: 'Pluviomètre', sub: 'GPM IMERG · 30 min', cost: 2, color: '#60a5fa', icon: 'rain',
    caps: ['pluie'],
    capLabels: ['Pluie 30 min', 'Cyclones', 'Quasi temps réel'],
    blurb: 'Précipitations toutes les 30 minutes, parfaites pour les cyclones.',
  },
];

const EVENTS_FR = [
  {
    id: 'flood', title: 'Crue sous les nuages', tag: 'Catastrophe', place: 'Plaine agricole', color: '#38bdf8', icon: 'wave',
    briefing: "Une plaine agricole est inondée sous une couverture nuageuse persistante. Les secours veulent la carte de l'eau libre dans les heures qui viennent.",
    fact: "Sentinel-1 (SAR) observe à travers les nuages et de nuit ; l'eau calme y apparaît très sombre (réflexion spéculaire).",
    options: [
      { id: 'flood-radar', text: "Cartographier l'eau libre avec un radar SAR à travers les nuages", need: 'radar', needLabel: 'Radar SAR', good: true, result: "Exact : le radar SAR traverse les nuages et distingue l'eau libre, très sombre. La carte est livrée aux secours." },
      { id: 'flood-opt', text: "Utiliser l'image optique la plus fine (30 m)", need: 'optique30', needLabel: 'Optique 30 m', good: false, result: "L'optique ne voit pas le sol sous une couche nuageuse persistante : même à 30 m, la carte serait masquée." },
      { id: 'flood-therm', text: "Se fier aux anomalies thermiques quotidiennes", need: 'thermique', needLabel: 'Thermique / feux', good: false, result: "La thermique détecte les feux et la température de surface, pas l'étendue d'une crue sous les nuages." },
    ],
  },
  {
    id: 'fire', title: 'Front de feu sous nuages bas', tag: 'Incendie', place: 'Forêt de pins', color: '#fb923c', icon: 'fire',
    briefing: "Un front de feu progresse dans une forêt. Des nuages bas recouvrent une partie de la zone et le poste de commandement veut localiser les points chauds actifs dans l'heure.",
    fact: "MODIS et VIIRS détectent les anomalies thermiques dans l'infrarouge moyen et alimentent FIRMS en quasi temps réel.",
    options: [
      { id: 'fire-therm', text: "Détecter les anomalies thermiques quotidiennes (MODIS/VIIRS)", need: 'thermique', needLabel: 'Thermique / feux', good: true, result: "Exact : les anomalies thermiques infrarouge moyen repèrent les points chauds à travers les nuages et alimentent FIRMS en quasi temps réel." },
      { id: 'fire-opt', text: "Attendre le prochain passage optique à 30 m", need: 'optique30', needLabel: 'Optique 30 m', good: false, result: "Trop tard : Landsat ne repasse que tous les 16 jours et les nuages bloquent l'optique. Pour l'urgence, il faut le thermique quotidien." },
      { id: 'fire-soil', text: "Interroger l'humidité du sol à 36 km", need: 'humidite', needLabel: 'Humidité du sol', good: false, result: "L'humidité du sol aide à évaluer le risque en amont, mais ne localise pas les points chauds actifs dans l'heure." },
    ],
  },
  {
    id: 'bloom', title: 'Bloom algal dans la baie', tag: "Qualité de l'eau", place: 'Baie de 2 km', color: '#34d399', icon: 'drop',
    briefing: "Des habitants signalent une eau anormalement verte dans une baie de 2 km de large. L'agence de l'eau veut confirmer un bloom de phytoplancton.",
    fact: "Landsat 8 OLI (30 m, bande côtière) convient aux petites baies ; MODIS (250 m–1 km) est trop grossier pour 2 km.",
    options: [
      { id: 'bloom-opt30', text: "Imager la baie à 30 m avec la bande côtière", need: 'cote', needLabel: 'Bande côtière', good: true, result: "Exact : Landsat 8 OLI à 30 m et sa bande côtière résolvent une baie de 2 km et révèlent l'anomalie de chlorophylle." },
      { id: 'bloom-daily', text: "Utiliser le produit quotidien à 250 m–1 km", need: 'quotidien', needLabel: 'Quotidien 250 m', good: false, result: "MODIS observe chaque jour mais ses pixels de 250 m à 1 km sont trop grossiers pour une baie de 2 km." },
      { id: 'bloom-radar', text: "Mesurer la rugosité de surface par radar", need: 'radar', needLabel: 'Radar SAR', good: false, result: "Le radar mesure la structure et la rugosité, pas les pigments de l'eau : il ne voit pas la chlorophylle." },
    ],
  },
  {
    id: 'methane', title: 'Fuite de méthane sur un site gazier', tag: 'Climat', place: 'Site de stockage', color: '#c084fc', icon: 'cloud',
    briefing: "Un opérateur déclare une fuite mineure. Des images montrent un panache de méthane au-dessus des cuves, invisible à l'œil nu.",
    fact: "EMIT, imageur spectral sur l'ISS, révèle les panaches ponctuels de méthane par leur enhancement au-dessus du fond.",
    options: [
      { id: 'ch4-emit', text: "Imager le panache avec un imageur spectral (EMIT)", need: 'methane', needLabel: 'Spectro-méthane', good: true, result: "Exact : EMIT détecte l'enhancement de méthane au-dessus du fond, rattache le panache aux cuves et permet un suivi rapide." },
      { id: 'ch4-aod', text: "Suivre l'épaisseur optique des aérosols", need: 'aerosols', needLabel: 'Aérosols AOD', good: false, result: "L'AOD mesure la charge en aérosols de la colonne, pas un panache de méthane gazeux." },
      { id: 'ch4-opt', text: "Chercher le gaz sur l'archive optique 30 m", need: 'archive', needLabel: 'Archive optique', good: false, result: "Le méthane est incolore dans les bandes optiques classiques : sans imagerie spectrale, le panache reste invisible." },
    ],
  },
  {
    id: 'drought', title: 'Sécheresse agricole régionale', tag: 'Eau', place: 'Sahel', color: '#fbbf24', icon: 'sun',
    briefing: "La saison des pluies a été déficitaire. Le ministère de l'Agriculture veut repérer les zones en stress hydrique et suivre l'humidité du sol.",
    fact: "SMAP mesure l'humidité du sol en micro-ondes, à travers les nuages, avec une revisite d'environ 3 jours (9–36 km).",
    options: [
      { id: 'drought-smap', text: "Mesurer l'humidité du sol en micro-ondes à travers les nuages", need: 'humidite', needLabel: 'Humidité du sol', good: true, result: "Exact : SMAP fournit une carte régulière de l'humidité du sol à travers les nuages, complétée par le NDVI et la pluie." },
      { id: 'drought-ndvi', text: "Se contenter du NDVI d'une seule image optique", need: 'optique30', needLabel: 'Optique 30 m', good: false, result: "Un NDVI isolé réagit avec retard et ne voit pas l'humidité du sol ; il faut une série temporelle et plusieurs indicateurs." },
      { id: 'drought-alt', text: "Utiliser l'altimétrie pour estimer la pluie", need: 'altimetrie', needLabel: 'Altimètre', good: false, result: "L'altimétrie mesure la hauteur des plans d'eau, pas la pluie ni l'humidité du sol." },
    ],
  },
  {
    id: 'forest', title: 'Biomasse et carbone forestier', tag: 'Écosystème', place: 'Forêt tropicale', color: '#34d399', icon: 'tree',
    briefing: "Un pays veut quantifier la biomasse et la structure verticale de sa forêt pour un programme carbone. Les images optiques ne montrent que la canopée supérieure.",
    fact: "GEDI, lidar à forme d'onde sur l'ISS (~1064 nm), mesure le profil sol-canopée, la hauteur et la biomasse.",
    options: [
      { id: 'forest-lidar', text: "Mesurer le profil vertical de la canopée au lidar", need: 'lidar', needLabel: 'Lidar 3D', good: true, result: "Exact : GEDI enregistre le retour de la canopée jusqu'au sol et fournit hauteur, structure verticale et biomasse, à combiner avec l'optique/SAR." },
      { id: 'forest-ndvi', text: "Estimer la biomasse avec le NDVI seul", need: 'optique30', needLabel: 'Optique 30 m', good: false, result: "Le NDVI sature en forêt dense et ne voit ni la hauteur ni la structure verticale." },
      { id: 'forest-radar', text: "Utiliser une image radar pour la hauteur des arbres", need: 'radar', needLabel: 'Radar SAR', good: false, result: "Le radar apporte une information utile mais la mesure directe de la hauteur et du profil vertical vient du lidar." },
    ],
  },
  {
    id: 'reservoir', title: 'Le réservoir qui se vide', tag: 'Eau', place: 'Grand barrage', color: '#22d3ee', icon: 'level',
    briefing: "Un grand réservoir alimentant plusieurs villes est au plus bas. Le gestionnaire veut suivre la hauteur du plan d'eau pour ajuster les lâchers.",
    fact: "L'altimétrie radar (Jason, Sentinel-3/6, SWOT) mesure la hauteur du plan d'eau ; l'étendue optique complète le volume.",
    options: [
      { id: 'res-alt', text: "Mesurer la hauteur du plan d'eau par altimétrie", need: 'altimetrie', needLabel: 'Altimètre', good: true, result: "Exact : l'altimétrie donne la hauteur d'eau ; combinée à l'étendue optique et à la bathymétrie, elle estime le volume restant." },
      { id: 'res-opt', text: "Cartographier l'étendue optique pour connaître le niveau", need: 'optique30', needLabel: 'Optique 30 m', good: false, result: "L'étendue seule ne donne pas la hauteur du plan d'eau ni le volume : une baisse de surface peut cacher une chute bien plus forte du volume." },
      { id: 'res-rain', text: "Suivre la pluie toutes les 30 minutes", need: 'pluie', needLabel: 'Pluie 30 min', good: false, result: "La pluie est une entrée du bilan, mais ne mesure pas le niveau actuel du réservoir." },
    ],
  },
  {
    id: 'cyclone', title: 'Cyclone tropical en approche', tag: 'Urgence', place: 'Côte densément peuplée', color: '#60a5fa', icon: 'rain',
    briefing: "Un cyclone tropical approche d'une côte densément peuplée. L'état-major veut suivre les pluies intenses et anticiper les inondations.",
    fact: "GPM IMERG fournit des estimations de précipitations toutes les 30 minutes, précieuses pendant le passage d'un cyclone.",
    options: [
      { id: 'cyc-gpm', text: "Suivre la pluie toutes les 30 minutes", need: 'pluie', needLabel: 'Pluie 30 min', good: true, result: "Exact : GPM IMERG fournit une pluie demi-horaire quasi temps réel, idéale pour suivre les bandes pluvieuses du cyclone." },
      { id: 'cyc-opt', text: "Attendre une image optique 30 m dégagée", need: 'optique30', needLabel: 'Optique 30 m', good: false, result: "L'optique est bloquée par les nuages du cyclone et Landsat ne repasse que tous les 16 jours : inadapté à l'urgence." },
      { id: 'cyc-alt', text: "Se contenter de la hauteur de mer par altimétrie", need: 'altimetrie', needLabel: 'Altimètre', good: false, result: "La hauteur de mer peut aider pour la marée de tempête, mais l'état-major a besoin de la pluie demi-horaire pour anticiper les inondations." },
    ],
  },
  {
    id: 'subsidence', title: "La ville s'enfonce", tag: 'Risque', place: 'Métropole', color: '#a78bfa', icon: 'pulse',
    briefing: "Dans une grande ville, le sol s'affaisse dans les quartiers qui pompent leurs nappes. Les bâtiments se fissurent. Il faut cartographier les zones de subsidence.",
    fact: "L'InSAR sur séries Sentinel-1 mesure les déplacements du sol de l'ordre du centimètre par an.",
    options: [
      { id: 'sub-insar', text: "Mesurer les déplacements du sol par InSAR", need: 'insar', needLabel: 'InSAR', good: true, result: "Exact : l'InSAR compare la phase d'images radar successives pour mesurer l'affaissement au centimètre près et le suivre dans le temps." },
      { id: 'sub-opt', text: "Comparer des images optiques avant/après", need: 'optique30', needLabel: 'Optique 30 m', good: false, result: "L'optique ne mesure pas des déplacements de quelques centimètres par an ; il faut la phase radar." },
      { id: 'sub-bio', text: "Suivre la biomasse des arbres urbains", need: 'biomasse', needLabel: 'Lidar / biomasse', good: false, result: "La biomasse végétale ne mesure pas l'affaissement du sol." },
    ],
  },
];

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function makeDeck(seed) {
  const rnd = mulberry32((seed || 1) * 2654435761);
  const arr = EVENTS.map((e) => e.id);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.slice(0, GAME_META.turns);
}
