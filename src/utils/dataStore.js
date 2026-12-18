// Chargement de la base des médicaments.
// 1. La base intégrée à l'app (fonctionne hors connexion) ou la dernière mise à jour téléchargée.
// 2. En arrière-plan : si une version plus récente est publiée en ligne (scraping hebdomadaire
//    de l'ABMed), elle est téléchargée, gardée en cache et utilisée.

const BUNDLED_DB = '/data/medicaments-abmed-normalise.json';
const BUNDLED_VERSION = '/data/version.json';
// Dossier en ligne qui contient medicaments-abmed-normalise.json et version.json.
const REMOTE_BASE = (import.meta.env.VITE_DATA_URL || '').replace(/\/$/, '');
const CACHE_NAME = 'pharma-data-v1';
const CACHED_DB = '/remote-data/db.json';
const CACHED_VERSION = '/remote-data/version.json';

const isNewer = (a, b) => (a?.date ? Date.parse(a.date) : 0) > (b?.date ? Date.parse(b.date) : 0);

async function readCache(key) {
  try {
    if (!('caches' in window)) return null;
    const cache = await caches.open(CACHE_NAME);
    const res = await cache.match(key);
    return res ? await res.json() : null;
  } catch {
    return null;
  }
}

async function writeCache(version, db) {
  try {
    if (!('caches' in window)) return;
    const cache = await caches.open(CACHE_NAME);
    const json = (v) => new Response(JSON.stringify(v), { headers: { 'Content-Type': 'application/json' } });
    await cache.put(CACHED_DB, json(db));
    await cache.put(CACHED_VERSION, json(version));
  } catch {
    // stockage indisponible : on garde la base en mémoire seulement
  }
}

const fetchJson = async (url) => {
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
};

// Renvoie { data, version } : la meilleure base disponible sans réseau.
export async function loadLocalDatabase() {
  const [bundledVersion, cachedVersion] = await Promise.all([
    fetchJson(BUNDLED_VERSION).catch(() => null),
    readCache(CACHED_VERSION),
  ]);
  if (cachedVersion && isNewer(cachedVersion, bundledVersion)) {
    const cachedDb = await readCache(CACHED_DB);
    if (Array.isArray(cachedDb) && cachedDb.length) return { data: cachedDb, version: cachedVersion };
  }
  return { data: await fetchJson(BUNDLED_DB), version: bundledVersion };
}

// Cherche une base plus récente en ligne. Renvoie { data, version } ou null.
export async function checkForUpdate(currentVersion) {
  if (!REMOTE_BASE || !navigator.onLine) return null;
  try {
    const remoteVersion = await fetchJson(`${REMOTE_BASE}/version.json`);
    if (!isNewer(remoteVersion, currentVersion)) return null;
    const db = await fetchJson(`${REMOTE_BASE}/medicaments-abmed-normalise.json`);
    if (!Array.isArray(db) || db.length < 1000 || !db[0]?.designation) return null;
    await writeCache(remoteVersion, db);
    return { data: db, version: remoteVersion };
  } catch {
    return null;
  }
}

// ---- Pharmacies de garde (relevé quotidien VIHINTOH, publié avec la base) ----
const BUNDLED_GARDES = '/data/gardes.json';
const CACHED_GARDES = '/remote-data/gardes.json';

const validGardes = (g) => g && Array.isArray(g.gardes);

// Meilleure liste disponible sans réseau (cache téléchargé ou liste intégrée à l'app).
export async function loadLocalGardes() {
  const [bundled, cached] = await Promise.all([
    fetchJson(BUNDLED_GARDES).catch(() => null),
    readCache(CACHED_GARDES),
  ]);
  if (validGardes(cached) && isNewer(cached, bundled)) return cached;
  return validGardes(bundled) ? bundled : { date: null, gardes: [] };
}

// Télécharge la liste en ligne si elle est plus récente. Renvoie la liste ou null.
export async function refreshGardes(current) {
  if (!REMOTE_BASE || !navigator.onLine) return null;
  try {
    const remote = await fetchJson(`${REMOTE_BASE}/gardes.json`);
    if (!validGardes(remote) || !isNewer(remote, current)) return null;
    if ('caches' in window) {
      const cache = await caches.open(CACHE_NAME);
      await cache.put(CACHED_GARDES, new Response(JSON.stringify(remote), { headers: { 'Content-Type': 'application/json' } }));
    }
    return remote;
  } catch {
    return null;
  }
}
