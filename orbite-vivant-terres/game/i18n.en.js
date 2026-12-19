/* ORBITE — Life & Land — English content overlay. */
const DATA_EN = {
  BAND_LABELS: { blue: 'Blue', green: 'Green', red: 'Red', nir: 'Near-infrared', swir: 'SWIR' },
  GAME_META: {
    title: 'ORBITE',
    opus: 'Life & Land',
    eyebrow: 'NASA ARSET · Land and Living World Observation Console',
    lead: 'Take the watch at the land and living world observation center. Six alerts: crops beneath the clouds, water stress, forest biomass, invasive species, freshwater and sustainable cities.',
    introSub: 'Read phenology, land surface temperature, lidar profiles and hyperspectral signatures, then inform land-use decisions. Content based on NASA ARSET training transcripts (Agriculture, Ecological Conservation, Self-Paced).',
    facts: [
      { value: '6', label: 'land & life alerts' },
      { value: '20', label: 'decisions' },
      { value: '~10', label: 'minutes on watch' },
    ],
    endTitle: 'Life under watch',
    sourceShort: 'NASA ARSET transcripts · Agriculture, Ecological Conservation, Hyperspectral, SDGs',
    sourcesHtml: 'The rules and cases in this game come from the training notes in the repository <code>arnaudsomville/Arset_program</code>: Agricultural Crop Classification with SAR and Optical RS, Evapotranspiration & Evaporative Stress Index, Soil Moisture with SMAP, GEDI Full-Waveform Lidar, Hyperspectral Data for Land and Coastal Systems, Invasive Species Monitoring, Freshwater Health Index, EO Toolkit for Sustainable Cities and SDGs.',
  },
  RULES: {
    K1: 'Crops & time series',
    K2: 'Evapotranspiration & ESI',
    K3: 'Soil moisture & SMAP',
    K4: 'GEDI lidar & biomass',
    K5: 'Hyperspectral & species',
    K6: 'Freshwater & Freshwater Health Index',
    K7: 'Sustainable cities & SDGs',
  },
  CLASS_META: {
    water: { name: 'Water', desc: 'Water absorbs almost all radiation: very low reflectance, with a slight blue peak.' },
    vegetation: { name: 'Healthy vegetation', desc: 'Chlorophyll absorbs blue and red; leaves strongly reflect NIR.' },
    soil: { name: 'Bare soil', desc: 'Bare soil has intermediate reflectance that increases steadily toward NIR then SWIR.' },
    burned: { name: 'Burned area', desc: 'Green vegetation is gone: NIR drops and SWIR remains high.' },
    invasive: { name: 'Invasive grass', desc: 'Its signature is close to native grasses, but fine differences (pigments, water content, structure) are revealed by hyperspectral imaging.' },
    native: { name: 'Native grass', desc: 'Native grass is healthy vegetation (low red, strong NIR), with a spectral signature slightly different from the invader.' },
  },
  MISSIONS: [
    {
      code: 'ALERT 01',
      title: 'Crops beneath the clouds',
      tag: 'Agriculture · Crop mapping',
      coords: '50.0° N · 96.0° W',
      briefing: 'The rainy season and clouds cover an agricultural plain. The ministry wants a map of crops (wheat, corn, soy) before harvest.',
      objective: 'Choose the right sensors, read growth curves and validate the classification.',
      debrief: [
        'Crops have distinct temporal signatures (phenology): tracking vegetation or the radar signal over weeks helps separate them.',
        'SAR radar (Sentinel-1) observes through clouds and complements optical imagery (Sentinel-2, Landsat) during cloudy periods; combined time series improve classification.',
        'Random Forest and SVM are supervised: they require high-quality training data and independent validation; models often need retraining for another site or year.',
      ],
      beats: [
        {
          prompt: 'The plain is covered by clouds for several weeks. Which data combination should you choose to map the crops?',
          options: [
            { label: 'Combine Sentinel-1 (SAR) and Sentinel-2 (optical) time series', meta: ['Sentinel-1 SAR', 'Sentinel-2 optical', 'Time series'], feedback: 'Yes. Sentinel-1 SAR sees through clouds and at night; combined with optical Sentinel-2 (and Landsat) time series when skies are clear, it provides continuous crop growth monitoring, essential for classification.' },
            { label: 'Only Sentinel-2 optical images', meta: ['Optical only', 'Blocked by clouds'], feedback: 'With weeks of clouds, optical images are missing or masked. Sentinel-1 SAR fills the gaps and improves crop separation.' },
            { label: 'A single Sentinel-2 image from the season', meta: ['One date only'], feedback: 'A single snapshot does not capture crop phenology; time series are needed to separate wheat, corn and soy.' },
          ],
        },
        {
          prompt: 'The two curves show crops that peak at different times. Why is that information useful for distinguishing them?',
          line: {
            title: 'Vegetation index through the season (illustrative values)',
            caption: 'Crop phenology',
            x: ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'],
            series: [{ name: 'Crop A' }, { name: 'Crop B' }],
          },
          options: [
            { label: 'Each crop has its own growth calendar: the shape and timing of the vegetation peak help separate them', meta: ['Phenology', 'Time series', 'Class separation'], feedback: 'Exactly. Phenology (green-up, peak, senescence) is a temporal signal characteristic of each crop. Time series separate crops that look similar on a given date.' },
            { label: 'The two crops are identical: the timing of the peak is irrelevant', meta: ['Same signature'], feedback: 'The peak dates differ clearly: this is a phenological signal that helps classify crops.' },
            { label: 'The colour of a single August image is enough to identify every crop', meta: ['Colour only'], feedback: 'On a given date, two crops may have similar signatures. The full temporal evolution is what separates them.' },
          ],
        },
        {
          prompt: 'You use a Random Forest model to classify crops. Which practice should you adopt?',
          options: [
            { label: 'Rigorously checked training data and an independent validation set; retrain the model for another site or year', meta: ['Quality training', 'Independent validation', 'Retraining'], feedback: 'Yes. Random Forest and SVM are supervised: the quality of reference data is crucial. The validation set must be independent and checked. Studies show a model trained on one site or year generally needs retraining for another region or growing season.' },
            { label: 'Unsupervised K-means clustering, with no input data or validation', meta: ['K-means only', 'No labels'], feedback: 'K-means can explore groups, but it does not name crops and does not replace controlled training classes and independent validation.' },
            { label: 'Validate the model on the same data used for training', meta: ['Same set'], feedback: 'No: validating on training data overestimates performance. The validation set must be independent.' },
          ],
        },
      ],
    },
    {
      code: 'ALERT 02',
      title: 'Water stress in the valley',
      tag: 'Agriculture · Water & stress',
      coords: '36.0° N · 120.0° W',
      briefing: 'In an irrigated valley, some fields show early yellowing. The agency wants to know which ones are suffering water stress and how much water they consume.',
      objective: 'Understand evapotranspiration, read the water stress index and choose the right soil moisture product.',
      debrief: [
        'Evapotranspiration (ET) combines soil evaporation and plant transpiration; it is driven by land surface temperature and available energy (models like ALEXI, two-source energy balance).',
        'The Evaporative Stress Index (ESI) compares actual ET with a reference ET: a negative anomaly reveals vegetation water stress.',
        'SMAP is a microwave radiometer (9–36 km, ~3-day revisit) that measures soil moisture through clouds; it complements point ground measurements.',
      ],
      beats: [
        {
          prompt: 'Which quantity measures water evaporating from the soil and transpiring from plants?',
          options: [
            { label: 'Evapotranspiration (ET), estimated from land surface temperature and available energy', meta: ['Evaporation + transpiration', 'Energy balance'], feedback: 'Yes. Evapotranspiration combines soil evaporation and plant transpiration. Models like ALEXI (two-source energy balance driven by thermal land surface temperature) estimate it from space.' },
            { label: 'Daily rainfall', meta: ['Rainfall'], feedback: 'Rainfall is the water input, not actual consumption by plants and soil. ET is an output flux to the atmosphere.' },
            { label: 'NDVI alone', meta: ['NDVI'], feedback: 'NDVI describes vegetation greenness, not directly the flux of evaporated/transpired water. ET also needs surface temperature and energy (ALEXI).' },
          ],
        },
        {
          prompt: 'A negative ESI value means the field transpires less than the reference. Which field is most water-stressed in August?',
          line: {
            title: 'Evaporative stress index (ESI) for three fields',
            caption: 'Illustrative anomalies',
            x: ['May', 'Jun', 'Jul', 'Aug', 'Sep'],
            series: [{ name: 'Field A' }, { name: 'Field B' }, { name: 'Field C' }],
          },
          options: [
            { label: 'Field C (ESI ≈ −1.8)', meta: ['Most negative ESI', 'Strongest stress'], feedback: 'Exactly. The more negative the ESI, the more vegetation restricts transpiration relative to the reference: Field C is the most stressed, while Field A remains close to normal.' },
            { label: 'Field A (ESI ≈ 0)', meta: ['ESI close to 0'], feedback: 'Field A is close to 0: its ET is close to the reference, so it is not strongly stressed.' },
            { label: 'Field B (ESI ≈ −0.7)', meta: ['Moderate stress'], feedback: 'Field B is moderately stressed, but Field C has a much more negative ESI (−1.8): that is the most stressed one.' },
          ],
        },
        {
          prompt: 'The agency wants a soil moisture map of the valley, through clouds, every 2–3 days. Which product should it choose?',
          options: [
            { label: 'SMAP — a microwave radiometer measuring soil moisture', meta: ['Microwave', '9–36 km', '~3-day revisit'], feedback: 'Yes. SMAP uses a microwave radiometer sensitive to soil moisture, operating day and night and through clouds. Resolution is 9 to 36 km with a ~3-day revisit (passes around 6:00/18:00 local time). Point ground measurements do not represent landscape heterogeneity.' },
            { label: 'A Landsat optical image for soil moisture', meta: ['Optical', '30 m'], feedback: 'Optical imagery does not directly measure soil moisture and is blocked by clouds; SMAP, in the microwave, is suited to this.' },
            { label: 'Ground stations only', meta: ['Point stations'], feedback: 'Ground stations are point measurements and do not capture the spatial heterogeneity of a valley; SMAP provides regular spatial coverage.' },
          ],
        },
      ],
    },
    {
      code: 'ALERT 03',
      title: 'The forest in three dimensions',
      tag: 'Ecology · GEDI & biomass',
      coords: '2.0° S · 60.0° W',
      briefing: 'A country wants to quantify the biomass and vertical structure of its forest for a carbon programme. Optical images only show the top of the canopy: a lidar mission on the International Space Station provides the 3D information.',
      objective: 'Choose the right structure sensor, read the lidar profile and combine it with other data.',
      debrief: [
        'GEDI is a full-waveform lidar on the ISS; it emits near-infrared laser pulses (~1064 nm) and records the return from canopy down to the ground.',
        'The return profile gives canopy height, vertical structure and biomass; GEDI samples along tracks and combines with optical/SAR and tools like OB1.',
        'ICESat-2 uses a photon-counting lidar (green laser 532 nm) for elevation and bathymetry; it does not replace GEDI for forest structure.',
      ],
      beats: [
        {
          prompt: 'Which instrument should you choose to measure canopy height and vertical forest structure from space?',
          options: [
            { label: 'GEDI — full-waveform lidar on the International Space Station', meta: ['Full-waveform lidar', 'ISS', 'Canopy & ground'], feedback: 'Yes. GEDI emits a near-infrared laser (~1064 nm) and records the return profile from the top of the canopy down to the ground: travel time gives distance, and the full profile gives vertical structure and canopy height, used to estimate biomass.' },
            { label: 'Sentinel-2 NDVI', meta: ['NDVI', 'Visible / NIR'], feedback: 'NDVI measures greenness but saturates in dense forest and cannot see vertical structure or tree height. You need a lidar (GEDI), which can be combined with optical/SAR.' },
            { label: 'A single Sentinel-1 radar image', meta: ['SAR only'], feedback: 'SAR provides useful information (moisture, structure), but direct measurement of canopy height and vertical profile comes from the GEDI lidar.' },
          ],
        },
        {
          prompt: 'The lidar profile shows a peak at the ground (0 m) and a peak in the canopy. What canopy height do you infer?',
          line: {
            title: 'GEDI lidar return profile (relative intensity)',
            caption: 'Ground and canopy echo',
            x: ['Ground 0', '5 m', '10 m', '15 m', '20 m', '25 m', '30 m'],
            series: [{ name: 'Lidar return' }],
          },
          options: [
            { label: 'About 25 metres', meta: ['Canopy peak ≈ 25 m', 'Ground–canopy gap'], feedback: 'Exactly. The first peak is the ground return, the second is the top of the canopy. The gap between them (about 25 m here) gives canopy height; the full shape of the profile informs vertical structure and biomass.' },
            { label: '0 metres, because the strongest peak is at the ground', meta: ['Ground peak'], feedback: 'The ground peak only indicates the position of the ground. Canopy height is the difference between ground and canopy returns, not the ground position.' },
            { label: 'About 40 metres, because the signal continues beyond', meta: ['Maximum axis value'], feedback: 'The signal stops around 30 m and the canopy peak is near 25 m. Height is measured between the ground and the top of the canopy, not at the edge of the axis.' },
          ],
        },
        {
          prompt: 'GEDI measures along tracks, not as a continuous map. Which strategy should you adopt to produce a full biomass map?',
          options: [
            { label: 'Combine GEDI samples with optical/SAR imagery and models (e.g. OB1) to extrapolate biomass across the landscape', meta: ['GEDI + optical/SAR', 'Sampling', 'OB1'], feedback: 'Exactly. GEDI samples structure along tracks (footprints of about 25 m): it is not a continuous coverage. It is used as reference to calibrate models and extrapolate with optical (Sentinel-2, Landsat) and SAR, via tools like the OB1 API, documenting uncertainty.' },
            { label: 'Use GEDI alone to produce a pixel-by-pixel map of the whole country', meta: ['GEDI only'], feedback: 'GEDI is sampled along tracks: it does not cover every pixel. It must be combined with other data for a continuous map.' },
            { label: 'Ignore GEDI and simply use NDVI as a biomass measure', meta: ['NDVI only'], feedback: 'NDVI saturates in dense forest and measures neither height nor structure. GEDI supplies the missing vertical dimension.' },
          ],
        },
      ],
    },
    {
      code: 'ALERT 04',
      title: 'The invisible invader',
      tag: 'Ecology · Hyperspectral',
      coords: '43.6° N · 116.2° W',
      briefing: 'An invasive grass is colonizing the prairies of a park. On conventional multispectral images it looks like native species. A hyperspectral aircraft has been deployed to map it.',
      objective: 'Understand the value of hyperspectral data, identify species and choose a monitoring strategy.',
      debrief: [
        'A hyperspectral sensor measures hundreds of narrow, contiguous bands; a multispectral sensor captures only a few broader ones.',
        'This fine spectral resolution detects pigments and subtle differences between species, invasive vegetation, soil and water; aggregated into multispectral bands, that information can be lost.',
        'Spaceborne hyperspectral sensors are rare (Hyperion, HICO, PACE, EMIT, PRISMA…); airborne campaigns and drones complement fine-scale mapping.',
      ],
      beats: [
        {
          prompt: 'Why choose a hyperspectral sensor rather than a multispectral one to map an invasive grass?',
          options: [
            { label: 'It measures hundreds of narrow, contiguous bands able to separate very similar spectral signatures', meta: ['Hundreds of bands', 'Narrow and contiguous', 'Pigments & species'], feedback: 'Yes. Hyperspectral imaging records hundreds of narrow, contiguous bands, revealing pigments and fine spectral differences between species. Aggregating those bands into a few multispectral bands can lose the contrast between the invasive plant and native grasses.' },
            { label: 'A multispectral sensor is enough because it has more pixels', meta: ['Broad bands', 'More pixels'], feedback: 'Spatial resolution is not the issue here: spectral resolution is. Broad multispectral bands mix signatures, whereas hyperspectral separates them.' },
            { label: 'A SAR radar is hyperspectral by nature', meta: ['Radar', 'Structure'], feedback: 'No: SAR measures microwave backscatter (structure, roughness, moisture), not hundreds of spectral bands in the visible/infrared.' },
          ],
        },
        {
          prompt: 'Three pixels extracted from the airborne hyperspectral image. Identify the invasive grass, the native grass and the bare soil.',
          feedbackCorrect: 'Pixel A is the invasive grass (higher NIR and SWIR), Pixel B is the native grass and Pixel C is bare soil. In real conditions, hyperspectral imaging separates these signatures through even finer differences than these simplified 5 bands.',
          feedbackWrong: "That is not the right class: {desc} Read the signature bars again.",
        },
        {
          prompt: 'The park wants to monitor the invasion over the coming years. Which strategy is the most realistic?',
          options: [
            { label: 'Combine airborne or drone hyperspectral campaigns on at-risk areas with multispectral satellites for broad monitoring', meta: ['Airborne hyperspectral / drones', 'Targeted monitoring', 'Rare satellites'], feedback: 'Yes. Spaceborne hyperspectral sensors remain rare (Hyperion, HICO, PACE, EMIT, PRISMA…) and airborne/drone data are costly but very rich. Target sensitive areas with airborne hyperspectral and maintain broad, frequent monitoring with Sentinel-2/Landsat, verifying species in the field.' },
            { label: 'A free, daily, global hyperspectral satellite exists everywhere', meta: ['Daily hyperspectral'], feedback: 'Spaceborne hyperspectral sensors are few and often limited in coverage or duration; there is no free daily global hyperspectral coverage. Airborne/drone campaigns complement them.' },
            { label: 'Trust the image without ever checking in the field', meta: ['No ground truth'], feedback: 'As with any classification, field validation remains necessary: it checks errors and confirms species identification.' },
          ],
        },
      ],
    },
    {
      code: 'ALERT 05',
      title: 'The health of a river basin',
      tag: 'Ecology · Freshwater & FHI',
      coords: '12.0° N · 105.0° E',
      briefing: 'A river basin in Southeast Asia faces dams, agricultural withdrawals and deforestation. The team wants to assess the health of its freshwater ecosystems with the Freshwater Health Index (FHI).',
      objective: 'Understand the FHI components, choose satellite indicators and build a useful assessment.',
      debrief: [
        'The Freshwater Health Index (FHI) assesses a basin as a social-ecological system through three components: ecosystem vitality, ecosystem services and governance.',
        'It combines satellite-derived indicators (water extent and dynamics, vegetation, water quality), local data and a stakeholder process.',
        'The Riverscape Analysis Project (RAP) helps assess the vulnerability of sensitive freshwater species and habitat connectivity.',
      ],
      beats: [
        {
          prompt: 'What are the three components of the Freshwater Health Index (FHI)?',
          options: [
            { label: 'Ecosystem vitality, ecosystem services and governance', meta: ['Vitality', 'Services', 'Governance'], feedback: 'Exactly. The FHI assesses the health of a basin through three components: ecosystem vitality, the services the ecosystem provides to people and governance (the social and decision-making framework). Each component contains up to four major indicators, locally adaptable.' },
            { label: 'Rainfall and river discharge only', meta: ['Discharge + rainfall'], feedback: 'Discharge and rainfall are possible indicators, but the FHI is a broader three-component framework (vitality, services, governance) with ecological, social and institutional indicators.' },
            { label: 'Water quality alone', meta: ['Water quality'], feedback: 'Water quality is a vitality indicator, but the FHI also includes ecosystem services and governance.' },
          ],
        },
        {
          prompt: 'The basin wants to monitor the extent of wetlands and surface water, riparian vegetation and optical water quality. Which data should it use?',
          options: [
            { label: 'Landsat/Sentinel-2 time series for water, vegetation and optical quality, complemented by in-situ measurements', meta: ['Landsat / Sentinel-2', 'Time series', 'In-situ diagnostics'], feedback: 'Yes. Landsat/Sentinel-2 archives track surface water extent and dynamics, riparian vegetation and wetlands, and some optical parameters (turbidity, algae). In-situ measurements and socio-economic data complement the FHI indicators.' },
            { label: 'A single old image from 2005', meta: ['Single image'], feedback: 'A single image shows neither seasonal dynamics nor recent changes; time series and current data are needed.' },
            { label: 'Satellites alone: governance and services need no field data', meta: ['Satellite only'], feedback: 'The FHI includes social and governance indicators (users, management, institutional framework) and a participatory process with stakeholders; satellites alone are not enough.' },
          ],
        },
        {
          prompt: 'The index shows fragile vitality in the delta but good local governance. Which conclusion and action should you prioritise?',
          options: [
            { label: 'Target wetland restoration and habitat connectivity, building on existing governance', meta: ['Low vitality', 'Favourable governance', 'Targeted restoration'], feedback: 'Exactly. The FHI speaks in components: low vitality with solid governance means action is needed on habitat restoration and management (wetlands, flows, connectivity via RAP), building on the existing governance framework rather than rebuilding everything.' },
            { label: 'Do nothing: good governance alone will restore the ecosystem', meta: ['Nothing to do'], feedback: 'Governance is a lever, not a substitute for ecological restoration: if vitality is low, concrete action on habitats and pressures is needed.' },
            { label: 'Build new dams to increase ecosystem services', meta: ['Dams'], feedback: 'Dams can instead fragment habitats and degrade connectivity and vitality; the assessment must weigh trade-offs between services and ecological health.' },
          ],
        },
      ],
    },
    {
      code: 'ALERT 06',
      title: 'The city and its goals',
      tag: 'Self-Paced · Sustainable cities & SDGs',
      coords: '1.3° S · 36.8° E',
      briefing: 'A fast-growing city must report progress on the Sustainable Development Goals (SDG 11): adequate housing, access to transport, green space and disaster risk. The national statistics office wants to complement its census.',
      objective: 'Choose the right urban definition method, compare population datasets and build an SDG indicator.',
      debrief: [
        'The Earth Observations Toolkit for Sustainable Cities and Human Settlements provides methods and data for SDG 11 indicators (housing, transport, disasters, green space).',
        'The Degree of Urbanization classifies a territory into cities, towns and rural areas using population grids and land cover, with a harmonized definition that enables cross-country comparison.',
        'Gridded population datasets differ in accuracy; Earth observations complement — without replacing — censuses and official statistics.',
      ],
      beats: [
        {
          prompt: 'To compare the share of urban population across countries for SDG 11, why is the Degree of Urbanization useful?',
          options: [
            { label: 'It applies a harmonized method that classifies territories into cities, towns and rural areas from population and land cover', meta: ['Harmonized definition', 'Cities / towns / rural', 'International comparison'], feedback: 'Yes. National definitions of what is urban vary (population or density thresholds), making comparisons difficult. The Degree of Urbanization offers a common EO-compatible method that classifies grid cells into cities, towns and rural areas, easing SDG 11 monitoring.' },
            { label: 'It is enough to use national definitions, different for each country', meta: ['National definitions'], feedback: 'National definitions vary widely and make international comparisons difficult; that is precisely why a harmonized method was developed.' },
            { label: 'It relies on night-time lights only', meta: ['Night lights only'], feedback: 'The Degree of Urbanization combines population grids and urban land cover, not night-time lights alone. Lights are a useful complement but not a harmonized definition.' },
          ],
        },
        {
          prompt: 'Two gridded population datasets give different estimates for the same informal settlement. What should you do for the SDG 11.1.1 indicator on adequate housing?',
          options: [
            { label: 'Compare dataset accuracy, cross-check with local data and document uncertainty', meta: ['Compare datasets', 'Local accuracy', 'Official data'], feedback: 'Exactly. Gridded population datasets have different accuracy and biases, which affects indicators such as 11.1.1 (housing) or 11.5.1 (people affected by disasters). The toolkit recommends comparing, validating with local data and making uncertainty transparent.' },
            { label: 'Take the first dataset without asking questions', meta: ['First dataset'], feedback: 'Results vary by dataset; choosing without evaluating accuracy undermines the indicator’s reliability.' },
            { label: 'Ignore local data and publish the average of the two without checks', meta: ['Blind average'], feedback: 'A blind average hides biases and uncertainty. Compare methods, validate locally and document.' },
          ],
        },
        {
          prompt: 'The mayor wants to monitor urban sprawl, green space, heat exposure and access to transport at the same time. Which approach should be adopted?',
          options: [
            { label: 'Combine several Earth observation sources (land cover, surface temperature, vegetation, mobility) with census data and surveys', meta: ['Multi-data platforms', 'Socio-economic coupling', 'Urban decisions'], feedback: 'Yes. Urban SDGs are multidimensional: combine different observations (land cover, LST, NDVI, transport data, gridded population) with local statistics. The EO Toolkit helps link these data to indicators, assess accuracy and inform urban decisions.' },
            { label: 'Use a single land-cover map for all indicators', meta: ['Single layer'], feedback: 'A single land-cover layer measures neither heat, nor vegetation, nor access to transport. SDG 11 indicators require multiple sources.' },
            { label: 'Replace the census entirely with satellite imagery', meta: ['No census'], feedback: 'Earth observations complement censuses and surveys; they do not replace them: population and living conditions require socio-economic data.' },
          ],
        },
      ],
    },
  ],
};
