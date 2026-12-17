import { calculatePrice } from '../utils/priceCalculator';
import { useState } from 'react';
import { Save, Plus, X, Receipt } from 'lucide-react';
import { useOrdonnance } from '../context/OrdonnanceContext';

export default function MedicineCard({ medicine, coefficient, testMode = false }) {
  const price = calculatePrice(medicine.pght_fcfa, coefficient);
  const [realPrice, setRealPrice] = useState('');
  const [saved, setSaved] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const { addMedicine, showToast } = useOrdonnance();

  const handleSaveCorrection = (e) => {
    e.stopPropagation();
    if (!realPrice) return;
    const correctionData = {
      nom: medicine.nom,
      pght: medicine.pght_fcfa,
      calcPrice: price,
      realPrice: realPrice,
      date: new Date().toISOString()
    };
    
    const existing = JSON.parse(localStorage.getItem('pharmaCorrections') || '[]');
    existing.push(correctionData);
    localStorage.setItem('pharmaCorrections', JSON.stringify(existing));
    
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleAdd = (e) => {
    e.stopPropagation();
    addMedicine(medicine);
    showToast("Produit ajouté à l'ordonnance");
    setIsModalOpen(false); // Close modal on add if open
  };

  return (
    <>
      {/* Carte affichée dans la liste */}
      <div className="card" onClick={() => setIsModalOpen(true)} style={{ cursor: 'pointer' }}>
        <div className="flex justify-between items-start mb-2">
          <h2 style={{ margin: 0, paddingRight: '1rem', color: 'var(--text-main)' }}>{medicine.nom}</h2>
          <span className="badge">{medicine.forme}</span>
        </div>
        
        <p className="text-sm text-muted mb-4">{medicine.designation}</p>
        
        <div className="flex justify-between items-end mt-4">
          <div>
            <span className="text-sm text-muted block mb-1">Prix Estimé</span>
            <div className="text-xl font-bold price-text">{price} FCFA</div>
          </div>
          
          <button 
            className="add-to-cart-btn" 
            onClick={handleAdd}
            title="Ajouter à l'ordonnance"
          >
            <Plus size={16} /> Ajouter
          </button>
        </div>

        {testMode && (
          <div className="flex items-center gap-2 mt-4" style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem' }} onClick={(e) => e.stopPropagation()}>
            <input 
              type="number" 
              placeholder="Prix réel..." 
              value={realPrice}
              onChange={(e) => setRealPrice(e.target.value)}
              className="correction-input flex-1"
            />
            <button className={`btn ${saved ? 'btn-outline' : 'btn-primary'}`} style={{ padding: '0.75rem 1rem' }} onClick={handleSaveCorrection}>
              {saved ? 'OK' : <><Save size={18} /> Corriger</>}
            </button>
          </div>
        )}
      </div>

      {/* Pop-up Modal des détails */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h1 className="m-0 text-xl text-primary">{medicine.nom}</h1>
              <button onClick={() => setIsModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0.5rem' }}>
                <X size={24} color="var(--text-muted)" />
              </button>
            </div>
            
            <div className="flex-col gap-4 mb-6">
              <div>
                <span className="text-xs text-muted font-bold uppercase">DCI (Principe Actif)</span>
                <p className="font-semibold">{medicine.dci}</p>
              </div>
              
              <div className="flex gap-4">
                <div style={{ flex: 1 }}>
                  <span className="text-xs text-muted font-bold uppercase">Dosage</span>
                  <p>{medicine.dosage}</p>
                </div>
                <div style={{ flex: 1 }}>
                  <span className="text-xs text-muted font-bold uppercase">Conditionnement</span>
                  <p>{medicine.conditionnement}</p>
                </div>
              </div>

              <div className="flex gap-4">
                <div style={{ flex: 1 }}>
                  <span className="text-xs text-muted font-bold uppercase">Laboratoire</span>
                  <p>{medicine.titulaire_amm}</p>
                </div>
                <div style={{ flex: 1 }}>
                  <span className="text-xs text-muted font-bold uppercase">Origine</span>
                  <p>{medicine.pays_origine}</p>
                </div>
              </div>
              
              <div className="p-4 mt-2" style={{ background: 'var(--primary-light)', borderRadius: 'var(--radius-md)' }}>
                <div className="flex justify-between items-center">
                  <span className="font-bold text-primary">Prix Estimé</span>
                  <span className="text-2xl font-bold price-text">{price} FCFA</span>
                </div>
              </div>
            </div>

            <button className="btn btn-primary" style={{ width: '100%', padding: '1rem' }} onClick={handleAdd}>
              <Receipt size={20} />
              Ajouter à l'ordonnance
            </button>
          </div>
        </div>
      )}
    </>
  );
}
