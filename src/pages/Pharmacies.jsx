import { useState } from 'react';
import { MapPin, Clock } from 'lucide-react';
import GardeList from '../components/GardeList';

export default function Pharmacies() {
  const [activeTab, setActiveTab] = useState('all');

  return (
    <div style={{ padding: '3.25rem 1rem 6rem', height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div className="mb-4">
        <h1 className="text-xl">Pharmacies</h1>
        <p className="text-sm text-muted">Localisez les officines au Bénin.</p>
      </div>

      <div className="tabs-container">
        <div 
          className={`tab-button flex justify-center items-center gap-2 ${activeTab === 'all' ? 'active' : ''}`}
          onClick={() => setActiveTab('all')}
        >
          <MapPin size={16} /> Trouver
        </div>
        <div 
          className={`tab-button flex justify-center items-center gap-2 ${activeTab === 'garde' ? 'active' : ''}`}
          onClick={() => setActiveTab('garde')}
        >
          <Clock size={16} /> De garde
        </div>
      </div>

      {activeTab === 'all' ? (
        <div style={{ flex: 1, borderRadius: 'var(--radius-md)', overflow: 'hidden', boxShadow: 'var(--shadow-md)' }}>
          {/* Intégration de la carte centrée sur le Bénin */}
          <iframe
            title="Carte des Pharmacies au Bénin"
            src="https://www.google.com/maps/embed?pb=!1m16!1m12!1m3!1d1012353.791552554!2d1.472719602497883!3d9.227289551486745!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!2m1!1spharmacies%20benin!5e0!3m2!1sfr!2sfr!4v1714208000000!5m2!1sfr!2sfr"
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen=""
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          ></iframe>
        </div>
      ) : (
        <div className="flex-col gap-2 mt-4" style={{ overflowY: 'auto', paddingBottom: '5rem' }}>
          <GardeList />
          <div className="card text-sm" style={{ padding: '0.9rem 1rem' }}>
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
