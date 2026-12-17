import { useState, useEffect } from 'react';
import { Download, Trash2 } from 'lucide-react';

export default function TestMode() {
  const [corrections, setCorrections] = useState([]);

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem('pharmaCorrections') || '[]');
    setCorrections(data);
  }, []);

  const handleExportCSV = () => {
    if (corrections.length === 0) return;

    const headers = ['Nom', 'PGHT', 'Prix Calcule', 'Prix Reel', 'Date'];
    const csvContent = [
      headers.join(','),
      ...corrections.map(c => 
        `"${c.nom}",${c.pght},${c.calcPrice},${c.realPrice},"${new Date(c.date).toLocaleString()}"`
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "corrections_prix.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleClear = () => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer toutes les corrections ?")) {
      localStorage.removeItem('pharmaCorrections');
      setCorrections([]);
    }
  };

  return (
    <div style={{ padding: '1.5rem 1rem 6rem' }}>
      <h1 className="mb-4">Rapports Mode Test</h1>
      
      <div className="card mb-4 flex-col gap-4">
        <p className="text-sm text-muted">
          Vous avez enregistré <strong>{corrections.length}</strong> corrections de prix.
        </p>

        <div className="flex gap-2">
          <button 
            className="btn btn-primary flex-1" 
            onClick={handleExportCSV}
            disabled={corrections.length === 0}
          >
            <Download size={18} /> Exporter CSV
          </button>
          
          <button 
            className="btn" 
            style={{ backgroundColor: 'var(--danger)', color: 'white' }}
            onClick={handleClear}
            disabled={corrections.length === 0}
          >
            <Trash2 size={18} /> Vider
          </button>
        </div>
      </div>

      <div className="flex-col gap-2">
        {corrections.map((item, idx) => (
          <div key={idx} className="card" style={{ padding: '0.75rem' }}>
            <h3 className="text-sm font-bold">{item.nom}</h3>
            <div className="flex justify-between mt-2 text-sm">
              <span className="text-muted">Calculé : {item.calcPrice} FCFA</span>
              <span className="text-primary font-bold">Réel : {item.realPrice} FCFA</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
