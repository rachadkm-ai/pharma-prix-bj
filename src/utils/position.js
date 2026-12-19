// Position de l'utilisateur, demandée seulement quand il appuie sur « Utiliser ma position ».
// Elle reste en mémoire le temps de la session (jamais enregistrée ni envoyée à nos serveurs).

let positionConnue = null;

export const getPositionConnue = () => positionConnue;

// Renvoie { lat, lng } ou lève une Error dont .code vaut 'refus', 'indisponible' ou 'delai'.
export function demanderPosition() {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(Object.assign(new Error('Localisation non prise en charge'), { code: 'indisponible' }));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        positionConnue = { lat: coords.latitude, lng: coords.longitude };
        resolve(positionConnue);
      },
      (err) => {
        const code = err.code === 1 ? 'refus' : err.code === 3 ? 'delai' : 'indisponible';
        reject(Object.assign(new Error(err.message), { code }));
      },
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 10 * 60 * 1000 },
    );
  });
}

export const messageErreurPosition = (code) => ({
  refus: 'Localisation refusée. Pour l’utiliser, autorisez-la dans les réglages du téléphone (Applications › Pharma Guide BJ › Autorisations).',
  delai: 'La position met trop de temps à arriver. Vérifiez que la localisation du téléphone est activée, puis réessayez.',
  indisponible: 'Position indisponible sur cet appareil.',
}[code] || 'Position indisponible.');

// Distance à vol d'oiseau en km (formule de haversine).
export function distanceKm(a, b) {
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

export const formatDistance = (km) => (km < 1 ? `${Math.round(km * 1000 / 50) * 50} m` : `${km.toLocaleString('fr-FR', { maximumFractionDigits: km < 10 ? 1 : 0 })} km`);
