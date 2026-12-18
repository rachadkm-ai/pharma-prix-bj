import { NavLink } from 'react-router-dom';
import { Home, Search, Receipt, MapPin } from 'lucide-react';
import { useOrdonnance } from '../context/OrdonnanceContext';

export default function BottomNav() {
  const { totalItems } = useOrdonnance();

  return (
    <nav className="bottom-nav">
      <NavLink to="/" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
        <Home className="nav-icon" />
        <span>Accueil</span>
      </NavLink>
      <NavLink to="/search" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
        <Search className="nav-icon" />
        <span>Chercher</span>
      </NavLink>
      <NavLink to="/ordonnance" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
        <div style={{ position: 'relative' }}>
          <Receipt className="nav-icon" />
          {totalItems > 0 && (
            <span className="cart-badge">{totalItems}</span>
          )}
        </div>
        <span>Panier</span>
      </NavLink>
      <NavLink to="/pharmacies" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
        <MapPin className="nav-icon" />
        <span>Pharmacies</span>
      </NavLink>
    </nav>
  );
}
