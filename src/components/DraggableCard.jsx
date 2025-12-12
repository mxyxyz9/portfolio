import { motion } from 'framer-motion';
import { useState } from 'react';
import { Link } from 'react-router-dom';

const DraggableCard = ({ project, skewX, scale, swayRotate, tapeFlutter }) => {
    const [isHovered, setIsHovered] = useState(false);

    // Initial random offset for organic feel
    const randomRotate = Math.random() * 6 - 3;

    return (
        <Link to={`/project/${project.id}`}>
            <motion.div
                style={{
                    skewX,
                    scale,
                    rotate: swayRotate // Apply sway physics
                }}
                className="min-w-[60vw] md:min-w-[30vw] h-[60vh] relative group cursor-pointer p-4 origin-top" // origin-top is key for pendulum swing
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
            >
                {/* 
                  REALISTIC TAPE 
                  - Texture: Grainy noise
                  - Shape: Clip-path for torn edges
                  - Physics: flutter Y + rotation
                */}
                <motion.div
                    style={{
                        y: tapeFlutter,
                        rotate: tapeFlutter
                    }}
                    className="absolute -top-6 left-1/2 -translate-x-1/2 w-32 h-10 z-20"
                >
                    <div
                        className="w-full h-full bg-[#e8e4c9]/90 backdrop-blur-[2px] shadow-sm transform rotate-1"
                        style={{
                            clipPath: 'polygon(0% 10%, 5% 0%, 15% 5%, 25% 0%, 35% 5%, 45% 0%, 55% 5%, 65% 0%, 75% 5%, 85% 0%, 95% 5%, 100% 0%, 100% 90%, 95% 100%, 85% 95%, 75% 100%, 65% 95%, 55% 100%, 45% 95%, 35% 100%, 25% 95%, 15% 100%, 5% 95%, 0% 100%)',
                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                            backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noiseFilter\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.8\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noiseFilter)\' opacity=\'0.2\'/%3E%3C/svg%3E")',
                        }}
                    />
                </motion.div>

                <div className="w-full h-full bg-[#f8f8f8] p-4 shadow-2xl flex flex-col justify-between transition-transform duration-300 transform-gpu sticker-shadow">

                    {/* Image Area */}
                    <div className="w-full h-[75%] bg-black overflow-hidden relative border border-gray-200">
                        <div
                            className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110 grayscale group-hover:grayscale-0 contrast-125"
                            style={{ backgroundImage: `url(${project.video})` }}
                        />
                        {/* Film Grain Overlay */}
                        <div className="absolute inset-0 bg-transparent pointer-events-none mix-blend-overlay opacity-50"
                            style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noiseFilter\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.65\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noiseFilter)\' opacity=\'0.4\'/%3E%3C/svg%3E")' }}
                        />
                    </div>

                    {/* Handwriting Area */}
                    <div className="h-[20%] flex flex-col justify-center items-center font-mono text-black relative">
                        <h3 className="text-2xl font-bold uppercase tracking-widest group-hover:text-red-600 transition-colors rotate-1 opacity-90" style={{ fontFamily: '"Comic Sans MS", "Chalkboard SE", sans-serif' }}>
                            {project.title}
                        </h3>
                        <p className="text-[10px] text-gray-500 uppercase mt-1 tracking-widest">
                            EVIDENCE #{project.id}
                        </p>

                        {/* Coffee Stain / Dirt (Subtle detail) */}
                        <div className="absolute -bottom-2 -right-2 w-12 h-12 bg-[#6f4e37] opacity-10 rounded-full blur-md" />
                    </div>

                </div>
            </motion.div>
        </Link>
    );
};

export default DraggableCard;
