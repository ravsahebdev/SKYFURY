import { forwardRef, useEffect } from 'react';
import { assetRegistry } from '../../utils/assetRegistry.js';

export const ScreenContainer = forwardRef(({
  children,
  className = '',
  backgroundVariant = 'default',
  showBackground = true,
  ...props
}, ref) => {
  const backgrounds = {
    default: 'bg-gradient-to-b from-slate-900 via-slate-950 to-black',
    morning: 'bg-gradient-to-b from-sky-400 via-cyan-300 to-sky-500',
    midnight: 'bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-950',
    evening: 'bg-gradient-to-b from-orange-400 via-red-400 to-purple-600',
    menu: 'bg-gradient-to-b from-slate-900 via-purple-950/50 to-slate-950',
    home: '',
  };

  useEffect(() => {
    if (backgroundVariant === 'home') {
      const img = assetRegistry.getImage('world_morning_bg') || assetRegistry.getImage('ui_homeScreenBg');
      const bgUrl = img?.src || '/assets/images/worlds/morning/sky_morning.png';
      document.body.style.backgroundImage = `url(${bgUrl})`;
      document.body.style.backgroundSize = 'cover';
      document.body.style.backgroundPosition = 'center';
      document.body.style.backgroundRepeat = 'no-repeat';
    } else {
      document.body.style.backgroundImage = '';
    }
    return () => {
      document.body.style.backgroundImage = '';
    };
  }, [backgroundVariant]);

  return (
    <div
      ref={ref}
      className={`
        min-h-screen w-full flex flex-col
        ${showBackground ? backgrounds[backgroundVariant] : ''}
        ${className}
      `}
      {...props}
    >
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-8 safe-area-inset">
        {children}
      </div>
    </div>
  );
});

ScreenContainer.displayName = 'ScreenContainer';