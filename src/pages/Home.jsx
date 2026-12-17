import { useNavigate } from 'react-router-dom';
import { Search, Activity, Settings, Receipt, MapPin, Pill } from 'lucide-react';

export default function Home({ coefficient }) {
  const navigate = useNavigate();

  return (
    <div>
      <div className="hero-header" style={{ paddingBottom: '3rem' }}>
        <div className="flex justify-between items-start">
          <div>
            <h1>Pharma Prix BJ</h1>
            <p className="mb-4 text-sm" style={{ opacity: 0.9 }}>Votre assistant santé au Bénin</p>
          </div>
          <div className="flex gap-2">
            <button className="header-icon-btn" onClick={() => navigate('/test-mode')} title="Mode Test">
              <Activity size={20} />
            </button>
            <button className="header-icon-btn" onClick={() => navigate('/settings')} title="Réglages">
              <Settings size={20} />
            </button>
          </div>
        </div>
      </div>
      
      <div className="page-padding mt-4">
        <h2 className="text-lg font-bold mb-4" style={{ color: 'var(--text-main)' }}>Menu Principal</h2>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          
          <div className="card flex-col items-center justify-center" style={{ cursor: 'pointer', textAlign: 'center', padding: '1.5rem 1rem' }} onClick={() => navigate('/search?tab=nom')}>
            <div style={{ background: 'var(--primary-light)', padding: '1rem', borderRadius: '50%', marginBottom: '0.75rem', color: 'var(--primary-dark)' }}>
              <Pill size={32} />
            </div>
            <span className="font-bold text-sm">Par Nom</span>
            <span className="text-xs text-muted mt-1">Recherche commerciale</span>
          </div>

          <div className="card flex-col items-center justify-center" style={{ cursor: 'pointer', textAlign: 'center', padding: '1.5rem 1rem' }} onClick={() => navigate('/search?tab=dci')}>
            <div style={{ background: 'var(--primary-light)', padding: '1rem', borderRadius: '50%', marginBottom: '0.75rem', color: 'var(--primary-dark)' }}>
              <Search size={32} />
            </div>
            <span className="font-bold text-sm">Par DCI</span>
            <span className="text-xs text-muted mt-1">Principe Actif</span>
          </div>

          <div className="card flex-col items-center justify-center" style={{ cursor: 'pointer', textAlign: 'center', padding: '1.5rem 1rem' }} onClick={() => navigate('/ordonnance')}>
            <div style={{ background: 'rgba(239, 68, 68, 0.1)', padding: '1rem', borderRadius: '50%', marginBottom: '0.75rem', color: 'var(--danger)' }}>
              <Receipt size={32} />
            </div>
            <span className="font-bold text-sm">Ordonnance</span>
            <span className="text-xs text-muted mt-1">Panier & Total</span>
          </div>

          <div className="card flex-col items-center justify-center" style={{ cursor: 'pointer', textAlign: 'center', padding: '1.5rem 1rem' }} onClick={() => navigate('/pharmacies')}>
            <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: '1rem', borderRadius: '50%', marginBottom: '0.75rem', color: '#3b82f6' }}>
              <MapPin size={32} />
            </div>
            <span className="font-bold text-sm">Pharmacies</span>
            <span className="text-xs text-muted mt-1">Carte interactive</span>
          </div>

        </div>
      </div>
    </div>
  );
}
