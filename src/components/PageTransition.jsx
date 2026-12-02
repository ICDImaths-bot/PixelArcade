import { motion } from 'framer-motion';
import { useReducedMotion } from '../hooks/useReducedMotion';

export function PageTransition({ children }) {
  const reducedMotion = useReducedMotion();

  if (reducedMotion) {
    return <div className="relative z-10">{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="relative z-10"
    >
      {children}
    </motion.div>
  );
}
