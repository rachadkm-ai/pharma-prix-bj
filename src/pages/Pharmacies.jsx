import { useState } from 'react';
import { MapPin, Clock } from 'lucide-react';
import GardeList from '../components/GardeList';

export default function Pharmacies() {
  const [activeTab, setActiveTab] = useState('garde');

  return (
    <div className="page pharma-page">
      <div className="page-header">
        <h1>Pharmacies</h1>
        <p>Localisez les officines au Bénin.</p>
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
        <div className="map-frame">
          {/* Intégration de la carte centrée sur le Bénin */}
          <iframe
            title="Carte des Pharmacies au Bénin"
            src="https://www.google.com/maps/embed?pb=!1m16!1m12!1m3!1d1012353.791552554!2d1.472719602497883!3d9.227289551486745!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!2m1!1spharmacies%20benin!5e0!3m2!1sfr!2sfr!4v1714208000000!5m2!1sfr!2sfr"
            width="100%"
            height="100%"
            allowFullScreen=""
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          ></iframe>
        </div>
      ) : (
        <div className="flex-col gap-3 garde-scroll">
          <GardeList />
          <div className="card text-sm">
            <p className="font-semibold mb-2">Un doute sur une garde ?</p>
            <p className="text-muted">
              Appelez l'Ordre :{' '}
              <a href="tel:+22951878454">+229 51 87 84 54</a> ou{' '}
              <a href="tel:+22995865484">+229 95 86 54 84</a>.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
