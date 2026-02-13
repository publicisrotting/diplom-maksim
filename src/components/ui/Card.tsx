import { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface CardProps {
  children: ReactNode;
  variant?: 'default' | 'gradient' | 'glass' | 'outlined';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  className?: string;
  onClick?: () => void;
  hoverable?: boolean;
}

export function Card({
  children,
  variant = 'default',
  padding = 'md',
  className = '',
  onClick,
  hoverable = false,
}: CardProps) {
  const variants = {
    default: 'bg-[#141824] border border-[#00f0ff]/10',
    gradient: 'bg-gradient-to-br from-[#141824] to-[#1a1f2e] border border-[#00f0ff]/30',
    glass: 'bg-[#141824]/80 backdrop-blur-sm border border-[#00f0ff]/20',
    outlined: 'bg-transparent border border-[#00f0ff]/30',
  };
  
  const paddings = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  };
  
  const hoverClass = hoverable || onClick ? 'hover:border-[#00f0ff]/50 transition-all cursor-pointer' : '';
  
  if (onClick) {
    return (
      <motion.div
        whileTap={{ scale: 0.98 }}
        onClick={onClick}
        className={`rounded-2xl ${variants[variant]} ${paddings[padding]} ${hoverClass} ${className}`}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div
      className={`rounded-2xl ${variants[variant]} ${paddings[padding]} ${hoverClass} ${className}`}
    >
      {children}
    </div>
  );
}
