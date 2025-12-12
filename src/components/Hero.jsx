import { motion } from 'framer-motion';

const Hero = () => {
    return (
        <section className="min-h-screen flex flex-col justify-center items-center pt-20 px-4 relative overflow-hidden">

            {/* Background Grid */}
            <div className="absolute inset-0 pointer-events-none opacity-20"
                style={{ backgroundImage: 'linear-gradient(var(--fg) 1px, transparent 1px), linear-gradient(90deg, var(--fg) 1px, transparent 1px)', backgroundSize: '50px 50px' }}>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="z-10 text-center"
            >
                <p className="text-accent font-mono mb-4 text-xl tracking-widest">
          // WELCOME TO THE GLITCH
                </p>
                <h1 className="text-6xl md:text-9xl font-black uppercase leading-none mb-6 relative glitch-text" data-text="I CREATE COOL SHIT">
                    I CREATE <br />
                    <span className="text-transparent stroke-text" style={{ WebkitTextStroke: '2px var(--fg)' }}>COOL</span> SHIT
                </h1>
                <p className="max-w-xl mx-auto text-lg md:text-xl font-mono text-gray-400 mb-12">
                    Front-end Developer & UI Designer crafting digital experiences that break the internet.
                </p>

                <motion.a
                    href="#projects"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="inline-block px-8 py-4 bg-accent text-bg text-2xl font-black uppercase border-2 border-transparent hover:border-fg hover:bg-bg hover:text-accent transition-all shadow-[4px_4px_0px_#ededed] hover:shadow-[8px_8px_0px_#ededed]"
                >
                    See My Work
                </motion.a>
            </motion.div>
        </section>
    );
};

export default Hero;
