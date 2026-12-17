import { createContext, useContext, useState, useEffect } from 'react';

const OrdonnanceContext = createContext();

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

  const addMedicine = (medicine) => {
    setOrdonnance((prev) => {
      // Check if already in
      const exists = prev.find(item => item.nom === medicine.nom);
      if (exists) {
        const updated = prev.map(item => item.nom === medicine.nom ? { ...item, quantite: item.quantite + 1 } : item);
        saveToStorage(updated);
        return updated;
      }
      const updated = [...prev, { ...medicine, quantite: 1 }];
      saveToStorage(updated);
      return updated;
    });
  };

  const removeMedicine = (nom) => {
    setOrdonnance((prev) => {
      const updated = prev.filter(item => item.nom !== nom);
      saveToStorage(updated);
      return updated;
    });
  };

  const updateQuantity = (nom, quantite) => {
    setOrdonnance((prev) => {
      if (quantite <= 0) return prev.filter(item => item.nom !== nom);
      const updated = prev.map(item => item.nom === nom ? { ...item, quantite } : item);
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
