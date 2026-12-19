import { calculatePrice } from '../utils/priceCalculator';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, X, Receipt, Flag } from 'lucide-react';
import { useOrdonnance } from '../context/OrdonnanceContext';
import Prix from './Prix';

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

  const titleId = `fiche-${(medicine.n_amm || medicine.designation || medicine.nom || '').replace(/[^\w-]/g, '')}`;

  return (
    <>
      {/* Carte affichée dans la liste */}
      <div className="card card-interactive" onClick={() => setIsModalOpen(true)}>
        <div className="med-card-head">
          <h2 className="med-name">{medicine.nom}</h2>
          {medicine.forme && <span className="badge" title={medicine.forme}>{medicine.forme}</span>}
        </div>

        <p className="med-designation">{medicine.designation}</p>

        <div className="med-card-foot">
          <div>
            <span className="price-label">Prix estimé</span>
            <Prix value={price} />
          </div>

          <button
            type="button"
            className="add-to-cart-btn"
            onClick={handleAdd}
            aria-label={`Ajouter ${medicine.nom} à l'ordonnance`}
          >
            <Plus size={18} aria-hidden="true" /> Ajouter
          </button>
        </div>

      </div>

      {/* Fiche détail (feuille modale) */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" role="dialog" aria-modal="true" aria-labelledby={titleId} onClick={(e) => e.stopPropagation()}>
            <div className="sheet-head">
              <h1 id={titleId} className="sheet-title">{medicine.nom}</h1>
              <button type="button" className="icon-btn is-ghost" aria-label="Fermer la fiche" onClick={() => setIsModalOpen(false)}>
                <X size={24} aria-hidden="true" />
              </button>
            </div>

            <div className="facts">
              <div className="is-wide">
                <span className="fact-label">Principe actif (DCI)</span>
                <p className="fact-value font-semibold">{medicine.dci}</p>
              </div>
              <div>
                <span className="fact-label">Dosage</span>
                <p className="fact-value">{medicine.dosage}</p>
              </div>
              <div>
                <span className="fact-label">Conditionnement</span>
                <p className="fact-value">{medicine.conditionnement}</p>
              </div>
              <div>
                <span className="fact-label">Laboratoire</span>
                <p className="fact-value">{medicine.titulaire_amm}</p>
              </div>
              <div>
                <span className="fact-label">Origine</span>
                <p className="fact-value">{medicine.pays_origine}</p>
              </div>
            </div>

            <div className="price-panel">
              <span className="price-panel-label">Prix estimé</span>
              <Prix value={price} size="lg" />
              <span className="price-panel-note">Prix public indicatif ; il peut légèrement varier selon la pharmacie.</span>
            </div>

            <div className="sheet-actions">
              <button type="button" className="btn btn-primary btn-block" onClick={handleAdd}>
                <Receipt size={20} aria-hidden="true" />
                Ajouter à l'ordonnance
              </button>
              <button type="button" className="btn btn-outline btn-block btn-sm"
                onClick={() => navigate(`/contact?sujet=prix&objet=${encodeURIComponent(medicine.designation || medicine.nom)}`)}>
                <Flag size={16} aria-hidden="true" /> Signaler une erreur sur ce médicament
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
