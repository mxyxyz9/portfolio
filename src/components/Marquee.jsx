import { motion } from 'framer-motion';

const Marquee = ({ text, direction = 'left', speed = 20 }) => {
  const variants = {
    animate: {
      x: direction === 'left' ? [0, -1000] : [-1000, 0],
      transition: {
        x: {
          repeat: Infinity,
          repeatType: 'loop',
          duration: speed,
          ease: 'linear',
        },
      },
    },
  };

  return (
    <div className="overflow-hidden whitespace-nowrap bg-accent text-bg border-y-2 border-fg py-2 select-none">
      <motion.div
        className="inline-block text-4xl font-display font-black uppercase tracking-tighter"
        variants={variants}
        animate="animate"
      >
        <span className="mr-8">{text}</span>
        <span className="mr-8">{text}</span>
        <span className="mr-8">{text}</span>
        <span className="mr-8">{text}</span>
        <span className="mr-8">{text}</span>
        <span className="mr-8">{text}</span>
        <span className="mr-8">{text}</span>
        <span className="mr-8">{text}</span>
      </motion.div>
    </div>
  );
};

export default Marquee;
