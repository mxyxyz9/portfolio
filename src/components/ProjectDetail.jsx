import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

const projectData = {
    1: {
        title: 'NEON GENESIS',
        desc: 'Ideally this would fetch real data. A retro-futuristic landing page with high-octane animations.',
        client: 'CYBER_CORP',
        year: '2024',
        images: [
            'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExaDUwYnN5cnp5eGhhb2x5b3h5eGhhb2x5b3h5eGhhb2x5b3h5ZyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/3o7TKsAds5e7s17pDy/giphy.gif',
            'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExaDUwYnN5cnp5eGhhb2x5b3h5eGhhb2x5b3h5eGhhb2x5b3h5ZyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/l0HlHfrWcnMYq8uY8/giphy.gif'
        ]
    },
    2: {
        title: 'ACID TRIP',
        desc: 'Mobile UI kit featuring bold colors and unconventional layouts. Breaking every rule in the book.',
        client: 'SELF_INITIATED',
        year: '2025',
        images: [
            'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExaDUwYnN5cnp5eGhhb2x5b3h5eGhhb2x5b3h5ZyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/l0HlHfrWcnMYq8uY8/giphy.gif'
        ]
    },
    3: {
        title: 'BRUTALIST',
        desc: 'A raw HTML/CSS blogging engine. No JavaScript, just pure semantic rage.',
        client: 'OPEN_SOURCE',
        year: '2024',
        images: [
            'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExaDUwYnN5cnp5eGhhb2x5b3h5eGhhb2x5b3h5ZyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/3o6Zt481isNVuQI1l6/giphy.gif'
        ]
    },
    4: {
        title: 'CYBER PUNK',
        desc: 'Interactive Three.js experience simulating a dystopian city walk.',
        client: 'GAME_STUDIO',
        year: '2025',
        images: [
            'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExaDUwYnN5cnp5eGhhb2x5b3h5eGhhb2x5b3h5ZyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/l2JdZ5s8w5q3b3f5O/giphy.gif'
        ]
    },
    5: {
        title: 'ENTROPY',
        desc: 'Visualizing chaos theory using particle systems and random noise.',
        client: 'MUSEUM_ART',
        year: '2024',
        images: [
            'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExaDUwYnN5cnp5eGhhb2x5b3h5eGhhb2x5b3h5ZyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/3o7TKsAds5e7s17pDy/giphy.gif'
        ]
    },
    // Default fallback for others
    default: {
        title: 'UNKNOWN PROJECT',
        desc: 'This file has been corrupted or redacted.',
        client: 'UNKNOWN',
        year: '????',
        images: []
    }
};

const ProjectDetail = () => {
    const { id } = useParams();
    const project = projectData[id] || projectData.default;

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="min-h-screen bg-[#f0f0f0] text-black font-mono relative overflow-x-hidden selection:bg-black selection:text-white"
        >
            {/* Navigation */}
            <nav className="fixed top-0 left-0 w-full p-6 flex justify-between items-center z-50 mix-blend-difference text-white">
                <Link to="/" className="text-xl font-bold uppercase hover:underline">← BACK_TO_CHAOS</Link>
                <span>FILE_ID: {id}</span>
            </nav>

            {/* Hero */}
            <header className="pt-32 px-4 md:px-20 pb-20 border-b-2 border-black">
                <h1 className="text-6xl md:text-9xl font-black uppercase mb-8 leading-[0.8]">
                    {project.title}
                </h1>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-sm uppercase">
                    <div>
                        <span className="block opacity-50">CLIENT</span>
                        <span className="font-bold text-xl">{project.client}</span>
                    </div>
                    <div>
                        <span className="block opacity-50">YEAR</span>
                        <span className="font-bold text-xl">{project.year}</span>
                    </div>
                    <div>
                        <span className="block opacity-50">STATUS</span>
                        <span className="font-bold text-xl">DECLASSIFIED</span>
                    </div>
                </div>
            </header>

            {/* Content "Evidence" */}
            <section className="px-4 md:px-20 py-20">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
                    <div className="text-2xl md:text-4xl font-display leading-tight uppercase">
                        {project.desc}
                    </div>

                    <div className="space-y-8">
                        {project.images.map((img, i) => (
                            <div key={i} className="border-4 border-black p-2 bg-white rotate-2 hover:-rotate-1 transition-transform">
                                <img src={img} alt="Evidence" className="w-full grayscale hover:grayscale-0 transition-all duration-500" />
                                <div className="pt-2 font-handwriting text-center text-sm">
                                    FIG_0{i + 1}: VISUAL PROOF
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-20 text-center border-t-2 border-black bg-black text-white">
                <Link to="/" className="text-4xl font-black uppercase hover:text-accent transition-colors">
                    CLOSE FILE
                </Link>
            </footer>

        </motion.div>
    );
};

export default ProjectDetail;
