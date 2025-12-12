import { motion } from 'framer-motion';
import { useState } from 'react';
import { Link } from 'react-router-dom';

const DraggableCard = ({ project, skewX, scale }) => {
    const [isHovered, setIsHovered] = useState(false);

    // Random rotation for natural polaroid look
    const randomRotate = Math.random() * 6 - 3;

    return (
        <Link to={`/project/${project.id}`}>
            <motion.div
                style={{ skewX, scale }}
                initial={{ rotate: randomRotate }}
                whileHover={{
                    scale: 1.05,
                    rotate: 0,
                    zIndex: 20
                }}
                className="min-w-[60vw] md:min-w-[30vw] h-[60vh] relative group cursor-pointer p-4"
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
            >
                <div className="w-full h-full bg-white p-4 shadow-xl flex flex-col justify-between transition-transform duration-300">

                    {/* Image Area */}
                    <div className="w-full h-[75%] bg-black overflow-hidden relative">
                        <div
                            className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110 grayscale group-hover:grayscale-0"
                            style={{ backgroundImage: `url(${project.video})` }}
                        />
                        {/* Tape Effect */}
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-24 h-8 bg-yellow-200/80 rotate-2 backdrop-blur-sm shadow-sm opacity-80" />
                    </div>

                    {/* Handwriting Area */}
                    <div className="h-[20%] flex flex-col justify-center items-center font-mono text-black">
                        <h3 className="text-2xl font-bold uppercase tracking-widest group-hover:text-red-600 transition-colors" style={{ fontFamily: '"Comic Sans MS", cursive, sans-serif' }}>
                            {project.title} (#{project.id})
                        </h3>
                        <p className="text-xs text-gray-500 uppercase mt-1">
                            CLICK TO OPEN CASE
                        </p>
                    </div>

                </div>
            </motion.div>
        </Link>
    );
};

export default DraggableCard;
