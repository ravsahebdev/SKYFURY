import { forwardRef } from 'react';

// Aero-Forge switch: on = emerald, off = grey. API pehle jaisi hi hai:
// <Toggle checked={bool} onChange={(enabled) => ...} aria-label="..." />
export const Toggle = forwardRef(({
  checked,
  onChange,
  disabled = false,
  className = '',
  'aria-label': ariaLabel,
  ...props
}, ref) => {
  return (
    <button
      ref={ref}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={() => !disabled && onChange?.(!checked)}
      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors duration-100 ${
        checked ? 'bg-emerald-core' : 'bg-dark-surface-bright'
      } ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'} ${className}`}
      {...props}
    >
      <span
        className={`h-5 w-5 rounded-full bg-white shadow-md transition-transform duration-100 ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  );
});

Toggle.displayName = 'Toggle';
