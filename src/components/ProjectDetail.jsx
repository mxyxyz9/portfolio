import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Marquee from './Marquee';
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
            {/* ALERT BANNER */}
            <div className="bg-red-600 text-white text-xs font-bold text-center py-1 uppercase tracking-widest animate-pulse">
                ⚠ RESTRICTED ACCESS // LEVEL 5 CLEARANCE REQUIRED ⚠
            </div>

            {/* Navigation */}
            <nav className="fixed top-8 left-0 w-full p-6 flex justify-between items-center z-50 mix-blend-difference text-white">
                <Link to="/" className="text-xl font-bold uppercase hover:bg-white hover:text-black px-2 transition-colors">← BACK_TO_CHAOS</Link>
                <span className="border border-white px-2 rounded-full text-xs">FILE_ID: {id}</span>
            </nav>

            {/* Decorative Absolute Elements */}
            <div className="absolute top-20 right-10 rotate-12 opacity-20 pointer-events-none select-none">
                <h2 className="text-9xl font-black text-transparent stroke-black stroke-2" style={{ WebkitTextStroke: '2px black' }}>VOID</h2>
            </div>
            <div className="absolute top-1/2 left-4 -rotate-90 text-xs font-bold tracking-[1em] opacity-40">
                SYSTEM_OVERRIDE_INITIATED
            </div>

            {/* Hero */}
            <header className="pt-32 px-4 md:px-20 pb-10 border-b-4 border-black relative">
                <div className="absolute -top-4 -left-4 w-16 h-16 border-t-4 border-l-4 border-black"></div>

                <h1 className="text-6xl md:text-9xl font-black uppercase mb-8 leading-[0.8] glitch-text" data-text={project.title}>
                    {project.title}
                </h1>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-sm uppercase border-t-2 border-black pt-8">
                    <div className="group">
                        <span className="block opacity-50 text-[10px] mb-1">CLIENT_IDENTITY</span>
                        <span className="font-bold text-xl bg-black text-white px-2 group-hover:bg-accent group-hover:text-black transition-colors inline-block">{project.client}</span>
                    </div>
                    <div className="group">
                        <span className="block opacity-50 text-[10px] mb-1">TIMEFRAME</span>
                        <span className="font-bold text-xl group-hover:underline decoration-wavy decoration-accent">{project.year}</span>
                    </div>
                    <div>
                        <span className="block opacity-50 text-[10px] mb-1">CURRENT_STATUS</span>
                        <span className="font-bold text-xl animate-pulse text-red-600">DECLASSIFIED</span>
                    </div>
                </div>
            </header>

            <Marquee text=" // SYSTEM ERROR // VISUAL DATA CORRUPTED // REBOOTING..." direction="left" speed={15} />

            {/* Content "Evidence" */}
            <section className="px-4 md:px-20 py-20 bg-white relative">
                <div className="absolute top-0 right-0 p-4 border-l-2 border-b-2 border-black text-xs font-bold bg-accent">
                    EVIDENCE_LOG_#{id}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
                    <div className="sticky top-24">
                        <div className="text-2xl md:text-4xl font-display leading-tight uppercase mb-8 relative">
                            {project.desc}
                            <div className="absolute -z-10 top-2 left-2 w-full h-full bg-accent opacity-50"></div>
                        </div>
                        <div className="text-xs font-mono opacity-60 border-l border-black pl-4">
                            <p>&gt; DECRYPTING DATA STREAM...</p>
                            <p>&gt; RENDERING VISUAL ASSETS...</p>
                            <p>&gt; DONE.</p>
                        </div>
                    </div>

                    <div className="space-y-16">
                        {project.images.map((img, i) => (
                            <div key={i} className="group relative">
                                <div className="absolute inset-0 bg-black translate-x-4 translate-y-4 group-hover:translate-x-2 group-hover:translate-y-2 transition-transform"></div>
                                <div className="relative border-4 border-black p-2 bg-white rotate-1 group-hover:rotate-0 transition-transform duration-300">
                                    <div className="absolute top-0 left-0 bg-red-600 text-white text-[10px] px-2 font-bold z-10">
                                        FIG_0{i + 1}
                                    </div>
                                    <img src={img} alt="Evidence" className="w-full grayscale group-hover:grayscale-0 transition-all duration-500 border border-gray-200" />
                                    <div className="pt-2 flex justify-between items-end font-mono text-xs">
                                        <span>IMG_SOURCE: {project.client}_DB</span>
                                        <span className="bg-black text-white px-1">CONFIRMED</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <Marquee text="DO NOT DISTRIBUTE // TOP SECRET // EYES ONLY // " direction="right" speed={25} />

            {/* Footer */}
            <footer className="py-32 text-center border-t-4 border-black bg-black text-white relative overflow-hidden group">
                <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/black-noise.png')]"></div>
                <Link to="/" className="relative z-10 text-6xl md:text-9xl font-black uppercase hover:text-accent transition-colors block leading-none">
                    <span className="block text-sm font-mono mb-4 text-gray-500 group-hover:text-white">mission_complete ?</span>
                    CLOSE FILE
                </Link>
            </footer>

        </motion.div>
    );
};

export default ProjectDetail;
