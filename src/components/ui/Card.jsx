import { forwardRef } from 'react';

export const Card = forwardRef(({
  children,
  className = '',
  variant = 'default',
  padding = 'md',
  hover = false,
  ...rest
}, ref) => {
  const variants = {
    default: 'bg-gradient-to-br from-gray-800/80 to-gray-900/90 border border-gray-700/50 shadow-2xl backdrop-blur-sm',
    elevated: 'bg-gradient-to-br from-gray-800/90 to-gray-900 border border-gray-600/30 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] backdrop-blur-sm',
    outlined: 'bg-gray-900/50 border border-gray-600/50 shadow-lg backdrop-blur-sm',
    glass: 'bg-white/5 backdrop-blur-md border border-white/10 shadow-xl',
    premium: 'bg-gradient-to-br from-indigo-900/40 to-purple-900/40 border border-indigo-500/30 shadow-[0_0_40px_rgba(99,102,241,0.2)] backdrop-blur-md',
    gold: 'bg-gradient-to-br from-yellow-900/30 to-orange-900/30 border border-yellow-500/30 shadow-[0_0_40px_rgba(245,158,11,0.2)] backdrop-blur-md',
  };

  const paddings = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
    xl: 'p-10',
  };

  const hoverStyles = hover 
    ? 'transition-all duration-300 hover:shadow-[0_0_60px_rgba(99,102,241,0.3)] hover:border-indigo-500/50 hover:-translate-y-1' 
    : '';

  return (
    <div
      ref={ref}
      className={`${variants[variant]} ${paddings[padding]} rounded-3xl ${hoverStyles} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
});

Card.displayName = 'Card';