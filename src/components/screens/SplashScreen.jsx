import { useEffect, useState } from 'react';
import { assetRegistry } from '../../utils/assetRegistry.js';
import { ScreenContainer } from '../ui/ScreenContainer.jsx';

export function SplashScreen({ onComplete }) {
  const [progress, setProgress] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let mounted = true;
    
    const loadAssets = async () => {
      assetRegistry.setProgressCallback((p) => {
        if (mounted) setProgress(p);
      });
      
      await assetRegistry.preloadAll();
      
      if (mounted) {
        setLoaded(true);
        setTimeout(() => onComplete?.(), 500);
      }
    };

    loadAssets();

    return () => {
      mounted = false;
    };
  }, [onComplete]);

  return (
    <ScreenContainer backgroundVariant="menu">
      <div className="w-full max-w-md text-center animate-fade-in">
        <div className="mb-10">
          <div className="relative inline-block mb-4">
            <div className="absolute -inset-2 bg-gradient-to-r from-amber-400 via-indigo-500 to-purple-600 rounded-3xl blur-lg opacity-70 animate-pulse" />
            <img
              src="/icons/skyfury-icon-192.png"
              alt="SKYFURY Icon"
              className="relative w-24 h-24 mx-auto rounded-3xl border-2 border-white/30 shadow-2xl object-cover"
            />
          </div>
          <h1 className="mt-4 text-5xl font-black bg-gradient-to-r from-amber-300 via-white to-cyan-300 bg-clip-text text-transparent tracking-wider drop-shadow-[0_4px_12px_rgba(0,0,0,0.6)]">
            SKYFURY
          </h1>
          <p className="mt-2 text-xs font-bold text-amber-200 uppercase tracking-widest drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)]">
            FLY HIGH. SURVIVE LONGER.
          </p>
        </div>

        <div className="space-y-4">
          <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-400 to-purple-500 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progress * 100}%` }}
            />
          </div>
          <p className="text-gray-500 text-sm">
            {loaded ? 'Ready to fly!' : `Loading assets... ${Math.round(progress * 100)}%`}
          </p>
        </div>

        <div className="mt-12 flex items-center justify-center gap-4 text-gray-600 text-xs">
          <span>v1.0.0</span>
          <span>PWA Ready</span>
        </div>
      </div>
    </ScreenContainer>
  );
}