import { useCallback, useEffect } from 'react';
import { Toggle } from '../ui/Toggle.jsx';
import { Icon } from '../ui/Icon.jsx';
import { audioManager } from '../../systems/audioManager.js';

// Score / Coins / Lives wala chhota box
function Stat({ label, children }) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-[20px] border border-dark-surface-bright/80 bg-dark-surface-container-low p-3">
      <span className="font-grotesk text-label-sm uppercase text-dark-on-surface-variant">
        {label}
      </span>
      {children}
    </div>
  );
}

const SECONDARY_BTN =
  'inline-flex min-h-11 items-center justify-center gap-1 rounded-[20px] border border-white/[0.06] bg-gradient-to-br from-[#242a42] to-[#161b2a] px-3 py-3 font-grotesk text-label-lg uppercase tracking-wider text-dark-on-surface shadow-[-4px_-4px_10px_rgba(255,255,255,0.06),5px_5px_12px_rgba(4,7,18,0.82),inset_1px_1px_1px_rgba(255,255,255,0.1)] transition-all duration-150 active:scale-[0.97] active:shadow-[inset_3px_3px_7px_rgba(4,7,18,0.88),inset_-2px_-2px_6px_rgba(255,255,255,0.06)]';

export function PauseMenu({
  score,
  runCoins,
  lives,
  maxLives,
  soundEnabled,
  musicEnabled,
  onResume,
  onRestart,
  onHome,
}) {
  const handleResume = useCallback(() => {
    audioManager.playButtonClick();
    onResume?.();
  }, [onResume]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === 'Escape' || e.code === 'KeyP' || e.code === 'Space') {
        e.preventDefault();
        handleResume();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleResume]);

  const handleRestart = useCallback(() => {
    audioManager.playButtonClick();
    onRestart?.();
  }, [onRestart]);

  const handleHome = useCallback(() => {
    audioManager.playButtonClick();
    onHome?.();
  }, [onHome]);

  const handleSoundToggle = useCallback((enabled) => {
    audioManager.setSoundEnabled(enabled);
  }, []);

  const handleMusicToggle = useCallback((enabled) => {
    audioManager.setMusicEnabled(enabled);
  }, []);

  const heartCount = Math.max(maxLives || 1, 1);

  return (
    <div className="sf-scroll relative h-dvh w-full bg-gradient-to-b from-dark-surface via-dark-surface-container-low to-dark-surface-container-lowest">
      <div className="flex min-h-full w-full select-none items-center justify-center px-4 py-6">
        <main className="sf-rise specular-card flex w-full max-w-md flex-col gap-[clamp(16px,3.2dvh,24px)] rounded-[28px] border border-dark-surface-bright bg-dark-surface-container/90 p-5 backdrop-blur-xl">
          {/* HEADER */}
          <header className="flex flex-col items-center gap-2 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-[20px] border border-gold-core/40 bg-dark-surface-container-high shadow-lg">
              <Icon name="pause" fill className="h-7 w-7 text-gold-core" />
            </div>
            <div className="flex flex-col gap-1">
              <h1 className="font-grotesk text-headline-lg-mobile uppercase tracking-wide text-dark-on-surface">
                PAUSED
              </h1>
              <p className="font-ubuntu text-body-sm text-dark-on-surface-variant">
                Game is paused
              </p>
            </div>
          </header>

          {/* RUN STATS */}
          <section aria-label="Current run stats" className="grid grid-cols-3 gap-2">
            <Stat label="SCORE">
              <span className="font-spacemono text-title-lg tabular-nums text-dark-primary">
                {score}
              </span>
            </Stat>

            <Stat label="COINS">
              <div className="flex items-center gap-1">
                <img
                  src="/assets/images/coins/coin.png"
                  alt=""
                  draggable="false"
                  className="h-4 w-4 object-contain"
                />
                <span className="font-spacemono text-title-lg tabular-nums text-dark-primary">
                  {runCoins}
                </span>
              </div>
            </Stat>

            <Stat label="LIVES">
              <div className="flex items-center gap-0.5" aria-label={`${lives} lives remaining`}>
                {Array.from({ length: heartCount }, (_, i) => (
                  <Icon
                    key={i}
                    name="favorite"
                    fill
                    className={`h-[22px] w-[22px] ${
                      i < lives ? 'text-crimson-core' : 'text-dark-outline-variant'
                    }`}
                  />
                ))}
              </div>
            </Stat>
          </section>

          {/* ACTIONS */}
          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={handleResume}
              className="sf-shine relative inline-flex min-h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-[20px] border-b-4 border-light-primary bg-gradient-to-b from-gold-core to-dark-primary-container px-5 py-3 font-grotesk text-label-lg uppercase tracking-wider text-dark-on-primary-container shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_4px_10px_rgba(255,184,0,0.12)] transition-transform duration-100 hover:brightness-105 active:translate-y-0.5"
            >
              <Icon name="play_arrow" fill className="relative z-10 h-6 w-6" />
              <span className="relative z-10">RESUME</span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={handleRestart} className={SECONDARY_BTN}>
                <Icon name="refresh" className="h-5 w-5 text-dark-secondary" />
                RESTART
              </button>
              <button type="button" onClick={handleHome} className={SECONDARY_BTN}>
                <Icon name="home" className="h-5 w-5 text-dark-secondary" />
                HOME
              </button>
            </div>
          </div>

          {/* AUDIO */}
          <section
            aria-label="Audio settings"
            className="flex flex-col gap-4 rounded-[20px] border border-dark-surface-bright/80 bg-dark-surface-container-low p-4"
          >
            <h2 className="font-grotesk text-label-sm uppercase tracking-widest text-dark-on-surface-variant">
              AUDIO
            </h2>

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Icon name="volume_up" className="h-5 w-5 text-dark-secondary" />
                <span className="font-ubuntu text-body-md text-dark-on-surface">Sound Effects</span>
              </div>
              <Toggle
                checked={soundEnabled}
                onChange={handleSoundToggle}
                aria-label="Toggle sound effects"
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Icon name="music_note" className="h-5 w-5 text-dark-secondary" />
                <span className="font-ubuntu text-body-md text-dark-on-surface">Music</span>
              </div>
              <Toggle
                checked={musicEnabled}
                onChange={handleMusicToggle}
                aria-label="Toggle background music"
              />
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
