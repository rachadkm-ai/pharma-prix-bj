import { useState, useMemo, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import SearchBar from '../components/SearchBar';
import MedicineCard from '../components/MedicineCard';

const LETTRES = ['#', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
const PAS = 60;
const MAX_RESULTATS = 50;
const sansAccent = (s) => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().trim();
const lettreDe = (s) => { const c = sansAccent(s)[0]; return c && c >= 'A' && c <= 'Z' ? c : '#'; };

// Liste complète de A à Z, une lettre à la fois, affichée par blocs pour rester fluide sur mobile.
function ListeAZ({ data, champ, coefficient }) {
  const [lettre, setLettre] = useState('A');
  const [nb, setNb] = useState(PAS);
  const finRef = useRef(null);

  const parLettre = useMemo(() => {
    const groupes = {};
    for (const med of data) {
      const cle = med[champ] || med.designation;
      if (!cle) continue;
      (groupes[lettreDe(cle)] ||= []).push(med);
    }
    for (const l in groupes) {
      groupes[l].sort((a, b) => sansAccent(a[champ] || a.designation).localeCompare(sansAccent(b[champ] || b.designation), 'fr'));
    }
    return groupes;
  }, [data, champ]);

  const liste = parLettre[lettre] || [];

  useEffect(() => { setNb(PAS); }, [lettre, champ]);

  // Charge le bloc suivant quand on arrive en bas de la liste.
  useEffect(() => {
    const el = finRef.current;
    if (!el || nb >= liste.length) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setNb((n) => n + PAS); }, { rootMargin: '400px' });
    obs.observe(el);
    return () => obs.disconnect();
  }, [nb, liste.length]);

  return (
    <div>
      <div className="alpha-bar">
        {LETTRES.map((l) => (
          <button key={l} type="button" className={`alpha-btn ${l === lettre ? 'active' : ''}`}
            disabled={!parLettre[l]} aria-pressed={l === lettre}
            onClick={() => setLettre(l)}>{l}</button>
        ))}
      </div>
      <p className="text-sm text-muted mb-2">
        {liste.length} médicament{liste.length > 1 ? 's' : ''} {champ === 'dci' ? 'dont le principe actif commence' : 'commençant'} par « {lettre === '#' ? 'un chiffre ou un symbole' : lettre} »
      </p>
      <div className="flex-col gap-3">
        {liste.slice(0, nb).map((med, idx) => (
          <MedicineCard key={`${med.designation}-${idx}`} medicine={med} coefficient={coefficient} />
        ))}
      </div>
      {nb < liste.length && (
        <button ref={finRef} type="button" className="btn btn-outline btn-block mt-2"
          onClick={() => setNb((n) => n + PAS)}>
          Afficher la suite ({liste.length - nb})
        </button>
      )}
    </div>
  );
}

export default function Search({ data, loading, coefficient }) {
  const location = useLocation();
  // L'onglet ne choisit que le classement de la liste A-Z (par nom ou par DCI) ;
  // une recherche tapée porte toujours sur le nom ET le principe actif.
  const [activeTab, setActiveTab] = useState('nom'); // 'nom' or 'dci'
  const [query, setQuery] = useState(() => new URLSearchParams(location.search).get('q') || '');

  // Set default tab from URL if present
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tab = params.get('tab');
    if (tab === 'nom' || tab === 'dci') {
      setActiveTab(tab);
    }
    const q = params.get('q');
    if (q !== null) setQuery(q);
  }, [location]);

  // Recherche insensible aux accents et à la casse, mot par mot : chaque mot tapé
  // doit se retrouver dans le nom, la DCI, le dosage, la forme ou le conditionnement.
  // « doliprane », « paracetamol 500 », « coartem 80 », « amoxicilline sirop » marchent.
  // Les produits dont le NOM correspond passent en premier.
  const { resultats, totalResultats } = useMemo(() => {
    const mots = sansAccent(query).split(/\s+/).filter(Boolean);
    if (mots.length === 0) return { resultats: [], totalResultats: 0 };
    const parNom = [];
    const parDci = [];
    for (const med of data) {
      const t = sansAccent(`${med.nom} ${med.designation} ${med.dci} ${med.dosage} ${med.forme} ${med.conditionnement}`);
      if (!mots.every((m) => t.includes(m))) continue;
      const nom = sansAccent(`${med.nom} ${med.designation}`);
      (mots.some((m) => nom.includes(m) && !/^\d/.test(m)) ? parNom : parDci).push(med);
    }
    const tous = parNom.concat(parDci);
    // On n'affiche que les 50 premiers pour rester fluide sur mobile.
    return { resultats: tous.slice(0, MAX_RESULTATS), totalResultats: tous.length };
  }, [query, data]);
  const filteredData = resultats;
  const recherche = query.trim() !== '';

  return (
    <div className="page">
      <h1 className="mb-4">Recherche</h1>
      
      <SearchBar 
        value={query} 
        onChange={setQuery} 
        placeholder="Nom ou principe actif…"
      />

      {!recherche && (
      <div className="tabs-container mt-4" role="tablist" aria-label="Classer la liste">
        <button type="button" role="tab" aria-selected={activeTab === 'nom'}
          className={`tab-button ${activeTab === 'nom' ? 'active' : ''}`}
          onClick={() => setActiveTab('nom')}
        >
          Liste par nom
        </button>
        <button type="button" role="tab" aria-selected={activeTab === 'dci'}
          className={`tab-button ${activeTab === 'dci' ? 'active' : ''}`}
          onClick={() => setActiveTab('dci')}
        >
          Par principe actif
        </button>
      </div>
      )}

      <div className="mt-4">
        {loading && (
          <div aria-busy="true" aria-label="Chargement de la base de données">
            <p className="text-sm text-muted mb-2">Chargement de la base de données…</p>
            <div className="skeleton" /><div className="skeleton" /><div className="skeleton" />
          </div>
        )}
        
        {!loading && query.trim() && filteredData.length === 0 && (
          <div className="state-container">
            <p className="state-title">Aucun médicament trouvé pour « {query.trim()} ».</p>
            <p className="text-sm text-muted">
              Vérifiez l'orthographe, essayez seulement le début du nom (ex. « parac »),
              ou retirez le dosage.
            </p>
            <button type="button" className="btn btn-outline mt-2" onClick={() => setQuery('')}>
              Effacer la recherche
            </button>
          </div>
        )}

        {!loading && totalResultats > MAX_RESULTATS && (
          <p className="text-sm text-muted mb-2">
            {MAX_RESULTATS} premiers résultats sur {totalResultats.toLocaleString('fr-FR')}. Ajoutez le dosage ou la forme pour préciser (ex. « 500 », « sirop »).
          </p>
        )}

        {!loading && filteredData.length > 0 && (
          <div className="flex-col gap-3">
            {filteredData.map((med, idx) => (
              <MedicineCard key={idx} medicine={med} coefficient={coefficient} />
            ))}
          </div>
        )}

        {!loading && !query && (
          <ListeAZ data={data} champ={activeTab} coefficient={coefficient} />
        )}
      </div>
    </div>
  );
}
