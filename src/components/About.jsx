import { motion } from 'framer-motion';

const words = [
    { text: "I", font: "font-mono" },
    { text: "BUILD", font: "font-display" },
    { text: "THINGS", font: "font-body italic" },
    { text: "THAT", font: "font-serif" },
    { text: "BREAK", font: "font-black" },
    { text: "THE", font: "font-mono" },
    { text: "INTERNET.", font: "font-display text-accent" },
];

const About = () => {
    return (
        <section className="min-h-screen flex items-center justify-center p-8 border-b-2 border-fg bg-bg relative overflow-hidden">

            {/* Background Noise/Text */}
            <div className="absolute inset-0 opacity-10 pointer-events-none overflow-hidden select-none">
                {Array.from({ length: 20 }).map((_, i) => (
                    <div key={i} className="whitespace-nowrap text-[10rem] font-bold text-fg leading-none" style={{ transform: `translateX(${-i * 50}px)` }}>
                        NO RULES JUST VIBES NO RULES JUST VIBES
                    </div>
                ))}
            </div>

            <div className="max-w-4xl mx-auto z-10">
                <h2 className="text-4xl md:text-7xl font-bold uppercase leading-tight text-center flex flex-wrap justify-center gap-4">
                    {words.map((word, index) => (
                        <motion.span
                            key={index}
                            whileHover={{
                                scale: 1.2,
                                rotate: Math.random() * 20 - 10,
                                color: '#ccff00'
                            }}
                            className={`${word.font} cursor-pointer inline-block transition-colors duration-100`}
                        >
                            {word.text}
                        </motion.span>
                    ))}
                </h2>

                <div className="mt-16 text-xl md:text-2xl font-mono border-l-4 border-accent pl-6 space-y-6">
                    <p>
                        Forget clean lines and safe choices. I design for the <span className="bg-fg text-bg px-2">chaos</span> of the modern web.
                    </p>
                    <p>
                        Based in the cloud. Available for <span className="italic">unconventional</span> projects only.
                    </p>
                </div>
            </div>
        </section>
    );
};

export default About;
