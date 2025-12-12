import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';

const chaosTexts = [
    "INITIALIZING CHAOS...",
    "DELETING SYSTEM32...",
    "RUSHIL_OS KERNEL PANIC",
    "INJECTING VIRUS...",
    "OVERCLOCKING CPU TO 9000%",
    "DOWNLOADING MORE RAM...",
    "HACKING THE MAINFRAME...",
    "IGNORING SAFETY PROTOCOLS...",
    "CRITICAL ERROR DETECTED",
    "REBOOTING REALITY...",
];

const Loader = ({ onComplete }) => {
    const [progress, setProgress] = useState(0);
    const [textIndex, setTextIndex] = useState(0);
    const [glitch, setGlitch] = useState(false);

    useEffect(() => {
        const interval = setInterval(() => {
            // Chaos counting: Jumping randomly
            setProgress(prev => {
                if (prev >= 100) {
                    clearInterval(interval);
                    setTimeout(onComplete, 500); // Slight delay before exit
                    return 100;
                }
                const jump = Math.random() > 0.8 ? 20 : Math.random() * 5;
                // Occasional rollback for chaos
                const next = Math.random() > 0.95 ? prev - 10 : prev + jump;
                return Math.min(next, 100);
            });

            // Text flicker
            if (Math.random() > 0.7) {
                setTextIndex(Math.floor(Math.random() * chaosTexts.length));
            }

            // Glitch trigger
            setGlitch(Math.random() > 0.9);

        }, 100);

        return () => clearInterval(interval);
    }, [onComplete]);

    return (
        <motion.div
            className="fixed inset-0 z-[999] bg-black flex flex-col items-center justify-center font-mono overflow-hidden"
            exit={{ y: '-100%', transition: { duration: 0.8, ease: "easeInOut" } }}
        >
            {/* Background Noise */}
            <div className="absolute inset-0 opacity-20 pointer-events-none">
                {Array.from({ length: 50 }).map((_, i) => (
                    <div key={i} className="absolute text-[10px] text-green-500" style={{
                        top: `${Math.random() * 100}%`,
                        left: `${Math.random() * 100}%`
                    }}>
                        {Math.random().toString(36).substring(7)}
                    </div>
                ))}
            </div>

            {/* Central Chaos */}
            <div className="relative z-10 text-center w-full max-w-2xl px-4">
                <h1 className="text-4xl md:text-8xl font-black uppercase text-accent mb-4 glitch-text" data-text="SYSTEM MELTDOWN">
                    {progress >= 100 ? "SYSTEM READY" : "SYSTEM MELTDOWN"}
                </h1>

                <div className="w-full h-8 border-4 border-fg p-1 mb-4">
                    <div
                        className="h-full bg-accent transition-all duration-75 ease-linear"
                        style={{ width: `${Math.max(0, progress)}%` }}
                    />
                </div>

                <div className="flex justify-between text-xs md:text-sm font-bold uppercase text-fg">
                    <span>{chaosTexts[textIndex]}</span>
                    <span>{Math.floor(progress)}%</span>
                </div>
            </div>
        </motion.div>
    );
};

export default Loader;
