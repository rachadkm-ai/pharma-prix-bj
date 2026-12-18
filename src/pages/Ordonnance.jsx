import { useOrdonnance, medicineKey } from '../context/OrdonnanceContext';
import { calculatePrice, formatPrix } from '../utils/priceCalculator';
import { Trash2, Plus, Minus, Receipt } from 'lucide-react';

export default function Ordonnance({ coefficient }) {
  const { ordonnance, updateQuantity, removeMedicine, clearOrdonnance } = useOrdonnance();

  // Total des lignes dont le prix est connu ; les autres sont signalées à part.
  const total = ordonnance.reduce((acc, med) => {
    const unitPrice = calculatePrice(med.pght_fcfa, coefficient);
    return unitPrice === null ? acc : acc + (unitPrice * med.quantite);
  }, 0);
  const sansPrix = ordonnance.filter((med) => calculatePrice(med.pght_fcfa, coefficient) === null).length;

  return (
    <div style={{ padding: '3.25rem 1rem 7rem' }}>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-xl m-0">Mon Ordonnance</h1>
        {ordonnance.length > 0 && (
          <button className="btn btn-outline" style={{ padding: '0.5rem 1rem', fontSize: '0.8rem', color: 'var(--danger)', borderColor: 'var(--danger)' }} onClick={clearOrdonnance}>
            Vider
          </button>
        )}
      </div>

      {ordonnance.length === 0 ? (
        <div className="state-container">
          <Receipt size={48} className="text-muted mb-4" />
          <p>Votre ordonnance est vide.</p>
          <p className="text-sm">Recherchez des médicaments pour les ajouter ici et estimer le coût total.</p>
        </div>
      ) : (
        <>
          <div className="flex-col gap-2">
            {ordonnance.map((item) => {
              const key = medicineKey(item);
              const unitPrice = calculatePrice(item.pght_fcfa, coefficient);
              const lineTotal = unitPrice === null ? null : unitPrice * item.quantite;

              return (
                <div key={key} className="card flex-col gap-2" style={{ padding: '1rem' }}>
                  <div className="flex justify-between">
                    <h3 className="font-bold text-md" style={{ color: 'var(--text-main)' }}>{item.nom}</h3>
                    <span className={lineTotal === null ? 'text-sm text-muted' : 'text-primary font-bold'} style={{ whiteSpace: 'nowrap' }}>{formatPrix(lineTotal)}</span>
                  </div>
                  <p className="text-xs text-muted">{item.forme} - {item.dosage}</p>
                  
                  <div className="flex justify-between items-center mt-2 pt-2" style={{ borderTop: '1px solid var(--border)' }}>
                    <div className="flex items-center gap-2">
                      <button className="btn btn-outline" style={{ padding: '0.25rem', borderRadius: '8px' }} onClick={() => updateQuantity(key, item.quantite - 1)}>
                        <Minus size={16} />
                      </button>
                      <span className="font-bold px-2">{item.quantite}</span>
                      <button className="btn btn-outline" style={{ padding: '0.25rem', borderRadius: '8px' }} onClick={() => updateQuantity(key, item.quantite + 1)}>
                        <Plus size={16} />
                      </button>
                    </div>
                    
                    <button className="btn btn-outline" style={{ color: 'var(--danger)', borderColor: 'transparent', padding: '0.5rem' }} onClick={() => removeMedicine(key)}>
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="card total-bar" style={{ background: 'var(--primary-gradient)', color: 'white' }}>
            <div className="flex justify-between items-center">
              <span className="text-sm" style={{ opacity: 0.9 }}>Coût total estimé</span>
              <span className="text-xl font-bold">{total.toLocaleString('fr-FR')} FCFA</span>
            </div>
            {sansPrix > 0 && (
              <p className="text-xs" style={{ marginTop: '0.25rem', fontWeight: 600 }}>
                {sansPrix} produit{sansPrix > 1 ? 's' : ''} sans prix connu, non compté{sansPrix > 1 ? 's' : ''} dans ce total.
              </p>
            )}
            <p className="text-xs" style={{ opacity: 0.8, marginTop: '0.25rem' }}>Le prix en pharmacie peut légèrement varier.</p>
          </div>
        </>
      )}
    </div>
  );
}
