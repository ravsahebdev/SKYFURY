import { forwardRef } from 'react';

export const Badge = forwardRef(({
  children,
  className = '',
  variant = 'default',
  size = 'md',
  dot = false,
  dotColor = 'green',
  icon,
  ...props
}, ref) => {
  const variants = {
    default: 'bg-gradient-to-r from-indigo-500/20 to-purple-600/20 text-indigo-300 border border-indigo-500/30',
    success: 'bg-gradient-to-r from-green-500/20 to-emerald-600/20 text-green-300 border border-green-500/30',
    warning: 'bg-gradient-to-r from-yellow-500/20 to-orange-600/20 text-yellow-300 border border-yellow-500/30',
    danger: 'bg-gradient-to-r from-red-500/20 to-red-600/20 text-red-300 border border-red-500/30',
    coin: 'bg-gradient-to-r from-yellow-400/30 to-orange-500/30 text-yellow-300 border border-yellow-400/40',
    unlocked: 'bg-gradient-to-r from-green-500/20 to-emerald-600/20 text-green-300 border border-green-500/30',
    locked: 'bg-gradient-to-r from-gray-600/20 to-gray-700/20 text-gray-400 border border-gray-500/30',
    premium: 'bg-gradient-to-r from-indigo-500/20 to-purple-600/20 text-indigo-300 border border-indigo-500/30',
    legendary: 'bg-gradient-to-r from-yellow-400/30 to-red-500/30 text-yellow-200 border border-yellow-400/40',
  };

  const sizes = {
    sm: 'px-2 py-0.5 text-xs gap-1',
    md: 'px-3 py-1 text-sm gap-1.5',
    lg: 'px-4 py-1.5 text-base gap-2',
  };

  const dotColors = {
    green: 'bg-green-400',
    yellow: 'bg-yellow-400',
    red: 'bg-red-400',
    blue: 'bg-blue-400',
    gray: 'bg-gray-400',
  };

  return (
    <span
      ref={ref}
      className={`${variants[variant]} ${sizes[size]} inline-flex items-center font-medium rounded-full ${className}`}
      {...props}
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      {dot && <span className={`${dotColors[dotColor]} rounded-full w-1.5 h-1.5 animate-pulse`} />}
      {children}
    </span>
  );
});

Badge.displayName = 'Badge';