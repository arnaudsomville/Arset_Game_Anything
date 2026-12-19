/* ORBITE — Air & Climate — English content overlay. */
const DATA_EN = {
  BAND_LABELS: { blue: 'Blue', green: 'Green', red: 'Red', nir: 'Near-infrared', swir: 'SWIR' },
  GAME_META: {
    title: 'ORBITE',
    opus: 'Air & Climate',
    eyebrow: 'NASA ARSET · Atmosphere Observation Console',
    lead: 'Take the watch at the atmosphere and climate observation center. Six alerts: urban nitrogen dioxide, aerosols, a methane leak, carbon accounting, malaria and blue carbon.',
    introSub: 'Choose the sensor, read plumes and spectra, cross-check satellites, models and ground measurements. Everything is based on NASA ARSET training transcripts (Air Quality & Health, Climate).',
    facts: [
      { value: '6', label: 'atmosphere & climate alerts' },
      { value: '22', label: 'decisions' },
      { value: '~10', label: 'minutes on watch' },
    ],
    endTitle: 'Atmosphere under watch',
    sourceShort: 'NASA ARSET transcripts · Air Quality & Health, Climate',
    sourcesHtml: 'The rules and cases in this game come from the training notes in the repository <code>arnaudsomville/Arset_program</code>: How NASA Measures Nitrogen Dioxide, High Resolution NO2 Monitoring with TROPOMI, NASA Aerosol Products for Particulate Matter, Introduction to AERONET, Methane Observations with EMIT, XCO2 with OCO-2/OCO-3, Top-Down Budgets and Bottom-Up Inventories, Remote Sensing for Climate-Sensitive Infectious Diseases and Earth Observations of Blue Carbon Ecosystems.',
  },
  RULES: {
    K1: 'Atmospheric sensors',
    K2: 'AOD, PM2.5 & AERONET',
    K3: 'Methane & imaging spectroscopy',
    K4: 'XCO2 & carbon budgets',
    K5: 'Health & climate',
    K6: 'Blue carbon',
  },
  CLASS_META: {
    water: { name: 'Water', desc: 'Water absorbs almost all radiation: reflectance is very low across all bands, with a slight blue peak.' },
    vegetation: { name: 'Healthy vegetation', desc: 'Chlorophyll absorbs blue and red, while leaves strongly reflect near-infrared (NIR).' },
    soil: { name: 'Dry soil', desc: 'Intermediate reflectance that increases steadily from visible to NIR and then SWIR.' },
    burned: { name: 'Burned area', desc: 'Green vegetation is gone: NIR drops and SWIR remains high.' },
    mangrove: { name: 'Mangrove', desc: 'Mangrove has a healthy-vegetation signature (low red, strong NIR) along the intertidal coast.' },
    mud: { name: 'Mudflat / bare soil', desc: 'Mudflats have intermediate reflectance that increases toward NIR and SWIR.' },
  },
  MISSIONS: [
    {
      code: 'ALERT 01',
      title: 'NO2 plume over the city',
      tag: 'Air quality · NO2',
      coords: '40.7° N · 74.0° W',
      briefing: 'A dense city wants to understand the origin of a nitrogen dioxide plume seen above its center. Ground sensors are sparse and traffic varies throughout the day.',
      objective: 'Choose the right sensor, locate the plume and distinguish human activity from natural background.',
      debrief: [
        'Tropospheric NO2 mainly comes from fossil-fuel combustion (cars, power plants) and has a short lifetime near the surface.',
        'TROPOMI (Sentinel-5P, 2017) has a resolution of about 5.5 × 3.5 km, much finer than OMI (13 × 24 km), with daily global coverage.',
        'Geostationary sensors (TEMPO, GOES, Sentinel-4, GEMS) offer very high temporal resolution to track diurnal variations.',
      ],
      beats: [
        {
          prompt: 'To map NO2 over a city at fine resolution every day, which instrument is the best fit?',
          options: [
            { label: 'TROPOMI on board Sentinel-5P', meta: ['Sentinel-5P', '≈ 5.5 × 3.5 km', 'Daily'], feedback: 'Yes. TROPOMI measures UV, visible, near- and shortwave infrared with more than 2,000 channels and a resolution of about 5.5 × 3.5 km (7.7 × 3.5 km depending on band). It crosses the equator around 13:30 and provides daily global coverage.' },
            { label: 'OMI on board Aura', meta: ['Aura', '13 × 24 km', 'Daily'], feedback: 'OMI pioneered the field with 740 bands, but its 13 × 24 km pixel is too coarse to separate a neighborhood or road corridor in a city. TROPOMI has about 6 times more spatial resolution.' },
            { label: 'MODIS (Terra/Aqua)', meta: ['36 bands', 'Clouds & aerosols'], feedback: 'MODIS is a remarkable instrument (36 bands, 250 m–1 km), but it does not measure the NO2 column: it mainly provides cloud and aerosol information.' },
          ],
        },
        {
          prompt: 'Here is the NO2 column observed by TROPOMI over the city (warm colour = high concentration, blue = low).',
          legend: { low: 'low', high: 'high' },
          steps: [
            { prompt: 'Step 1/2 — Click the core of the NO2 plume', hint: 'Urban fossil-fuel combustion concentrates NO2 above traffic and dense areas.', wrong: 'This pixel is on the edge: look for the most intense area, at the centre of the plume (warmest colour).', done: 'Good: the core of the plume is located over the city.' },
            { prompt: 'Step 2/2 — Click a rural background pixel, far from the plume', hint: 'We compare the urban plume with a sparsely populated background area.', wrong: 'This pixel is still in the plume or its periphery (yellow/orange colours). Look for a dark blue pixel far from the city.', done: 'Exactly: this background pixel is the reference for quantifying the plume.' },
          ],
          feedbackTitle: 'Plume reading successful',
          feedbackCorrect: 'You identified the urban plume and its rural background. NO2 has a short lifetime near the surface: plumes stay close to their sources, and winter chemistry can extend its lifetime.',
        },
        {
          prompt: 'The mayor now wants to know whether NO2 drops at weekends and during traffic peaks. Which complementary data do you choose?',
          options: [
            { label: 'High-frequency geostationary observations (TEMPO, GOES, Sentinel-4, GEMS)', meta: ['Geostationary', 'Several times a day'], feedback: 'Yes. Geostationary missions such as TEMPO (North America), GEMS (Asia) or Sentinel-4 (Europe/Africa) measure trace gases with very high temporal resolution. They capture diurnal variations that TROPOMI (one pass around 13:30) cannot see.' },
            { label: 'Nothing: TROPOMI’s daily pass at 13:30 is enough for hourly variation', meta: ['One measurement per day'], feedback: 'TROPOMI only passes once a day around 13:30: it cannot capture hourly traffic changes. You need a geostationary sensor or ground measurements.' },
            { label: 'Add OMI to get more measurements per day', meta: ['OMI', 'Low Earth orbit'], feedback: 'OMI is also in low Earth orbit and does not provide continuous hourly observations; its spatial resolution is also coarser than TROPOMI’s.' },
          ],
        },
      ],
    },
    {
      code: 'ALERT 02',
      title: 'Particulate haze over the valley',
      tag: 'Air quality · Aerosols',
      coords: '36.7° N · 119.8° W',
      briefing: 'An agricultural valley is experiencing a fine-particle episode. Ground sensors are few; the agency wants to estimate population exposure from satellites.',
      objective: 'Distinguish AOD from PM2.5, validate with the ground network and choose the right strategy.',
      debrief: [
        'AOD is an optical measurement integrated over the whole atmospheric column, without units; PM2.5 is a surface mass concentration (µg/m³).',
        'The AOD–PM2.5 relationship varies in space and time: vertical profile, humidity, aerosol type and retrieval quality.',
        'AERONET (more than 400 sun photometers) provides standardized ground measurements to validate satellite products and models.',
      ],
      beats: [
        {
          prompt: 'What does AOD (aerosol optical depth) measured by a satellite represent?',
          options: [
            { label: 'The amount of aerosols integrated over the whole atmospheric column, a unitless optical measurement', meta: ['Column-integrated', 'Unitless'], feedback: 'Exactly. AOD is a unitless optical measurement of the aerosol load over the entire column, from the surface to the top of the atmosphere. It is not a surface concentration.' },
            { label: 'Surface particle concentration, in µg/m³', meta: ['Surface concentration', 'µg/m³'], feedback: 'No: PM2.5 is the surface mass concentration (µg/m³). AOD integrates the whole column and has no unit.' },
            { label: 'Surface concentration, because AOD is directly proportional to PM2.5 everywhere', meta: ['Fixed relationship'], feedback: 'An AOD–PM2.5 relationship exists but varies strongly in space and time: aerosol vertical profile, humidity, aerosol type and retrieval quality. It is not universal.' },
          ],
        },
        {
          prompt: 'Before using AOD to estimate PM2.5, which ground-based network do you choose as a reference?',
          options: [
            { label: 'AERONET — sun photometers measuring AOD continuously', meta: ['> 400 stations', 'Sun photometers', 'Direct AOD'], feedback: 'Yes. AERONET is a federation of ground networks with more than 400 sun photometers measuring AOD continuously, with standardized instruments, calibration and algorithms. It is the reference for validating satellite retrievals.' },
            { label: 'SMAP — microwave radiometer for soil moisture', meta: ['Microwave', 'Soil moisture'], feedback: 'SMAP measures soil moisture, not atmospheric AOD.' },
            { label: 'PANDORA — spectrometer network for trace gases', meta: ['Trace gases', 'NO2 / ozone'], feedback: 'PANDORA does measure trace-gas columns (NO2, ozone…), but not aerosol AOD like AERONET. Here we need to validate AOD.' },
          ],
        },
        {
          prompt: 'AOD is high across the valley. Which approach do you adopt to produce a surface PM2.5 map?',
          options: [
            { label: 'Combine satellite AOD with a modelled aerosol vertical profile and a locally evaluated AOD–PM2.5 relationship', meta: ['Vertical profile', 'Model + AOD', 'Local relationship'], feedback: 'Exactly. AOD alone does not give surface PM2.5. Combine satellite AOD with a modelled vertical profile and a calibrated, locally validated AOD–PM2.5 relationship, screening out cloudy or low-quality areas.' },
            { label: 'Multiply AOD by a constant factor to obtain PM2.5 everywhere', meta: ['Fixed conversion'], feedback: 'The AOD–PM2.5 relationship changes with vertical profile, humidity, aerosol type and AOD quality. A single factor would produce large errors.' },
            { label: 'Publish AOD as-is as a PM2.5 map', meta: ['AOD = PM2.5'], feedback: 'No: AOD is a unitless column measurement, not a surface mass concentration. It must be linked to PM2.5 with a model and validation.' },
          ],
        },
      ],
    },
    {
      code: 'ALERT 03',
      title: 'The invisible leak',
      tag: 'Climate · Methane',
      coords: '35.1° N · 106.6° W',
      briefing: 'A gas operator reports a minor leak at a storage site. Satellite images show a methane plume above the tanks. Methane is a powerful greenhouse gas, invisible to the naked eye.',
      objective: 'Choose the right imaging spectrometer, locate the plume and recommend the right follow-up.',
      debrief: [
        'EMIT, an imaging spectrometer aboard the International Space Station, detects point-source methane plumes by measuring enhancements above background.',
        'Point sources include oil and gas, landfills and some agricultural activities; these observations also reveal leaks missing from inventories.',
        'A rapid response makes it possible to attribute the leak to specific infrastructure and trigger mitigation (capture, repair).',
      ],
      beats: [
        {
          prompt: 'Which instrument should you use to make a point-source methane plume visible above an industrial site?',
          options: [
            { label: 'EMIT, imaging spectrometer aboard the International Space Station', meta: ['Imaging spectrometer', 'ISS', 'Point-source detection'], feedback: 'Exactly. EMIT is an imaging spectrometer that detects methane enhancements above background as a visible plume, at a resolution that allows it to be tied to specific infrastructure (tanks, flares, landfills…).' },
            { label: 'MODIS in broad bands', meta: ['MODIS', '36 bands'], feedback: 'MODIS observes methane in a coarse, integrated way, but it cannot see a point-source plume or attribute it to a specific facility like EMIT’s spectral imaging.' },
            { label: 'An NDVI index computed from a Sentinel-2 image', meta: ['NDVI', 'Visible light'], feedback: 'NDVI measures vegetation in visible/near-infrared; it is not sensitive to methane, a colourless gas at those wavelengths.' },
          ],
        },
        {
          prompt: 'Here is the methane enhancement map over the site. The plume stretches downwind of the facility.',
          legend: { low: 'background', high: 'enhancement' },
          steps: [
            { prompt: 'Step 1/2 — Click the core of the methane plume', hint: 'The highest concentrations appear above the source or just downwind.', wrong: 'This pixel is on the edge or in the background: look for the strongest enhancement (red/orange).', done: 'Good: the plume core is located.' },
            { prompt: 'Step 2/2 — Click a background pixel, far from the plume', hint: 'We compare the enhancement with atmospheric background to confirm the plume comes from the site.', wrong: 'This pixel is still affected by the plume (yellow/green). Look for a dark blue pixel, set apart.', done: 'Exactly: this background pixel is the reference.' },
          ],
          feedbackTitle: 'Methane plume located',
          feedbackCorrect: 'The plume stands out clearly from the background and can be tied to the site. EMIT observations help spot point-source leaks, including those missing from inventories, and then track how they evolve over time.',
        },
        {
          prompt: 'The plume is confirmed above the tanks. Which action is most useful for the operator?',
          options: [
            { label: 'Locate the specific equipment, alert the operator and track the leak across several acquisitions', meta: ['Attribution', 'Repair', 'Tracking'], feedback: 'Yes. The imaging spectrometer ties the plume to infrastructure (tank, valve, flare); the operator can then repair or capture the methane and verify the leak has stopped on later images. This is a rapid mitigation lever.' },
            { label: 'Wait for the next annual inventory', meta: ['Nothing'], feedback: 'Methane is a powerful greenhouse gas: a point-source leak can be greatly reduced by fast action. Waiting for the annual inventory delays action and the leak continues.' },
            { label: 'Ignore it: methane is invisible, so the satellite image must be an artefact', meta: ['Invisible to the eye'], feedback: 'Methane is invisible to the naked eye but has characteristic spectral signatures in the infrared, measured by imaging spectrometers like EMIT. The plume is a physical signal, not an artefact.' },
          ],
        },
      ],
    },
    {
      code: 'ALERT 04',
      title: 'Carbon accounting',
      tag: 'Climate · CO2 & budgets',
      coords: '34.0° N · 118.2° W',
      briefing: 'A city wants to verify that its climate plan actually cuts emissions. It has a bottom-up inventory and satellite CO2 measurements. The city council wants a reliable number.',
      objective: 'Understand the XCO2 measurement, distinguish top-down from bottom-up and choose how to combine them.',
      debrief: [
        'OCO-2 (2014, sun-synchronous orbit, overpass around 13:30) and OCO-3 (2019, on the ISS) measure the CO2 column (XCO2).',
        'A bottom-up budget adds up emissions by activity; a top-down budget starts from observed concentrations and infers fluxes with a transport model.',
        'The two approaches are complementary: inventories provide a starting point, top-down budgets verify and complement them.',
      ],
      beats: [
        {
          prompt: 'What does an instrument such as OCO-2 or OCO-3 measure?',
          options: [
            { label: 'The average CO2 mole fraction (XCO2) integrated over the atmospheric column, from reflected sunlight', meta: ['Column-integrated', 'XCO2', 'OCO-2: 2014 · OCO-3: 2019'], feedback: 'Yes. OCO-2 and OCO-3 measure XCO2, the average CO2 concentration over the whole column, by analysing reflected sunlight. OCO-2 launched in 2014 in a sun-synchronous orbit with an overpass around 13:30; OCO-3 has flown on the ISS since 2019.' },
            { label: 'CO2 concentration at the ground surface only', meta: ['Single altitude'], feedback: 'No: satellites measure an integrated column (XCO2), not a point value at the surface. Surface measurements and vertical profiles complement the information.' },
            { label: 'Direct anthropogenic emissions in tonnes of carbon', meta: ['Direct emissions'], feedback: 'The satellite measures a concentration (XCO2), not emissions directly. A transport model and inversion are needed to derive fluxes.' },
          ],
        },
        {
          prompt: 'Top-down budget contribution: by combining observed XCO2 with a transport model, what can you do that the bottom-up inventory alone cannot?',
          line: { title: 'XCO2 observed over the region (ppm)', caption: 'OCO-2/3 · illustrative values', x: ['2019', '2020', '2021', '2022', '2023', '2024'], series: [{ name: 'Observed XCO2' }] },
          options: [
            { label: 'Check in the atmosphere whether actual emissions match the reported inventory and locate discrepancies', meta: ['Atmospheric observation', 'Inversion', 'Verification'], feedback: 'Exactly. The top-down budget starts from observed concentrations (here XCO2) and uses a transport model to estimate net fluxes. It provides an independent check and can reveal discrepancies with the bottom-up inventory.' },
            { label: 'Directly measure emissions from every chimney and every car', meta: ['Every source'], feedback: 'A column satellite like OCO-2/3 cannot resolve individual sources. A top-down budget estimates aggregated fluxes at regional or national scale; the inventory details sectors.' },
            { label: 'Nothing: the top-down budget is useless because the bottom-up inventory is already complete', meta: ['Inventory is enough'], feedback: 'Bottom-up inventories have strengths (sector detail, policy action), but they rely on emission factors and reporting. Top-down provides an independent atmospheric check and reveals gaps.' },
          ],
        },
        {
          prompt: 'The mayor asks for a methodology to track the climate plan. Which approach do you recommend?',
          options: [
            { label: 'Combine bottom-up inventory and top-down budgets, and document uncertainties and discrepancies', meta: ['Bottom-up + top-down', 'Transparency', 'Uncertainties'], feedback: 'Yes. The two methods are complementary: the bottom-up inventory details sectors and provides a starting point, while top-down budgets verify the results in the atmosphere. Document uncertainties and compare both approaches for transparent tracking.' },
            { label: 'Use only the bottom-up inventory reported by sectors', meta: ['Self-reported'], feedback: 'The inventory alone depends on emission factors and reporting; it does not verify what is actually in the atmosphere. Top-down fills that gap.' },
            { label: 'Use only raw satellite images, without a model or inventory', meta: ['Satellite only'], feedback: 'Raw XCO2 is not an emission: a transport model and assumptions are needed for an inversion, and the inventory provides a useful prior. Approaches must be combined.' },
          ],
        },
      ],
    },
    {
      code: 'ALERT 05',
      title: 'Malaria alert in the highlands',
      tag: 'Health & climate',
      coords: '11.6° N · 37.4° E',
      briefing: 'In the Ethiopian highlands, malaria cases are rising. The Epidemia programme wants to anticipate outbreaks from satellite environmental data and health surveillance.',
      objective: 'Understand what satellites can — and cannot — measure, then build a useful early warning.',
      debrief: [
        'Satellites do not detect pathogens directly: we track environmental variables (temperature, humidity, rainfall, surface water) that drive the vector life cycle.',
        'The time lag between environmental conditions and human cases provides a window for early warning.',
        'Risk combines environmental hazard, exposure (where people live) and vulnerability (access to care, socio-economic factors), with recent case surveillance.',
      ],
      beats: [
        {
          prompt: 'What can satellites measure for a malaria early warning?',
          options: [
            { label: 'Environmental proxy variables: temperature, humidity, rainfall, surface water and vegetation', meta: ['Temperature', 'Rainfall', 'Vegetation'], feedback: 'Yes. Satellites do not see parasites or mosquitoes directly. They provide environmental variables that drive the vector cycle: temperature, humidity, rainfall (breeding-site sources), vegetation condition and surface water.' },
            { label: 'Direct presence of Plasmodium parasites in puddles', meta: ['Pathogen detection'], feedback: 'Satellite sensors do not detect pathogens. We use environmental proxies and, for risk, health surveillance and socio-economic data.' },
            { label: 'Only today’s rainfall, without temperature or humidity', meta: ['Rainfall only'], feedback: 'Rainfall is crucial for breeding sites, but temperature and humidity also control mosquito reproduction, survival and parasite transmission. Several variables and a time lag are needed.' },
          ],
        },
        {
          prompt: 'The graph shows a lag between the environmental peak and the peak in human cases. Why is that useful for early warning?',
          line: { title: 'Environmental anomaly and malaria cases (relative values)', caption: 'Time lag', x: ['Wk 1', 'Wk 3', 'Wk 5', 'Wk 7', 'Wk 9', 'Wk 11', 'Wk 13'], series: [{ name: 'Temperature / rainfall' }, { name: 'Reported cases' }] },
          options: [
            { label: 'The lag gives a window to act before the peak in cases', meta: ['Time lag', 'Window for action'], feedback: 'Exactly. Environmental fluctuations take time to show up in human cases (parasite cycle in the mosquito, incubation, access to care). By tracking temperature, humidity and rainfall in near real time, we can forecast the peak and act before it.' },
            { label: 'Nothing: today’s temperature and rainfall predict today’s cases exactly', meta: ['Instant reaction'], feedback: 'The link is not instantaneous: there is a lag between environmental conditions and the appearance of cases. That lag is precisely what makes forecasting useful.' },
            { label: 'The graph shows that climate has no effect on malaria', meta: ['No link'], feedback: 'On the contrary: the two curves follow each other with a lag. Temperature, humidity and rainfall strongly drive the vector and parasite cycle.' },
          ],
        },
        {
          prompt: 'Epidemia combines satellite data and case surveillance. Which additional factor must be included to move from hazard to risk?',
          options: [
            { label: 'Population exposure and vulnerability (access to care, socio-economic conditions, conflict)', meta: ['Exposure', 'Vulnerability', 'Access to care'], feedback: 'Yes. Health risk combines hazard (conditions favourable to the vector), exposure (where people live) and vulnerability (access to care, socio-economic status, conflict). Forecast models also combine early detection of recent cases.' },
            { label: 'Climate alone is enough: no need to look at where people live or access to care', meta: ['Climate only'], feedback: 'Climate describes hazard, not full risk. Without exposure and vulnerability, you do not know who will be affected or where to prioritise interventions.' },
            { label: 'Drop reported cases and keep only satellite data', meta: ['Drop case data'], feedback: 'Recent case surveillance provides complementary early detection to environmental forecasts; both are combined in Epidemia.' },
          ],
        },
      ],
    },
    {
      code: 'ALERT 06',
      title: 'Blue carbon under threat',
      tag: 'Climate · Blue carbon',
      coords: '14.3° N · 16.1° W',
      briefing: 'An aquaculture project threatens a coastal mangrove. The state wants to map mangroves, salt marshes and seagrass beds, and estimate stored carbon before deciding.',
      objective: 'Choose the right imagery, map blue-carbon ecosystems and recommend a decision.',
      debrief: [
        'Blue-carbon ecosystems — mangroves, salt marshes, seagrass beds — are very carbon-dense, especially in sediments.',
        'Sentinel-2 and Landsat multispectral imagery (10 to 30 m) maps their extent and change; elevation and tide masks improve classification.',
        'Protecting these ecosystems keeps carbon out of the atmosphere and also delivers services (storm protection, fisheries, water quality).',
      ],
      beats: [
        {
          prompt: 'Which data should you use to map the extent of mangroves, salt marshes and coastal seagrass beds at 10–30 m resolution?',
          options: [
            { label: 'Sentinel-2 and Landsat multispectral archives at 10–30 m, with tide and elevation masks', meta: ['Sentinel-2 / Landsat', '10–30 m', 'Time series'], feedback: 'Yes. Sentinel-2 and Landsat images (10 to 30 m) suit mapping coastal vegetation extent and change. Combine several dates (tide, phenology) and elevation masks to separate mangrove, marsh and seagrass.' },
            { label: 'MODIS at 250 m–1 km', meta: ['MODIS', '250 m – 1 km'], feedback: 'MODIS is too coarse for fine coastal mosaics of mangroves, marshes and seagrass; Sentinel-2 and Landsat at 10–30 m are appropriate.' },
            { label: 'A single SAR radar image, without optical data or tide context', meta: ['SAR only'], feedback: 'SAR is useful, but mapping coastal vegetation types and change relies mainly on Sentinel-2/Landsat multispectral archives, complemented by tide and elevation masks.' },
          ],
        },
        {
          prompt: 'Three pixels from the coast were extracted from a Sentinel-2 image. Identify the mangrove, the water and the mudflat.',
          feedbackCorrect: 'Pixel B is the mangrove (strong NIR), Pixel A is water (very dark) and Pixel C is the mudflat/bare soil (reflectance increasing toward SWIR).',
          feedbackWrong: "That is not the right class: {desc} Read the signature bars again.",
        },
        {
          prompt: 'The map confirms that 1,200 ha of mangrove would be converted. What do you recommend to the government?',
          options: [
            { label: 'Protect the mangrove: it stores dense carbon in its sediments and also protects the coast', meta: ['Sediment carbon', 'Ecosystem services', 'Avoid conversion'], feedback: 'Exactly. Mangroves, marshes and seagrass beds store very dense carbon, especially in sediments. Converting them releases that carbon and loses other services (storm and erosion protection, fish nurseries, water quality).' },
            { label: 'Convert it: only trees count, soil does not store carbon', meta: ['Little carbon'], feedback: 'Wrong: blue carbon is mostly stored in sediments, in large amounts and over long timescales. Conversion releases that carbon.' },
            { label: 'Postpone the decision: satellites cannot map these ecosystems', meta: ['No data'], feedback: 'Yes they can: Sentinel-2/Landsat archives map mangroves, salt marshes and seagrass beds at 10–30 m and track their change. The map provides a solid basis for a decision.' },
          ],
        },
      ],
    },
  ],
};
