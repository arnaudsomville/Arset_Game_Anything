# ORBITE — Earth Observation Games (NASA ARSET)

**English** · [Français](README.fr.md)

**7 interactive games to learn Earth observation by playing**, based on the **NASA ARSET**
training transcripts from the
[`arnaudsomville/Arset_program`](https://github.com/arnaudsomville/Arset_program) repository and
built with the [`Game-Anything`](https://github.com/HKUDS/Game-Anything) skill (HKUDS).

Four thematic **ORBITE** campaigns (fires & land cover, air & climate, water & hazards, life &
land), a **real-time satellite tasking arcade** (SENTINEL RUN), a **layered satellite-mapping
puzzle** (ATELIER CARTO) and a **mission portfolio strategy game** (AGENCE ORBITE).

🎮 **Play online:** [arnaudsomville.github.io/Arset_Game_Anything](https://arnaudsomville.github.io/Arset_Game_Anything/)

The site is published on **GitHub Pages** by a CI workflow that automatically scans the projects
at the repository root, builds the landing page and copies each game.

> **Short repository description:** 7 interactive games to discover Earth observation with NASA
> ARSET transcripts: ORBITE campaigns, satellite arcade, puzzle and strategy — built with the
> Game-Anything skill (HKUDS).

## Languages / Langues

The portal and all seven games are bilingual **French / English**:

- use the **FR / EN** toggle in the portal header and inside each game;
- or pass `?lang=en` / `?lang=fr` in the URL;
- the choice is remembered in `localStorage` (`portal-lang` for the portal, `arset-lang` for
  games). French remains the default.

## The games

| Folder | Game | Format |
|---|---|---|
| `orbite-terre` | **ORBITE** (original series) | Campaign — 5 alerts: fires, NDVI/drought, flood SAR, algal bloom, ML |
| `orbite-air-climat` | **ORBITE — Air & Climate** | Campaign — 6 alerts: NO2/TROPOMI, AOD/AERONET, methane/EMIT, CO2/budgets, health, blue carbon |
| `orbite-eau-risques` | **ORBITE — Water & Hazards** | Campaign — 7 alerts: reservoirs, Nile water balance, drought, cyclone, urban heat, InSAR, landslides |
| `orbite-vivant-terres` | **ORBITE — Life & Land** | Campaign — 6 alerts: crops, evapotranspiration, GEDI, hyperspectral, freshwater, SDGs |
| `sentinel-run` | **SENTINEL RUN** | Real-time arcade — satellite tasking under a countdown |
| `atelier-carto` | **ATELIER CARTO** | Puzzle — paint a satellite map by interpreting spectral layers |
| `agence-orbite` | **ORBITE AGENCY** | Strategy — mission portfolio, budget and crises |

Each game is self-contained (`game/index.html`) and uses relative paths only: it works both at
the site root and under a GitHub Pages sub-path. English content lives in a per-game
`game/i18n.en.js` overlay; shared UI strings are handled by the game engine.

## Repository structure

```
.
├── orbite-terre/            # one folder per game: game/, ga.json, design/, requirements.json…
├── orbite-air-climat/
├── orbite-eau-risques/
├── orbite-vivant-terres/
├── sentinel-run/
├── atelier-carto/
├── agence-orbite/
├── portal/                  # portal template (index.html, style.css, app.js) + fonts/ + covers/
├── portal.config.json       # order, series, colours, icons, card labels, FR + EN metadata
├── CREDITS.md               # NASA image sources
├── scripts/
│   ├── build-site.mjs       # scans projects + generates _site/
│   └── preview.mjs          # local server to test _site/
├── .github/workflows/pages.yml  # GitHub Pages CI/CD
└── package.json
```

## How the CI works

`.github/workflows/pages.yml` runs on every `push` to `main` (and manually):

1. `node scripts/build-site.mjs`:
   - lists root folders containing `game/index.html`;
   - reads `ga.json` (title, subtitle, genre, duration, knowledge goal) and completes it with
     `portal.config.json` (series, category, icon, accents, tags, bilingual metadata);
   - copies each `game/` folder into `_site/<folder>/game/`;
   - copies the portal template, fonts, cover images and `CREDITS.md`;
   - regenerates `_site/index.html` and `_site/games.json` with the up-to-date list.
2. `actions/configure-pages` + `actions/upload-pages-artifact`;
3. `actions/deploy-pages` publishes `_site/` to GitHub Pages.

The portal displays the discovered games, lets you filter/search and launch a game in an
embedded full-screen player (iframe) or in a new tab. A direct link `…/#play/<folder>` opens
the game straight in the player.

> **One-time setup:** in GitHub → *Settings* → *Pages*, make sure **Source = GitHub Actions**
> (the workflow also attempts automatic activation). After that, every push updates the page.

Expected URL: `https://<user>.github.io/Arset_Game_Anything/`
and for a game: `https://<user>.github.io/Arset_Game_Anything/<folder>/game/index.html`.

## Local build and preview

Prerequisite: Node.js ≥ 20.10 (no npm dependencies to install).

```bash
npm run build         # or: node scripts/build-site.mjs
npm run preview       # serves _site/ at http://127.0.0.1:8787/ (PORT=xxxx to change)
```

## Add a game

1. Create a folder at the repository root, e.g. `my-game/`, containing:
   - `my-game/game/index.html` (entry point, assets with relative paths);
   - `my-game/ga.json` describing at least `id`, `title`, `entry`, `version`
     (ideally also `subtitle`, `genre`, `minutes`, `knowledgeGoal`).
2. Optional: add an entry in `portal.config.json` (`order` and `entries`, including an `en`
   block for English metadata) to choose the series, category, icon, colours and tags.
3. `git push`: the CI rebuilds and publishes the portal with the new game.

## Credits

Educational content based on the **NASA ARSET** training transcripts (air quality & health,
climate, water resources, disasters, agriculture, ecological conservation, hyperspectral,
machine learning) from the
[`arnaudsomville/Arset_program`](https://github.com/arnaudsomville/Arset_program) repository.

Portal cover and hero images come from NASA's public image library (public domain); see
[`CREDITS.md`](CREDITS.md) for the full source table. Fonts (Instrument Serif, Manrope) are
openly licensed and self-hosted in `portal/fonts/`.
