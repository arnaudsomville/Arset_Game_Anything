/* ORBITE — Eau & Risques : données dérivées des transcripts NASA ARSET
   (Water Resources, Disasters). Dépôt arnaudsomville/Arset_program. */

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
  soil: { name: 'Sol sec', color: '#d6a35c', desc: 'Réflectance intermédiaire qui augmente progressivement vers le NIR puis le SWIR.' },
  burned: { name: 'Zone brûlée', color: '#f97316', desc: 'La végétation verte a disparu : le NIR chute et le SWIR reste élevé.' },
  urban: { name: 'Surface urbaine', color: '#94a3b8', desc: 'Les surfaces minéralisées stockent la chaleur et se refroidissent peu.' },
  flood: { name: 'Inondation', color: '#60a5fa', desc: "L'eau de surface apparaît sombre en optique et lisse (très sombre) en radar." },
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
  K1: 'Lacs, réservoirs & altimétrie',
  K2: 'Budget hydrologique',
  K3: 'Sécheresse & projections',
  K4: 'Cyclones tropicaux',
  K5: 'Chaleur urbaine & vulnérabilité',
  K6: 'InSAR & subsidence',
  K7: 'Glissements de terrain',
};

const MISSION_RULES_FR = {
  lakes: ['K1'],
  budget: ['K2'],
  drought: ['K3'],
  cyclone: ['K4'],
  heat: ['K5'],
  subsidence: ['K6'],
  landslide: ['K7'],
};

const GAME_META_FR = {
  brand: 'ORBITE',
  title: 'ORBITE',
  opus: 'Eau & Risques',
  eyebrow: "NASA ARSET · Console d'observation de l'eau et des risques",
  lead: "Prenez la garde au centre d'observation de l'eau et des catastrophes. Sept alertes : réservoirs, budget du Nil, sécheresse, cyclone, chaleur urbaine, subsidence et glissement de terrain.",
  introSub: "Mesurez l'eau depuis l'espace, lisez radars, thermographies et séries temporelles, puis transformez l'observation en alerte. Tout est fondé sur les transcripts NASA ARSET (Water Resources, Disasters).",
  facts: [
    { value: '7', label: 'alertes eau & risques' },
    { value: '23', label: 'décisions' },
    { value: '~12', label: 'minutes de garde' },
  ],
  minutes: 12,
  theme: 'water',
  endTitle: "La garde des éléments",
  sourceShort: 'Transcripts NASA ARSET · Water Resources, Disasters',
  sourcesHtml: "Les règles et les cas de ce jeu sont tirés des notes de formation du dépôt <code>arnaudsomville/Arset_program</code> : Mapping and Monitoring Lakes and Reservoirs, ATL24 Bathymetry, Water Budgets for River Basin Management (Nil), Remote Sensing-Based Drought Monitoring, NEX-GDDP-CMIP6, Tropical Storms Monitoring, Urban Heat Islands and Heat Vulnerability Indices, SAR for Subsidence with InSAR et Landslide Monitoring.",
};

const MISSIONS_FR = [
  {
    id: 'lakes',
    code: 'ALERTE 01',
    title: 'Le réservoir qui se vide',
    tag: 'Ressources en eau · Lacs & barrages',
    coords: '36,2° N · 114,4° O',
    accent: '#38bdf8',
    icon: 'wave',
    briefing:
      "Un grand réservoir alimentant plusieurs villes est au plus bas. Le gestionnaire veut suivre son niveau et son étendue chaque mois pour ajuster les lâchers d'eau.",
    objective:
      "Calcule l'eau libre, choisis l'altimètre adapté et construis un suivi complet du réservoir.",
    sources: [
      'NASA ARSET — Mapping and Monitoring Lakes and Reservoirs with Satellite Observations, Parts 1–2',
      'NASA ARSET — NASA Satellite Laser Altimetry for Coastal and Near-Shore Bathymetry (ATL24), Part 1/2',
    ],
    debrief: [
      "L'étendue en eau se cartographie par imagerie optique (Landsat, JRC Global Surface Water) ; le niveau est mesuré par altimétrie radar (Jason-2/3, Sentinel-3, Sentinel-6 ; SWOT à venir).",
      "Pour isoler l'eau libre, on utilise un indice comme le NDWI = (Vert − NIR) / (Vert + NIR), qui devient positif sur l'eau.",
      "Étendue + niveau permettent d'estimer la variation de volume stockée dans le réservoir.",
    ],
    beats: [
      {
        id: 'lakes-b1',
        type: 'formula',
        rule: 'K1',
        formulaName: 'NDWI',
        formulaNum: 'Vert − NIR',
        formulaDen: 'Vert + NIR',
        pixelTitle: 'Pixel Sentinel-2 · réservoir',
        placeholder: 'Sélectionnez le vert et le proche infrarouge',
        values: { blue: 0.06, green: 0.14, red: 0.06, nir: 0.04, swir: 0.02 },
        requiredBands: ['green', 'nir'],
        resultNote: 'eau libre',
        prompt:
          "Un pixel Sentinel-2 au-dessus du réservoir est échantillonné. Sélectionne les bandes du NDWI = (Vert − NIR)/(Vert + NIR) pour confirmer qu'il s'agit d'eau libre, puis calcule l'indice.",
        feedbackCorrect:
          "NDWI = (0,14 − 0,04)/(0,14 + 0,04) = 0,56. Un NDWI positif élevé indique de l'eau libre : l'eau réfléchit un peu le vert tandis que le proche infrarouge est fortement absorbé.",
        feedbackWrong:
          "Le NDWI compare le vert et le proche infrarouge : l'eau réfléchit un peu le vert et absorbe fortement le NIR. Sélectionne Vert et Proche infrarouge.",
      },
      {
        id: 'lakes-b2',
        type: 'choice',
        rule: 'K1',
        prompt:
          "L'étendue du réservoir a chuté de 35 %. Quel capteur choisir pour mesurer la hauteur du plan d'eau (niveau) ?",
        options: [
          {
            id: 'lakes-altimetry',
            label: "L'altimétrie radar (Jason-2/3, Sentinel-3, Sentinel-6 ; SWOT en complément)",
            meta: ['Altimétrie radar', 'Jason · Sentinel-3/6', 'SWOT'],
            correct: true,
            feedback:
              "Oui. Les altimètres radar mesurent la hauteur du plan d'eau ; combinés à l'étendue cartographiée par imagerie optique, ils permettent d'estimer le volume du réservoir. SWOT apporte une mesure de niveau et d'étendue complémentaire.",
          },
          {
            id: 'lakes-landsat',
            label: 'Une image Landsat supplémentaire',
            meta: ['Optique', 'Étendue seulement'],
            correct: false,
            feedback:
              "Landsat mesure bien l'étendue en eau (comme le jeu de données JRC Global Surface Water), mais il ne donne pas la hauteur du plan d'eau. Il faut un altimètre.",
          },
          {
            id: 'lakes-modis',
            label: 'MODIS à 250 m',
            meta: ['MODIS', '250 m'],
            correct: false,
            feedback:
              "MODIS suit l'étendue des grandes masses d'eau, mais pas la hauteur du niveau ; il est aussi plus grossier. Pour la hauteur, l'altimétrie est l'outil adapté.",
          },
        ],
      },
      {
        id: 'lakes-b3',
        type: 'choice',
        rule: 'K1',
        prompt:
          "Le gestionnaire veut anticiper la baisse de volume. Quelle combinaison de données choisir ?",
        options: [
          {
            id: 'lakes-combine',
            label:
              "Suivre l'étendue (optique) et le niveau (altimétrie) dans le temps, avec la bathymétrie, pour estimer la variation de volume",
            meta: ['Étendue + niveau', 'Volume', 'Série temporelle'],
            correct: true,
            feedback:
              "Exact. En combinant la surface en eau (Landsat/Sentinel-2, JRC Global Surface Water) et la hauteur d'eau des altimètres (Jason, Sentinel-3/6, SWOT), on obtient une courbe hauteur-surface et une estimation du volume stocké. Les données bathymétriques, comme ATL24 issu d'ICESat-2, précisent la profondeur côtière.",
          },
          {
            id: 'lakes-extent-only',
            label: "Suivre uniquement l'étendue en eau : le niveau est inutile",
            meta: ['Étendue seule'],
            correct: false,
            feedback:
              "L'étendue seule ne dit pas combien de mètres d'eau sont perdus ni quel volume : une baisse de 35 % de surface peut cacher une baisse bien plus forte du volume selon la pente des berges.",
          },
          {
            id: 'lakes-level-only',
            label: "Suivre uniquement le niveau : l'étendue et la bathymétrie sont inutiles",
            meta: ['Niveau seul'],
            correct: false,
            feedback:
              "Le niveau seul ne suffit pas à estimer la surface ni le volume sans relation hauteur-surface/bathymétrie. Les deux se complètent.",
          },
        ],
      },
    ],
  },
  {
    id: 'budget',
    code: 'ALERTE 02',
    title: "Le budget de l'eau du Nil",
    tag: 'Ressources en eau · Budget hydrologique',
    coords: '15,6° N · 32,5° E',
    accent: '#34d399',
    icon: 'pulse',
    briefing:
      "Le bassin du Nil couvre plusieurs pays et manque de mesures au sol. Les gestionnaires veulent comprendre où passe l'eau : pluie, évapotranspiration, écoulement et stockage.",
    objective:
      "Complète le bilan hydrologique, choisis les bons satellites et interprète l'évapotranspiration.",
    sources: [
      'NASA ARSET — Applications of Remote Sensing for River Basin Monitoring: Nile Basin, Session 2/4',
      'NASA ARSET — Using Earth Observations to Monitor Water Budgets for River Basin Management',
    ],
    debrief: [
      "Le bilan hydrologique d'un bassin s'écrit P = ET + Q + ΔS : précipitations = évapotranspiration + écoulement + variation du stockage.",
      "Les observations satellites et modèles fournissent la pluie, l'évapotranspiration (ALEXI, deux sources d'énergie), l'humidité du sol et le stockage total d'eau (GRACE/GRACE-FO).",
      "L'évapotranspiration est un flux difficile à mesurer et très variable ; dans le bassin du Nil, une grande partie de l'eau retourne à l'atmosphère par ET plutôt que par le fleuve.",
    ],
    beats: [
      {
        id: 'budget-b1',
        type: 'choice',
        rule: 'K2',
        prompt: 'Complète le bilan hydrologique d’un bassin : précipitations = ?',
        options: [
          {
            id: 'budget-eq',
            label: 'Évapotranspiration + écoulement + variation du stockage',
            meta: ['P = ET + Q + ΔS'],
            correct: true,
            feedback:
              "Exact. Le bilan hydrologique relie précipitations (P), évapotranspiration (ET), écoulement de surface et souterrain (Q) et variation du stockage (ΔS : eau du sol, nappes, lacs, neige).",
          },
          {
            id: 'budget-flow-only',
            label: "Écoulement du fleuve uniquement",
            meta: ['P = Q seulement'],
            correct: false,
            feedback:
              "Non : une grande partie de l'eau retourne à l'atmosphère par évapotranspiration, et le stockage varie (sols, nappes, lacs). L'écoulement seul ne représente souvent qu'une fraction de P.",
          },
          {
            id: 'budget-storage-only',
            label: "Stockage seul, l'évapotranspiration est négligeable",
            meta: ['ET négligée'],
            correct: false,
            feedback:
              "L'évapotranspiration est un flux majeur, surtout dans les zones chaudes et humides comme le bassin du Nil ; elle est difficile à mesurer mais ne peut pas être ignorée.",
          },
        ],
      },
      {
        id: 'budget-b2',
        type: 'choice',
        rule: 'K2',
        line: {
          title: "Flux d'eau mensuels dans le bassin du Nil (indice relatif)",
          caption: 'Bilan hydrologique schématique',
          x: ['Jan', 'Mar', 'Mai', 'Juil', 'Sep', 'Nov'],
          yMin: 0,
          yMax: 1,
          yFormat: (v) => v.toFixed(1),
          series: [
            { name: 'Pluie', color: '#38bdf8', data: [0.2, 0.3, 0.4, 0.9, 0.7, 0.3] },
            { name: 'Évapotranspiration', color: '#fbbf24', data: [0.5, 0.6, 0.7, 0.8, 0.7, 0.5] },
            { name: 'Écoulement', color: '#34d399', data: [0.15, 0.2, 0.25, 0.5, 0.4, 0.2] },
          ],
        },
        prompt:
          "Le graphe compare pluie, évapotranspiration et écoulement. Quelle conclusion pour la gestion du bassin ?",
        options: [
          {
            id: 'budget-et-key',
            label:
              "Une grande partie de l'eau repart par évapotranspiration : il faut la mesurer (ALEXI) et suivre le stockage (GRACE) pour fermer le bilan",
            meta: ['ET dominante', 'ALEXI + GRACE'],
            correct: true,
            feedback:
              "Oui. L'évapotranspiration est un poste majeur du bilan, souvent supérieur à l'écoulement du fleuve. On l'estime avec des modèles comme ALEXI (balance d'énergie à deux sources, pilotée par la température de surface) et on suit la variation de stockage avec GRACE/GRACE-FO.",
          },
          {
            id: 'budget-flow-all',
            label: "L'écoulement du fleuve représente toute l'eau disponible : les autres termes sont négligeables",
            meta: ['Écoulement seul'],
            correct: false,
            feedback:
              "Non : dans le bassin du Nil, une grande partie de l'eau s'évapore ou est consommée par la végétation. Ignorer ET et ΔS fausse complètement le bilan.",
          },
          {
            id: 'budget-rain-only',
            label: "Il suffit de mesurer la pluie : les autres termes se déduisent toujours sans erreur",
            meta: ['Pluie seule'],
            correct: false,
            feedback:
              "La pluie est l'entrée du bilan, mais ET et ΔS sont difficiles à estimer et varient fortement. Il faut des produits dédiés et des mesures de validation.",
          },
        ],
      },
      {
        id: 'budget-b3',
        type: 'choice',
        rule: 'K2',
        prompt:
          "Quel jeu de données satellites choisir pour suivre le stockage total d'eau (nappes + sols + surface) à l'échelle du bassin ?",
        options: [
          {
            id: 'budget-grace',
            label: 'GRACE / GRACE-FO',
            meta: ['Gravité', 'Stockage total d’eau'],
            correct: true,
            feedback:
              "GRACE/GRACE-FO mesure les variations du champ de gravité et fournit l'anomalie de stockage total d'eau, de la canopée aux nappes profondes. ALEXI fournit l'évapotranspiration, les systèmes d'assimilation (LDAS) l'humidité du sol, et les mesures in situ restent utiles pour la validation.",
          },
          {
            id: 'budget-smap',
            label: 'SMAP seul',
            meta: ['Humidité de surface'],
            correct: false,
            feedback:
              "SMAP mesure l'humidité du sol de surface et de la zone racinaire à l'échelle régionale, mais pas le stockage total incluant les nappes profondes.",
          },
          {
            id: 'budget-landsat',
            label: 'Landsat seul',
            meta: ['Étendue / végétation'],
            correct: false,
            feedback:
              "Landsat observe l'occupation des sols et l'étendue d'eau, pas la variation intégrée du stockage total d'eau.",
          },
        ],
      },
    ],
  },
  {
    id: 'drought',
    code: 'ALERTE 03',
    title: 'Quelle sécheresse ?',
    tag: 'Ressources en eau · Sécheresse',
    coords: '14,0° N · 8,0° E',
    accent: '#fbbf24',
    icon: 'sun',
    briefing:
      "Le pays observe un déficit de pluie depuis plusieurs mois. Les responsables doivent qualifier la sécheresse et anticiper son évolution pour l'agriculture et les réservoirs.",
    objective:
      "Distingue les types de sécheresse, choisis les indicateurs et interprète les projections climatiques.",
    sources: [
      'NASA ARSET — Remote Sensing-Based Drought Monitoring, Session 1/2',
      'NASA ARSET — Drought Monitoring, Prediction and Projection using NASA Earth System Data',
      'NASA ARSET — Extreme Weather Statistics with NEX-GDDP-CMIP6',
    ],
    debrief: [
      "Trois types s'enchaînent : météorologique (déficit de pluie, semaines à mois), agricole (déficit d'eau du sol et stress des cultures), hydrologique (déficit durable des réservoirs, lacs et nappes, souvent > 6 mois).",
      "Les indicateurs combinent précipitations, végétation (NDVI), humidité du sol et stockage d'eau (GRACE).",
      "Les projections NEX-GDDP-CMIP6, désagrégées quotidiennement, permettent d'estimer l'évolution des extrêmes pour l'adaptation.",
    ],
    beats: [
      {
        id: 'drought-b1',
        type: 'choice',
        rule: 'K3',
        prompt:
          "Les réservoirs et les nappes baissent depuis plus de six mois, sans que les cultures soient encore fortement touchées cette saison. De quel type de sécheresse s'agit-il ?",
        options: [
          {
            id: 'drought-hydro',
            label: 'Sécheresse hydrologique',
            meta: ['> 6 mois', 'Réservoirs, lacs, nappes'],
            correct: true,
            feedback:
              "Oui. La sécheresse hydrologique résulte d'un déficit persistant des précipitations (et de la fonte des neiges) qui se répercute sur les réservoirs, lacs, zones humides et eaux souterraines ; elle apparaît généralement plus tard, après plus de six mois.",
          },
          {
            id: 'drought-meteo',
            label: 'Sécheresse météorologique',
            meta: ['Quelques semaines'],
            correct: false,
            feedback:
              "La sécheresse météorologique est un déficit de précipitations par rapport à la normale, sur quelques semaines à six mois. Ici les réservoirs et nappes sont touchés depuis plus de six mois : c'est hydrologique.",
          },
          {
            id: 'drought-agri',
            label: 'Sécheresse agricole',
            meta: ['Stress des cultures'],
            correct: false,
            feedback:
              "La sécheresse agricole concerne le déficit d'eau du sol et le stress des cultures ; elle suit la sécheresse météorologique. Ici le signal principal est le déficit persistant des réservoirs et nappes.",
          },
        ],
      },
      {
        id: 'drought-b2',
        type: 'choice',
        rule: 'K3',
        prompt:
          "Pour un suivi complet de la sécheresse agricole, quels indicateurs satellites combiner ?",
        options: [
          {
            id: 'drought-indicators',
            label: 'Précipitations, NDVI/végétation, humidité du sol et stockage d’eau (GRACE)',
            meta: ['Précipitations', 'NDVI', 'Humidité du sol', 'GRACE'],
            correct: true,
            feedback:
              "Exact. On suit la sécheresse avec plusieurs familles d'indicateurs : précipitations, végétation (NDVI/ET), humidité du sol et stockage total d'eau (GRACE). Aucun indicateur seul ne capture tous les types de sécheresse.",
          },
          {
            id: 'drought-ndvi-only',
            label: 'Le NDVI seul',
            meta: ['NDVI seul'],
            correct: false,
            feedback:
              "Le NDVI est un bon indicateur de stress végétal, mais il réagit avec retard et ne voit ni les précipitations, ni l'humidité du sol, ni les réservoirs. Il faut le combiner.",
          },
          {
            id: 'drought-rain-only',
            label: 'La pluie seule, car elle suffit à décrire tous les types de sécheresse',
            meta: ['Pluie seule'],
            correct: false,
            feedback:
              "La pluie décrit la sécheresse météorologique, mais pas le déficit d'eau du sol (agricole) ni celui des réservoirs et nappes (hydrologique).",
          },
        ],
      },
      {
        id: 'drought-b3',
        type: 'choice',
        rule: 'K3',
        prompt:
          "Le gouvernement veut anticiper les sécheresses extrêmes d'ici 2050. Quel outil choisir ?",
        options: [
          {
            id: 'drought-nex-gddp',
            label:
              "Les projections climatiques désagrégées NEX-GDDP-CMIP6 et des statistiques d'événements extrêmes",
            meta: ['CMIP6', 'Désagrégation quotidienne', "Scénarios d'émissions"],
            correct: true,
            feedback:
              "Oui. NEX-GDDP-CMIP6 fournit des projections quotidiennes désagrégées issues des modèles CMIP6, sous différents scénarios d'émissions. On en extrait des statistiques d'événements extrêmes (sécheresses, pluies intenses) pour l'adaptation, en documentant les incertitudes des modèles.",
          },
          {
            id: 'drought-one-image',
            label: "Une seule image Landsat de l'année dernière",
            meta: ['Image unique'],
            correct: false,
            feedback:
              "Une image unique ne dit rien de la projection climatique future ; il faut des ensembles de modèles et des scénarios d'émissions.",
          },
          {
            id: 'drought-one-model',
            label: 'Un seul modèle climatique, sans scénario ni incertitude',
            meta: ['Un modèle'],
            correct: false,
            feedback:
              "Les projections doivent comparer plusieurs modèles et scénarios, et documenter l'incertitude ; un seul modèle donnerait une fausse impression de précision.",
          },
        ],
      },
    ],
  },
  {
    id: 'cyclone',
    code: 'ALERTE 04',
    title: 'Le cyclone approche',
    tag: 'Risques · Cyclones tropicaux',
    coords: '27,9° N · 82,5° O',
    accent: '#38bdf8',
    icon: 'wind',
    briefing:
      "Un cyclone tropical approche d'une côte densément peuplée. L'état-major veut suivre les pluies, les vents, la marée de tempête et anticiper les inondations.",
    objective:
      "Classe la tempête, choisis les produits satellites adaptés et interprète les impacts.",
    sources: [
      'NASA ARSET — An Overview of Tropical Storms and Their Impacts, Session 1/2',
      'NASA ARSET — Monitoring Conditions During and After Tropical Storms, Session 2/2',
    ],
    debrief: [
      "Les cyclones tropicaux sont classés par leurs vents soutenus : tempête tropicale ~63–117 km/h, ouragan/typhon ≥ 119 km/h (catégorie 1 : 119–153 km/h, catégorie 5 : > 250 km/h).",
      "Les observations combinent imagerie MODIS/VIIRS, pluie demi-horaire GPM IMERG, vents et pression de surface du modèle GEOS-5, et les alertes GDACS.",
      "Les dangers sont multiples : vents destructeurs, pluies intenses et inondations, marée de tempête et glissements de terrain.",
    ],
    beats: [
      {
        id: 'cyclone-b1',
        type: 'choice',
        rule: 'K4',
        prompt: 'Un cyclone a des vents soutenus de 125 km/h. Dans quelle catégorie se situe-t-il ?',
        options: [
          {
            id: 'cyc-cat1',
            label: 'Ouragan / typhon de catégorie 1',
            meta: ['119–153 km/h', 'Saffir-Simpson'],
            correct: true,
            feedback:
              "Exact. Dès 119 km/h, on parle d'ouragan (Atlantique) ou de typhon (Pacifique). La catégorie 1 de l'échelle Saffir-Simpson couvre 119–153 km/h ; la catégorie 5 dépasse 250 km/h.",
          },
          {
            id: 'cyc-storm',
            label: 'Tempête tropicale',
            meta: ['63–117 km/h'],
            correct: false,
            feedback:
              "Une tempête tropicale a des vents soutenus d'environ 63 à 117 km/h. À 125 km/h, on est déjà dans l'ouragan/typhon de catégorie 1.",
          },
          {
            id: 'cyc-cat5',
            label: 'Ouragan de catégorie 5',
            meta: ['> 250 km/h'],
            correct: false,
            feedback:
              "La catégorie 5 correspond à des vents supérieurs à 250 km/h. 125 km/h correspond à la catégorie 1.",
          },
        ],
      },
      {
        id: 'cyclone-b2',
        type: 'choice',
        rule: 'K4',
        prompt:
          "Le cyclone approche des côtes. Quelle combinaison de produits utiliser pour suivre les pluies intenses et les conditions de surface ?",
        options: [
          {
            id: 'cyc-combo',
            label:
              "La pluie demi-horaire de GPM IMERG, l'imagerie MODIS/VIIRS et les vents/pression de GEOS-5",
            meta: ['GPM IMERG', 'MODIS / VIIRS', 'GEOS-5'],
            correct: true,
            feedback:
              "Oui. IMERG (GPM) fournit des estimations de précipitations toutes les demi-heures, très utiles pendant le passage du cyclone ; MODIS/VIIRS et Worldview suivent la structure nuageuse, et GEOS-5 fournit vents et pression de surface en quasi temps réel.",
          },
          {
            id: 'cyc-landsat',
            label: 'Une image Landsat par jour',
            meta: ['Landsat', 'Revisite 16 jours'],
            correct: false,
            feedback:
              "Landsat ne repasse que tous les 16 jours avec 185 km de fauchée : ce n'est pas adapté au suivi d'un cyclone qui évolue en heures. Il faut des capteurs fréquents comme GPM IMERG et les satellites géostationnaires.",
          },
          {
            id: 'cyc-rain-only',
            label: 'Uniquement la pluie : le vent et la marée de tempête n’ont pas d’impact',
            meta: ['Pluie seule'],
            correct: false,
            feedback:
              "Les vents et la marée de tempête sont des dangers majeurs (destruction, submersion côtière) en plus des pluies et inondations. Il faut suivre les trois.",
          },
        ],
      },
      {
        id: 'cyclone-b3',
        type: 'choice',
        rule: 'K4',
        prompt:
          "Le cyclone est passé. Quelles données privilégier pour cartographier les inondations côtières et l'étendue des dégâts ?",
        options: [
          {
            id: 'cyc-after',
            label:
              "Des images optiques et radar (SAR) avant/après, complétées par les outils de suivi des inondations",
            meta: ['Optique + SAR', 'Avant / après', 'GDACS & outils inondations'],
            correct: true,
            feedback:
              "Exact. Après le passage, on compare images optiques et SAR avant/après pour cartographier les inondations et les dégâts ; le SAR voit à travers les nuages résiduels. Des outils comme le Global Flood Monitoring System, le Dartmouth Flood Observatory et GDACS complètent l'analyse.",
          },
          {
            id: 'cyc-nothing',
            label: 'Aucune donnée après : le cyclone est terminé, les inondations aussi',
            meta: ['Rien après'],
            correct: false,
            feedback:
              "Les inondations et dégâts persistent parfois longtemps après le passage du cyclone. Le suivi post-événement est essentiel pour les secours et l'évaluation.",
          },
          {
            id: 'cyc-wind-only',
            label: 'Seulement les mesures de vent',
            meta: ['Vents seuls'],
            correct: false,
            feedback:
              "Les vents ne cartographient ni l'étendue des inondations ni les dégâts au sol. Il faut l'imagerie optique/SAR avant/après.",
          },
        ],
      },
    ],
  },
  {
    id: 'heat',
    code: 'ALERTE 05',
    title: 'La ville qui surchauffe',
    tag: 'Risques · Îlots de chaleur',
    coords: '33,4° N · 112,1° O',
    accent: '#f97316',
    icon: 'sun',
    briefing:
      "Une canicule frappe une métropole. Les quartiers du centre sont bien plus chauds que les parcs voisins. La mairie veut cibler les interventions auprès des populations vulnérables.",
    objective:
      "Lis la température de surface, repère les zones chaudes et fraîches, puis construis un indice de vulnérabilité.",
    sources: [
      'NASA ARSET — Introduction to Thermal Remote Sensing and Applications in Urban Heat Island Mapping',
      'NASA ARSET — Satellite Remote Sensing for Measuring Urban Heat Islands and Constructing Heat Vulnerability Indices, Part 3/4',
    ],
    debrief: [
      "La télédétection thermique mesure la température de surface (LST) — bande 10 de Landsat, ECOSTRESS, MODIS — et non la température de l'air ; elle révèle l'îlot de chaleur de surface.",
      "Les surfaces minérales stockent la chaleur, tandis que la végétation et l'eau rafraîchissent par évapotranspiration et ombrage.",
      "Un indice de vulnérabilité à la chaleur (HVI) combine l'exposition (LST, population) et la vulnérabilité socio-économique (âge, revenu, santé, accès à la climatisation), souvent par z-scores par quartier.",
    ],
    beats: [
      {
        id: 'heat-b1',
        type: 'choice',
        rule: 'K5',
        prompt:
          "Quelle grandeur mesurent les capteurs thermiques comme la bande 10 de Landsat pour cartographier l'îlot de chaleur urbain ?",
        options: [
          {
            id: 'heat-lst',
            label: "La température de surface (LST), différente de la température de l'air",
            meta: ['Thermique', 'LST', 'Bande 10 Landsat'],
            correct: true,
            feedback:
              "Oui. La bande thermique (B10 sur Landsat 8/9, ECOSTRESS, MODIS) mesure la température radiative de surface. C'est un proxy de l'îlot de chaleur de surface ; elle peut différer de la température de l'air mesurée par les stations.",
          },
          {
            id: 'heat-air',
            label: "La température de l'air à 2 m",
            meta: ['Stations au sol'],
            correct: false,
            feedback:
              "La température de l'air est mesurée par des stations au sol ; les satellites thermiques mesurent la température de surface (LST), qui est liée mais distincte.",
          },
          {
            id: 'heat-ndvi',
            label: 'Le NDVI visible/proche infrarouge',
            meta: ['Visible / NIR'],
            correct: false,
            feedback:
              "Le NDVI mesure la végétation, pas la température. Il peut expliquer les différences de rafraîchissement par évapotranspiration, mais la LST vient des bandes thermiques.",
          },
        ],
      },
      {
        id: 'heat-b2',
        type: 'grid',
        rule: 'K5',
        palette: 'heat',
        cols: 7,
        cells: buildCells(
          [
            'MMHHHMM',
            'MHHHHHM',
            'MHHCCMM',
            'MHHHHHM',
            'MMCHCMM',
          ],
          {
            H: { kind: 'hot', value: 0.92, spread: 0.1 },
            M: { kind: 'mid', value: 0.48, spread: 0.15 },
            C: { kind: 'cool', value: 0.12, spread: 0.1 },
          },
        ),
        legend: { low: 'frais', high: 'chaud' },
        prompt:
          "Voici la température de surface d'un quartier (bleu = frais, rouge = chaud). Le centre est densément bâti, avec un parc et un plan d'eau.",
        steps: [
          {
            target: 'hot',
            prompt: "Étape 1/2 — Clique sur un pixel d'îlot de chaleur (surface très chaude)",
            hint: "Le centre minéralisé et dense stocke la chaleur et se refroidit peu.",
            wrong:
              "Ce pixel n'est pas le plus chaud : cherche une zone rouge/orange, au cœur du tissu urbain dense.",
            done: 'Exact : le cœur urbain minéralisé est nettement plus chaud.',
          },
          {
            target: 'cool',
            prompt: 'Étape 2/2 — Clique sur un pixel frais (parc, eau ou végétation dense)',
            hint: "La végétation et l'eau rafraîchissent par évapotranspiration et ombrage.",
            wrong:
              "Ce pixel reste chaud ou tiède (jaune/orange). Cherche un pixel bleu, associé à un parc ou un plan d'eau.",
            done: "Bien vu : le parc crée un îlot de fraîcheur.",
          },
        ],
        feedbackTitle: "Îlot de chaleur repéré",
        feedbackCorrect:
          "Le contraste entre le centre minéralisé (chaud) et le parc (frais) illustre l'îlot de chaleur de surface. La végétation réduit la température par évapotranspiration et ombrage ; l'eau joue aussi un rôle rafraîchissant.",
      },
      {
        id: 'heat-b3',
        type: 'choice',
        rule: 'K5',
        prompt:
          "La mairie veut prioriser les quartiers pour ouvrir des centres de rafraîchissement. Quel indicateur construire ?",
        options: [
          {
            id: 'heat-hvi',
            label:
              "Un indice de vulnérabilité à la chaleur (HVI) combinant exposition (LST, population) et vulnérabilité socio-économique",
            meta: ['Indice de vulnérabilité', 'LST + population + socio-éco', 'Z-scores'],
            correct: true,
            feedback:
              "Exact. Un HVI agrège des indicateurs d'exposition (température de surface, population, îlots de chaleur) et de vulnérabilité (âge, revenu, santé, accès aux soins ou à la climatisation), souvent standardisés en z-scores par unité géographique. Attention : les choix méthodologiques influencent le classement.",
          },
          {
            id: 'heat-lst-only',
            label: 'Classer les quartiers uniquement par la température de surface la plus élevée',
            meta: ['LST seule'],
            correct: false,
            feedback:
              "La LST identifie l'exposition mais ignore qui vit là et sa vulnérabilité (personnes âgées, faible revenu, santé, accès aux soins). Un quartier très chaud mais peu vulnérable n'est pas la même priorité.",
          },
          {
            id: 'heat-average',
            label: 'Utiliser la moyenne de LST de toute la ville, sans données socio-économiques',
            meta: ['Moyenne ville'],
            correct: false,
            feedback:
              "Une moyenne masque les disparités entre quartiers et ne dit pas où sont les populations vulnérables. Il faut une échelle fine et des données socio-économiques.",
          },
        ],
      },
    ],
  },
  {
    id: 'subsidence',
    code: 'ALERTE 06',
    title: "La ville qui s'enfonce",
    tag: 'Risques · Subsidence & InSAR',
    coords: '19,4° N · 99,1° O',
    accent: '#a78bfa',
    icon: 'pulse',
    briefing:
      "Dans une grande ville, le sol s'affaisse dans certains quartiers qui pompent leurs nappes phréatiques. Les bâtiments se fissurent. Les autorités veulent cartographier les zones de subsidence.",
    objective:
      "Comprends la mesure InSAR, repère les zones qui s'enfoncent et propose un suivi.",
    sources: [
      'NASA ARSET — Measuring Surface Subsidence due to Groundwater Extraction with InSAR, Part 2/3',
      'NASA ARSET — An Introduction to Synthetic Aperture Radar (SAR) and Its Applications',
    ],
    debrief: [
      "L'InSAR compare la phase d'images radar acquises à deux dates ; un interférogramme mesure le déplacement du sol entre les deux acquisitions.",
      "La phase est enroulée modulo 2π : il faut des séries temporelles et des paires cohérentes pour lever l'ambiguïté et suivre l'affaissement.",
      "Sentinel-1 et ALOS-2 fournissent des séries adaptées ; un affaissement lié au pompage des nappes peut atteindre plusieurs centimètres par an.",
    ],
    beats: [
      {
        id: 'sub-b1',
        type: 'choice',
        rule: 'K6',
        prompt:
          "Quelle technique utiliser pour mesurer un affaissement du sol de quelques centimètres par an depuis l'espace ?",
        options: [
          {
            id: 'sub-insar',
            label: "L'interférométrie radar (InSAR) sur des séries d'images Sentinel-1 ou ALOS-2",
            meta: ['Phase radar', 'Sentinel-1 / ALOS-2', 'Interférogramme'],
            correct: true,
            feedback:
              "Oui. L'InSAR exploite la phase des images radar acquises à des dates différentes : la différence de phase forme un interférogramme qui mesure le déplacement du sol le long de la visée satellite, avec une sensibilité centimétrique.",
          },
          {
            id: 'sub-landsat',
            label: 'Comparer visuellement des images Landsat avant/après',
            meta: ['Optique', 'Photos'],
            correct: false,
            feedback:
              "L'optique ne mesure pas des déplacements de quelques centimètres par an ; il faut la phase radar (InSAR).",
          },
          {
            id: 'sub-ndvi',
            label: 'Suivre la baisse du NDVI des bâtiments',
            meta: ['NDVI'],
            correct: false,
            feedback:
              "Le NDVI mesure la végétation : les bâtiments n'ont pas de NDVI, et la végétation ne mesure pas l'affaissement du sol.",
          },
        ],
      },
      {
        id: 'sub-b2',
        type: 'grid',
        rule: 'K6',
        palette: 'heat',
        cols: 7,
        cells: buildCells(
          [
            'CCMMMCC',
            'CMHHHMC',
            'MHHHHHM',
            'CMHHHMC',
            'CCMMMCC',
          ],
          {
            H: { kind: 'hot', value: 0.92, spread: 0.1 },
            M: { kind: 'mid', value: 0.48, spread: 0.15 },
            C: { kind: 'clean', value: 0.12, spread: 0.1 },
          },
        ),
        legend: { low: 'stable', high: 'affaissement' },
        prompt:
          "Voici la carte de déplacement du sol (rouge = affaissement fort, bleu = stable) autour de la zone de pompage.",
        steps: [
          {
            target: 'hot',
            prompt: "Étape 1/2 — Clique sur une zone de fort affaissement",
            hint: "Le pompage intense des nappes fait s'affaisser le sol, souvent au centre de l'agglomération.",
            wrong:
              "Ce pixel est en bordure ou stable (jaune/bleu). Cherche une zone rouge, au cœur de l'affaissement.",
            done: "Exact : cette zone s'affaisse fortement.",
          },
          {
            target: 'clean',
            prompt: 'Étape 2/2 — Clique sur une zone stable de référence',
            hint: "On compare la zone d'affaissement à un secteur stable.",
            wrong:
              "Ce pixel est encore dans la zone d'affaissement ou sa bordure. Cherche un pixel bleu, stable.",
            done: "Bien : cette zone stable sert de référence.",
          },
        ],
        feedbackTitle: 'Cuvette de subsidence cartographiée',
        feedbackCorrect:
          "La carte révèle une cuvette d'affaissement centrée sur la zone de pompage. Un interférogramme fournit une mesure relative entre acquisitions ; pour obtenir une vitesse fiable en cm/an, on utilise des séries temporelles cohérentes.",
      },
      {
        id: 'sub-b3',
        type: 'choice',
        rule: 'K6',
        prompt:
          "Un interférogramme montre des franges serrées autour de la zone pompée. Pourquoi utiliser une série temporelle d'images plutôt qu'une seule paire ?",
        options: [
          {
            id: 'sub-timeseries',
            label:
              "Pour lever l'ambiguïté de phase (modulo 2π), réduire le bruit atmosphérique et estimer une vitesse d'affaissement fiable",
            meta: ['Séries temporelles', 'Ambiguïté 2π', 'Cohérence'],
            correct: true,
            feedback:
              "Exact. La phase interférométrique est enroulée modulo 2π (ambiguïté) et une paire unique contient aussi du bruit atmosphérique et des déphasages. Une série temporelle de paires cohérentes permet de suivre l'évolution, de distinguer l'affaissement réel et d'estimer une vitesse en mm ou cm par an.",
          },
          {
            id: 'sub-one-pair',
            label: 'Une seule paire suffit : la phase donne directement un déplacement absolu sans ambiguïté',
            meta: ['Une paire'],
            correct: false,
            feedback:
              "La phase mesurée est modulo 2π (enroulée) : une seule paire ne donne pas un déplacement absolu sans hypothèses. Les séries temporelles et les méthodes de déroulement sont nécessaires.",
          },
          {
            id: 'sub-pretty',
            label: "Pour faire une jolie carte : la science n'a pas besoin de quantifier",
            meta: ['Visuel seulement'],
            correct: false,
            feedback:
              "La quantification (vitesse en mm/an, incertitude, cohérence) est essentielle pour dimensionner les travaux, alerter les habitants et suivre l'effet des mesures de réduction du pompage.",
          },
        ],
      },
    ],
  },
  {
    id: 'landslide',
    code: 'ALERTE 07',
    title: 'La pente qui a cédé',
    tag: 'Risques · Glissements de terrain',
    coords: '27,7° N · 85,3° E',
    accent: '#facc15',
    icon: 'mountain',
    briefing:
      "Après des pluies de mousson intenses, un versant s'est effondré au-dessus d'un village. Les secours veulent une carte rapide des glissements et des zones encore menacées.",
    objective:
      "Choisis les images qui encadrent l'événement, repère le glissement et évalue le risque.",
    sources: [
      'NASA ARSET — Mapping Landslide Occurrence Using Earth Observations, Part 2/3',
      'NASA ARSET — Remote Sensing for Landslide Science and Disaster Planning, Part 1/3',
    ],
    debrief: [
      "Pour cartographier un glissement de terrain, il faut des images qui encadrent l'événement déclencheur (avant/après la pluie ou le séisme) et une résolution adaptée.",
      "On compare les images optiques et/ou radar avant/après ; les changements de réflectance et de texture révèlent la cicatrice et le dépôt.",
      "Les outils automatisés d'inventaire et les facteurs de prédisposition (pente, géologie, pluie, occupation des sols) aident à évaluer la susceptibilité des autres versants.",
    ],
    beats: [
      {
        id: 'land-b1',
        type: 'choice',
        rule: 'K7',
        prompt:
          "Quelles images choisir pour cartographier précisément le glissement de terrain survenu après les pluies ?",
        options: [
          {
            id: 'land-before-after',
            label: "Des images haute résolution acquises avant et après l'événement déclencheur",
            meta: ['Avant + après', 'Haute résolution', 'Optique / SAR'],
            correct: true,
            feedback:
              "Oui. Une cartographie fiable compare des images qui encadrent l'événement (avant/après les pluies) à haute résolution. Les différences de réflectance, de texture et de morphologie révèlent la cicatrice et le dépôt ; le SAR peut aider sous les nuages.",
          },
          {
            id: 'land-after-only',
            label: "Une seule image après l'événement",
            meta: ['Une image'],
            correct: false,
            feedback:
              "Une seule image après l'événement ne permet pas de distinguer un glissement récent d'un sol nu ou d'un rocher préexistant. Il faut une référence avant.",
          },
          {
            id: 'land-annual',
            label: 'Une seule image annuelle basse résolution',
            meta: ['Annuelle', 'Basse résolution'],
            correct: false,
            feedback:
              "Une image annuelle basse résolution ne correspond pas au moment de l'événement et ne voit pas les glissements de petite taille. Il faut des images avant/après de résolution adaptée.",
          },
        ],
      },
      {
        id: 'land-b2',
        type: 'choice',
        rule: 'K7',
        prompt:
          "Quels facteurs combiner aux observations satellites pour évaluer la susceptibilité des autres versants ?",
        options: [
          {
            id: 'land-factors',
            label: "La pente (modèle numérique de terrain), les précipitations, la géologie et l'occupation des sols",
            meta: ['Pente / DEM', 'Pluie', 'Géologie', 'Occupation des sols'],
            correct: true,
            feedback:
              "Exact. La susceptibilité aux glissements combine des facteurs de prédisposition (pente issue d'un MNT/DEM, géologie, occupation du sol) et des déclencheurs météorologiques (pluies intenses, fonte). Les observations satellites fournissent aussi l'inventaire des glissements passés.",
          },
          {
            id: 'land-slope-only',
            label: 'La pente seule suffit',
            meta: ['Pente seule'],
            correct: false,
            feedback:
              "La pente est un facteur majeur mais pas unique : sans pluie, géologie et occupation du sol, on ne peut pas évaluer qui est menacé et quand.",
          },
          {
            id: 'land-rain-only',
            label: 'La pluie de la semaine seule',
            meta: ['Pluie seule'],
            correct: false,
            feedback:
              "La pluie est un déclencheur, mais des versants raides et fragiles peuvent glisser pour des pluies moindres ; la pente, la géologie et l'état de surface comptent aussi.",
          },
        ],
      },
      {
        id: 'land-b3',
        type: 'choice',
        rule: 'K7',
        prompt:
          "Des nuages persistent après la catastrophe. Quelle stratégie permet malgré tout de cartographier les glissements et prioriser les secours ?",
        options: [
          {
            id: 'land-sar',
            label:
              "Combiner imagerie optique quand elle est disponible et radar SAR à travers les nuages, avec un inventaire automatisé pour prioriser",
            meta: ['SAR + optique', 'Nuages / nuit', 'Inventaire rapide'],
            correct: true,
            feedback:
              "Oui. Le SAR observe à travers les nuages et de nuit ; combiné aux images optiques disponibles et à des outils d'inventaire automatisé (souvent open source), il accélère la cartographie des glissements et le ciblage des zones les plus touchées pour les secours.",
          },
          {
            id: 'land-wait-clouds',
            label: 'Attendre que les nuages se dissipent avant toute cartographie',
            meta: ['Attendre'],
            correct: false,
            feedback:
              "Attendre retarde les secours. Le radar SAR voit à travers les nuages et peut être utilisé immédiatement, en complément de l'optique.",
          },
          {
            id: 'land-no-auto',
            label: "Exclure tout outil automatique : seul le visuel manuel image par image est fiable",
            meta: ['Manuel uniquement'],
            correct: false,
            feedback:
              "Les outils automatisés d'inventaire, validés par des analystes, accélèrent considérablement la cartographie rapide après un événement ; l'œil humain reste utile pour le contrôle qualité.",
          },
        ],
      },
    ],
  },
];
