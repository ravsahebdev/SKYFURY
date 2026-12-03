import { forwardRef } from 'react';
import { Button } from './Button.jsx';

export const IconButton = forwardRef(({
  children,
  className = '',
  variant = 'icon',
  size = 'icon',
  'aria-label': ariaLabel,
  onClick,
  disabled = false,
  ...props
}, ref) => {
  return (
    <Button
      ref={ref}
      variant={variant}
      size={size}
      disabled={disabled}
      onClick={onClick}
      aria-label={ariaLabel}
      className={`flex items-center justify-center ${className}`}
      {...props}
    >
      {children}
    </Button>
  );
});

IconButton.displayName = 'IconButton';