import { useState } from 'react';

export default function Settings({ dbVersion, dbCount, coefficient, updateCoef, testMode, toggleTestMode }) {
  const [localCoef, setLocalCoef] = useState(coefficient);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    updateCoef(localCoef);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div style={{ padding: '1.5rem 1rem 6rem' }}>
      <h1 className="mb-4">Réglages</h1>
      
      <div className="card mb-4">
        <h2 className="text-lg">Coefficient de calcul</h2>
        <p className="text-sm text-muted mb-4">
          Le prix public est calculé en multipliant le PGHT par ce coefficient.
          Valeur officielle : 1,78 (arrêté interministériel n° 006 du 18 février 2002).
        </p>
        
        <div className="flex-col gap-2">
          <label className="font-semibold text-sm">Valeur du coefficient</label>
          <input 
            type="number" 
            step="0.001"
            className="search-input" 
            value={localCoef}
            onChange={(e) => setLocalCoef(parseFloat(e.target.value))}
          />
          <button className={`btn ${saved ? 'btn-outline' : 'btn-primary'} mt-4`} onClick={handleSave}>
            {saved ? 'Enregistré !' : 'Enregistrer'}
          </button>
        </div>
      </div>

      <div className="card mb-4">
        <h2 className="text-lg">Base des médicaments</h2>
        <p className="text-sm text-muted">
          {dbCount} produits du répertoire ABMed
          {dbVersion?.date
            ? `, mis à jour le ${new Date(dbVersion.date).toLocaleDateString('fr-FR')}.`
            : '.'}
          {' '}La base se met à jour automatiquement chaque semaine quand le téléphone est connecté.
        </p>
      </div>

      <div className="card">
        <h2 className="text-lg">Mode Test / Correction</h2>
        <p className="text-sm text-muted mb-4">
          Activez ce mode lors de la phase de test pour pouvoir corriger les prix depuis la page de recherche.
        </p>
        <div className="flex items-center justify-between">
          <span className="font-semibold text-sm">Activer le Mode Test</span>
          <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
            <input 
              type="checkbox" 
              checked={testMode} 
              onChange={(e) => toggleTestMode(e.target.checked)} 
              style={{ width: '20px', height: '20px', accentColor: 'var(--primary)' }}
            />
          </label>
        </div>
      </div>
    </div>
  );
}
