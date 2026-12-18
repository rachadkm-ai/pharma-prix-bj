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
            disabled={!parLettre[l]} style={!parLettre[l] ? { opacity: 0.35 } : undefined}
            onClick={() => setLettre(l)}>{l}</button>
        ))}
      </div>
      <p className="text-sm text-muted mb-2">
        {liste.length} médicament{liste.length > 1 ? 's' : ''} {champ === 'dci' ? 'dont le principe actif commence' : 'commençant'} par « {lettre === '#' ? 'un chiffre ou un symbole' : lettre} »
      </p>
      <div className="flex-col gap-2">
        {liste.slice(0, nb).map((med, idx) => (
          <MedicineCard key={`${med.designation}-${idx}`} medicine={med} coefficient={coefficient} />
        ))}
      </div>
      {nb < liste.length && (
        <button ref={finRef} type="button" className="btn btn-outline" style={{ width: '100%', marginTop: '0.5rem' }}
          onClick={() => setNb((n) => n + PAS)}>
          Afficher la suite ({liste.length - nb})
        </button>
      )}
    </div>
  );
}

export default function Search({ data, loading, coefficient }) {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('nom'); // 'nom' or 'dci'
  const [query, setQuery] = useState('');

  // Set default tab from URL if present
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tab = params.get('tab');
    if (tab === 'nom' || tab === 'dci') {
      setActiveTab(tab);
    }
  }, [location]);

  // Recherche insensible aux accents et à la casse, mot par mot : chaque mot tapé
  // doit se retrouver dans le nom (ou la DCI), le dosage, la forme ou le
  // conditionnement. « paracetamol 500 », « coartem 80 », « amoxicilline sirop » marchent.
  const { resultats, totalResultats } = useMemo(() => {
    const mots = sansAccent(query).split(/\s+/).filter(Boolean);
    if (mots.length === 0) return { resultats: [], totalResultats: 0 };
    const texte = activeTab === 'nom'
      ? (med) => `${med.nom} ${med.designation} ${med.dosage} ${med.forme}`
      : (med) => `${med.dci} ${med.dosage} ${med.forme} ${med.conditionnement}`;

    const tous = data.filter((med) => {
      const t = sansAccent(texte(med));
      return mots.every((m) => t.includes(m));
    });
    // On n'affiche que les 50 premiers pour rester fluide sur mobile.
    return { resultats: tous.slice(0, MAX_RESULTATS), totalResultats: tous.length };
  }, [query, data, activeTab]);
  const filteredData = resultats;

  return (
    <div style={{ padding: '3.25rem 1rem 6rem' }}>
      <h1 className="mb-4">Recherche</h1>
      
      <div className="tabs-container">
        <div 
          className={`tab-button ${activeTab === 'nom' ? 'active' : ''}`}
          onClick={() => { setActiveTab('nom'); setQuery(''); }}
        >
          Nom Commercial
        </div>
        <div 
          className={`tab-button ${activeTab === 'dci' ? 'active' : ''}`}
          onClick={() => { setActiveTab('dci'); setQuery(''); }}
        >
          Principe Actif (DCI)
        </div>
      </div>

      <SearchBar 
        value={query} 
        onChange={setQuery} 
        placeholder={activeTab === 'nom' ? "Ex: Doliprane, Aspegic..." : "Ex: Paracetamol, Ibuprofene..."}
      />

      <div className="mt-4">
        {loading && <p className="text-muted text-center mt-4">Chargement de la base de données...</p>}
        
        {!loading && query.trim() && filteredData.length === 0 && (
          <div className="state-container">
            <p>Aucun résultat pour « {query.trim()} » en recherche par {activeTab === 'nom' ? 'nom commercial' : 'principe actif (DCI)'}.</p>
            <p className="text-sm text-muted mt-2">
              Vérifiez l'orthographe, essayez seulement le début du nom
              {activeTab === 'nom' ? ', ou cherchez par principe actif (DCI).' : ', ou cherchez par nom commercial.'}
            </p>
            <button type="button" className="btn btn-outline mt-2"
              onClick={() => setActiveTab(activeTab === 'nom' ? 'dci' : 'nom')}>
              Chercher « {query.trim()} » par {activeTab === 'nom' ? 'principe actif' : 'nom commercial'}
            </button>
          </div>
        )}

        {!loading && totalResultats > MAX_RESULTATS && (
          <p className="text-sm text-muted mb-2">
            {MAX_RESULTATS} premiers résultats sur {totalResultats.toLocaleString('fr-FR')}. Ajoutez le dosage ou la forme pour préciser (ex. « 500 », « sirop »).
          </p>
        )}

        {!loading && filteredData.length > 0 && (
          <div className="flex-col gap-2">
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
