import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const StickerSystem = () => {
    const [stickers, setStickers] = useState([]);

    const stickerList = ['🔥', '💀', '👽', '👁️', '💿', '💾', '⛓️', '💊', '🦠', '⚡', '🤬', '💔'];

    const addSticker = (e) => {
        // Only add if clicking directly on the chaos container (not inside windows)
        if (e.target.closest('.draggable-window')) return;

        const randomSticker = stickerList[Math.floor(Math.random() * stickerList.length)];
        const newSticker = {
            id: Date.now(),
            x: e.clientX,
            y: e.clientY,
            content: randomSticker,
            rotate: Math.random() * 360,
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
                        initial={{ scale: 0 }}
                        animate={{ scale: 1, rotate: s.rotate }}
                        exit={{ scale: 0, opacity: 0 }}
                        className="absolute text-6xl select-none"
                        style={{ left: s.x - 30, top: s.y - 30 }}
                    >
                        {s.content}
                    </motion.div>
                ))}
            </AnimatePresence>
            <div className="absolute bottom-4 left-4 font-mono text-xs bg-bg text-fg px-2 border border-fg z-50 pointer-events-auto">
                CLICK ANYWHERE TO VANDALIZE
            </div>
        </div>
    );
};

export default StickerSystem;
