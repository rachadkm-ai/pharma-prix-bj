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

// --- Coordonnées GPS -------------------------------------------------------
// L'API renvoie parfois des coordonnées fausses (ex. une pharmacie d'Abomey-Calavi
// placée à 320 km). Une coordonnée fausse donne un itinéraire et une distance faux :
// mieux vaut aucune coordonnée (l'app cherche alors l'itinéraire par nom et commune).
const BENIN = { latMin: 6.1, latMax: 12.5, lngMin: 0.7, lngMax: 3.9 };
const ECART_MAX_KM = 40; // au-delà, la pharmacie est trop loin de sa commune
const dansLeBenin = (lat, lng) => lat >= BENIN.latMin && lat <= BENIN.latMax && lng >= BENIN.lngMin && lng <= BENIN.lngMax;

export function distanceKm(a, b) {
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

// Corrige ou retire les coordonnées douteuses. Modifie les gardes en place et
// renvoie la liste des corrections (pour le journal).
export function nettoyerCoordonnees(gardes) {
  const corrections = [];
  const retirer = (g, raison) => { corrections.push({ nom: g.nom, commune: g.commune, lat: g.lat, lng: g.lng, raison }); g.lat = null; g.lng = null; };

  // 1. Hors du Bénin : latitude et longitude inversées, ou valeur absurde.
  for (const g of gardes) {
    if (g.lat == null || g.lng == null) { g.lat = null; g.lng = null; continue; }
    if (dansLeBenin(g.lat, g.lng)) continue;
    if (dansLeBenin(g.lng, g.lat)) {
      corrections.push({ nom: g.nom, commune: g.commune, lat: g.lat, lng: g.lng, raison: 'latitude et longitude inversées' });
      [g.lat, g.lng] = [g.lng, g.lat];
    } else retirer(g, 'hors du Bénin');
  }

  // 2. Trop loin des autres pharmacies de la même commune (médiane, ≥ 3 points).
  //    Une même pharmacie peut apparaître sur plusieurs périodes : un point par id.
  const parCommune = new Map();
  for (const g of gardes) {
    if (g.lat == null) continue;
    const c = parCommune.get(g.commune) || new Map();
    c.set(g.id, g);
    parCommune.set(g.commune, c);
  }
  const mediane = (v) => { const t = [...v].sort((a, b) => a - b); return t[t.length >> 1]; };
  const centres = new Map();
  for (const [commune, uniques] of parCommune) {
    const pts = [...uniques.values()];
    if (pts.length >= 3) centres.set(commune, { lat: mediane(pts.map((g) => g.lat)), lng: mediane(pts.map((g) => g.lng)) });
  }
  for (const g of gardes) {
    const centre = centres.get(g.commune);
    if (g.lat == null || !centre) continue;
    const d = distanceKm(centre, g);
    if (d > ECART_MAX_KM) retirer(g, `à ${Math.round(d)} km de sa commune`);
  }
  return corrections;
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
  const corrections = nettoyerCoordonnees(gardes);
  const vus = new Set();
  for (const c of corrections) {
    const cle = `${c.nom}|${c.raison}`;
    if (vus.has(cle)) continue;
    vus.add(cle);
    console.log(`Coordonnées écartées : ${c.nom} (${c.commune}) ${c.lat},${c.lng} : ${c.raison}`);
  }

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
