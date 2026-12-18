// Envoi des messages « Contactez-nous ».
// Les messages vont dans une table Supabase (insertion seule, lecture impossible depuis l'app).
// Sans réseau, ils sont gardés sur le téléphone et renvoyés à la prochaine ouverture.

const URL_BASE = (import.meta.env.VITE_SUPABASE_URL || '').replace(/\/$/, '');
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
const OUTBOX = 'pharmaRetoursEnAttente';

export const feedbackConfigured = () => Boolean(URL_BASE && KEY);

async function post(msg) {
  const res = await fetch(`${URL_BASE}/rest/v1/pharmaguide_retours`, {
    method: 'POST',
    headers: { apikey: KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify(msg),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
}

const lireOutbox = () => { try { return JSON.parse(localStorage.getItem(OUTBOX) || '[]'); } catch { return []; } };
const ecrireOutbox = (l) => (l.length ? localStorage.setItem(OUTBOX, JSON.stringify(l)) : localStorage.removeItem(OUTBOX));

// Renvoie 'envoye' ou 'en_attente'.
export async function sendFeedback(msg) {
  const complet = { ...msg, app_version: import.meta.env.VITE_APP_VERSION || null, cree_le: new Date().toISOString() };
  if (feedbackConfigured() && navigator.onLine) {
    try { await post(complet); return 'envoye'; } catch { /* gardé pour plus tard */ }
  }
  ecrireOutbox([...lireOutbox(), complet]);
  return 'en_attente';
}

// À appeler au démarrage : renvoie les messages restés sur le téléphone.
export async function flushFeedback() {
  if (!feedbackConfigured() || !navigator.onLine) return;
  const restants = [];
  for (const m of lireOutbox()) {
    try { await post(m); } catch { restants.push(m); }
  }
  ecrireOutbox(restants);
}
