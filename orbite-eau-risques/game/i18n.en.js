/* ORBITE — Water & Hazards — English content overlay. */
const DATA_EN = {
  BAND_LABELS: { blue: 'Blue', green: 'Green', red: 'Red', nir: 'Near-infrared', swir: 'SWIR' },
  GAME_META: {
    title: 'ORBITE',
    opus: 'Water & Hazards',
    eyebrow: 'NASA ARSET · Water and Hazards Observation Console',
    lead: 'Take the watch at the water and hazards observation center. Seven alerts: reservoirs, the Nile water budget, drought, a tropical cyclone, urban heat, subsidence and a landslide.',
    introSub: 'Measure water from space, read radar, thermal imagery and time series, then turn observations into warnings. Everything is based on NASA ARSET training transcripts (Water Resources, Disasters).',
    facts: [
      { value: '7', label: 'water & hazards alerts' },
      { value: '23', label: 'decisions' },
      { value: '~12', label: 'minutes on watch' },
    ],
    endTitle: 'The watch of the elements',
    sourceShort: 'NASA ARSET transcripts · Water Resources, Disasters',
    sourcesHtml: 'The rules and cases in this game come from the training notes in the repository <code>arnaudsomville/Arset_program</code>: Mapping and Monitoring Lakes and Reservoirs, ATL24 Bathymetry, Water Budgets for River Basin Management (Nile), Remote Sensing-Based Drought Monitoring, NEX-GDDP-CMIP6, Tropical Storms Monitoring, Urban Heat Islands and Heat Vulnerability Indices, SAR for Subsidence with InSAR and Landslide Monitoring.',
  },
  RULES: {
    K1: 'Lakes, reservoirs & altimetry',
    K2: 'Water budget',
    K3: 'Drought & projections',
    K4: 'Tropical cyclones',
    K5: 'Urban heat & vulnerability',
    K6: 'InSAR & subsidence',
    K7: 'Landslides',
  },
  CLASS_META: {
    water: { name: 'Water', desc: 'Water absorbs almost all radiation: very low reflectance, with a slight blue peak.' },
    vegetation: { name: 'Healthy vegetation', desc: 'Chlorophyll absorbs blue and red; leaves strongly reflect NIR.' },
    soil: { name: 'Dry soil', desc: 'Intermediate reflectance that increases steadily toward NIR then SWIR.' },
    burned: { name: 'Burned area', desc: 'Green vegetation is gone: NIR drops and SWIR remains high.' },
    urban: { name: 'Urban surface', desc: 'Built-up surfaces store heat and cool down slowly.' },
    flood: { name: 'Flooding', desc: 'Surface water appears dark in optical imagery and smooth (very dark) in radar.' },
  },
  MISSIONS: [
    {
      code: 'ALERT 01',
      title: 'The reservoir running dry',
      tag: 'Water resources · Lakes & dams',
      coords: '36.2° N · 114.4° W',
      briefing: 'A large reservoir supplying several cities is at its lowest. The manager wants to monitor its level and extent every month to adjust water releases.',
      objective: 'Compute open water, choose the right altimeter and build a complete reservoir monitoring setup.',
      debrief: [
        'Water extent is mapped with optical imagery (Landsat, JRC Global Surface Water); level is measured by radar altimetry (Jason-2/3, Sentinel-3, Sentinel-6; SWOT upcoming).',
        'To isolate open water, use an index like NDWI = (Green − NIR) / (Green + NIR), which becomes positive over water.',
        'Extent + level allow estimating the change in water volume stored in the reservoir.',
      ],
      beats: [
        {
          formulaNum: 'Green − NIR',
          formulaDen: 'Green + NIR',
          pixelTitle: 'Sentinel-2 pixel · reservoir',
          placeholder: 'Select green and near-infrared',
          resultNote: 'open water',
          prompt: 'A Sentinel-2 pixel over the reservoir is sampled. Select the bands of NDWI = (Green − NIR)/(Green + NIR) to confirm it is open water, then compute the index.',
          feedbackCorrect: 'NDWI = (0.14 − 0.04)/(0.14 + 0.04) = 0.56. A high positive NDWI indicates open water: water reflects some green while near-infrared is strongly absorbed.',
          feedbackWrong: 'NDWI compares green and near-infrared: water reflects some green and strongly absorbs NIR. Select Green and Near-infrared.',
        },
        {
          prompt: 'The reservoir’s extent has dropped by 35%. Which sensor should you use to measure the water surface height (level)?',
          options: [
            { label: 'Radar altimetry (Jason-2/3, Sentinel-3, Sentinel-6; SWOT as a complement)', meta: ['Radar altimetry', 'Jason · Sentinel-3/6', 'SWOT'], feedback: 'Yes. Radar altimeters measure water surface height; combined with extent mapped from optical imagery, they allow estimating reservoir volume. SWOT adds complementary level and extent measurements.' },
            { label: 'One more Landsat image', meta: ['Optical', 'Extent only'], feedback: 'Landsat does map water extent (as in the JRC Global Surface Water dataset), but it does not give water surface height. You need an altimeter.' },
            { label: 'MODIS at 250 m', meta: ['MODIS', '250 m'], feedback: 'MODIS tracks the extent of large water bodies, but not water level height, and it is coarser. For height, altimetry is the right tool.' },
          ],
        },
        {
          prompt: 'The manager wants to anticipate further volume loss. Which data combination should you choose?',
          options: [
            { label: 'Track extent (optical) and level (altimetry) over time, with bathymetry, to estimate volume change', meta: ['Extent + level', 'Volume', 'Time series'], feedback: 'Exactly. Combining water surface area (Landsat/Sentinel-2, JRC Global Surface Water) and water height from altimeters (Jason, Sentinel-3/6, SWOT) gives a height–area curve and an estimate of stored volume. Bathymetric data such as ATL24 from ICESat-2 refine nearshore depth.' },
            { label: 'Track water extent only: level is unnecessary', meta: ['Extent only'], feedback: 'Extent alone does not tell you how many metres of water are lost or the volume: a 35% drop in area can hide a much larger drop in volume depending on shore slope.' },
            { label: 'Track level only: extent and bathymetry are unnecessary', meta: ['Level only'], feedback: 'Level alone cannot estimate area or volume without a height–area relationship/bathymetry. Both are complementary.' },
          ],
        },
      ],
    },
    {
      code: 'ALERT 02',
      title: 'The Nile water budget',
      tag: 'Water resources · Water budget',
      coords: '15.6° N · 32.5° E',
      briefing: 'The Nile basin spans several countries and lacks ground measurements. Water managers want to understand where the water goes: rainfall, evapotranspiration, runoff and storage.',
      objective: 'Complete the water balance, choose the right satellites and interpret evapotranspiration.',
      debrief: [
        'The hydrological balance of a basin is P = ET + Q + ΔS: precipitation = evapotranspiration + runoff + change in storage.',
        'Satellite observations and models provide rainfall, evapotranspiration (ALEXI, two-source energy balance), soil moisture and total water storage (GRACE/GRACE-FO).',
        'Evapotranspiration is a difficult, highly variable flux to measure; in the Nile basin, much of the water returns to the atmosphere through ET rather than through the river.',
      ],
      beats: [
        {
          prompt: 'Complete the water balance of a basin: precipitation = ?',
          options: [
            { label: 'Evapotranspiration + runoff + change in storage', meta: ['P = ET + Q + ΔS'], feedback: 'Exactly. The water balance links precipitation (P), evapotranspiration (ET), surface and subsurface runoff (Q) and change in storage (ΔS: soil water, groundwater, lakes, snow).' },
            { label: 'River runoff only', meta: ['P = Q only'], feedback: 'No: a large share of water returns to the atmosphere via evapotranspiration, and storage changes (soils, groundwater, lakes). Runoff alone is often only a fraction of P.' },
            { label: 'Storage only, evapotranspiration is negligible', meta: ['ET neglected'], feedback: 'Evapotranspiration is a major flux, especially in warm, humid regions like the Nile basin; it is hard to measure but cannot be ignored.' },
          ],
        },
        {
          prompt: 'The graph compares rainfall, evapotranspiration and runoff. What conclusion for basin management?',
          line: {
            title: 'Monthly water fluxes in the Nile basin (relative index)',
            caption: 'Schematic water balance',
            x: ['Jan', 'Mar', 'May', 'Jul', 'Sep', 'Nov'],
            series: [{ name: 'Rainfall' }, { name: 'Evapotranspiration' }, { name: 'Runoff' }],
          },
          options: [
            { label: 'Much of the water returns through evapotranspiration: measure it (ALEXI) and track storage (GRACE) to close the balance', meta: ['Dominant ET', 'ALEXI + GRACE'], feedback: 'Yes. Evapotranspiration is a major term of the balance, often larger than river runoff. It is estimated with models such as ALEXI (two-source energy balance driven by land surface temperature), while storage change is tracked with GRACE/GRACE-FO.' },
            { label: 'River runoff represents all available water: the other terms are negligible', meta: ['Runoff only'], feedback: 'No: in the Nile basin, a large share of water evaporates or is consumed by vegetation. Ignoring ET and ΔS completely biases the water balance.' },
            { label: 'Measuring rainfall is enough: other terms can always be derived without error', meta: ['Rainfall only'], feedback: 'Rainfall is the input of the balance, but ET and ΔS are hard to estimate and vary strongly. Dedicated products and validation measurements are needed.' },
          ],
        },
        {
          prompt: 'Which satellite dataset should you choose to monitor total water storage (groundwater + soils + surface) at basin scale?',
          options: [
            { label: 'GRACE / GRACE-FO', meta: ['Gravity', 'Total water storage'], feedback: 'GRACE/GRACE-FO measures variations in Earth’s gravity field and provides total water storage anomalies, from the canopy to deep aquifers. ALEXI provides evapotranspiration, data assimilation systems (LDAS) provide soil moisture, and in-situ measurements remain useful for validation.' },
            { label: 'SMAP only', meta: ['Surface moisture'], feedback: 'SMAP measures surface and root-zone soil moisture at regional scale, but not total water storage including deep aquifers.' },
            { label: 'Landsat only', meta: ['Extent / vegetation'], feedback: 'Landsat observes land cover and water extent, not integrated total water storage change.' },
          ],
        },
      ],
    },
    {
      code: 'ALERT 03',
      title: 'Which drought is it?',
      tag: 'Water resources · Drought',
      coords: '14.0° N · 8.0° E',
      briefing: 'The country has been experiencing a rainfall deficit for several months. Officials must characterise the drought and anticipate its evolution for agriculture and reservoirs.',
      objective: 'Distinguish drought types, choose indicators and interpret climate projections.',
      debrief: [
        'Three types follow one another: meteorological (rainfall deficit, weeks to months), agricultural (soil-water deficit and crop stress), hydrological (persistent deficit in reservoirs, lakes and groundwater, often > 6 months).',
        'Indicators combine rainfall, vegetation (NDVI), soil moisture and water storage (GRACE).',
        'NEX-GDDP-CMIP6 daily downscaled projections help estimate how extremes may change for adaptation.',
      ],
      beats: [
        {
          prompt: 'Reservoirs and groundwater have been falling for more than six months, while crops are not yet strongly affected this season. What type of drought is this?',
          options: [
            { label: 'Hydrological drought', meta: ['> 6 months', 'Reservoirs, lakes, groundwater'], feedback: 'Yes. Hydrological drought results from a persistent precipitation deficit (and snowmelt deficit) that propagates to reservoirs, lakes, wetlands and groundwater; it usually appears later, after more than six months.' },
            { label: 'Meteorological drought', meta: ['A few weeks'], feedback: 'Meteorological drought is a precipitation deficit relative to normal over weeks to six months. Here reservoirs and groundwater have been affected for over six months: this is hydrological.' },
            { label: 'Agricultural drought', meta: ['Crop stress'], feedback: 'Agricultural drought concerns soil-water deficit and crop stress; it follows meteorological drought. Here the main signal is the persistent deficit in reservoirs and groundwater.' },
          ],
        },
        {
          prompt: 'For complete agricultural drought monitoring, which satellite indicators should you combine?',
          options: [
            { label: 'Rainfall, NDVI/vegetation, soil moisture and water storage (GRACE)', meta: ['Rainfall', 'NDVI', 'Soil moisture', 'GRACE'], feedback: 'Exactly. Drought is monitored with several families of indicators: rainfall, vegetation (NDVI/ET), soil moisture and total water storage (GRACE). No single indicator captures all drought types.' },
            { label: 'NDVI alone', meta: ['NDVI only'], feedback: 'NDVI is a good indicator of vegetation stress, but it responds with a delay and sees neither rainfall, soil moisture nor reservoirs. It must be combined.' },
            { label: 'Rainfall alone, because it describes all types of drought', meta: ['Rainfall only'], feedback: 'Rainfall describes meteorological drought, but not soil-water deficit (agricultural) or reservoir and groundwater deficit (hydrological).' },
          ],
        },
        {
          prompt: 'The government wants to anticipate extreme droughts by 2050. Which tool should it use?',
          options: [
            { label: 'NEX-GDDP-CMIP6 downscaled climate projections and extreme-event statistics', meta: ['CMIP6', 'Daily downscaling', 'Emission scenarios'], feedback: 'Yes. NEX-GDDP-CMIP6 provides daily downscaled projections from CMIP6 models under different emission scenarios. Extreme-event statistics (droughts, heavy rainfall) can be derived for adaptation, documenting model uncertainty.' },
            { label: 'A single Landsat image from last year', meta: ['Single image'], feedback: 'A single image says nothing about future climate projections; you need ensembles of models and emission scenarios.' },
            { label: 'A single climate model, without scenarios or uncertainty', meta: ['One model'], feedback: 'Projections should compare several models and scenarios, and document uncertainty; a single model would give a false impression of precision.' },
          ],
        },
      ],
    },
    {
      code: 'ALERT 04',
      title: 'The cyclone approaches',
      tag: 'Hazards · Tropical cyclones',
      coords: '27.9° N · 82.5° W',
      briefing: 'A tropical cyclone is approaching a densely populated coast. Emergency managers want to track rainfall, winds, storm surge and anticipate flooding.',
      objective: 'Classify the storm, choose the right satellite products and interpret its impacts.',
      debrief: [
        'Tropical cyclones are classified by sustained winds: tropical storm ~63–117 km/h, hurricane/typhoon ≥ 119 km/h (category 1: 119–153 km/h, category 5: > 250 km/h).',
        'Monitoring combines MODIS/VIIRS imagery, half-hourly GPM IMERG rainfall, GEOS-5 surface winds and pressure model output, and GDACS alerts.',
        'Hazards are multiple: damaging winds, heavy rainfall and flooding, storm surge and landslides.',
      ],
      beats: [
        {
          prompt: 'A cyclone has sustained winds of 125 km/h. Which category is it in?',
          options: [
            { label: 'Category 1 hurricane / typhoon', meta: ['119–153 km/h', 'Saffir-Simpson'], feedback: 'Exactly. From 119 km/h, it is called a hurricane (Atlantic) or typhoon (Pacific). Category 1 on the Saffir-Simpson scale covers 119–153 km/h; category 5 exceeds 250 km/h.' },
            { label: 'Tropical storm', meta: ['63–117 km/h'], feedback: 'A tropical storm has sustained winds of about 63 to 117 km/h. At 125 km/h, it is already a category 1 hurricane/typhoon.' },
            { label: 'Category 5 hurricane', meta: ['> 250 km/h'], feedback: 'Category 5 corresponds to winds above 250 km/h. 125 km/h is category 1.' },
          ],
        },
        {
          prompt: 'The cyclone is approaching the coast. Which combination of products should you use to track heavy rainfall and surface conditions?',
          options: [
            { label: 'Half-hourly GPM IMERG rainfall, MODIS/VIIRS imagery and GEOS-5 winds/pressure', meta: ['GPM IMERG', 'MODIS / VIIRS', 'GEOS-5'], feedback: 'Yes. GPM IMERG provides half-hourly precipitation estimates, very useful during the cyclone passage; MODIS/VIIRS and Worldview track cloud structure, while GEOS-5 provides near-real-time surface winds and pressure.' },
            { label: 'One Landsat image per day', meta: ['Landsat', '16-day revisit'], feedback: 'Landsat only revisits every 16 days with a 185 km swath: it is not suited to tracking a cyclone evolving over hours. You need frequent sensors like GPM IMERG and geostationary satellites.' },
            { label: 'Rainfall only: wind and storm surge have no impact', meta: ['Rainfall only'], feedback: 'Winds and storm surge are major hazards (destruction, coastal inundation) in addition to rainfall and flooding. All three must be tracked.' },
          ],
        },
        {
          prompt: 'The cyclone has passed. Which data should you use to map coastal flooding and damage?',
          options: [
            { label: 'Optical and radar (SAR) images before/after, complemented by flood monitoring tools', meta: ['Optical + SAR', 'Before / after', 'GDACS & flood tools'], feedback: 'Exactly. After the passage, compare optical and SAR images before/after to map flooding and damage; SAR sees through residual clouds. Tools such as the Global Flood Monitoring System, the Dartmouth Flood Observatory and GDACS complement the analysis.' },
            { label: 'No data after: the cyclone is over, and so is the flooding', meta: ['Nothing after'], feedback: 'Flooding and damage can persist long after a cyclone passes. Post-event monitoring is essential for relief and assessment.' },
            { label: 'Only wind measurements', meta: ['Winds only'], feedback: 'Winds do not map flood extent or ground damage. Optical/SAR imagery before/after is needed.' },
          ],
        },
      ],
    },
    {
      code: 'ALERT 05',
      title: 'The overheating city',
      tag: 'Hazards · Urban heat islands',
      coords: '33.4° N · 112.1° W',
      briefing: 'A heatwave is hitting a metropolis. Downtown neighbourhoods are far hotter than nearby parks. City hall wants to target interventions for vulnerable populations.',
      objective: 'Read land surface temperature, locate hot and cool areas, then build a vulnerability index.',
      debrief: [
        'Thermal remote sensing measures land surface temperature (LST) — Landsat band 10, ECOSTRESS, MODIS — not air temperature; it reveals the surface urban heat island.',
        'Mineral surfaces store heat, while vegetation and water cool through evapotranspiration and shading.',
        'A heat vulnerability index (HVI) combines exposure (LST, population) and socio-economic vulnerability (age, income, health, air-conditioning access), often using tract-level z-scores.',
      ],
      beats: [
        {
          prompt: 'Which quantity do thermal sensors such as Landsat band 10 measure to map the urban heat island?',
          options: [
            { label: 'Land surface temperature (LST), different from air temperature', meta: ['Thermal', 'LST', 'Landsat band 10'], feedback: 'Yes. The thermal band (band 10 on Landsat 8/9, ECOSTRESS, MODIS) measures radiative surface temperature. It is a proxy for the surface urban heat island; it can differ from air temperature measured by weather stations.' },
            { label: 'Air temperature at 2 m', meta: ['Ground stations'], feedback: 'Air temperature is measured by ground stations; thermal satellites measure land surface temperature (LST), which is related but distinct.' },
            { label: 'NDVI in the visible/near-infrared', meta: ['Visible / NIR'], feedback: 'NDVI measures vegetation, not temperature. It can explain differences in evaporative cooling, but LST comes from thermal bands.' },
          ],
        },
        {
          prompt: 'Here is the surface temperature of a neighbourhood (blue = cool, red = hot). The center is densely built, with a park and a pond.',
          legend: { low: 'cool', high: 'hot' },
          steps: [
            { prompt: 'Step 1/2 — Click a pixel of the heat island (very hot surface)', hint: 'The dense, mineralised center stores heat and cools slowly.', wrong: 'This pixel is not the hottest: look for a red/orange area in the heart of the dense urban fabric.', done: 'Exactly: the dense urban core is clearly hotter.' },
            { prompt: 'Step 2/2 — Click a cool pixel (park, water or dense vegetation)', hint: 'Vegetation and water cool through evapotranspiration and shading.', wrong: 'This pixel is still warm or mild (yellow/orange). Look for a blue pixel associated with a park or water body.', done: 'Good: the park creates a cool island.' },
          ],
          feedbackTitle: 'Heat island identified',
          feedbackCorrect: 'The contrast between the hot mineralised center and the cool park illustrates the surface urban heat island. Vegetation lowers temperature through evapotranspiration and shading; water also cools the air.',
        },
        {
          prompt: 'The city wants to prioritise neighbourhoods for cooling centres. Which indicator should it build?',
          options: [
            { label: 'A heat vulnerability index (HVI) combining exposure (LST, population) and socio-economic vulnerability', meta: ['Vulnerability index', 'LST + population + socio-economic', 'Z-scores'], feedback: 'Exactly. An HVI aggregates exposure indicators (surface temperature, population, heat islands) and vulnerability indicators (age, income, health, access to care or air conditioning), often standardised as z-scores by geographic unit. Note that methodological choices influence the ranking.' },
            { label: 'Rank neighbourhoods only by highest surface temperature', meta: ['LST only'], feedback: 'LST identifies exposure but ignores who lives there and their vulnerability (older residents, low income, health, access to care). A very hot but less vulnerable neighbourhood is not the same priority.' },
            { label: 'Use the city-wide mean LST, without socio-economic data', meta: ['City mean'], feedback: 'An average hides disparities between neighbourhoods and does not show where vulnerable populations live. Fine spatial scale and socio-economic data are needed.' },
          ],
        },
      ],
    },
    {
      code: 'ALERT 06',
      title: 'The sinking city',
      tag: 'Hazards · Subsidence & InSAR',
      coords: '19.4° N · 99.1° W',
      accent: '#a78bfa',
      briefing: 'In a large city, the ground is subsiding in neighbourhoods that pump their groundwater. Buildings are cracking. Authorities want to map subsidence zones.',
      objective: 'Understand the InSAR measurement, locate subsiding areas and propose a monitoring plan.',
      debrief: [
        'InSAR compares the phase of radar images acquired on two dates; an interferogram measures ground displacement between the two acquisitions.',
        'Phase is wrapped modulo 2π: temporal series and coherent pairs are needed to resolve ambiguity and track subsidence.',
        'Sentinel-1 and ALOS-2 provide suitable time series; groundwater-pumping subsidence can reach several centimetres per year.',
      ],
      beats: [
        {
          prompt: 'Which technique should you use to measure ground subsidence of a few centimetres per year from space?',
          options: [
            { label: 'Radar interferometry (InSAR) on time series of Sentinel-1 or ALOS-2 images', meta: ['Radar phase', 'Sentinel-1 / ALOS-2', 'Interferogram'], feedback: 'Yes. InSAR uses the phase of radar images acquired on different dates: the phase difference forms an interferogram that measures ground displacement along the satellite line of sight, with centimetre sensitivity.' },
            { label: 'Visually compare Landsat images before/after', meta: ['Optical', 'Photos'], correct: false, feedback: 'Optical imagery cannot measure displacements of a few centimetres per year; you need radar phase (InSAR).' },
            { label: 'Track NDVI decline on buildings', meta: ['NDVI'], feedback: 'NDVI measures vegetation: buildings have no NDVI, and vegetation does not measure ground subsidence.' },
          ],
        },
        {
          prompt: 'Here is the ground displacement map (red = strong subsidence, blue = stable) around the pumping area.',
          legend: { low: 'stable', high: 'subsidence' },
          steps: [
            { prompt: 'Step 1/2 — Click an area of strong subsidence', hint: 'Intense groundwater pumping causes the ground to subside, often at the center of the urban area.', wrong: 'This pixel is on the edge or stable (yellow/blue). Look for a red area at the heart of the subsidence bowl.', done: 'Exactly: this area is subsiding strongly.' },
            { prompt: 'Step 2/2 — Click a stable reference area', hint: 'We compare the subsiding area with a stable sector.', wrong: 'This pixel is still in the subsiding zone or its edge. Look for a blue, stable pixel.', done: 'Good: this stable area serves as a reference.' },
          ],
          feedbackTitle: 'Subsidence bowl mapped',
          feedbackCorrect: 'The map reveals a subsidence bowl centred on the pumping area. An interferogram gives a relative measurement between acquisitions; to obtain a reliable velocity in cm/year, a coherent time series is used.',
        },
        {
          prompt: 'An interferogram shows tightly spaced fringes around the pumped area. Why use a time series of images rather than a single pair?',
          options: [
            { label: 'To resolve phase ambiguity (modulo 2π), reduce atmospheric noise and estimate a reliable subsidence velocity', meta: ['Time series', '2π ambiguity', 'Coherence'], feedback: 'Exactly. Interferometric phase is wrapped modulo 2π (ambiguity) and a single pair also contains atmospheric noise and phase delays. A time series of coherent pairs tracks evolution, separates true subsidence and yields a velocity in mm or cm per year.' },
            { label: 'A single pair is enough: phase directly gives an absolute displacement without ambiguity', meta: ['One pair'], feedback: 'Measured phase is modulo 2π (wrapped): one pair does not give an absolute displacement without assumptions. Time series and unwrapping methods are needed.' },
            { label: 'Just to make a pretty map: science does not need quantification', meta: ['Visual only'], feedback: 'Quantification (velocity in mm/year, uncertainty, coherence) is essential to size works, warn residents and track the effect of pumping reduction measures.' },
          ],
        },
      ],
    },
    {
      code: 'ALERT 07',
      title: 'The slope that gave way',
      tag: 'Hazards · Landslides',
      coords: '27.7° N · 85.3° E',
      briefing: 'After intense monsoon rains, a hillside collapsed above a village. Rescue teams want a rapid map of landslides and areas still at risk.',
      objective: 'Choose images bracketing the event, locate the landslide and assess the risk.',
      debrief: [
        'To map a landslide, you need images that bracket the triggering event (before/after rainfall or an earthquake) and suitable resolution.',
        'Optical and/or radar images before/after are compared; changes in reflectance and texture reveal the scar and deposit.',
        'Automated inventory tools and predisposing factors (slope, geology, rainfall, land cover) help assess the susceptibility of other slopes.',
      ],
      beats: [
        {
          prompt: 'Which images should you choose to map the landslide accurately after the rains?',
          options: [
            { label: 'High-resolution images acquired before and after the triggering event', meta: ['Before + after', 'High resolution', 'Optical / SAR'], feedback: 'Yes. Reliable mapping compares images bracketing the event (before/after rainfall) at high resolution. Differences in reflectance, texture and morphology reveal the scar and deposit; SAR can help under clouds.' },
            { label: 'A single image after the event', meta: ['One image'], feedback: 'A single image after the event cannot distinguish a recent landslide from pre-existing bare soil or rock. A before reference is needed.' },
            { label: 'One coarse-resolution annual image', meta: ['Annual', 'Low resolution'], feedback: 'A coarse annual image does not match the timing of the event and misses small landslides. Before/after images at suitable resolution are required.' },
          ],
        },
        {
          prompt: 'Which factors should you combine with satellite observations to assess the susceptibility of other slopes?',
          options: [
            { label: 'Slope (digital elevation model), rainfall, geology and land cover', meta: ['Slope / DEM', 'Rainfall', 'Geology', 'Land cover'], feedback: 'Exactly. Landslide susceptibility combines predisposing factors (slope from a DEM, geology, land cover) and meteorological triggers (intense rainfall, snowmelt). Satellite observations also provide the inventory of past landslides.' },
            { label: 'Slope alone is enough', meta: ['Slope only'], feedback: 'Slope is a major factor but not the only one: without rainfall, geology and land cover, you cannot assess who is at risk and when.' },
            { label: 'Only last week’s rainfall', meta: ['Rainfall only'], feedback: 'Rainfall is a trigger, but steep, fragile slopes can fail under lesser rainfall; slope, geology and surface condition also matter.' },
          ],
        },
        {
          prompt: 'Clouds persist after the disaster. Which strategy still lets you map landslides and prioritise rescue efforts?',
          options: [
            { label: 'Combine optical imagery when available with radar SAR through clouds, plus an automated inventory to prioritise', meta: ['SAR + optical', 'Clouds / night', 'Rapid inventory'], feedback: 'Yes. SAR observes through clouds and at night; combined with available optical images and automated inventory tools (often open source), it speeds up landslide mapping and targeting of the worst-hit areas for rescue.' },
            { label: 'Wait until the clouds clear before any mapping', meta: ['Wait'], feedback: 'Waiting delays rescue. SAR radar sees through clouds and can be used immediately, complementing optical imagery.' },
            { label: 'Rule out any automated tool: only manual visual inspection image by image is reliable', meta: ['Manual only'], feedback: 'Automated inventory tools, validated by analysts, dramatically speed up rapid mapping after an event; the human eye remains useful for quality control.' },
          ],
        },
      ],
    },
  ],
};
