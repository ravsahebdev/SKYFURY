import { useEffect, useCallback, useRef, useState } from "react";
import { ScreenContainer } from "../ui/ScreenContainer.jsx";
import { audioManager } from "../../systems/audioManager.js";
import { CoinPill } from "../ui/CoinPill.jsx";
// 👉 Yahan apni image ka path daalo (public/assets/images/ui/ me rakho).
// Image load na ho to emoji fallback dikhega.
const RESULT_IMAGE =
  "/assets/images/game-over-screen/Skyfury_ WingsofSurvival.png";

// Score ke hisaab se kitne stars (1-3)
const getStars = (score) =>
  score >= 80 ? 3 : score >= 50 ? 2 : score >= 30 ? 1 : 0;

function useCountUp(target, duration = 900, delay = 300) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let raf;
    let start;
    const timer = setTimeout(() => {
      const tick = (now) => {
        if (start === undefined) start = now;
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        setValue(Math.round(target * eased));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, delay);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [target, duration, delay]);
  return value;
}

function Star({ filled, index }) {
  return (
    <span
      className={`go-star text-5xl ${filled ? "go-star-on" : "go-star-off"}`}
      style={{ animationDelay: `${500 + index * 250}ms` }}
      aria-hidden="true"
    >
      ★
    </span>
  );
}

export function GameOverScreen({
  finalScore,
  bestScore,
  runCoins,
  totalCoins,
  onRetry,
  onHome,
}) {
  const isNewBest = finalScore >= bestScore && finalScore > 0;
  const stars = getStars(finalScore);
  const [imgFailed, setImgFailed] = useState(false);

  const mountedAt = useRef(performance.now());

  const scoreShown = useCountUp(finalScore, 800, 300);
  const coinsShown = useCountUp(runCoins, 700, 700);

  useEffect(() => {
    if (isNewBest) audioManager.playButtonClick();
  }, [isNewBest]);

  const handleRetry = useCallback(() => {
    audioManager.playButtonClick();
    onRetry?.();
  }, [onRetry]);

  const handleHome = useCallback(() => {
    audioManager.playButtonClick();
    onHome?.();
  }, [onHome]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.code !== "Space" && e.code !== "Enter") return;
      e.preventDefault();
      // Game me spam kiye hue Space se turant retry na ho jaye
      if (performance.now() - mountedAt.current < 700) return;
      handleRetry();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleRetry]);

  return (
    <ScreenContainer backgroundVariant="menu">
      <style>{`
       @keyframes go-pop { 0%{transform:scale(0) rotate(-12deg);opacity:0} 60%{transform:scale(1.15) rotate(4deg);opacity:1} 100%{transform:scale(1) rotate(0);opacity:1} }
        @keyframes go-drop { 0%{transform:translateY(-40px) scale(.9);opacity:0} 70%{transform:translateY(6px) scale(1.03);opacity:1} 100%{transform:translateY(0) scale(1)} }
        @keyframes go-rise { 0%{transform:translateY(24px);opacity:0} 100%{transform:translateY(0);opacity:1} }
        @keyframes go-float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
        @keyframes go-shine { 0%{transform:translate3d(-100%,0,0)} 35%,100%{transform:translate3d(100%,0,0)} }
        @keyframes go-glow { 0%,100%{opacity:.55} 50%{opacity:1} }
        .go-best-title { background: linear-gradient(180deg,#fff7c2 0%,#fde047 45%,#f59e0b 100%); -webkit-background-clip:text; background-clip:text; color:transparent; filter: drop-shadow(0 3px 0 #92400e); }
        .go-hero { animation: go-pop .6s cubic-bezier(.2,1.3,.4,1) both, go-float 3s ease-in-out .7s infinite; }
        .go-title { animation: go-drop .55s cubic-bezier(.2,1.2,.4,1) .15s both; }
        .go-rise { animation: go-rise .45s ease-out both; }
        .go-star { display:inline-block; opacity:0; animation: go-pop .5s cubic-bezier(.2,1.4,.4,1) forwards; }
        .go-star-on { color:#fde047; text-shadow:0 0 18px rgba(250,204,21,.9), 0 3px 0 #b45309; }
        .go-star-off { color:#374151; text-shadow:0 3px 0 #111827; }
        .go-glow { animation: go-glow 2s ease-in-out infinite; }
        .go-btn { position:relative; overflow:hidden; isolation:isolate; transition: transform .08s, box-shadow .08s; }
        .go-btn:active { transform: translateY(5px); box-shadow: 0 0 0 #000 !important; }
        /* Shine: left se right, smooth, har 3 second me ek baar */
        .go-btn::after { content:''; position:absolute; inset:0; background:linear-gradient(105deg, transparent 38%, rgba(255,255,255,.45) 50%, transparent 62%); transform:translate3d(-100%,0,0); animation: go-shine 3s cubic-bezier(.4,0,.2,1) infinite; will-change: transform; pointer-events:none; }
      `}</style>

      <CoinPill coins={totalCoins} />
      <div className="w-full max-w-md mx-auto h-screen  pt-[10vh] text-center select-none">
        {/* HERO */}
        {isNewBest ? (
          <div className="mb-1">
            <div className="go-hero text-7xl leading-none">👑</div>
            <h1 className="go-title go-best-title mt-2 text-5xl font-black uppercase tracking-wider">
              New Best
            </h1>
            <p className="mt-1 text-xs font-bold uppercase tracking-[0.35em] text-yellow-200/80">
              ★ New Record ★
            </p>
          </div>
        ) : (
          <>
            <div className="mb-2 -mt-10">
              {!imgFailed ? (
                <img
                  src={RESULT_IMAGE}
                  alt="Game logo"
                  onError={() => setImgFailed(true)}
                  className="go-hero mx-auto w-55 h-40 object-contain"
                  draggable="false"
                />
              ) : (
                <div className="go-hero mx-auto w-40 h-40 flex items-center justify-center text-8xl">
                  💥
                </div>
              )}
            </div>
          </>
        )}

        {/* STARS */}
        <div className="mt-3 mb-7 flex items-end justify-center gap-2">
          <Star filled={stars >= 1} index={0} />
          <span className="-mb-2">
            <Star filled={stars >= 2} index={1} />
          </span>
          <Star filled={stars >= 3} index={2} />
        </div>

        {/* SCOREBOARD */}
        <div
          className="go-rise relative mx-auto w-[90%] rounded-3xl border-2 border-white/15 bg-gradient-to-b from-slate-800/90 to-slate-950/95 px-5 py-5 shadow-[0_10px_0_rgba(0,0,0,0.45),0_20px_40px_rgba(0,0,0,0.4)]"
          style={{ animationDelay: "250ms" }}
        >
          <div className="absolute -top-11 left-1/2 -translate-x-1/2">
            <img
              src="/assets/images/game-over-screen/Glossy_Gold_Game_Over_Badge.png"
              style={{ height: "80px", minWidth: "220px" }}
              alt="gameOverBadge"
            />
          </div>

          <p className="text-xs font-bold uppercase tracking-[0.25em] text-slate-400">
            Score
          </p>
          <p
            className="text-7xl font-black tabular-nums leading-none text-yellow-300"
            style={{
              textShadow: "0 4px 0 #92400e, 0 0 24px rgba(250,204,21,.45)",
            }}
          >
            {scoreShown}
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3 text-left">
            <div className="rounded-2xl bg-black/30 px-3 py-2">
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                👑 Best
              </p>
              <p className="text-2xl font-black tabular-nums text-white">
                {bestScore}
              </p>
            </div>
            <div className="rounded-2xl bg-black/30 px-3 py-2">
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                🪙 Coins
              </p>
              <p className="text-2xl font-black tabular-nums text-amber-300">
                +{coinsShown}
              </p>
            </div>
          </div>
        </div>

        {/* BUTTONS */}
        <div
          className="go-rise  mx-auto mt-6 w-[90%] space-y-4"
          style={{ animationDelay: "450ms" }}
        >
          <button
            type="button"
            onClick={handleRetry}
            className="go-btn w-full rounded-2xl border-2 border-green-200/40 bg-gradient-to-b from-green-400 to-green-600 py-3 text-xl font-black uppercase tracking-widest text-white shadow-[0_6px_0_#14532d,0_14px_24px_rgba(0,0,0,0.4)]"
            style={{ textShadow: "0 2px 0 rgba(0,0,0,.35)" }}
          >
            ↻ Retry
          </button>

          <button
            type="button"
            onClick={handleHome}
            className="go-btn w-full rounded-2xl border-2 border-sky-200/30 bg-gradient-to-b from-sky-500 to-blue-700 py-3 text-lg font-black uppercase tracking-widest text-white shadow-[0_5px_0_#1e3a8a,0_12px_20px_rgba(0,0,0,0.4)]"
            style={{ textShadow: "0 2px 0 rgba(0,0,0,.35)" }}
          >
            🏠 Home
          </button>
        </div>

        <p className="mt-6 text-[11px] text-slate-500">
          Press Space to retry • Progress saved automatically
        </p>
      </div>
    </ScreenContainer>
  );
}
