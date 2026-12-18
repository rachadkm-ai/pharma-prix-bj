import { useNavigate } from 'react-router-dom';
import { Search, Receipt, MapPin, Pill, MessageCircle } from 'lucide-react';

export default function Home() {
  const navigate = useNavigate();

  return (
    <div>
      <div className="hero-header" style={{ paddingBottom: '3rem' }}>
        <div className="flex justify-between items-start">
          <div>
            <h1>Pharma Guide BJ</h1>
            <p className="mb-4 text-sm" style={{ opacity: 0.9 }}>Votre assistant santé au Bénin</p>
          </div>
        </div>
      </div>
      
      <div className="page-padding mt-4" style={{ paddingBottom: '7rem' }}>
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
            <span className="font-bold text-sm">Trouver une pharmacie</span>
            <span className="text-xs text-muted mt-1">Carte & gardes</span>
          </div>

        </div>

        <div className="card flex items-center gap-4" style={{ cursor: 'pointer', padding: '1.1rem 1.25rem', marginTop: '1rem' }} onClick={() => navigate('/contact')}>
          <div style={{ background: 'rgba(245, 158, 11, 0.12)', padding: '0.85rem', borderRadius: '50%', color: '#d97706', flexShrink: 0 }}>
            <MessageCircle size={26} />
          </div>
          <div className="flex-col">
            <span className="font-bold text-sm">Contactez-nous</span>
            <span className="text-xs text-muted mt-1">Aidez-nous à corriger : un prix faux, un médicament manquant, une garde erronée…</span>
          </div>
        </div>
      </div>
    </div>
  );
}
