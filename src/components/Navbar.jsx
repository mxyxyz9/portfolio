import React, { useState } from 'react';
import { motion } from 'framer-motion';

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);

    const navItems = ['Work', 'About', 'Contact'];

    return (
        <nav className="fixed top-0 left-0 w-full z-50 bg-bg border-b-2 border-fg">
            <div className="flex justify-between items-center p-4">
                <h1 className="text-2xl font-display uppercase tracking-widest text-accent">
                    PORTFOLIO_V1
                </h1>

                {/* Desktop Menu */}
                <div className="hidden md:flex gap-8">
                    {navItems.map((item) => (
                        <a
                            key={item}
                            href={`#${item.toLowerCase()}`}
                            className="text-lg font-bold uppercase hover:text-accent hover:underline decoration-wavy underline-offset-4 transition-colors"
                        >
                            {item}
                        </a>
                    ))}
                </div>

                {/* Mobile Menu Button */}
                <button
                    className="md:hidden text-fg text-2xl font-bold uppercase border-2 border-fg px-2 hover:bg-accent hover:text-bg transition-colors"
                    onClick={() => setIsOpen(!isOpen)}
                >
                    {isOpen ? 'CLOSE' : 'MENU'}
                </button>
            </div>

            {/* Mobile Menu Dropdown */}
            {isOpen && (
                <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: 'auto' }}
                    className="md:hidden border-t-2 border-fg bg-bg"
                >
                    {navItems.map((item) => (
                        <a
                            key={item}
                            href={`#${item.toLowerCase()}`}
                            className="block p-4 text-center text-xl font-bold uppercase border-b border-fg hover:bg-accent hover:text-bg"
                            onClick={() => setIsOpen(false)}
                        >
                            {item}
                        </a>
                    ))}
                </motion.div>
            )}
        </nav>
    );
};

export default Navbar;
