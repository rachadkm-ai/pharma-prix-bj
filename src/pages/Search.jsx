import { useState, useMemo, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import SearchBar from '../components/SearchBar';
import MedicineCard from '../components/MedicineCard';

export default function Search({ data, loading, coefficient, testMode }) {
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

  const filteredData = useMemo(() => {
    if (!query) return [];
    const lowerQuery = query.toLowerCase();
    
    // Virtualisation simplifiée : on ne renvoie que les 50 premiers résultats 
    // pour éviter les crashs sur mobile tout en donnant l'impression de rapidité
    return data.filter(med => {
      if (activeTab === 'nom') {
        return med.nom?.toLowerCase().includes(lowerQuery);
      } else {
        return med.dci?.toLowerCase().includes(lowerQuery);
      }
    }).slice(0, 50);
  }, [query, data, activeTab]);

  return (
    <div style={{ padding: '1.5rem 1rem 6rem' }}>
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
        
        {!loading && query && filteredData.length === 0 && (
          <div className="state-container">
            <p>Aucun résultat pour "{query}" en recherche par {activeTab === 'nom' ? 'Nom' : 'DCI'}.</p>
          </div>
        )}

        {!loading && filteredData.length > 0 && (
          <div className="flex-col gap-2">
            {filteredData.map((med, idx) => (
              <MedicineCard key={idx} medicine={med} coefficient={coefficient} testMode={testMode} />
            ))}
          </div>
        )}

        {!loading && !query && (
          <div className="state-container">
            <p>Saisissez le {activeTab === 'nom' ? 'nom du médicament' : 'principe actif'} pour lancer la recherche.</p>
          </div>
        )}
      </div>
    </div>
  );
}
