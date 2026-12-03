import { forwardRef, useState } from 'react';

export const Button = forwardRef(({
  children,
  className = '',
  variant = 'primary',
  size = 'md',
  disabled = false,
  onClick,
  'aria-label': ariaLabel,
  type = 'button',
  fullWidth = false,
  hover: _hover = false,
  ...props
}, ref) => {
  const [pressed, setPressed] = useState(false);

  const baseStyles = `
    inline-flex items-center justify-center font-semibold rounded-2xl
    transition-all duration-150 ease-out
    focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-950
    touch-none select-none relative overflow-hidden
    ${disabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''}
    ${fullWidth ? 'w-full' : ''}
  `;

  const variants = {
    primary: `
      bg-gradient-to-br from-indigo-500 to-purple-600 text-white
      shadow-[0_8px_24px_rgba(99,102,241,0.4)] 
      hover:from-indigo-400 hover:to-purple-500 hover:shadow-[0_12px_32px_rgba(99,102,241,0.5)]
      focus-visible:ring-indigo-400
      active:from-indigo-600 active:to-purple-700 active:scale-[0.98]
    `,
    secondary: `
      bg-gradient-to-br from-gray-700 to-gray-800 text-white
      border border-gray-600/50
      shadow-lg hover:from-gray-600 hover:to-gray-700 hover:border-gray-500/50
      focus-visible:ring-gray-500
      active:from-gray-800 active:to-gray-900 active:scale-[0.98]
    `,
    ghost: `
      bg-transparent text-white
      hover:bg-white/10 hover:border-white/20
      focus-visible:ring-white/30
      active:bg-white/15 active:scale-[0.98]
      border border-transparent
    `,
    danger: `
      bg-gradient-to-br from-red-500 to-red-600 text-white
      shadow-[0_8px_24px_rgba(239,68,68,0.4)]
      hover:from-red-400 hover:to-red-500 hover:shadow-[0_12px_32px_rgba(239,68,68,0.5)]
      focus-visible:ring-red-400
      active:from-red-600 active:to-red-700 active:scale-[0.98]
    `,
    icon: `
      bg-gradient-to-br from-gray-800 to-gray-900 text-white
      shadow-lg hover:from-gray-700 hover:to-gray-800
      focus-visible:ring-gray-500 p-3
      active:scale-[0.95]
    `,
  };

  const sizes = {
    sm: 'px-4 py-2 text-sm gap-1.5 min-h-[40px]',
    md: 'px-6 py-3 text-base gap-2 min-h-[48px]',
    lg: 'px-8 py-4 text-lg gap-2.5 min-h-[56px]',
    xl: 'px-10 py-5 text-xl gap-3 min-h-[64px]',
    icon: 'p-3 min-w-[48px] min-h-[48px]',
    'icon-lg': 'p-4 min-w-[56px] min-h-[56px]',
  };

  const handleMouseDown = () => !disabled && setPressed(true);
  const handleMouseUp = () => setPressed(false);
  const handleMouseLeave = () => setPressed(false);

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      onClick={onClick}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseLeave}
      aria-label={ariaLabel}
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${pressed && !disabled ? 'scale-[0.98]' : ''} ${className}`}
      {...props}
    >
      <span className="relative z-10 flex items-center justify-center">{children}</span>
      <span 
        className="absolute inset-0 bg-white/10 opacity-0 transition-opacity pointer-events-none"
        aria-hidden="true"
      />
    </button>
  );
});

Button.displayName = 'Button';