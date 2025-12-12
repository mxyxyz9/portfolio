import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// --- MEME STICKER ASSETS ---

const Clown = () => (
    <svg viewBox="0 0 100 100" className="w-24 h-24 drop-shadow-[2px_2px_0px_rgba(0,0,0,1)]">
        <circle cx="50" cy="50" r="45" fill="#fca5a5" stroke="black" strokeWidth="3" />
        <circle cx="35" cy="40" r="5" fill="black" />
        <circle cx="65" cy="40" r="5" fill="black" />
        <circle cx="50" cy="50" r="10" fill="red" stroke="black" strokeWidth="2" />
        <path d="M30 70 Q50 90 70 70" stroke="black" strokeWidth="3" fill="none" />
        {/* Hair */}
        <path d="M10 50 Q5 30 20 20 Q30 30 25 40" fill="red" stroke="black" strokeWidth="2" />
        <path d="M90 50 Q95 30 80 20 Q70 30 75 40" fill="red" stroke="black" strokeWidth="2" />
    </svg>
);

const Stonks = () => (
    <svg viewBox="0 0 100 60" className="w-32 h-20 drop-shadow-[2px_2px_0px_rgba(0,0,0,1)] overflow-visible">
        <path d="M10 50 L30 40 L45 45 L70 20 L90 10" stroke="#ccff00" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M85 10 L90 10 L90 20" stroke="#ccff00" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="0" y="0" width="100" height="60" fill="none" stroke="black" strokeWidth="2" strokeDasharray="4 4" opacity="0.5" />
        <text x="5" y="55" fontFamily="Arial" fontWeight="900" fontSize="12" fill="white">STONKS</text>
    </svg>
);

const XPError = () => (
    <svg viewBox="0 0 120 60" className="w-32 h-16 drop-shadow-xl">
        <rect x="0" y="0" width="120" height="60" fill="#ece9d8" stroke="#0055ea" strokeWidth="2" />
        <rect x="0" y="0" width="120" height="15" fill="#0055ea" />
        <text x="5" y="10" fontFamily="Tahoma" fontSize="8" fill="white" fontWeight="bold">Error</text>
        <circle cx="15" cy="35" r="8" fill="red" stroke="black" strokeWidth="1" />
        <line x1="11" y1="31" x2="19" y2="39" stroke="white" strokeWidth="2" />
        <line x1="11" y1="39" x2="19" y2="31" stroke="white" strokeWidth="2" />
        <text x="30" y="32" fontFamily="Tahoma" fontSize="8" fill="black">Task failed</text>
        <text x="30" y="42" fontFamily="Tahoma" fontSize="8" fill="black">successfully.</text>
        <rect x="108" y="2" width="10" height="10" fill="#d8472f" rx="2" />
        <path d="M111 5 L115 9 M111 9 L115 5" stroke="white" strokeWidth="1.5" />
    </svg>
);

const Skull = () => (
    <svg viewBox="0 0 100 100" className="w-20 h-20 text-white drop-shadow-[2px_2px_0px_rgba(0,0,0,1)]">
        <path d="M50 10 C30 10 15 25 15 50 C15 70 25 80 30 90 L70 90 C75 80 85 70 85 50 C85 25 70 10 50 10 Z" fill="currentColor" stroke="black" strokeWidth="3" />
        <circle cx="35" cy="45" r="12" fill="black" />
        <circle cx="65" cy="45" r="12" fill="black" />
        <path d="M45 65 L50 60 L55 65" stroke="black" strokeWidth="3" fill="none" />
        <line x1="35" y1="80" x2="35" y2="90" stroke="black" strokeWidth="3" />
        <line x1="45" y1="80" x2="45" y2="90" stroke="black" strokeWidth="3" />
        <line x1="55" y1="80" x2="55" y2="90" stroke="black" strokeWidth="3" />
        <line x1="65" y1="80" x2="65" y2="90" stroke="black" strokeWidth="3" />
    </svg>
);

const RealityError = () => (
    <svg viewBox="0 0 100 50" className="w-28 h-14 bg-black text-accent p-1 border border-accent rotate-2">
        <text x="50" y="25" textAnchor="middle" fontFamily="monospace" fontSize="30" fontWeight="bold" fill="currentColor">
            404
        </text>
        <text x="50" y="40" textAnchor="middle" fontFamily="monospace" fontSize="8" fill="white">
            REALITY NOT FOUND
        </text>
    </svg>
);

const stickersList = [Clown, Stonks, XPError, Skull, RealityError];

const StickerSystem = () => {
    const [stickers, setStickers] = useState([]);

    const addSticker = (e) => {
        if (e.target.closest('a') || e.target.closest('button')) return;

        const RandomStickerComponent = stickersList[Math.floor(Math.random() * stickersList.length)];
        const newSticker = {
            id: Date.now(),
            x: e.clientX,
            y: e.clientY,
            component: RandomStickerComponent,
            rotate: Math.random() * 40 - 20,
            scale: 0.8 + Math.random() * 0.4,
        };
        setStickers([...stickers, newSticker]);
    };

    useEffect(() => {
        window.addEventListener('click', addSticker);
        return () => window.removeEventListener('click', addSticker);
    }, [stickers]);

    return (
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
            <AnimatePresence>
                {stickers.map((s) => (
                    <motion.div
                        key={s.id}
                        initial={{ scale: 0, opacity: 0, rotate: s.rotate - 180 }}
                        animate={{ scale: s.scale, opacity: 1, rotate: s.rotate }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 300, damping: 15 }}
                        className="absolute select-none cursor-default"
                        style={{
                            left: s.x - 50,
                            top: s.y - 50,
                            // Complex double shadow: White "cutline" border + Black drop shadow
                            filter: 'drop-shadow(2px 0 0 white) drop-shadow(-2px 0 0 white) drop-shadow(0 2px 0 white) drop-shadow(0 -2px 0 white) drop-shadow(4px 4px 0px rgba(0,0,0,1))'
                        }}
                    >
                        <s.component />
                    </motion.div>
                ))}
            </AnimatePresence>

            <div className="fixed bottom-4 left-4 font-mono text-[10px] bg-bg text-fg px-2 border border-fg z-50 pointer-events-auto mix-blend-hard-light opacity-50 hover:opacity-100 transition-opacity">
                MEME_MODE ACTIVE: CLICK TO POST
            </div>
        </div>
    );
};

export default StickerSystem;
