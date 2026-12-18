import { createContext, useContext, useState, useEffect } from 'react';

const OrdonnanceContext = createContext();

export const medicineKey = (med) => `${med.designation || med.nom}|${med.n_amm || ''}`;

export function OrdonnanceProvider({ children }) {
  const [ordonnance, setOrdonnance] = useState([]);

  useEffect(() => {
    const saved = localStorage.getItem('pharmaOrdonnance');
    if (saved) {
      try {
        setOrdonnance(JSON.parse(saved));
      } catch(e) {}
    }
  }, []);

  const saveToStorage = (newOrdonnance) => {
    localStorage.setItem('pharmaOrdonnance', JSON.stringify(newOrdonnance));
  };

  // Une ligne = une présentation précise (désignation + n° AMM), car un même nom
  // peut exister en plusieurs dosages/formes (ex. Coartem enfant et adulte).
  const addMedicine = (medicine) => {
    const key = medicineKey(medicine);
    setOrdonnance((prev) => {
      const exists = prev.some((item) => medicineKey(item) === key);
      const updated = exists
        ? prev.map((item) => (medicineKey(item) === key ? { ...item, quantite: item.quantite + 1 } : item))
        : [...prev, { ...medicine, quantite: 1 }];
      saveToStorage(updated);
      return updated;
    });
  };

  const removeMedicine = (key) => {
    setOrdonnance((prev) => {
      const updated = prev.filter((item) => medicineKey(item) !== key);
      saveToStorage(updated);
      return updated;
    });
  };

  const updateQuantity = (key, quantite) => {
    setOrdonnance((prev) => {
      const updated = quantite <= 0
        ? prev.filter((item) => medicineKey(item) !== key)
        : prev.map((item) => (medicineKey(item) === key ? { ...item, quantite } : item));
      saveToStorage(updated);
      return updated;
    });
  };

  const [toast, setToast] = useState(null);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3000);
  };

  const clearOrdonnance = () => {
    setOrdonnance([]);
    localStorage.removeItem('pharmaOrdonnance');
  };

  const totalItems = ordonnance.reduce((acc, item) => acc + item.quantite, 0);

  return (
    <OrdonnanceContext.Provider value={{ 
      ordonnance, addMedicine, removeMedicine, updateQuantity, clearOrdonnance, totalItems, toast, showToast 
    }}>
      {children}
    </OrdonnanceContext.Provider>
  );
}

export function useOrdonnance() {
  return useContext(OrdonnanceContext);
}
