#!/usr/bin/env node
/**
 * Construit le site GitHub Pages :
 *  - scanne chaque dossier de projet contenant game/index.html
 *  - lit ga.json + portal.config.json pour les métadonnées
 *  - copie les jeux dans _site/<dossier>/game/
 *  - génère le portail _site/index.html + _site/games.json
 *
 * Aucune dépendance externe : uniquement Node.js.
 */
import {
  cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, '_site');
const IGNORE_DIRS = new Set([
  '.git', '.github', '_site', 'node_modules', 'scripts', 'portal', '.ga-tmp', 'qa', 'test-game',
]);

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function readJson(file, fallback = null) {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch (error) {
    if (fallback !== null) return fallback;
    throw new Error(`Impossible de lire ${path.relative(ROOT, file)} : ${error.message}`);
  }
}

function cleanOutput() {
  if (existsSync(OUT)) rmSync(OUT, { recursive: true, force: true });
  mkdirSync(OUT, { recursive: true });
}

function discoverGames(config) {
  const entries = config.entries || {};
  const folders = readdirSync(ROOT, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter((name) => !name.startsWith('.') && !IGNORE_DIRS.has(name))
    .filter((name) => existsSync(path.join(ROOT, name, 'game', 'index.html')));

  const games = folders.map((folder) => {
    const dir = path.join(ROOT, folder);
    const ga = readJson(path.join(dir, 'ga.json'), {});
    const meta = entries[folder] || {};
    const metaEn = meta.en || {};
    const htmlPath = path.join(dir, 'game', 'index.html');
    const html = readFileSync(htmlPath, 'utf8');
    const docTitle = (html.match(/<title>([^<]*)<\/title>/i) || [])[1] || '';
    const base = {
      folder,
      id: ga.id || folder,
      icon: meta.icon || 'spark',
      accent: meta.accent || '#7dd3fc',
      accent2: meta.accent2 || '#2563eb',
      minutes: typeof ga.minutes === 'number' ? ga.minutes : null,
      href: `${encodeURIComponent(folder)}/game/index.html`,
      cover: existsSync(path.join(ROOT, 'portal', 'covers', `${folder}.webp`))
        ? `covers/${folder}.webp`
        : null,
    };
    const fr = {
      ...base,
      title: meta.cardTitle || ga.title || docTitle || folder,
      subtitle: meta.cardSubtitle || ga.subtitle || '',
      genre: meta.genre || ga.genre || '',
      category: meta.category || '',
      series: meta.series || 'Jeux',
      label: meta.label || '',
      tags: Array.isArray(meta.tags) ? meta.tags : [],
      knowledgeGoal: ga.knowledgeGoal || '',
    };
    const en = {
      ...base,
      title: metaEn.cardTitle || fr.title,
      subtitle: metaEn.cardSubtitle || fr.subtitle,
      genre: metaEn.genre || fr.genre,
      category: metaEn.category || fr.category,
      series: metaEn.series || fr.series,
      label: metaEn.label || fr.label,
      tags: Array.isArray(metaEn.tags) ? metaEn.tags : fr.tags,
      knowledgeGoal: metaEn.knowledgeGoal || fr.knowledgeGoal,
    };
    return { fr, en };
  });

  const order = Array.isArray(config.order) ? config.order : [];
  const rank = (folder) => {
    const i = order.indexOf(folder);
    return i === -1 ? 1000 : i;
  };
  games.sort((a, b) => rank(a.fr.folder) - rank(b.fr.folder) || a.fr.title.localeCompare(b.fr.title, 'fr'));
  return games;
}

function copyGames(games) {
  for (const game of games) {
    const folder = game.fr ? game.fr.folder : game.folder;
    const from = path.join(ROOT, folder, 'game');
    const to = path.join(OUT, folder, 'game');
    mkdirSync(path.dirname(to), { recursive: true });
    cpSync(from, to, {
      recursive: true,
      dereference: true,
      filter: (src) => !/(^|[\\/])(node_modules|\.ga-tmp)([\\/]|$)/.test(src),
    });
  }
}

function buildPortal(gameEntries, config, buildDate) {
  const site = config.site || {};
  const siteEn = { ...site, ...(site.en || {}) };
  delete site.en;
  delete siteEn.en;
  const siteFr = {
    ...site,
    seriesOrder: Array.isArray(config.seriesOrder) ? config.seriesOrder : [],
    seriesDescriptions: config.seriesDescriptions || {},
  };
  siteEn.seriesOrder = Array.isArray(siteEn.seriesOrder) ? siteEn.seriesOrder : siteFr.seriesOrder;
  siteEn.seriesDescriptions = siteEn.seriesDescriptions || siteFr.seriesDescriptions;
  const games = gameEntries.map((entry) => entry.fr);
  const gamesEn = gameEntries.map((entry) => entry.en);
  const template = readFileSync(path.join(ROOT, 'portal', 'index.html'), 'utf8');
  const pageTitle = site.metaTitle || `${site.brand || 'ORBITE'} — ${games.length} jeux d'observation de la Terre`;
  const metaDesc = site.metaDescription || site.description || '';
  const gamesJson = JSON.stringify(games).replace(/</g, '\\u003c');
  const gamesEnJson = JSON.stringify(gamesEn).replace(/</g, '\\u003c');
  const siteJson = JSON.stringify(siteFr).replace(/</g, '\\u003c');
  const siteEnJson = JSON.stringify(siteEn).replace(/</g, '\\u003c');
  const noscript = games
    .map((g) => `<li><a href="${escapeHtml(g.href)}">${escapeHtml(g.title)}</a> — ${escapeHtml(g.subtitle)}</li>`)
    .join('\n        ');

  const replacements = {
    __SITE_TITLE__: escapeHtml(pageTitle),
    __SITE_DESC__: escapeHtml(metaDesc),
    __BRAND__: escapeHtml(site.brand || 'ORBITE'),
    __LAUNCHER__: escapeHtml(site.launcher || 'LAUNCHER'),
    __EYEBROW__: escapeHtml(site.eyebrow || 'NASA ARSET'),
    __TITLE__: escapeHtml(site.title || 'Jeux d’observation de la Terre'),
    __TITLE_ACCENT__: escapeHtml(site.titleAccent || ''),
    __DESCRIPTION__: escapeHtml(metaDesc),
    __GAMES_JSON__: gamesJson,
    __GAMES_EN_JSON__: gamesEnJson,
    __SITE_JSON__: siteJson,
    __SITE_EN_JSON__: siteEnJson,
    __BUILD_DATE__: buildDate,
    __NOSCRIPT_LINKS__: noscript,
  };

  let html = template;
  for (const [token, value] of Object.entries(replacements)) {
    html = html.replaceAll(token, value);
  }
  writeFileSync(path.join(OUT, 'index.html'), html, 'utf8');
  writeFileSync(path.join(OUT, 'portal.css'), readFileSync(path.join(ROOT, 'portal', 'style.css'), 'utf8'), 'utf8');
  writeFileSync(path.join(OUT, 'portal.js'), readFileSync(path.join(ROOT, 'portal', 'app.js'), 'utf8'), 'utf8');
  const fontsDir = path.join(ROOT, 'portal', 'fonts');
  if (existsSync(fontsDir)) {
    mkdirSync(path.join(OUT, 'fonts'), { recursive: true });
    cpSync(fontsDir, path.join(OUT, 'fonts'), { recursive: true, dereference: true });
  }
  const coversDir = path.join(ROOT, 'portal', 'covers');
  if (existsSync(coversDir)) {
    mkdirSync(path.join(OUT, 'covers'), { recursive: true });
    cpSync(coversDir, path.join(OUT, 'covers'), { recursive: true, dereference: true });
  }
  if (existsSync(path.join(ROOT, 'CREDITS.md'))) {
    cpSync(path.join(ROOT, 'CREDITS.md'), path.join(OUT, 'CREDITS.md'));
  }
  writeFileSync(path.join(OUT, '.nojekyll'), '\n', 'utf8');
  writeFileSync(
    path.join(OUT, 'games.json'),
    JSON.stringify({ build: buildDate, site: siteFr, siteEn, count: games.length, games, gamesEn }, null, 2) + '\n',
    'utf8',
  );
}

function main() {
  const config = readJson(path.join(ROOT, 'portal.config.json'), {});
  const buildDate = new Date().toISOString();
  cleanOutput();
  const games = discoverGames(config);
  if (!games.length) {
    console.warn('Attention : aucun jeu trouvé (dossier avec game/index.html). Le portail sera vide.');
  }
  copyGames(games);
  buildPortal(games, config, buildDate);
  console.log(`Site construit dans ${path.relative(ROOT, OUT) || '_site'} — ${games.length} jeu(x) :`);
  for (const { fr } of games) console.log(`  - ${fr.folder.padEnd(22)} ${fr.href.padEnd(36)} ${fr.title}`);
}

main();
