import { useState, useCallback, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import ScrollCompanion from './components/ScrollCompanion';
import FlythroughLODStage from './components/FlythroughLODStage';
import Home from './pages/Home';
import Library from './pages/Library';
import CustomSofasBangalore from './pages/CustomSofasBangalore';
import SofaRepairBangalore from './pages/SofaRepairBangalore';
import GuidesIndex from './pages/GuidesIndex';
import GuideDetail from './pages/GuideDetail';
import Footer from './components/Footer';
import { syncPerfTierAttribute } from './utils/deviceTier';

function App() {
  const [isFlythrough, setIsFlythrough] = useState(false);

  useEffect(() => {
    syncPerfTierAttribute();
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    mq.addEventListener('change', syncPerfTierAttribute);
    window.addEventListener('resize', syncPerfTierAttribute, { passive: true });
    return () => {
      mq.removeEventListener('change', syncPerfTierAttribute);
      window.removeEventListener('resize', syncPerfTierAttribute);
    };
  }, []);

  const handleFlythroughChange = useCallback((active: boolean) => {
    setIsFlythrough(active);
  }, []);

  return (
    <Router>
      <div className="app-container">
        <Navbar />
        <ScrollCompanion onFlythroughChange={handleFlythroughChange} />
        <FlythroughLODStage active={isFlythrough} />

        <div className={`flythrough-stage ${isFlythrough ? 'is-flythrough' : ''}`}>
          <main>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/library" element={<Library />} />
              <Route path="/custom-sofas-bangalore" element={<CustomSofasBangalore />} />
              <Route path="/sofa-repair-bangalore" element={<SofaRepairBangalore />} />
              <Route path="/guides" element={<GuidesIndex />} />
              <Route path="/guides/:slug" element={<GuideDetail />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </div>
    </Router>
  );
}

export default App;
