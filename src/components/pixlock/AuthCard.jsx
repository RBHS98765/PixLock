import { motion } from 'framer-motion';

export default function AuthCard({ children, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className={`bg-card rounded-3xl shadow-xl shadow-black/8 border border-border p-8 ${className}`}
    >
      {children}
    </motion.div>
  );
}