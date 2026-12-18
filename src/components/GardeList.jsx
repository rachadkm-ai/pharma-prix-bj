import { useEffect, useMemo, useState } from 'react';
import { Phone, Navigation, AlertTriangle, Search } from 'lucide-react';
import { loadLocalGardes, refreshGardes } from '../utils/dataStore';

// Date du jour à Cotonou (UTC+1), AAAA-MM-JJ.
const isoBenin = (offset = 0) => new Date(Date.now() + 3600e3 + offset * 86400e3).toISOString().slice(0, 10);
const frDate = (iso) => (iso ? new Date(`${iso}T12:00:00`).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }) : '');
const norm = (s) => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const PREF_DEP = 'gardeDepartement';

export default function GardeList() {
  const [liste, setListe] = useState(null);
  const [jour, setJour] = useState(0);
  const [dep, setDep] = useState(() => localStorage.getItem(PREF_DEP) || 'Littoral');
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
  const departements = useMemo(() => [...new Set(gardes.map((g) => g.departement))].sort(), [gardes]);

  const nq = norm(q.trim());
  // Une recherche texte porte sur tout le Bénin : « Calavi » doit trouver
  // Abomey-Calavi même si le filtre est resté sur le Littoral.
  const toutLeBenin = !dep || nq !== '';
  const gardesDuJour = useMemo(() => gardes.filter((g) => g.debut <= date && date <= g.fin), [gardes, date]);

  const resultats = useMemo(() => gardesDuJour
    .filter((g) => toutLeBenin || g.departement === dep)
    .filter((g) => !nq || norm(`${g.nom} ${g.commune} ${g.arrondissement} ${g.adresse} ${g.zone} ${g.departement}`).includes(nq))
    .sort((a, b) => a.commune.localeCompare(b.commune, 'fr') || a.nom.localeCompare(b.nom, 'fr')),
  [gardesDuJour, toutLeBenin, dep, nq]);

  const choisirDep = (v) => { setDep(v); localStorage.setItem(PREF_DEP, v); };

  if (!liste) return <p className="text-sm text-muted">Chargement des pharmacies de garde…</p>;

  const periode = resultats[0] ? `du ${frDate(resultats[0].debut)} au ${frDate(resultats[0].fin)}` : '';

  return (
    <div className="flex-col gap-2">
      <div className="flex gap-2">
        {['Aujourd’hui', 'Demain'].map((label, i) => (
          <button key={label} type="button" className={`btn ${jour === i ? 'btn-primary' : 'btn-outline'}`}
            style={{ flex: 1, padding: '0.5rem' }} onClick={() => setJour(i)}>{label}</button>
        ))}
      </div>

      <div className="flex gap-2">
        <select value={dep} onChange={(e) => choisirDep(e.target.value)} aria-label="Département"
          style={{ flex: 1, padding: '0.6rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'var(--bg-card)' }}>
          <option value="">Tout le Bénin</option>
          {departements.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>
      <div className="flex items-center gap-2" style={{ padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'var(--bg-card)' }}>
        <Search size={16} className="text-muted" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Commune, quartier, nom…"
          style={{ border: 0, outline: 'none', flex: 1, background: 'transparent' }} />
      </div>

      <div className="card text-sm flex gap-2" style={{ padding: '0.7rem 0.9rem', background: '#fffbeb', border: '1px solid #fde68a' }}>
        <AlertTriangle size={18} style={{ color: '#b45309', flexShrink: 0 }} />
        <span>
          Les numéros proviennent d'un annuaire et sont parfois anciens : <b>appelez avant de vous déplacer</b>,
          surtout la nuit. La liste peut être incomplète.
        </span>
      </div>

      <p className="text-sm font-semibold">
        {resultats.length} pharmacie{resultats.length > 1 ? 's' : ''} de garde {periode}
        {nq && dep && <span className="text-muted" style={{ fontWeight: 400 }}> · recherche dans tout le Bénin</span>}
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
            ? <button type="button" className="btn btn-outline" style={{ alignSelf: 'flex-start', padding: '0.5rem 1rem' }} onClick={() => setQ('')}>Effacer la recherche</button>
            : <button type="button" className="btn btn-outline" style={{ alignSelf: 'flex-start', padding: '0.5rem 1rem' }} onClick={() => choisirDep('')}>Voir tout le Bénin</button>}
        </div>
      )}

      {resultats.map((g) => (
        <div key={`${g.id}-${g.debut}`} className="card" style={{ padding: '0.8rem 1rem' }}>
          <p className="font-semibold">{g.nom}</p>
          <p className="text-xs text-muted">
            {[g.adresse, g.arrondissement, g.commune].filter(Boolean).join(' · ')}
          </p>
          <div className="flex gap-2 mt-2" style={{ flexWrap: 'wrap' }}>
            {g.tels.map((t) => (
              <a key={t} href={`tel:+229${t.replace(/\s/g, '')}`} className="btn btn-outline"
                style={{ padding: '0.35rem 0.7rem', fontSize: '0.8rem', textDecoration: 'none' }}>
                <Phone size={14} /> {t}
              </a>
            ))}
            {g.tels.length === 0 && <span className="text-xs text-muted">Numéro non communiqué</span>}
            {g.lat != null && (
              <a href={`https://www.google.com/maps/dir/?api=1&destination=${g.lat},${g.lng}`}
                target="_blank" rel="noopener noreferrer" className="btn btn-primary"
                style={{ padding: '0.35rem 0.7rem', fontSize: '0.8rem', textDecoration: 'none' }}>
                <Navigation size={14} /> Itinéraire
              </a>
            )}
          </div>
          {g.tels.length > 0 && <p className="text-xs text-muted mt-2">Numéro à vérifier</p>}
        </div>
      ))}

    </div>
  );
}
