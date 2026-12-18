import { calculatePrice, formatPrix } from '../utils/priceCalculator';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, X, Receipt, Flag } from 'lucide-react';
import { useOrdonnance } from '../context/OrdonnanceContext';

export default function MedicineCard({ medicine, coefficient }) {
  const price = calculatePrice(medicine.pght_fcfa, coefficient);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const { addMedicine, showToast } = useOrdonnance();
  const navigate = useNavigate();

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
          <h2 style={{ margin: 0, paddingRight: '1rem', color: 'var(--text-main)', fontSize: '1.05rem', lineHeight: 1.3 }}>{medicine.nom}</h2>
          <span className="badge">{medicine.forme}</span>
        </div>
        
        <p className="text-muted" style={{ fontSize: '0.8rem', marginBottom: '0.75rem' }}>{medicine.designation}</p>
        
        <div className="flex justify-between items-end">
          <div>
            <span className="text-xs text-muted block mb-1">Prix estimé</span>
            <div className={price === null ? "text-sm font-semibold text-muted" : "text-lg font-bold price-text"}>{formatPrix(price)}</div>
          </div>
          
          <button 
            className="add-to-cart-btn" 
            onClick={handleAdd}
            title="Ajouter à l'ordonnance"
          >
            <Plus size={16} /> Ajouter
          </button>
        </div>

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
                  <span className={price === null ? "font-semibold text-muted" : "text-2xl font-bold price-text"}>{formatPrix(price)}</span>
                </div>
              </div>
            </div>

            <button className="btn btn-primary" style={{ width: '100%', padding: '1rem' }} onClick={handleAdd}>
              <Receipt size={20} />
              Ajouter à l'ordonnance
            </button>
            <button className="btn btn-outline" style={{ width: '100%', marginTop: '0.75rem', fontSize: '0.85rem' }}
              onClick={() => navigate(`/contact?sujet=prix&objet=${encodeURIComponent(medicine.designation || medicine.nom)}`)}>
              <Flag size={16} /> Signaler une erreur sur ce médicament
            </button>
          </div>
        </div>
      )}
    </>
  );
}
