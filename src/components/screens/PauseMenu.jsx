import { useCallback, useEffect } from 'react';
import { ScreenContainer } from '../ui/ScreenContainer.jsx';
import { Button } from '../ui/Button.jsx';
import { Card } from '../ui/Card.jsx';
import { Toggle } from '../ui/Toggle.jsx';
import { StatRow } from '../ui/StatRow.jsx';
import { audioManager } from '../../systems/audioManager.js';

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

  return (
    <ScreenContainer backgroundVariant="menu" showBackground={false}>
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 flex items-center justify-center px-4">
        <Card variant="elevated" padding="xl" className="w-full max-w-md animate-slide-up">
          <div className="text-center mb-8">
            <div className="inline-block p-3 bg-gradient-to-br from-yellow-400/20 to-orange-500/20 rounded-xl border border-yellow-400/30 mb-4">
              <svg className="w-8 h-8 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-white">PAUSED</h2>
            <p className="text-gray-400 mt-1">Game is paused</p>
          </div>

          <Card variant="glass" padding="md" className="mb-6 flex items-center justify-between">
            <StatRow label="Score" value={score} variant="highlight" />
            <StatRow label="Coins" value={runCoins} icon="💰" variant="highlight" />
          </Card>

          <Card variant="glass" padding="md" className="mb-6 flex items-center justify-center gap-4">
            {Array.from({ length: maxLives }, (_, i) => (
              <span
                key={i}
                className={`text-2xl transition-all duration-300 ${
                  i < lives ? 'text-red-400 drop-shadow-[0_0_8px_rgba(239,68,68,0.6)]' : 'text-gray-600'
                }`}
                aria-hidden="true"
              >
                ♥
              </span>
            ))}
          </Card>

          <div className="space-y-3 mb-6">
            <Button
              onClick={handleResume}
              size="lg"
              className="w-full"
            >
              <span className="text-xl">▶</span>
              <span>RESUME</span>
            </Button>

            <Button
              onClick={handleRestart}
              variant="secondary"
              size="lg"
              className="w-full"
            >
              <span className="text-xl">↻</span>
              <span>RESTART</span>
            </Button>

            <Button
              onClick={handleHome}
              variant="ghost"
              size="lg"
              className="w-full"
            >
              <span className="text-xl">🏠</span>
              <span>HOME</span>
            </Button>
          </div>

          <Card variant="outlined" padding="md" className="space-y-4">
            <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">AUDIO</h3>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Sound Effects</span>
              <Toggle
                checked={soundEnabled}
                onChange={handleSoundToggle}
                aria-label="Toggle sound effects"
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Music</span>
              <Toggle
                checked={musicEnabled}
                onChange={handleMusicToggle}
                aria-label="Toggle background music"
              />
            </div>
          </Card>
        </Card>
      </div>
    </ScreenContainer>
  );
}