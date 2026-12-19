import { useOrdonnance, medicineKey } from '../context/OrdonnanceContext';
import { calculatePrice } from '../utils/priceCalculator';
import { Trash2, Plus, Minus, Receipt } from 'lucide-react';
import Prix from '../components/Prix';

export default function Ordonnance({ coefficient }) {
  const { ordonnance, updateQuantity, removeMedicine, clearOrdonnance } = useOrdonnance();

  // Total des lignes dont le prix est connu ; les autres sont signalées à part.
  const total = ordonnance.reduce((acc, med) => {
    const unitPrice = calculatePrice(med.pght_fcfa, coefficient);
    return unitPrice === null ? acc : acc + (unitPrice * med.quantite);
  }, 0);
  const sansPrix = ordonnance.filter((med) => calculatePrice(med.pght_fcfa, coefficient) === null).length;

  return (
    <div className="page">
      <div className="flex justify-between items-center mb-4 gap-3">
        <h1 className="m-0">Mon ordonnance</h1>
        {ordonnance.length > 0 && (
          <button type="button" className="btn btn-danger-outline btn-sm" onClick={clearOrdonnance}>
            Vider
          </button>
        )}
      </div>

      {ordonnance.length === 0 ? (
        <div className="state-container">
          <Receipt size={44} className="state-icon" aria-hidden="true" />
          <p className="state-title">Votre ordonnance est vide.</p>
          <p className="text-sm text-muted">Recherchez des médicaments pour les ajouter ici et estimer le coût total.</p>
        </div>
      ) : (
        <>
          <div className="flex-col gap-3">
            {ordonnance.map((item) => {
              const key = medicineKey(item);
              const unitPrice = calculatePrice(item.pght_fcfa, coefficient);
              const lineTotal = unitPrice === null ? null : unitPrice * item.quantite;

              return (
                <div key={key} className="card rx-line">
                  <div className="rx-line-head">
                    <h3 className="rx-line-name">{item.nom}</h3>
                    <Prix value={lineTotal} className="rx-line-price" />
                  </div>
                  <p className="rx-line-meta">{item.forme} · {item.dosage}</p>

                  <div className="rx-line-foot">
                    <div className="qty" role="group" aria-label={`Quantité de ${item.nom}`}>
                      <button type="button" className="icon-btn" aria-label={`Diminuer la quantité de ${item.nom}`} onClick={() => updateQuantity(key, item.quantite - 1)}>
                        <Minus size={20} aria-hidden="true" />
                      </button>
                      <span className="qty-value" aria-live="polite">{item.quantite}</span>
                      <button type="button" className="icon-btn" aria-label={`Augmenter la quantité de ${item.nom}`} onClick={() => updateQuantity(key, item.quantite + 1)}>
                        <Plus size={20} aria-hidden="true" />
                      </button>
                    </div>

                    <button type="button" className="icon-btn is-danger" aria-label={`Retirer ${item.nom} de l'ordonnance`} onClick={() => removeMedicine(key)}>
                      <Trash2 size={20} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="card total-bar">
            <div className="flex justify-between items-center gap-3">
              <span className="total-label">Coût total estimé</span>
              <Prix value={total} size="lg" />
            </div>
            {sansPrix > 0 && (
              <p className="total-warning">
                {sansPrix} produit{sansPrix > 1 ? 's' : ''} sans prix connu, non compté{sansPrix > 1 ? 's' : ''} dans ce total.
              </p>
            )}
            <p className="total-note">Le prix en pharmacie peut légèrement varier.</p>
          </div>
        </>
      )}
    </div>
  );
}
