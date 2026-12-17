// Arrêté interministériel n° 006/MICPE/MSP/MFE/DC/DCCI du 18 février 2002 (Bénin),
// toujours visé par la décision ABMed n° 2026D/3672 du 5 mai 2026 :
//   prix de cession grossiste → officine = PGHT × 1,36
//   prix public en officine            = PGHT × 1,78
// (remplace le coefficient 1,84 du décret n° 88-1 du 7 janvier 1988).
export const DEFAULT_COEFFICIENT = 1.78;

export const calculatePrice = (pght, coef) => {
  const pghtFloat = parseFloat(pght);
  if (isNaN(pghtFloat)) return 0;

  const coefFloat = parseFloat(coef) || DEFAULT_COEFFICIENT;
  const rawPrice = pghtFloat * coefFloat;

  // Arrondi au 5 FCFA le plus proche
  return Math.round(rawPrice / 5) * 5;
};
