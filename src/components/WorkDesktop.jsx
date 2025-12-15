import { useRef } from 'react';
import DraggableCard from './DraggableCard';
import { motion, useScroll, useTransform, useSpring, useVelocity } from 'framer-motion';
import { projects } from '../data/projects';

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
                    <div className="min-w-[50vw] flex flex-col items-center justify-center gap-8">
                        <h2 className="text-[8vw] font-black stroke-text text-transparent" style={{ WebkitTextStroke: '2px var(--bg)' }}>
                            FIN.
                        </h2>
                        <a
                            href="https://github.com/mxyxyz9"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-4xl font-black uppercase border-b-4 border-bg hover:text-bg hover:bg-fg transition-colors pb-2 text-bg mix-blend-difference"
                        >
                            View All Projects &rarr;
                        </a>
                    </div>
                </motion.div>
            </div>
        </section>
    );
};

export default WorkDesktop;
