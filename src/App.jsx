import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Home from './pages/Home';
import Search from './pages/Search';
import Settings from './pages/Settings';
import TestMode from './pages/TestMode';
import Ordonnance from './pages/Ordonnance';
import Pharmacies from './pages/Pharmacies';
import BottomNav from './components/BottomNav';
import { OrdonnanceProvider, useOrdonnance } from './context/OrdonnanceContext';
import { DEFAULT_COEFFICIENT } from './utils/priceCalculator';
import { loadLocalDatabase, checkForUpdate } from './utils/dataStore';

function GlobalToast() {
  const { toast } = useOrdonnance();
  if (!toast) return null;
  return <div className="toast-notification">{toast}</div>;
}

function App() {
  const [dbData, setDbData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dbVersion, setDbVersion] = useState(null);
  const [coefficient, setCoefficient] = useState(DEFAULT_COEFFICIENT);
  const [testModeActive, setTestModeActive] = useState(false);

  useEffect(() => {
    const savedCoef = localStorage.getItem('pharmaCoef');
    // 1.377 et 1.84 étaient d'anciens coefficients par défaut : on les remplace par le coefficient officiel.
    const OLD_DEFAULTS = [1.377, 1.84];
    if (savedCoef && !OLD_DEFAULTS.includes(parseFloat(savedCoef))) {
      setCoefficient(parseFloat(savedCoef));
    } else if (savedCoef) {
      localStorage.setItem('pharmaCoef', DEFAULT_COEFFICIENT);
    }

    const savedTestMode = localStorage.getItem('pharmaTestMode');
    if (savedTestMode === 'true') setTestModeActive(true);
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

  const handleUpdateCoef = (val) => {
    setCoefficient(val);
    localStorage.setItem('pharmaCoef', val);
  };

  const handleToggleTestMode = (val) => {
    setTestModeActive(val);
    localStorage.setItem('pharmaTestMode', val);
  };

  return (
    <OrdonnanceProvider>
      <GlobalToast />
      <Router>
        <div className="app-container">
          <Routes>
            <Route path="/" element={<Home coefficient={coefficient} />} />
            <Route path="/search" element={<Search data={dbData} loading={loading} coefficient={coefficient} testMode={testModeActive} />} />
            <Route path="/ordonnance" element={<Ordonnance coefficient={coefficient} />} />
            <Route path="/pharmacies" element={<Pharmacies />} />
            <Route path="/settings" element={<Settings dbVersion={dbVersion} dbCount={dbData.length} coefficient={coefficient} updateCoef={handleUpdateCoef} testMode={testModeActive} toggleTestMode={handleToggleTestMode} />} />
            <Route path="/test-mode" element={<TestMode />} />
          </Routes>
          <BottomNav />
        </div>
      </Router>
    </OrdonnanceProvider>
  );
}

export default App;
