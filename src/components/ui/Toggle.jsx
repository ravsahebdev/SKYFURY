import { forwardRef, useId } from 'react';

export const Toggle = forwardRef(({
  checked,
  onChange,
  disabled = false,
  className = '',
  'aria-label': ariaLabel,
  size = 'md',
  ...props
}, ref) => {
  const id = useId();
  
  const sizes = {
    sm: 'w-8 h-5',
    md: 'w-12 h-7',
    lg: 'w-14 h-8',
  };

  const thumbSizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  };

  const thumbTranslate = {
    sm: 'translate-x-4',
    md: 'translate-x-5',
    lg: 'translate-x-6',
  };

  return (
    <label className={`inline-flex items-center cursor-pointer select-none ${className}`}>
      <input
        ref={ref}
        type="checkbox"
        id={id}
        checked={checked}
        onChange={(e) => !disabled && onChange?.(e.target.checked)}
        disabled={disabled}
        className="sr-only"
        aria-label={ariaLabel}
        {...props}
      />
      <div
        className={`
          relative ${sizes[size]} rounded-full transition-all duration-300 ease-out
          ${checked 
            ? 'bg-gradient-to-r from-indigo-500 to-purple-600 shadow-[0_0_15px_rgba(99,102,241,0.5)]' 
            : 'bg-gray-700'
          }
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
          after:content-[''] after:absolute after:top-0.5 after:rounded-full after:bg-white after:shadow-lg
          after:transition-all duration-300 ease-out
          ${checked ? `after:${thumbTranslate[size]}` : 'after:left-0.5'}
          ${thumbSizes[size]}
        `}
      />
    </label>
  );
});

Toggle.displayName = 'Toggle';