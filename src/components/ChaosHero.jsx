import { motion } from 'framer-motion';

const ChaosHero = () => {
    return (
        <section className="relative h-screen w-full flex items-center justify-center overflow-hidden border-b-2 border-fg">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 2 }}
                className="text-center z-10"
            >
                <div className="text-[12vw] leading-[0.8] font-black uppercase text-fg mix-blend-difference hover:mix-blend-normal transition-all duration-500">
                    <span className="font-display block hover:text-accent">DIGITAL</span>
                    <span className="font-body italic block hover:text-accent">WASTELAND</span>
                    <span className="font-mono block hover:text-accent">ARCHIVE</span>
                </div>

                <motion.div
                    animate={{ rotate: [0, 5, -5, 0] }}
                    transition={{ repeat: Infinity, duration: 5 }}
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vh] border-[20px] border-accent opacity-10 rounded-[50px] blur-xl"
                />
            </motion.div>
        </section>
    );
};

export default ChaosHero;
