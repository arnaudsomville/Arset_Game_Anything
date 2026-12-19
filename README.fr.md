# ORBITE — Jeux d'observation de la Terre (NASA ARSET)

[English](README.md) · **Français**

**7 jeux interactifs pour apprendre l'observation de la Terre en jouant**, fondés sur les
**transcripts de formation NASA ARSET** du dépôt
[`arnaudsomville/Arset_program`](https://github.com/arnaudsomville/Arset_program) et créés
avec la skill [`Game-Anything`](https://github.com/HKUDS/Game-Anything) (HKUDS).

Quatre campagnes thématiques **ORBITE** (feux & occupation des sols, air & climat, eau &
risques, vivant & terres), une **arcade de tasking satellite en temps réel** (SENTINEL RUN),
un **puzzle de cartographie par couches spectrales** (ATELIER CARTO) et un **jeu de
stratégie de portefeuille de missions** (AGENCE ORBITE).

🎮 **Jouer en ligne :** [arnaudsomville.github.io/Arset_Game_Anything](https://arnaudsomville.github.io/Arset_Game_Anything/)

Le site est publié sur **GitHub Pages** par une CI qui scanne automatiquement les projets
présents à la racine, construit la page d'accueil et copie chaque jeu.

> **Description courte du dépôt :** 7 jeux interactifs pour découvrir l'observation de la
> Terre avec les transcripts NASA ARSET : campagnes ORBITE, arcade satellite, puzzle et
> stratégie — créés avec la skill Game-Anything (HKUDS).

## Langues

Le portail et les sept jeux sont bilingues **français / anglais** :

- utilisez le bouton **FR / EN** dans l'en-tête du portail et dans chaque jeu ;
- ou ajoutez `?lang=en` / `?lang=fr` dans l'URL ;
- le choix est mémorisé dans `localStorage` (`portal-lang` pour le portail, `arset-lang` pour
  les jeux). Le français reste la langue par défaut.

## Les jeux

| Dossier | Jeu | Format |
|---|---|---|
| `orbite-terre` | **ORBITE** (volet original) | Campagne — 5 alertes : feux, NDVI/sécheresse, SAR inondation, bloom algal, ML |
| `orbite-air-climat` | **ORBITE — Air & Climat** | Campagne — 6 alertes : NO2/TROPOMI, AOD/AERONET, méthane/EMIT, CO2/budgets, santé, carbone bleu |
| `orbite-eau-risques` | **ORBITE — Eau & Risques** | Campagne — 7 alertes : réservoirs, budget du Nil, sécheresse, cyclone, chaleur urbaine, InSAR, glissements |
| `orbite-vivant-terres` | **ORBITE — Vivant & Terres** | Campagne — 6 alertes : cultures, évapotranspiration, GEDI, hyperspectral, eau douce, ODD |
| `sentinel-run` | **SENTINEL RUN** | Arcade temps réel — tasking de satellites sous compte à rebours |
| `atelier-carto` | **ATELIER CARTO** | Puzzle — peindre une carte satellite en interprétant les couches |
| `agence-orbite` | **AGENCE ORBITE** | Stratégie — portefeuille de missions, budget et crises |

Chaque jeu est autonome (`game/index.html`) et utilise uniquement des chemins
relatifs : il fonctionne aussi bien à la racine que sous un sous-chemin GitHub Pages. Le
contenu anglais est fourni par un fichier `game/i18n.en.js` propre à chaque jeu ; les textes
d'interface partagés sont gérés par le moteur du jeu.

## Structure du dépôt

```
.
├── orbite-terre/            # un dossier par jeu : game/, ga.json, design/, requirements.json…
├── orbite-air-climat/
├── orbite-eau-risques/
├── orbite-vivant-terres/
├── sentinel-run/
├── atelier-carto/
├── agence-orbite/
├── portal/                  # gabarit du portail (index.html, style.css, app.js) + fonts/ + covers/
├── portal.config.json       # ordre, séries, couleurs, icônes, étiquettes des cartes, métadonnées FR + EN
├── CREDITS.md               # sources des images NASA
├── scripts/
│   ├── build-site.mjs       # scan des projets + génération de _site/
│   └── preview.mjs          # serveur local pour tester _site/
├── .github/workflows/pages.yml  # CI/CD GitHub Pages
└── package.json
```

## Comment fonctionne la CI

`.github/workflows/pages.yml` se déclenche à chaque `push` sur `main` (et manuellement) :

1. `node scripts/build-site.mjs` :
   - liste les dossiers à la racine qui contiennent `game/index.html` ;
   - lit `ga.json` (titre, sous-titre, genre, durée, objectif) et le complète avec
     `portal.config.json` (série, catégorie, icône, accents, tags, métadonnées bilingues) ;
   - copie chaque `game/` dans `_site/<dossier>/game/` ;
   - copie le gabarit du portail, les polices, les images de couverture et `CREDITS.md` ;
   - régénère `_site/index.html` et `_site/games.json` avec la liste à jour.
2. `actions/configure-pages` + `actions/upload-pages-artifact` ;
3. `actions/deploy-pages` publie `_site/` sur GitHub Pages.

Le portail affiche les jeux trouvés, permet de filtrer/rechercher, et de lancer un
jeu dans un lecteur intégré (iframe plein écran) ou dans un onglet. Un lien direct
`…/#play/<dossier>` ouvre directement le jeu dans le lecteur.

> **Une seule fois :** dans GitHub → *Settings* → *Pages*, vérifier que
> **Source = GitHub Actions** (le workflow tente aussi l'activation automatique).
> Ensuite chaque push met la page à jour.

URL attendue : `https://<utilisateur>.github.io/Arset_Game_Anything/`
et pour un jeu : `https://<utilisateur>.github.io/Arset_Game_Anything/<dossier>/game/index.html`.

## Build et prévisualisation en local

Prérequis : Node.js ≥ 20.10 (aucune dépendance npm à installer).

```bash
npm run build         # ou : node scripts/build-site.mjs
npm run preview       # sert _site/ sur http://127.0.0.1:8787/ (PORT=xxxx pour changer)
```

## Ajouter un jeu

1. Créer un dossier à la racine, par exemple `mon-jeu/`, avec :
   - `mon-jeu/game/index.html` (point d'entrée, assets en chemins relatifs) ;
   - `mon-jeu/ga.json` décrivant au minimum `id`, `title`, `entry`, `version`
     (et idéalement `subtitle`, `genre`, `minutes`, `knowledgeGoal`).
2. Optionnel : ajouter une entrée dans `portal.config.json` (`order` et `entries`, avec un
   bloc `en` pour les métadonnées anglaises) pour choisir la série, la catégorie, l'icône,
   les couleurs et les tags.
3. `git push` : la CI reconstruit et publie le portail avec ce nouveau jeu.

## Crédits

Contenu pédagogique fondé sur les transcripts de formation **NASA ARSET**
(qualité de l'air & santé, climat, ressources en eau, catastrophes, agriculture,
conservation écologique, hyperspectral, apprentissage automatique) issus du dépôt
[`arnaudsomville/Arset_program`](https://github.com/arnaudsomville/Arset_program).

Les images de couverture et du héros du portail proviennent de la bibliothèque d'images
publique de la **NASA** (domaine public) ; voir [`CREDITS.md`](CREDITS.md) pour le tableau
complet des sources. Les polices (Instrument Serif, Manrope) sont sous licence ouverte et
auto-hébergées dans `portal/fonts/`.
