import { forwardRef } from 'react';

export const StatRow = forwardRef(({
  label,
  value,
  icon,
  className = '',
  variant = 'default',
  animate = false,
  ...props
}, ref) => {
  const variants = {
    default: 'text-white',
    muted: 'text-gray-400',
    highlight: 'text-yellow-300',
    danger: 'text-red-300',
    premium: 'text-indigo-300',
  };

  return (
    <div
      ref={ref}
      className={`flex items-center gap-3 ${variants[variant]} ${className}`}
      {...props}
    >
      {icon && (
        <span className="flex-shrink-0 text-xl" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className="text-sm font-medium uppercase tracking-wider opacity-70">
        {label}
      </span>
      <span className={`font-bold tabular-nums ${animate ? 'transition-all duration-300' : ''}`}>
        {value}
      </span>
    </div>
  );
});

StatRow.displayName = 'StatRow';