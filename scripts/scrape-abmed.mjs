// Scraping hebdomadaire du répertoire des produits homologués de l'ABMed (Bénin).
//
//   node scripts/scrape-abmed.mjs
//
// Produit :
//   public/data/medicaments-abmed-normalise.json  (base lue par l'app)
//   public/data/version.json                       (date + nombre de produits)
//
// Le découpage nom / dosage / forme / conditionnement déjà présent dans la base est
// conservé pour les produits connus ; seuls les nouveaux produits sont découpés ici.
// Si le scraping semble incomplet, la base existante n'est pas écrasée.

import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const BASE_URL = 'https://abmed.bj/homologation-produit/repertoire-actualise-des-produits-homologue';
const DATA_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'data');
const DB_FILE = path.join(DATA_DIR, 'medicaments-abmed-normalise.json');
const VERSION_FILE = path.join(DATA_DIR, 'version.json');
const DELAY_MS = Number(process.env.SCRAPE_DELAY_MS ?? 800); // politesse envers le serveur
const MIN_RATIO = 0.9; // refuse une base < 90 % de l'ancienne (scraping cassé)

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const decode = (s) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/\s+/g, ' ')
    .trim();

async function fetchPage(page, attempt = 1) {
  try {
    const res = await fetch(`${BASE_URL}?page=${page}`, {
      headers: { 'User-Agent': 'PharmaPrixBJ-updater/1.0 (mise a jour hebdomadaire)' },
      signal: AbortSignal.timeout(60_000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } catch (err) {
    if (attempt >= 4) throw new Error(`page ${page} : ${err.message}`);
    await sleep(3000 * attempt);
    return fetchPage(page, attempt + 1);
  }
}

function parseRows(html) {
  const rows = [];
  const re = /<button[^>]*class="btn-details"[^>]*>/g;
  for (const [tag] of html.matchAll(re)) {
    const attr = (name) => {
      const m = tag.match(new RegExp(`data-${name}="([^"]*)"`));
      return m ? decode(m[1]) : '';
    };
    rows.push({
      designation: attr('nom'),
      dci: attr('dci'),
      titulaire_amm: attr('titulaire'),
      pays_origine: attr('pays'),
      pght_fcfa: attr('pght'),
      n_amm: attr('numero-amm'),
      date_expiration_amm: attr('date-exp'),
    });
  }
  return rows;
}

function lastPage(html) {
  const pages = [...html.matchAll(/[?&]page=(\d+)/g)].map((m) => Number(m[1]));
  return pages.length ? Math.max(...pages) : 1;
}

// --- Découpage de la désignation -------------------------------------------------

const COND_RE =
  /\s((?:B|Fl|FL|fl|F|T|Pot|Pain|Bt|Bte)\s*\/\s*.+|(?:Flacon|Tube|Pot|Boîte|Boite|Sachet|Bidon|Seringue|Poche)s?\s+de\s+.+)$/;
const DOSE_TOKEN = /\d.*(mg|g|µg|mcg|ug|ui|u\.i|%|ml|l|meq|mmol|ufc|dl)\b/i;
const UNIT_TOKEN = /^(mg|g|µg|mcg|ug|ui|u\.i\.?|%|ml|l|meq|mmol)\b/i;

export function buildFormes(existing) {
  const count = new Map();
  for (const m of existing) {
    const f = (m.forme || '').trim();
    if (f && !/\d/.test(f)) count.set(f, (count.get(f) || 0) + 1);
  }
  return [...count.entries()]
    .filter(([, c]) => c >= 2)
    .map(([f]) => f)
    .sort((a, b) => b.length - a.length);
}

export function split(designation, formes) {
  let rest = designation;
  let conditionnement = '';
  const c = rest.match(COND_RE);
  if (c) {
    conditionnement = c[1].trim();
    rest = rest.slice(0, c.index).trim();
  }

  let forme = '';
  const lower = rest.toLowerCase();
  for (const f of formes) {
    if (lower.endsWith(' ' + f.toLowerCase())) {
      forme = rest.slice(rest.length - f.length);
      rest = rest.slice(0, rest.length - f.length).trim();
      break;
    }
  }

  const tokens = rest.split(' ');
  let cut = -1;
  for (let i = 1; i < tokens.length; i++) {
    const t = tokens[i];
    if (DOSE_TOKEN.test(t) || (/^\d[\d.,]*$/.test(t) && UNIT_TOKEN.test(tokens[i + 1] || ''))) {
      cut = i;
      break;
    }
  }
  const nom = cut > 0 ? tokens.slice(0, cut).join(' ') : rest;
  const dosage = cut > 0 ? tokens.slice(cut).join(' ') : '';
  return { nom, dosage, forme, conditionnement };
}

// --- Programme principal ---------------------------------------------------------

async function main() {
  const existing = JSON.parse(await readFile(DB_FILE, 'utf8'));
  const known = new Map(existing.map((m) => [m.designation, m]));
  const formes = buildFormes(existing);

  const first = await fetchPage(1);
  const maxPages = Number(process.env.SCRAPE_MAX_PAGES || Infinity); // pour les tests
  const total = Math.min(lastPage(first), maxPages);
  console.log(`Répertoire ABMed : ${total} pages`);

  const all = parseRows(first);
  for (let p = 2; p <= total; p++) {
    await sleep(DELAY_MS);
    all.push(...parseRows(await fetchPage(p)));
    if (p % 50 === 0) console.log(`  page ${p}/${total} — ${all.length} produits`);
  }

  // Dédoublonnage (désignation + n° AMM)
  const seen = new Set();
  const rows = all.filter((r) => {
    const k = `${r.designation}|${r.n_amm}`;
    if (!r.designation || seen.has(k)) return false;
    seen.add(k);
    return true;
  });

  if (process.env.DRY_RUN) {
    const sample = rows.slice(0, 5).map((r) => ({ ...(known.get(r.designation) ? { connu: true } : split(r.designation, formes)), ...r }));
    console.log(`DRY_RUN : ${rows.length} produits lus, rien n'est écrit.`);
    console.log(JSON.stringify(sample, null, 1));
    return;
  }

  if (rows.length < existing.length * MIN_RATIO) {
    throw new Error(
      `Scraping incomplet : ${rows.length} produits contre ${existing.length} auparavant. Base conservée.`,
    );
  }

  let nouveaux = 0;
  const db = rows.map((r) => {
    const old = known.get(r.designation);
    const parts = old
      ? { nom: old.nom, dosage: old.dosage, forme: old.forme, conditionnement: old.conditionnement }
      : (nouveaux++, split(r.designation, formes));
    return { ...parts, ...r };
  });
  db.sort((a, b) => a.designation.localeCompare(b.designation, 'fr'));

  const currentDesignations = new Set(db.map((m) => m.designation));
  const retires = existing.filter((m) => !currentDesignations.has(m.designation)).length;
  const prixModifies = db.filter((m) => {
    const old = known.get(m.designation);
    return old && old.pght_fcfa !== m.pght_fcfa;
  }).length;

  await writeFile(DB_FILE, JSON.stringify(db, null, 2) + '\n');
  const version = {
    date: new Date().toISOString(),
    produits: db.length,
    nouveaux,
    retires,
    prix_modifies: prixModifies,
    source: BASE_URL,
  };
  await writeFile(VERSION_FILE, JSON.stringify(version, null, 2) + '\n');
  console.log('Base mise à jour :', version);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
}
