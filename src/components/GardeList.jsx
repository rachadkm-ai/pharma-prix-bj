import { useEffect, useMemo, useState } from 'react';
import { Phone, Navigation, AlertTriangle, Search, LocateFixed } from 'lucide-react';
import { loadLocalGardes, refreshGardes } from '../utils/dataStore';
import { distanceKm, formatDistance } from '../utils/position';

// Date du jour à Cotonou (UTC+1), AAAA-MM-JJ.
const isoBenin = (offset = 0) => new Date(Date.now() + 3600e3 + offset * 86400e3).toISOString().slice(0, 10);
const frDate = (iso) => (iso ? new Date(`${iso}T12:00:00`).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }) : '');
const norm = (s) => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const PREF_DEP = 'gardeDepartement';
const AUCUN = '__aucun';
// Position pour laquelle le département a déjà été choisi automatiquement :
// évite d'écraser un choix manuel quand on revient sur l'onglet.
let depAutoPour = null;

// Coordonnées douteuses : à plus de 40 km de la position médiane des autres
// pharmacies de la même commune (ex. une pharmacie de Calavi placée à 320 km).
// On ne s'en sert alors ni pour la distance ni pour l'itinéraire.
const ECART_MAX_KM = 40;
function coordonneesFiables(gardes) {
  const parCommune = {};
  for (const g of gardes) if (g.lat != null) (parCommune[g.commune] ||= []).push(g);
  const mediane = (v) => { const t = [...v].sort((a, b) => a - b); return t[t.length >> 1]; };
  const fiables = new Set();
  for (const liste of Object.values(parCommune)) {
    const centre = liste.length >= 3 ? { lat: mediane(liste.map((g) => g.lat)), lng: mediane(liste.map((g) => g.lng)) } : null;
    for (const g of liste) if (!centre || distanceKm(centre, g) <= ECART_MAX_KM) fiables.add(g.id);
  }
  return fiables;
}
const itineraire = (g, fiable) => (fiable
  ? `https://www.google.com/maps/dir/?api=1&destination=${g.lat},${g.lng}`
  : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`Pharmacie ${g.nom}, ${g.commune}, Bénin`)}`);

export default function GardeList({ position = null, etatPosition = {}, onLocaliser }) {
  const [liste, setListe] = useState(null);
  const [jour, setJour] = useState(0);
  // Aucun département par défaut : la personne choisit, ou on le déduit de sa position.
  // null = pas encore choisi ; '' = tout le Bénin.
  const [dep, setDep] = useState(() => localStorage.getItem(PREF_DEP));
  const [q, setQ] = useState('');

  useEffect(() => {
    let annule = false;
    loadLocalGardes().then(async (local) => {
      if (annule) return;
      setListe(local);
      const maj = await refreshGardes(local);
      if (maj && !annule) setListe(maj);
    });
    return () => { annule = true; };
  }, []);

  const date = isoBenin(jour);
  const gardes = useMemo(() => liste?.gardes || [], [liste]);
  const fiables = useMemo(() => coordonneesFiables(gardes), [gardes]);
  const departements = useMemo(() => [...new Set(gardes.map((g) => g.departement))].sort(), [gardes]);

  // Position partagée : département de la pharmacie de garde la plus proche.
  useEffect(() => {
    if (!position || depAutoPour === position || gardes.length === 0) return;
    let proche = null;
    for (const g of gardes) {
      if (!fiables.has(g.id)) continue;
      const d = distanceKm(position, g);
      if (!proche || d < proche.d) proche = { d, dep: g.departement };
    }
    if (proche) { depAutoPour = position; setDep(proche.dep); }
  }, [position, gardes, fiables]);

  const nq = norm(q.trim());
  // Une recherche texte porte sur tout le Bénin : « Calavi » doit trouver
  // Abomey-Calavi même si le filtre est resté sur le Littoral.
  const toutLeBenin = !dep || nq !== '';
  const choixFait = dep !== null || nq !== '';
  const gardesDuJour = useMemo(() => gardes.filter((g) => g.debut <= date && date <= g.fin), [gardes, date]);

  const resultats = useMemo(() => gardesDuJour
    .filter((g) => toutLeBenin || g.departement === dep)
    .filter((g) => !nq || norm(`${g.nom} ${g.commune} ${g.arrondissement} ${g.adresse} ${g.zone} ${g.departement}`).includes(nq))
    .map((g) => ({ ...g, fiable: fiables.has(g.id), distance: position && fiables.has(g.id) ? distanceKm(position, g) : null }))
    // Avec la position : les plus proches d'abord (celles sans coordonnées à la fin).
    .sort((a, b) => (position ? (a.distance ?? 1e9) - (b.distance ?? 1e9) : 0)
      || a.commune.localeCompare(b.commune, 'fr') || a.nom.localeCompare(b.nom, 'fr')),
  [gardesDuJour, toutLeBenin, dep, nq, position, fiables]);

  const choisirDep = (v) => { setDep(v); localStorage.setItem(PREF_DEP, v); };

  if (!liste) return <p className="text-sm text-muted">Chargement des pharmacies de garde…</p>;

  const periode = resultats[0] ? `du ${frDate(resultats[0].debut)} au ${frDate(resultats[0].fin)}` : '';

  return (
    <div className="flex-col gap-3">
      <div className="flex gap-2" role="group" aria-label="Jour">
        {['Aujourd’hui', 'Demain'].map((label, i) => (
          <button key={label} type="button" className={`btn ${jour === i ? 'btn-primary' : 'btn-outline'}`}
            style={{ flex: 1 }} aria-pressed={jour === i} onClick={() => setJour(i)}>{label}</button>
        ))}
      </div>

      <div className="flex gap-2">
        <select className="form-field" value={dep === null ? AUCUN : dep} onChange={(e) => choisirDep(e.target.value)} aria-label="Département">
          <option value={AUCUN} disabled>Choisissez votre département</option>
          <option value="">Tout le Bénin</option>
          {departements.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>
      {!position && (
        <button type="button" className="btn btn-outline btn-sm" style={{ alignSelf: 'flex-start' }}
          onClick={onLocaliser} disabled={etatPosition.enCours}>
          <LocateFixed size={18} aria-hidden="true" />
          {etatPosition.enCours ? 'Localisation…' : 'Utiliser ma position'}
        </button>
      )}
      {etatPosition.erreur && <p className="text-sm locate-error" role="alert">{etatPosition.erreur}</p>}
      {position && (
        <p className="text-xs text-muted">Triées de la plus proche à la plus éloignée (distance à vol d'oiseau). Votre position reste sur votre téléphone.</p>
      )}

      <div className="input-with-icon">
        <Search size={18} aria-hidden="true" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Commune, quartier, nom…"
          aria-label="Rechercher une pharmacie de garde" />
      </div>

      {!choixFait && (
        <div className="state-container">
          <LocateFixed size={36} className="state-icon" aria-hidden="true" />
          <p className="state-title">Où cherchez-vous une pharmacie de garde ?</p>
          <p className="text-sm text-muted">Choisissez votre département, tapez votre commune ou utilisez votre position.</p>
        </div>
      )}

      {choixFait && (<>
      <div className="card notice" role="note">
        <AlertTriangle size={18} aria-hidden="true" />
        <span>
          Les numéros proviennent d'un annuaire et sont parfois anciens : <b>appelez avant de vous déplacer</b>,
          surtout la nuit. La liste peut être incomplète.
        </span>
      </div>

      <p className="text-sm font-semibold">
        {resultats.length} pharmacie{resultats.length > 1 ? 's' : ''} de garde {periode}
        {nq && dep && <span className="text-muted font-regular"> · recherche dans tout le Bénin</span>}
      </p>

      {resultats.length === 0 && gardesDuJour.length === 0 && (
        <p className="text-sm text-muted">
          Aucun programme de garde reçu pour cette date. Il est souvent publié en cours de semaine : réessayez plus tard.
        </p>
      )}

      {resultats.length === 0 && gardesDuJour.length > 0 && (
        <div className="text-sm text-muted flex-col gap-2">
          <p>
            {nq
              ? <>Aucune pharmacie de garde ne correspond à « {q.trim()} ». Vérifiez l'orthographe ou essayez le nom de la commune.</>
              : <>Aucune pharmacie de garde reçue pour {dep} à cette date.</>}
          </p>
          {nq
            ? <button type="button" className="btn btn-outline btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => setQ('')}>Effacer la recherche</button>
            : <button type="button" className="btn btn-outline btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => choisirDep('')}>Voir tout le Bénin</button>}
        </div>
      )}

      {resultats.map((g) => (
        <div key={`${g.id}-${g.debut}`} className="card garde-card">
          <div className="garde-card-head">
            <p className="garde-name">{g.nom}</p>
            <span className="badge badge-garde">De garde</span>
          </div>
          <p className="garde-addr">
            {[g.adresse, g.arrondissement, g.commune].filter(Boolean).join(' · ')}
          </p>
          {g.distance != null && <p className="garde-distance">à {formatDistance(g.distance)}</p>}
          <div className="garde-actions">
            {g.tels.map((t) => (
              <a key={t} href={`tel:+229${t.replace(/\s/g, '')}`} className="btn btn-outline btn-sm"
                aria-label={`Appeler le ${t}`}>
                <Phone size={18} aria-hidden="true" /> {t}
              </a>
            ))}
            {g.tels.length === 0 && <span className="text-sm text-muted">Numéro non communiqué</span>}
            {(g.lat != null || g.adresse) && (
              <a href={itineraire(g, g.fiable)}
                target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
                <Navigation size={18} aria-hidden="true" /> Itinéraire
              </a>
            )}
          </div>
          {g.tels.length > 0 && <p className="text-xs text-muted mt-2">Numéro à vérifier</p>}
        </div>
      ))}
      </>)}

    </div>
  );
}
