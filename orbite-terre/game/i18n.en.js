/* ORBITE — English content overlay (original volume). */
const DATA_EN = {
  BAND_LABELS: { blue: 'Blue', green: 'Green', red: 'Red', nir: 'Near-infrared', swir: 'SWIR' },
  GAME_META: {
    title: 'ORBITE',
    opus: 'Original volume',
    eyebrow: 'NASA ARSET · Earth Observation Console',
    lead: 'Take the watch at the Earth observation center. Five alerts, five terrains: wildfire, drought, flood beneath the canopy, algal bloom and machine-learning land cover mapping.',
    introSub: 'Choose the right sensor, read spectral signatures and radar returns, then decide like an analyst. Everything is based on NASA ARSET training transcripts.',
    facts: [
      { value: '5', label: 'alerts in the field' },
      { value: '35', label: 'ARSET transcripts synthesized' },
      { value: '1', label: 'watch to stand' },
    ],
    endTitle: 'Eyes on Earth',
    sourceShort: 'NASA ARSET transcripts · arnaudsomville/Arset_program repo',
    sourcesHtml: 'The rules and cases in this game come from the training notes in the repository <code>arnaudsomville/Arset_program</code>: Fundamentals of Remote Sensing (aquatic &amp; terrestrial), Spectral Indices, Wildland Fire &amp; FIRMS, SAR for Flood Mapping, Remote Sensing of Harmful Algal Blooms and Fundamentals of Machine Learning for Earth Science.',
  },
  RULES: {
    K1: 'Sensors & resolutions',
    K2: 'NDVI index',
    K3: 'Spectral signatures',
    K4: 'Radar & flooding',
    K5: 'Water quality',
    K6: 'Wildfire',
    K7: 'ML evaluation',
  },
  CLASS_META: {
    water: { name: 'Water', desc: 'Water absorbs almost all solar radiation: reflectance is very low across all bands, with a slight blue peak.' },
    vegetation: { name: 'Healthy vegetation', desc: 'Chlorophyll strongly absorbs blue and red, while leaf structure strongly reflects near-infrared (NIR).' },
    soil: { name: 'Dry soil', desc: 'Intermediate reflectance that increases steadily from visible to near-infrared and SWIR.' },
    burned: { name: 'Burned area', desc: 'Green vegetation is gone: near-infrared drops sharply and SWIR remains relatively high.' },
  },
  MISSIONS: [
    {
      code: 'ALERT 01',
      title: 'Wildfire front in California',
      tag: 'Wildfire',
      coords: '38.6° N · 121.3° W',
      briefing: 'A fire front is spreading through a pine forest. Low clouds cover part of the area and the command post needs active hotspots located within the hour.',
      objective: 'Choose the right tool, read the spectral signatures and prepare the post-fire map.',
      debrief: [
        'MODIS and VIIRS detect thermal anomalies in the mid-infrared and feed FIRMS in near real time.',
        'A burned area is recognized by the collapse of NIR compared with healthy vegetation.',
        'The MODIS Burned Area product (MCD64) combines daily reflectance and change detection on a 500 m grid.',
      ],
      beats: [
        {
          prompt: 'Which product should you use to locate active hotspots right now, despite the clouds?',
          options: [
            { label: 'MODIS / VIIRS thermal anomalies via FIRMS', meta: ['MODIS · VIIRS', 'Mid-infrared', 'Near real-time'], feedback: 'Exactly. MODIS (Terra/Aqua, 36 bands) and VIIRS (Suomi NPP, 375 m for active fires) detect thermal anomalies in the mid-infrared. FIRMS distributes these hotspots in near real time.' },
            { label: 'Landsat 8 OLI image', meta: ['Optical', '30 m', '16-day revisit'], feedback: 'Landsat 8 offers good resolution (30 m), but it only revisits every 16 days and the optical signal is blocked by clouds. Too slow for an ongoing alert.' },
            { label: 'Sentinel-2 MSI image', meta: ['Optical', '10 m', '5-day revisit'], feedback: 'Sentinel-2 is optical: low clouds mask the ground, and its 5-day revisit is still less suited than daily thermal detection for an active fire front.' },
          ],
        },
        {
          prompt: 'Two pixels were sampled before and after the fire passed. Identify each class from its spectral signature.',
          feedbackCorrect: 'Pixel A is healthy vegetation (strong NIR, low red). Pixel B is a burned area: NIR has collapsed and SWIR dominates.',
          feedbackWrong: "That is not the right class: {desc} Read the signature bars again.",
        },
        {
          prompt: 'The fire is out: 4,200 ha burned. Which product should you use to estimate the burn extent and approximate burn date?',
          options: [
            { label: 'MODIS Burned Area product (MCD64)', meta: ['500 m grid', 'Daily surface reflectance', 'Change detection'], feedback: 'Yes. The MODIS burned-area product combines daily surface reflectance and change detection to estimate burn extent and approximate burn date on a 500 m grid.' },
            { label: 'NDVI from a single Landsat image taken that day', meta: ['Single date', 'Vegetation index'], feedback: 'A single NDVI snapshot cannot date the burn, and a Landsat image may be masked by clouds. You need a before/after comparison or a change product.' },
            { label: 'A Sentinel-1 radar image', meta: ['Radar', 'Surface structure'], feedback: 'Radar measures surface structure and moisture; it does not replace optical change detection of reflectance used to map burn scars.' },
          ],
        },
      ],
    },
    {
      code: 'ALERT 02',
      title: 'Drought in the Sahel',
      tag: 'Vegetation & drought',
      coords: '14.5° N · 14.0° W',
      briefing: 'The rainy season has been below normal. The Ministry of Agriculture wants to assess vegetation condition and detect areas under water stress.',
      objective: 'Compute the NDVI index, interpret its anomaly and choose the right monitoring product.',
      debrief: [
        'NDVI = (NIR − Red) / (NIR + Red); it ranges from −1 to 1 and measures vegetation greenness.',
        'On Landsat 8: red = band 4, NIR = band 5. On Sentinel-2: bands 4 and 8.',
        'A negative anomaly relative to the seasonal average reveals water stress; 16-day MODIS composites at 250 m are a monitoring standard.',
      ],
      beats: [
        {
          prompt: 'A Landsat 8 pixel has been sampled. Select the two bands of the NDVI formula = (NIR − Red) / (NIR + Red), then compute the index.',
          feedbackCorrect: 'NDVI = (0.42 − 0.10) / (0.42 + 0.10) = 0.62. On Landsat 8, red is band 4 and NIR is band 5 (Sentinel-2: bands 4 and 8). A high value indicates dense, healthy vegetation.',
          feedbackWrong: 'The NDVI formula uses only red and near-infrared (NIR). Chlorophyll absorbs red and leaves reflect NIR. Try again with those two bands.',
        },
        {
          prompt: 'Two months later, the NDVI of the same pixel drops to 0.21. The historical average for the season is 0.55. What do you conclude?',
          options: [
            { label: 'Vegetation is clearly less green than normal: negative anomaly, consistent with drought', meta: ['Anomaly −0.34', 'Likely water stress'], feedback: 'Exactly. Anomaly = 0.21 − 0.55 = −0.34. A negative NDVI anomaly indicates vegetation that is less green than average, often linked to water stress or drought.' },
            { label: 'NDVI increased, so vegetation is healthier', meta: ['0.21 > 0'], feedback: 'No: NDVI fell from 0.62 to 0.21, a sharp drop. And 0.21 is well below the seasonal average of 0.55.' },
            { label: 'Nothing unusual: NDVI is always between 0 and 1', meta: ['NDVI ∈ [−1 ; 1]'], feedback: 'NDVI ranges from −1 to 1, not 0 to 1. More importantly, it is the departure from the mean (the anomaly) that reveals stress: here −0.34.' },
          ],
        },
        {
          prompt: 'To monitor vegetation recovery across the whole Sahel every 16 days at 250 m, which product do you choose?',
          options: [
            { label: 'MODIS NDVI/EVI 16-day composite, 250 m', meta: ['MODIS', '16 days', '250 m'], feedback: 'Yes. MODIS NDVI/EVI products are 16-day composites at 250 m: the algorithm keeps the best pixel (few clouds, low view angle, highest NDVI).' },
            { label: 'All Landsat 8 scenes at 30 m', meta: ['30 m', '185 km swath', '16-day revisit'], feedback: 'Landsat 8 is fine (30 m), but each scene only covers 185 km: for continuous monitoring across the Sahel, the 250 m MODIS 16-day composite is better suited.' },
            { label: 'Sentinel-1 SAR', meta: ['Radar', 'Moisture / structure'], feedback: 'SAR is useful for soil moisture and structure, but it does not directly measure vegetation greenness like NDVI.' },
          ],
        },
      ],
    },
    {
      code: 'ALERT 03',
      title: 'Flood beneath the Amazon canopy',
      tag: 'Flooding & radar',
      coords: '3.2° S · 60.0° W',
      briefing: 'An exceptional flood is hitting a tropical forest. Thick cloud cover has persisted for ten days. You need to map open water and flooding beneath the canopy.',
      objective: 'Choose the right radar, read the radar return and avoid the double-bounce trap.',
      debrief: [
        'Radar observes day and night and through almost all weather; L-band (~23 cm) penetrates dense canopy.',
        'Calm water = specular reflection = very dark pixel; flooded vegetation = double bounce water/trunk = very bright pixel.',
        'Urban areas also produce a double bounce: always cross-check with context.',
      ],
      beats: [
        {
          prompt: 'Which sensor should you use in these conditions?',
          options: [
            { label: 'Sentinel-2 MSI', meta: ['Optical', 'Blocked by clouds'], feedback: 'Optical is blocked by thick clouds and darkness. Ten days of cloud cover make the image unusable.' },
            { label: 'X-band SAR radar', meta: ['SAR', 'Wavelength ~3 cm'], feedback: 'Radar sees through clouds, but X-band (~3 cm) penetrates dense canopy poorly: the return is dominated by volume scattering from leaves.' },
            { label: 'L-band SAR radar (e.g. ALOS-2 PALSAR-2)', meta: ['SAR', 'Wavelength ~23 cm', 'Penetrates canopy'], feedback: 'Exactly. Radar observes day and night and through almost all weather. L-band (~23 cm) is best suited to detect flooding beneath dense forest: the signal reaches the ground and creates a very bright water/trunk double bounce.' },
          ],
        },
        {
          prompt: 'Here is a radar image of the flooded area. Light grey indicates strong return, dark grey weak return.',
          steps: [
            { prompt: 'Step 1/2 — Select a pixel of OPEN WATER', hint: 'A calm water surface is smooth: the signal leaves via specular reflection away from the sensor.', wrong: "This pixel is not open water: calm water appears very dark (weak return, specular reflection). Look for an almost black pixel.", done: 'Well done: open water is almost black.' },
            { prompt: 'Step 2/2 — Select a pixel of FLOODED FOREST', hint: 'Water beneath vertical trunks forms a right-angle corner: double bounce, very strong return.', wrong: 'This is not a flooded-forest pixel: the water/trunk double bounce returns a lot of energy, so these pixels are very bright (almost white).', done: 'Exactly: the water/trunk double bounce creates a very bright return.' },
          ],
        },
        {
          prompt: 'A very bright pixel runs along the river. What precaution should you take before concluding it is flooded forest?',
          options: [
            { label: 'Check the context: urban areas also produce a very bright double bounce', meta: ['Map context', 'Double-bounce ambiguity'], feedback: 'Yes. Double bounce characterizes water beneath vegetation, but also buildings and roads: one isolated bright pixel is not enough. Cross-check with map context and polarization.' },
            { label: 'Nothing: a bright pixel is always flooded forest', meta: ['Automatic'], feedback: 'Too fast: urban areas (roads + buildings) produce the same very bright double bounce. You must check the context.' },
            { label: 'Convert the pixel to NDVI to confirm', meta: ['NDVI', 'Optical bands'], feedback: 'NDVI is computed from optical red and NIR bands, unavailable under clouds; radar measures a backscatter coefficient, not reflectance.' },
          ],
        },
      ],
    },
    {
      code: 'ALERT 04',
      title: 'Algal bloom in the bay',
      tag: 'Water quality',
      coords: '41.7° N · 82.7° W',
      briefing: 'Residents report unusually green water in a bay 2 km wide. The water agency wants to know whether this is a phytoplankton bloom and be able to track it.',
      objective: 'Choose a sensor suited to the scale of the bay, interpret the water spectrum and secure the alert.',
      debrief: [
        'Phytoplankton reflects relatively more in the green (~550 nm); CDOM = dark water, sediments = clearer water.',
        'Landsat 8 OLI (30 m, coastal band) suits small bays; MODIS (250 m–1 km) is too coarse for 2 km.',
        'A robust alert compares chlorophyll-a with the 2–3 month mean and is validated with in-situ measurements.',
      ],
      beats: [
        {
          prompt: 'Which sensor should you use to observe a coastal bay 2 km wide every 16 days?',
          options: [
            { label: 'MODIS (Terra/Aqua)', meta: ['250 m – 1 km', 'Daily'], feedback: 'MODIS observes daily, but its 250 m to 1 km pixels are too coarse for a 2 km bay: most of a pixel would be land or mixed.' },
            { label: 'Landsat 8 OLI', meta: ['30 m', '16-day revisit', 'Coastal band'], feedback: 'Yes. Landsat 8 OLI offers 30 m spatial resolution and a coastal/aerosol band suited to coastal areas, with a 16-day revisit. MODIS, though more frequent, would be too coarse for a 2 km bay.' },
            { label: 'Sentinel-1 SAR', meta: ['Radar', 'Surface roughness'], feedback: 'Radar measures surface roughness and geometry, not water pigments. Water colour and chlorophyll require an optical sensor.' },
          ],
        },
        {
          prompt: 'The water spectrum below shows a peak in the green (~550 nm). Which constituent best explains that signal?',
          chart: { title: 'Reflectance of the sampled water' },
          options: [
            { label: 'Phytoplankton / chlorophyll-a', meta: ['Green peak ~550 nm', 'Dark water elsewhere'], feedback: 'Exactly. Phytoplankton reflects relatively more in the green (~550 nm) and absorbs blue and red; the water remains dark overall. Chlorophyll-a is a proxy for phytoplankton biomass.' },
            { label: 'Coloured dissolved organic matter (CDOM)', meta: ['Strong absorption', 'Dark water'], feedback: 'CDOM strongly absorbs light and backscatters little: it makes water darker, without creating this green peak. This is a phytoplankton signal.' },
            { label: 'Suspended sediments', meta: ['Clearer water', 'High reflectance'], feedback: 'Sediments make water clearer and raise reflectance across several bands, not just a narrow green peak.' },
          ],
        },
        {
          prompt: 'The bloom is detected in this image. Which approach makes the alert most robust?',
          options: [
            { label: 'Compare chlorophyll-a with the 2–3 month mean and confirm with an in-situ measurement', meta: ['Chlorophyll anomaly', '2–3 month mean', 'In-situ validation'], feedback: 'Yes. Monitor the chlorophyll-a anomaly relative to a 2–3 month mean, with sea-surface temperature as a complementary indicator, and validate retrievals with in-situ measurements close to the satellite overpass.' },
            { label: 'Issue the alert from this single image, without validation', meta: ['Single image', 'Colour is enough'], feedback: 'Not enough: imperfect atmospheric correction can bias chlorophyll, CDOM or sediments. You need the temporal anomaly and in-situ validation.' },
            { label: 'Rely only on sea-surface temperature', meta: ['Temperature only'], feedback: 'Sea-surface temperature is a useful complementary indicator (warm water favours blooms), but it does not prove the presence or toxicity of a bloom.' },
          ],
        },
      ],
    },
    {
      code: 'ALERT 05',
      title: 'Mapping land cover',
      tag: 'Machine learning',
      coords: 'Laboratory · low Earth orbit',
      briefing: 'The government wants a land-cover map derived from multispectral imagery. A first model reports 92% accuracy. Before publishing, check its predictions.',
      objective: 'Classify three pixels from their signatures, then evaluate the model like a real analyst.',
      debrief: [
        'Spectral signatures separate water (very dark), vegetation (strong NIR) and dry soil (increasing toward SWIR).',
        'Overall accuracy hides per-class errors: look at precision, recall, F1 and the confusion matrix.',
        'A random test split does not guarantee spatial or seasonal transfer: validate on other regions and dates.',
      ],
      beats: [
        {
          prompt: 'Assign each pixel the class that matches its spectral signature.',
          feedbackCorrect: 'The three signatures are well separated: very dark water, dry soil increasing toward SWIR, healthy vegetation with very high NIR.',
          feedbackWrong: "That is not the right class: {desc} Read the signature bars again.",
        },
        {
          prompt: 'The confusion matrix shows that for the “water” class, precision is 96% but recall is 58%: many water pixels are missed. What do you do?',
          options: [
            { label: 'Inspect the errors, check label representativeness and adjust the model before publishing', meta: ['False negatives', 'Representative labels', 'Visual inspection'], feedback: 'Yes. Overall accuracy hides per-class errors. Recall measures the share of true positives detected: here 42% of water pixels escape the model. Inspect the confusion matrix, add representative labels and check the map visually.' },
            { label: 'Publish: 92% accuracy is enough, the matrix is a detail', meta: ['Overall score'], feedback: 'No: high accuracy can hide systematic errors on a minority class like water. Per-class metrics (precision, recall, F1) and spatial inspection are essential.' },
            { label: 'Remove the “water” class to improve the score', meta: ['Hide the problem'], feedback: 'Hiding a class that performs poorly does not fix the model: it produces a map that misleads decision-makers.' },
          ],
        },
        {
          prompt: 'The model was trained and tested on pixels from a single region and a single season, with an 80/20 random split. What is the main risk?',
          options: [
            { label: 'Weak spatial and seasonal transfer: test on another region and another year', meta: ['Spatial transfer', 'Seasonal transfer', 'Independent validation'], feedback: 'Exactly. A good score on a random test does not guarantee generalization to other places, seasons or sensor conditions. Evaluate on independent regions and dates, and document limitations and uncertainty.' },
            { label: 'None: 92% on an independent test guarantees transfer everywhere', meta: ['High score'], feedback: 'The random test mixes pixels from the same region and season: it does not measure spatial or temporal transfer.' },
            { label: 'Train on the test set to reach 100%', meta: ['Data leakage'], feedback: 'Never: the test set must stay independent until final evaluation. Using it for training inflates the score without improving the model.' },
          ],
        },
      ],
    },
  ],
};
