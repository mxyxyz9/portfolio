import { motion } from 'framer-motion';

const projects = [
    {
        id: 1,
        title: 'NEON GENESIS',
        category: 'WEBSITE',
        desc: 'A retro-futuristic landing page with high-octane animations.',
        link: '#',
    },
    {
        id: 2,
        title: 'ACID TRIP',
        category: 'APP DESIGN',
        desc: 'Mobile UI kit featuring bold colors and unconventional layouts.',
        link: '#',
    },
    {
        id: 3,
        title: 'BRUTALIST BLOG',
        category: 'DEV',
        desc: 'Minimalist blog engine built with Next.js and sadness.',
        link: '#',
    },
    {
        id: 4,
        title: 'CYBER PUNK',
        category: '3D ART',
        desc: 'Interactive Three.js experience exploring a dystopian city.',
        link: '#',
    },
];

const Projects = () => {
    return (
        <section id="work" className="py-20 px-4 bg-bg border-t-2 border-fg">
            <h2 className="text-5xl md:text-8xl font-black mb-16 text-center uppercase">
                Selected Works
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl mx-auto">
                {projects.map((project, index) => (
                    <motion.a
                        href={project.link}
                        key={project.id}
                        initial={{ opacity: 0, y: 50 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: index * 0.1 }}
                        className="group block border-2 border-fg bg-surface p-6 relative hover:bg-accent transition-colors"
                    >
                        {/* Decorative Corner */}
                        <div className="absolute top-0 right-0 w-8 h-8 border-l-2 border-b-2 border-fg bg-bg z-10" />

                        <div className="mb-8 aspect-video bg-gray-800 border border-gray-600 group-hover:bg-black transition-colors flex items-center justify-center overflow-hidden">
                            <span className="text-4xl text-gray-600 group-hover:text-accent font-mono font-bold group-hover:scale-150 transition-transform duration-500">
                                IMG_0{project.id}
                            </span>
                        </div>

                        <div className="flex justify-between items-start mb-4">
                            <h3 className="text-3xl font-bold uppercase group-hover:text-bg transition-colors">
                                {project.title}
                            </h3>
                            <span className="border border-fg px-2 py-1 text-xs font-mono uppercase group-hover:border-black group-hover:text-black">
                                {project.category}
                            </span>
                        </div>

                        <p className="font-mono text-gray-400 group-hover:text-black line-clamp-2">
                            {project.desc}
                        </p>

                        <div className="mt-6 flex justify-end">
                            <span className="text-2xl font-black group-hover:translate-x-2 transition-transform group-hover:text-black">
                                →
                            </span>
                        </div>
                    </motion.a>
                ))}
            </div>
        </section>
    );
};

export default Projects;
