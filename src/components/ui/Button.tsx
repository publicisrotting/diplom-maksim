import { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface ButtonProps {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  disabled?: boolean;
  loading?: boolean;
  icon?: ReactNode;
  onClick?: () => void;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  disabled = false,
  loading = false,
  icon,
  onClick,
  className = '',
  type = 'button',
}: ButtonProps) {
  const baseStyles = 'inline-flex items-center justify-center gap-2 rounded-2xl transition-all duration-300 font-medium';
  
  const variants = {
    primary: 'bg-gradient-to-r from-[#00f0ff] to-[#0080ff] text-[#0a0e1a] shadow-lg shadow-[#00f0ff]/30 hover:shadow-[#00f0ff]/50 hover:scale-[1.02]',
    secondary: 'bg-[#141824] text-[#00f0ff] border border-[#00f0ff]/30 hover:bg-[#1a1f2e] hover:border-[#00f0ff]',
    outline: 'bg-transparent text-[#00f0ff] border border-[#00f0ff]/30 hover:bg-[#00f0ff]/10',
    ghost: 'bg-transparent text-gray-300 hover:bg-[#141824]',
    danger: 'bg-red-500/20 text-red-400 border border-red-400/30 hover:bg-red-500/30',
  };
  
  const sizes = {
    sm: 'px-4 py-2.5 text-sm font-semibold',
    md: 'px-6 py-3',
    lg: 'px-8 py-4 text-lg',
  };
  
  const widthClass = fullWidth ? 'w-full' : '';
  const disabledClass = disabled || loading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer';
  
  return (
    <motion.button
      type={type}
      whileTap={{ scale: disabled || loading ? 1 : 0.98 }}
      onClick={disabled || loading ? undefined : onClick}
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${widthClass} ${disabledClass} ${className}`}
      disabled={disabled || loading}
    >
      {loading && (
        <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      )}
      {!loading && icon && <span>{icon}</span>}
      {children}
    </motion.button>
  );
}
