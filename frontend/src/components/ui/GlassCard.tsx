import { ReactNode } from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';

interface GlassCardProps extends HTMLMotionProps<'div'> {
  children: ReactNode;
  glowing?: boolean;
  className?: string;
}

export default function GlassCard({
  children,
  glowing = false,
  className = '',
  ...props
}: GlassCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className={`glass-card rounded-xl p-6 ${
        glowing ? 'shadow-ai-glow border-[#03b5d3]/30' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
}
