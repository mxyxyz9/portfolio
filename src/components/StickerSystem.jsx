import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// --- SVG STICKER ASSETS ---
const AcidSmiley = () => (
    <svg viewBox="0 0 100 100" className="w-24 h-24 text-accent drop-shadow-[2px_2px_0px_rgba(0,0,0,1)]">
        <circle cx="50" cy="50" r="45" fill="currentColor" stroke="black" strokeWidth="4" />
        <path d="M30 40 Q35 30 40 40 T50 40" stroke="black" strokeWidth="4" fill="none" />
        <path d="M60 40 Q65 30 70 40 T80 40" stroke="black" strokeWidth="4" fill="none" />
        <path d="M30 70 Q50 90 70 70" stroke="black" strokeWidth="4" fill="none" />
        <path d="M40 65 L45 75 M60 65 L55 75" stroke="black" strokeWidth="3" />
    </svg>
);

const ChaosTag = () => (
    <svg viewBox="0 0 120 60" className="w-32 h-16 text-white drop-shadow-[2px_2px_0px_rgba(0,0,0,1)]">
        <text x="10" y="45" fontFamily="Arial" fontWeight="900" fontSize="40" fill="currentColor" stroke="black" strokeWidth="2" style={{ filter: 'url(#glitch)' }}>
            CHAOS
        </text>
    </svg>
);

const Radioactive = () => (
    <svg viewBox="0 0 100 100" className="w-24 h-24 text-yellow-400 drop-shadow-[2px_2px_0px_rgba(0,0,0,1)]">
        <circle cx="50" cy="50" r="45" fill="black" />
        <path d="M50 50 L50 20 A30 30 0 0 1 76 35 Z" fill="currentColor" />
        <path d="M50 50 L76 65 A30 30 0 0 1 50 80 Z" fill="currentColor" />
        <path d="M50 50 L24 65 A30 30 0 0 1 24 35 Z" fill="currentColor" />
        <circle cx="50" cy="50" r="10" fill="black" />
    </svg>
);

const Eye = () => (
    <svg viewBox="0 0 100 60" className="w-28 h-20 text-white drop-shadow-[2px_2px_0px_rgba(0,0,0,1)]">
        <path d="M10 30 Q50 0 90 30 Q50 60 10 30 Z" fill="white" stroke="black" strokeWidth="3" />
        <circle cx="50" cy="30" r="15" fill="#ccff00" stroke="black" strokeWidth="2" />
        <circle cx="50" cy="30" r="5" fill="black" />
    </svg>
);

const NoSign = () => (
    <svg viewBox="0 0 100 100" className="w-20 h-20 text-red-600 drop-shadow-[2px_2px_0px_rgba(0,0,0,1)]">
        <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="10" />
        <line x1="22" y1="22" x2="78" y2="78" stroke="currentColor" strokeWidth="10" />
    </svg>
);

const Barcode = () => (
    <svg viewBox="0 0 100 60" className="w-28 h-16 bg-white p-2 border-2 border-black rotate-[-5deg]">
        <rect x="10" y="10" width="5" height="40" fill="black" />
        <rect x="20" y="10" width="2" height="40" fill="black" />
        <rect x="26" y="10" width="8" height="40" fill="black" />
        <rect x="38" y="10" width="3" height="40" fill="black" />
        <rect x="45" y="10" width="10" height="40" fill="black" />
        <rect x="60" y="10" width="4" height="40" fill="black" />
        <rect x="70" y="10" width="6" height="40" fill="black" />
        <rect x="80" y="10" width="2" height="40" fill="black" />
    </svg>
);

const stickersList = [AcidSmiley, ChaosTag, Radioactive, Eye, NoSign, Barcode];

const StickerSystem = () => {
    const [stickers, setStickers] = useState([]);

    const addSticker = (e) => {
        // Only add if clicking directly on the chaos container (not inside windows/interactive elements)
        // Simple check: if target is not a button or link
        if (e.target.closest('a') || e.target.closest('button')) return;

        const RandomStickerComponent = stickersList[Math.floor(Math.random() * stickersList.length)];
        const newSticker = {
            id: Date.now(),
            x: e.clientX,
            y: e.clientY,
            component: RandomStickerComponent,
            rotate: Math.random() * 40 - 20, // Random rotation
            scale: 0.8 + Math.random() * 0.4, // Random scale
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
                        transition={{ type: "spring", stiffness: 200, damping: 15 }}
                        className="absolute select-none filter drop-shadow-xl"
                        style={{ left: s.x - 50, top: s.y - 50 }} // Center the sticker
                    >
                        <s.component />
                    </motion.div>
                ))}
            </AnimatePresence>

            {/* Instruction Tag */}
            <div className="fixed bottom-4 left-4 font-mono text-[10px] bg-bg text-fg px-2 border border-fg z-50 pointer-events-auto mix-blend-hard-light opacity-50 hover:opacity-100 transition-opacity">
                LEFT_CLICK TO VANDALIZE
            </div>
        </div>
    );
};

export default StickerSystem;
