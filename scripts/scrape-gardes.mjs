// Récupère les pharmacies de garde publiées par VIHINTOH (vihintoh.bj), qui relaie
// le programme de garde de l'ONPB, et écrit public/data/gardes.json pour l'app.
//
// On garde uniquement : nom, localisation, téléphones de l'officine, GPS et période de garde.
// Les e-mails et autres champs renvoyés par l'API ne sont PAS copiés.
//
// Usage : node scripts/scrape-gardes.mjs   (DRY_RUN=1 pour ne rien écrire)

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const API = 'https://vihintoh.bj/api/v1/public/health/pharmacies-officielles';
const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public/data/gardes.json');
const JOURS = Number(process.env.GARDE_JOURS || 14); // aujourd'hui + 13 jours
const DELAY = Number(process.env.SCRAPE_DELAY_MS || 600);
const PAGE = 100;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Date du jour à Cotonou (UTC+1), au format AAAA-MM-JJ.
const isoBenin = (offsetDays = 0) =>
  new Date(Date.now() + 3600e3 + offsetDays * 86400e3).toISOString().slice(0, 10);

async function getJson(url, tries = 4) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'PharmaPrixBJ-updater/1.0', Accept: 'application/json' } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (e) {
      if (i >= tries) throw e;
      await sleep(2000 * i);
    }
  }
}

// Numéros béninois : depuis fin 2024 ils ont 10 chiffres et commencent par 01.
// Les anciens numéros à 8 chiffres reçoivent le préfixe 01.
export function normaliserTels(brut) {
  if (!brut) return [];
  const out = [];
  for (const part of String(brut).split(/[,/;]|\bet\b/)) {
    let d = part.replace(/\D/g, '');
    if (d.startsWith('00229')) d = d.slice(5);
    else if (d.startsWith('229') && d.length > 10) d = d.slice(3);
    if (d.length === 8) d = '01' + d;
    if (d.length !== 10 || !d.startsWith('01')) continue;
    const f = d.replace(/(\d{2})(?=\d)/g, '$1 ');
    if (!out.includes(f)) out.push(f);
  }
  return out;
}

const propre = (s) => (s && s !== 'null' ? String(s).replace(/\s+/g, ' ').trim() : '');

function convertir(p) {
  return {
    id: p.officialId || p.id,
    nom: propre(p.nom),
    departement: propre(p.department),
    commune: propre(p.commune),
    zone: propre(p.healthZone),
    arrondissement: propre(p.arrondissement),
    adresse: propre(p.address),
    tels: normaliserTels(p.telephone),
    lat: typeof p.latitude === 'number' ? Math.round(p.latitude * 1e6) / 1e6 : null,
    lng: typeof p.longitude === 'number' ? Math.round(p.longitude * 1e6) / 1e6 : null,
    debut: p.dutyStartDate,
    fin: p.dutyEndDate,
  };
}

async function gardesDuJour(date) {
  const rows = [];
  for (let page = 0; ; page++) {
    const url = `${API}?q=&departement=&commune=&page=${page}&size=${PAGE}&deGarde=true&date=${date}`;
    const j = await getJson(url);
    rows.push(...(j.content || []));
    await sleep(DELAY);
    if (!j.content?.length || rows.length >= (j.totalElements ?? 0)) break;
  }
  return rows;
}

async function main() {
  const dejaVu = new Map();
  for (let i = 0; i < JOURS; i++) {
    const date = isoBenin(i);
    const rows = await gardesDuJour(date);
    for (const p of rows) {
      if (!p.dutyStartDate || !p.dutyEndDate) continue;
      const g = convertir(p);
      dejaVu.set(`${g.id}|${g.debut}`, g);
    }
    console.log(`${date} : ${rows.length} pharmacies de garde`);
  }

  const gardes = [...dejaVu.values()].sort(
    (a, b) => a.debut.localeCompare(b.debut) || a.departement.localeCompare(b.departement) ||
      a.commune.localeCompare(b.commune) || a.nom.localeCompare(b.nom, 'fr'),
  );
  const periodes = [...new Set(gardes.map((g) => `${g.debut} → ${g.fin}`))];
  console.log(`${gardes.length} gardes, périodes : ${periodes.join(', ') || 'aucune'}`);

  // On n'écrase pas une liste existante par du vide (panne ou changement de l'API).
  let ancien = null;
  try { ancien = JSON.parse(await fs.readFile(OUT, 'utf8')); } catch { /* premier passage */ }
  if (!gardes.length && ancien?.gardes?.length) {
    console.log('Aucune garde trouvée : liste existante conservée.');
    return;
  }
  if (ancien && JSON.stringify(ancien.gardes) === JSON.stringify(gardes)) {
    console.log('Aucun changement.');
    return;
  }

  const sortie = {
    date: new Date().toISOString(),
    source: 'https://vihintoh.bj/public/pharmacies-officielles/ (programme de garde ONPB)',
    gardes,
  };
  if (process.env.DRY_RUN) return console.log('DRY_RUN : rien écrit.');
  await fs.writeFile(OUT, JSON.stringify(sortie) + '\n');
  console.log(`Écrit : ${OUT}`);
}

if (path.resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) {
  main().catch((e) => { console.error(e); process.exit(1); });
}
