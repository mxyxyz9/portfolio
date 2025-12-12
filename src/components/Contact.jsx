import { motion } from 'framer-motion';

const Contact = () => {
    return (
        <section className="min-h-screen flex flex-col justify-center p-4 bg-accent text-bg relative overflow-hidden">

            <h2 className="text-[15vw] font-black leading-none text-center mb-8 mix-blend-multiply opacity-50 select-none">
                SAY HELLO
            </h2>

            <form className="max-w-3xl mx-auto w-full space-y-8 relative z-10">
                <div className="group">
                    <label className="block font-mono text-xs mb-2 uppercase group-hover:underline">Subject_Protocol</label>
                    <input
                        type="text"
                        placeholder="ENTER_SUBJECT"
                        className="w-full bg-transparent border-b-4 border-black text-4xl md:text-6xl font-display uppercase placeholder-black/20 focus:outline-none focus:border-white transition-colors py-4"
                    />
                </div>

                <div className="group">
                    <label className="block font-mono text-xs mb-2 uppercase group-hover:underline">Sender_ID</label>
                    <input
                        type="email"
                        placeholder="ENTER_EMAIL"
                        className="w-full bg-transparent border-b-4 border-black text-4xl md:text-6xl font-display uppercase placeholder-black/20 focus:outline-none focus:border-white transition-colors py-4"
                    />
                </div>

                <div className="group">
                    <label className="block font-mono text-xs mb-2 uppercase group-hover:underline">Transmission_Data</label>
                    <textarea
                        rows="1"
                        placeholder="TYPE_MESSAGE..."
                        className="w-full bg-transparent border-b-4 border-black text-2xl md:text-4xl font-mono uppercase placeholder-black/20 focus:outline-none focus:border-white transition-colors py-4 resize-none h-40"
                    ></textarea>
                </div>

                <div className="flex justify-end">
                    <motion.button
                        whileHover={{ scale: 1.05, rotate: 2 }}
                        whileTap={{ scale: 0.95 }}
                        className="bg-black text-accent text-4xl md:text-6xl font-black uppercase px-8 py-4 border-4 border-transparent hover:border-white hover:bg-transparent hover:text-white transition-all"
                    >
                        TRANSMIT
                    </motion.button>
                </div>
            </form>

            <footer className="absolute bottom-0 left-0 w-full p-4 flex justify-between font-mono text-xs font-bold uppercase">
                <span>© 2025 COOL SHIT INC.</span>
                <span>NO REFUNDS.</span>
            </footer>
        </section>
    );
};

export default Contact;
