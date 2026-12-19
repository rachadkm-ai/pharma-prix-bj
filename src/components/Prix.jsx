import { PRIX_INCONNU } from '../utils/priceCalculator';

// Affichage d'un prix selon la charte : chiffres en gras, « FCFA » plus petit,
// ou « Prix non disponible » en gris lisible quand le prix est inconnu (null).
export default function Prix({ value, size = '', className = '' }) {
  if (value === null || value === undefined) {
    return <span className={`price-na ${className}`}>{PRIX_INCONNU}</span>;
  }
  return (
    <span className={`price ${size ? `price-${size}` : ''} ${className}`}>
      {value.toLocaleString('fr-FR')}
      <span className="price-unit">FCFA</span>
    </span>
  );
}
