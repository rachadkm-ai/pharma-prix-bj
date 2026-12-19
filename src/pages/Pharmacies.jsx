import { useState } from 'react';
import { MapPin, Clock, LocateFixed } from 'lucide-react';
import GardeList from '../components/GardeList';
import { demanderPosition, getPositionConnue, messageErreurPosition } from '../utils/position';

// Carte générale du Bénin (sans position).
const CARTE_BENIN = 'https://www.google.com/maps/embed?pb=!1m16!1m12!1m3!1d1012353.791552554!2d1.472719602497883!3d9.227289551486745!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!2m1!1spharmacies%20benin!5e0!3m2!1sfr!2sfr!4v1714208000000!5m2!1sfr!2sfr';
// Carte des pharmacies autour d'un point. La position est arrondie à ~1 km
// avant d'être transmise à Google.
const carteAutour = ({ lat, lng }) =>
  `https://maps.google.com/maps?q=pharmacie&ll=${lat.toFixed(2)},${lng.toFixed(2)}&z=14&hl=fr&output=embed`;

export default function Pharmacies() {
  const [activeTab, setActiveTab] = useState('garde');
  const [position, setPosition] = useState(getPositionConnue);
  const [etatPosition, setEtatPosition] = useState({ enCours: false, erreur: null });

  const localiser = async () => {
    setEtatPosition({ enCours: true, erreur: null });
    try {
      setPosition(await demanderPosition());
      setEtatPosition({ enCours: false, erreur: null });
    } catch (e) {
      setEtatPosition({ enCours: false, erreur: messageErreurPosition(e.code) });
    }
  };

  return (
    <div className={`page ${activeTab === 'all' ? 'pharma-page-map' : ''}`}>
      <div className="page-header">
        <h1>Pharmacies</h1>
        <p>Pharmacies de garde et carte des officines au Bénin.</p>
      </div>

      <div className="tabs-container" role="tablist" aria-label="Affichage des pharmacies">
        <button type="button" role="tab" aria-selected={activeTab === 'garde'}
          className={`tab-button ${activeTab === 'garde' ? 'active' : ''}`}
          onClick={() => setActiveTab('garde')}
        >
          <Clock size={18} aria-hidden="true" /> De garde
        </button>
        <button type="button" role="tab" aria-selected={activeTab === 'all'}
          className={`tab-button ${activeTab === 'all' ? 'active' : ''}`}
          onClick={() => setActiveTab('all')}
        >
          <MapPin size={18} aria-hidden="true" /> Carte
        </button>
      </div>

      {activeTab === 'all' ? (
        <>
          {!position && (
            <div className="card locate-card">
              <p className="text-sm">Voir les pharmacies autour de vous plutôt que tout le Bénin ?</p>
              <button type="button" className="btn btn-primary btn-sm" onClick={localiser} disabled={etatPosition.enCours}>
                <LocateFixed size={18} aria-hidden="true" />
                {etatPosition.enCours ? 'Localisation…' : 'Afficher ma ville'}
              </button>
              {etatPosition.erreur && <p className="text-sm locate-error" role="alert">{etatPosition.erreur}</p>}
            </div>
          )}
          {position && (
            <p className="text-xs text-muted mb-2">Carte autour de votre position (approximative, à 1 km près).</p>
          )}
          <div className="map-frame">
            <iframe
              key={position ? 'autour' : 'benin'}
              title={position ? 'Carte des pharmacies autour de vous' : 'Carte des pharmacies au Bénin'}
              src={position ? carteAutour(position) : CARTE_BENIN}
              width="100%"
              height="100%"
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            ></iframe>
          </div>
        </>
      ) : (
        <div className="mt-4">
          <GardeList position={position} etatPosition={etatPosition} onLocaliser={localiser} />
        </div>
      )}
    </div>
  );
}
