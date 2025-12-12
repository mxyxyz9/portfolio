import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import About from './components/About';
import WorkDesktop from './components/WorkDesktop';
import Contact from './components/Contact';
import ChaosHero from './components/ChaosHero';
import StickerSystem from './components/StickerSystem';
import CustomCursor from './components/CustomCursor';
import Marquee from './components/Marquee';
import Loader from './components/Loader';
import ProjectDetail from './components/ProjectDetail';

const MainLayout = () => (
    <main>
        <div id="hero"><ChaosHero /></div>
        <Marquee text="CHAOS MODE • SCROLL DOWN • NO RULES • " speed={15} />
        <div id="about"><About /></div>
        <div id="work"><WorkDesktop /></div>
        <div id="contact"><Contact /></div>
    </main>
);

function App() {
    const [loading, setLoading] = useState(true);

    return (
        <Router>
            <div className="bg-bg text-fg font-body min-h-screen relative selection:bg-accent selection:text-bg">
                <AnimatePresence>
                    {loading && <Loader onComplete={() => setLoading(false)} />}
                </AnimatePresence>

                <CustomCursor />
                <StickerSystem />

                <Routes>
                    <Route path="/" element={<MainLayout />} />
                    <Route path="/project/:id" element={<ProjectDetail />} />
                </Routes>

                {/* Top Bar - Only on Main? Or Global? Let's check logic */}
                <div className="fixed top-0 left-0 w-full z-50 flex justify-between p-2 font-mono text-xs uppercase mix-blend-difference text-white pointer-events-none">
                    <span>RUSHIL_OS v9.1</span>
                    <span>SCROLL TO EXPLORE</span>
                </div>

                {/* Navigation Dots - Hide on detail page maybe? */}
                <nav className="fixed right-4 top-1/2 -translate-y-1/2 z-40 hidden md:flex flex-col gap-4 mix-blend-difference text-white">
                    <a href="/#hero" className="w-2 h-2 bg-white rounded-full hover:scale-150 transition-transform"></a>
                    <a href="/#about" className="w-2 h-2 bg-white rounded-full hover:scale-150 transition-transform"></a>
                    <a href="/#work" className="w-2 h-2 bg-white rounded-full hover:scale-150 transition-transform"></a>
                    <a href="/#contact" className="w-2 h-2 bg-white rounded-full hover:scale-150 transition-transform"></a>
                </nav>

            </div>
        </Router>
    );
}

export default App;
