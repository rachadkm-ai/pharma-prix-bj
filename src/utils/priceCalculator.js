// Arrêté interministériel n° 006/MICPE/MSP/MFE/DC/DCCI du 18 février 2002 (Bénin),
// toujours visé par la décision ABMed n° 2026D/3672 du 5 mai 2026 :
//   prix de cession grossiste → officine = PGHT × 1,36
//   prix public en officine            = PGHT × 1,78
// (remplace le coefficient 1,84 du décret n° 88-1 du 7 janvier 1988).
export const DEFAULT_COEFFICIENT = 1.78;

// Lit un PGHT tel que publié par l'ABMed : « 1250.00 », « 5 000.00 » (espace
// des milliers), « 12,5 ». Renvoie null si le prix est absent, nul ou illisible
// (« », « 0 », « SANS COÛT », « 983.J94 »…).
export const parsePght = (pght) => {
  if (typeof pght === 'number') return pght > 0 ? pght : null;
  const brut = String(pght ?? '').replace(/[\s  ]/g, '').replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(brut)) return null;
  const valeur = Number(brut);
  return valeur > 0 ? valeur : null;
};

// Prix public estimé en FCFA, arrondi au 5 FCFA le plus proche ; null si inconnu.
export const calculatePrice = (pght, coef) => {
  const pghtFloat = parsePght(pght);
  if (pghtFloat === null) return null;

  const coefFloat = parseFloat(coef) || DEFAULT_COEFFICIENT;
  return Math.round((pghtFloat * coefFloat) / 5) * 5;
};

// « 12 345 FCFA » (séparateur de milliers français), ou le libellé d'absence de prix.
export const PRIX_INCONNU = 'Prix non disponible';
export const formatPrix = (prix) => (prix === null ? PRIX_INCONNU : `${prix.toLocaleString('fr-FR')} FCFA`);
