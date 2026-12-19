import { NavLink } from 'react-router-dom';
import { Home, Search, Receipt, MapPin } from 'lucide-react';
import { useOrdonnance } from '../context/OrdonnanceContext';

const navClass = ({ isActive }) => `nav-item ${isActive ? 'active' : ''}`;

export default function BottomNav() {
  const { totalItems } = useOrdonnance();

  return (
    <nav className="bottom-nav" aria-label="Navigation principale">
      <NavLink to="/" className={navClass}>
        <Home className="nav-icon" aria-hidden="true" />
        <span>Accueil</span>
      </NavLink>
      <NavLink to="/search" className={navClass}>
        <Search className="nav-icon" aria-hidden="true" />
        <span>Chercher</span>
      </NavLink>
      <NavLink to="/ordonnance" className={navClass}>
        <span className="nav-icon-wrap">
          <Receipt className="nav-icon" aria-hidden="true" />
          {totalItems > 0 && (
            <span className="cart-badge" aria-label={`${totalItems} article${totalItems > 1 ? 's' : ''}`}>{totalItems}</span>
          )}
        </span>
        <span>Ordonnance</span>
      </NavLink>
      <NavLink to="/pharmacies" className={navClass}>
        <MapPin className="nav-icon" aria-hidden="true" />
        <span>Pharmacies</span>
      </NavLink>
    </nav>
  );
}
