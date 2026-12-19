import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Home from './pages/Home';
import Search from './pages/Search';
import Contact from './pages/Contact';
import Ordonnance from './pages/Ordonnance';
import Pharmacies from './pages/Pharmacies';
import BottomNav from './components/BottomNav';
import { OrdonnanceProvider, useOrdonnance } from './context/OrdonnanceContext';
import { DEFAULT_COEFFICIENT } from './utils/priceCalculator';
import { loadLocalDatabase, checkForUpdate } from './utils/dataStore';
import { flushFeedback } from './utils/feedback';

function GlobalToast() {
  const { toast } = useOrdonnance();
  if (!toast) return null;
  return <div className="toast-notification">{toast}</div>;
}

// Rejoue une petite animation d'entrée à chaque changement de page,
// et remonte en haut : sinon la nouvelle page s'ouvre au défilement de l'ancienne.
function AnimatedPage({ children }) {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return <div key={pathname} className="page-transition">{children}</div>;
}

function App() {
  const [dbData, setDbData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dbVersion, setDbVersion] = useState(null);
  const coefficient = DEFAULT_COEFFICIENT;

  useEffect(() => {
    // Anciens réglages (coefficient modifiable, mode test) : supprimés.
    ['pharmaCoef', 'pharmaTestMode', 'pharmaCorrections'].forEach((k) => localStorage.removeItem(k));
    flushFeedback();
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadLocalDatabase()
      .then(({ data, version }) => {
        if (cancelled) return;
        setDbData(data);
        setDbVersion(version);
        setLoading(false);
        // Mise à jour hebdomadaire publiée en ligne : téléchargée en arrière-plan.
        return checkForUpdate(version).then((update) => {
          if (update && !cancelled) {
            setDbData(update.data);
            setDbVersion(update.version);
          }
        });
      })
      .catch((err) => {
        console.error("Failed to load DB", err);
        setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  return (
    <OrdonnanceProvider>
      <GlobalToast />
      <Router>
        <div className="app-container">
          <AnimatedPage>
          <Routes>
            <Route path="/" element={<Home coefficient={coefficient} />} />
            <Route path="/search" element={<Search data={dbData} loading={loading} coefficient={coefficient} />} />
            <Route path="/ordonnance" element={<Ordonnance coefficient={coefficient} />} />
            <Route path="/pharmacies" element={<Pharmacies />} />
            <Route path="/contact" element={<Contact dbVersion={dbVersion} dbCount={dbData.length} />} />
          </Routes>
          </AnimatedPage>
          <BottomNav />
        </div>
      </Router>
    </OrdonnanceProvider>
  );
}

export default App;
