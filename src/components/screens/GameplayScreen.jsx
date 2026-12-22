import { useRef, useEffect, useState, useCallback } from "react";
import { GameEngine } from "../../engine/gameEngine.js";
import { createEnvironment } from "../../systems/environment.js";
import { persistence } from "../../store/persistence.js";
import { PauseMenu } from "./PauseMenu.jsx";

export function GameplayScreen({
  selectedBird,
  selectedWorld,
  totalCoins: _totalCoins,
  bestScore,
  onGameOver,
  soundEnabled,
  musicEnabled,
  onRestart,
  onHome,
}) {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const [score, setScore] = useState(0);
  const [runCoins, setRunCoins] = useState(0);
  const [lives, setLives] = useState(1);
  const [maxLives, setMaxLives] = useState(1);
  const [gameState, setGameState] = useState("playing");
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    if (!canvasRef.current) return;

    const engine = new GameEngine(canvasRef.current);
    engineRef.current = engine;

    const env = createEnvironment(selectedWorld);
    engine.setEnvironment(env);
    engine.setSelectedBird(selectedBird);
    engine.setSelectedWorld(selectedWorld);
    engine.setBestScore(bestScore);

    engine.onStateChange((state) => {
      setGameState(state);
    });

    engine.onCountdown((n) => {
      setCountdown(n);
    });

    engine.onScoreChange((newScore) => {
      setScore(newScore);
    });

    engine.onCoinCollect((coins) => {
      setRunCoins(coins);
    });

    engine.onLifeChange((newLives) => {
      setLives(newLives);
      setMaxLives(engine.getMaxLives());
    });

    engine.onGameOver((finalScore, best, collectedCoins) => {
      const currentTotal = persistence.getTotalCoins();
      persistence.setBestScore(finalScore);
      onGameOver?.(finalScore, best, collectedCoins, currentTotal);
    });

    engine.init();
    engine.start();

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, [selectedBird, selectedWorld, bestScore, onGameOver]);

  // Pause: engine wahi rehta hai (destroy nahi), sirf freeze. PauseMenu upar overlay me dikhta hai.
  const handlePause = useCallback(() => {
    if (engineRef.current && gameState === "playing") {
      engineRef.current.pause();
    }
  }, [gameState]);

  const handleResume = useCallback(() => {
    engineRef.current?.resumeWithCountdown();
  }, []);

  const best = Math.max(bestScore || 0, score);

  return (
    <div className="relative w-full h-dvh touch-none select-none">
      <style>{`
        @keyframes gp-pop { 0%{transform:scale(1)} 40%{transform:scale(1.25)} 100%{transform:scale(1)} }
        @keyframes gp-coin { 0%{transform:scale(1)} 40%{transform:scale(1.18)} 100%{transform:scale(1)} }
        @keyframes gp-heart { 0%,100%{transform:scale(1)} 50%{transform:scale(1.15)} }
        .gp-score-pop { animation: gp-pop .25s ease-out; }
        .gp-coin-pop { animation: gp-coin .25s ease-out; }
        .gp-heart-on { animation: gp-heart 1.6s ease-in-out infinite; }
        .gp-pause:active { transform: scale(.92); }
        .gp-score { -webkit-text-stroke: 3px rgba(15,23,42,.85); paint-order: stroke fill; text-shadow: 0 4px 0 rgba(15,23,42,.55), 0 8px 18px rgba(0,0,0,.35); }
      `}</style>
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        style={{ zIndex: 1 }}
        aria-label="SKYFURY Game Canvas"
        role="application"
      />
      
      <div className="absolute inset-0 pointer-events-none flex flex-col">
        {/* TOP BAR */}
        <div
          className="flex items-start justify-between px-3"
          style={{ paddingTop: "max(1rem, env(safe-area-inset-top))" }}
        >
          {/* Coins (is run me kamaye) */}
          <div className="rounded-full bg-linear-to-b from-yellow-200 via-amber-400 to-amber-700 p-[1.5px] shadow-[0_4px_14px_rgba(0,0,0,0.45)]">
            <div className="flex items-center gap-2 rounded-full bg-linear-to-b from-slate-800/95 to-slate-950/95 py-1.5 pl-2.5 pr-4">
              <span className="text-lg leading-none drop-shadow-[0_0_6px_rgba(251,191,36,0.7)]">
                🪙
              </span>
              <span
                key={runCoins}
                className="gp-coin-pop bg-linear-to-b from-yellow-100 to-amber-400 bg-clip-text text-base font-extrabold tabular-nums text-transparent"
              >
                {runCoins}
              </span>
            </div>
          </div>

          {/* Lives + Pause */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 rounded-full border border-white/20 bg-slate-900/75 px-3 py-1.5 shadow-[0_4px_14px_rgba(0,0,0,0.4)]">
              {Array.from({ length: maxLives }, (_, i) => (
                <span
                  key={i}
                  className={`text-xl leading-none transition-all duration-300 ${
                    i < lives
                      ? "gp-heart-on text-red-400 drop-shadow-[0_0_8px_rgba(239,68,68,0.7)]"
                      : "scale-90 text-slate-600"
                  }`}
                  aria-hidden="true"
                >
                  ♥
                </span>
              ))}
            </div>

            <button
              type="button"
              onClick={handlePause}
              aria-label="Pause"
              className="gp-pause pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-slate-900/75 shadow-[0_3px_0_rgba(2,6,23,0.6),0_4px_14px_rgba(0,0,0,0.4)] transition-transform"
            >
              <svg
                className="h-4 w-4 text-white"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <rect x="5" y="4" width="5" height="16" rx="1.5" />
                <rect x="14" y="4" width="5" height="16" rx="1.5" />
              </svg>
            </button>
          </div>
        </div>

        {/* BIG SCORE (center) */}
        <div className="mt-3 flex flex-col items-center">
          <span
            key={score}
            className="gp-score gp-score-pop text-7xl font-black tabular-nums leading-none text-white"
          >
            {score}
          </span>
          <span className="mt-2 rounded-full border border-white/15 bg-slate-900/60 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.25em] text-amber-300">
            👑 Best {best}
          </span>
        </div>

        <div className="flex-1" />
      </div>

      {/* RESUME COUNTDOWN 3-2-1 */}
      {gameState === "countdown" && (
        <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
          <span
            key={countdown}
            className="gp-score gp-score-pop text-9xl font-black tabular-nums leading-none text-white"
          >
            {countdown}
          </span>
        </div>
      )}

      {/* PAUSE MENU (same component, game ke upar) */}
      {gameState === "paused" && (
        <div className="absolute inset-0 z-20">
          <PauseMenu
            score={score}
            runCoins={runCoins}
            lives={lives}
            maxLives={maxLives}
            soundEnabled={soundEnabled}
            musicEnabled={musicEnabled}
            onResume={handleResume}
            onRestart={onRestart}
            onHome={onHome}
          />
        </div>
      )}
    </div>
  );
}
