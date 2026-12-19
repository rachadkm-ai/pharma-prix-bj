import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Receipt, MapPin, MessageCircle, ArrowRight } from 'lucide-react';

export default function Home() {
  const navigate = useNavigate();
  const [q, setQ] = useState('');

  // Un seul champ : la page Recherche cherche à la fois dans le nom et la DCI.
  const chercher = (e) => {
    e.preventDefault();
    const texte = q.trim();
    navigate(texte ? `/search?q=${encodeURIComponent(texte)}` : '/search');
  };

  return (
    <div>
      <header className="hero-header">
        <div className="app-bar">
          <span className="app-logo" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24"><path d="M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z" fill="#fff" /></svg>
          </span>
          <h1 className="app-name">Pharma Guide BJ</h1>
        </div>

        <form role="search" onSubmit={chercher}>
          <label htmlFor="home-search" className="hero-question">Quel médicament cherchez-vous ?</label>
          <div className="hero-search">
            <Search size={20} className="hero-search-icon" aria-hidden="true" />
            <input id="home-search" type="search" enterKeyHint="search" autoComplete="off"
              placeholder="Nom ou principe actif…" value={q} onChange={(e) => setQ(e.target.value)} />
            <button type="submit" className="hero-search-go" aria-label="Rechercher">
              <ArrowRight size={20} aria-hidden="true" />
            </button>
          </div>
          <p className="hero-hint">Ex. Doliprane, paracétamol 500, Coartem</p>
        </form>
      </header>

      <div className="page-padding" style={{ paddingBottom: 'calc(var(--nav-space) + var(--safe-bottom))' }}>
        <div className="tile-grid">
          <button type="button" className="card card-interactive tile" onClick={() => navigate('/ordonnance')}>
            <span className="tile-icon is-danger" aria-hidden="true"><Receipt size={26} /></span>
            <span className="tile-title">Ordonnance</span>
            <span className="tile-sub">Coût total estimé</span>
          </button>

          <button type="button" className="card card-interactive tile" onClick={() => navigate('/pharmacies')}>
            <span className="tile-icon is-info" aria-hidden="true"><MapPin size={26} /></span>
            <span className="tile-title">Pharmacies de garde</span>
            <span className="tile-sub">Aujourd’hui et demain</span>
          </button>
        </div>

        <button type="button" className="card card-interactive tile tile-row" onClick={() => navigate('/contact')}>
          <span className="tile-icon is-sun" aria-hidden="true"><MessageCircle size={24} /></span>
          <span className="flex-col gap-1">
            <span className="tile-title">Contactez-nous</span>
            <span className="tile-sub">Un prix faux, un médicament manquant, une garde erronée ? Dites-le-nous.</span>
          </span>
        </button>
      </div>
    </div>
  );
}
