import { useRef } from 'react';
import DraggableCard from './DraggableCard';
import { motion, useScroll, useTransform, useSpring, useVelocity } from 'framer-motion';

const projects = [
    {
        id: 1,
        title: 'NEON GENESIS',
        category: 'WEBSITE',
        desc: 'Retro-futuristic landing page.',
        video: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExaDUwYnN5cnp5eGhhb2x5b3h5eGhhb2x5b3h5eGhhb2x5b3h5ZyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/3o7TKsAds5e7s17pDy/giphy.gif',
    },
    {
        id: 2,
        title: 'ACID TRIP',
        category: 'APP DESIGN',
        desc: 'Bold colors. No mercy.',
        video: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExaDUwYnN5cnp5eGhhb2x5b3h5eGhhb2x5b3h5eGhhb2x5b3h5ZyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/l0HlHfrWcnMYq8uY8/giphy.gif',
    },
    {
        id: 3,
        title: 'BRUTALIST',
        category: 'DEV',
        desc: 'Raw HTML/CSS engine.',
        video: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExaDUwYnN5cnp5eGhhb2x5b3h5eGhhb2x5b3h5eGhhb2x5b3h5ZyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/3o6Zt481isNVuQI1l6/giphy.gif',
    },
    {
        id: 4,
        title: 'CYBER PUNK',
        category: '3D ART',
        desc: 'Dystopian city walk.',
        video: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExaDUwYnN5cnp5eGhhb2x5b3h5eGhhb2x5b3h5eGhhb2x5b3h5ZyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/l2JdZ5s8w5q3b3f5O/giphy.gif',
    },
    {
        id: 5,
        title: 'ENTROPY',
        category: 'EXP',
        desc: 'Chaos theory visualizer.',
        video: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExaDUwYnN5cnp5eGhhb2x5b3h5eGhhb2x5b3h5ZyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/3o7TKsAds5e7s17pDy/giphy.gif',
    },
];

const WorkDesktop = () => {
    const containerRef = useRef(null);
    const { scrollYProgress } = useScroll({ target: containerRef });

    // Physics Engine
    const scrollVelocity = useVelocity(scrollYProgress);

    // Velocity Skew (Existing)
    const skewX = useSpring(useTransform(scrollVelocity, [0, 1], [0, 50]), {
        mass: 0.1,
        stiffness: 200,
        damping: 20
    });

    // Velocity Scale (Existing)
    const scale = useSpring(useTransform(scrollVelocity, [0, 0.5], [1, 0.9]), {
        mass: 0.1,
        stiffness: 200,
        damping: 20
    });

    // New: Sway Physics (Pendulum effect)
    // Map velocity to rotation. Positive velocity -> rotate back.
    const swayRotate = useSpring(useTransform(scrollVelocity, [-1, 1], [15, -15]), {
        mass: 0.5,
        stiffness: 100,
        damping: 30
    });

    // New: Tape Flutter (High frequency vibration on high velocity)
    const tapeFlutter = useSpring(useTransform(scrollVelocity, [-1, 0, 1], [5, 0, 5]), {
        stiffness: 500,
        damping: 10
    });

    const x = useTransform(scrollYProgress, [0, 1], ["0%", "-85%"]);

    return (
        <section ref={containerRef} className="h-[400vh] relative bg-fg text-bg">
            <div className="sticky top-0 h-screen flex items-center overflow-hidden">
                <motion.div
                    style={{ x }}
                    className="flex gap-20 px-20 items-center"
                >
                    {/* Intro Title */}
                    <div className="min-w-[50vw] flex flex-col justify-center text-bg mix-blend-difference">
                        <h2 className="text-[12vw] font-black leading-none uppercase">
                            SELECT<br />WORK
                        </h2>
                        <p className="font-mono text-xl mt-8 max-w-sm">
                            CASE STUDIES FROM THE DIGITAL FRONTIER.
                        </p>
                    </div>

                    {projects.map((p) => (
                        <DraggableCard
                            key={p.id}
                            project={p}
                            skewX={skewX}
                            scale={scale}
                            swayRotate={swayRotate}
                            tapeFlutter={tapeFlutter}
                        />
                    ))}

                    {/* Outro */}
                    <div className="min-w-[50vw] flex items-center justify-center">
                        <h2 className="text-[8vw] font-black stroke-text text-transparent" style={{ WebkitTextStroke: '2px var(--bg)' }}>
                            FIN.
                        </h2>
                    </div>
                </motion.div>
            </div>
        </section>
    );
};

export default WorkDesktop;
