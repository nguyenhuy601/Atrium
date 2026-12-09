import { AnimatePresence, motion } from 'motion/react';
import { useLocation } from 'react-router-dom';
import { motionTransitionBase } from './transitions.js';

/**
 * Fade nhẹ khi đổi route — chỉ opacity (không CSS keyframes, không slide Y).
 * Tránh chớp: CSS `animate-fade-in-fast` + Motion cùng lúc; mode wait + y shift.
 * `presenceKey` overrides pathname when two URLs are the same screen (e.g. HITL tabs).
 */
export default function PageMotion({ children, className = '', presenceKey }) {
  const { pathname } = useLocation();
  const motionKey = presenceKey || pathname;
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={motionKey}
        className={`vh-motion-respect ${className}`.trim()}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={motionTransitionBase}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
