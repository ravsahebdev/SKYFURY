import { useCallback, useMemo } from "react";
import { ScreenContainer } from "../ui/ScreenContainer.jsx";
import { persistence } from "../../store/persistence.js";
import { GAME_CONFIG } from "../../config/gameConfig.js";
import { audioManager } from "../../systems/audioManager.js";
import { CoinPill } from "../ui/CoinPill.jsx";

// Har bird ka apna rang (border / tag)
const TIERS = {
  classic: {
    tag: "Classic",
    tagClass: "bg-slate-500/30 text-slate-200 border-slate-300/30",
    ring: "from-slate-300 to-slate-500",
  },
  premium: {
    tag: "Premium",
    tagClass: "bg-cyan-400/20 text-cyan-200 border-cyan-300/40",
    ring: "from-cyan-300 to-indigo-500",
  },
  legendary: {
    tag: "Legendary",
    tagClass: "bg-amber-400/20 text-amber-200 border-amber-300/50",
    ring: "from-yellow-200 via-amber-400 to-orange-600",
  },
};

export function BirdSelect({ selectedBird, onSelect, onBack, totalCoins }) {
  const birds = useMemo(
    () =>
      Object.entries(GAME_CONFIG.birds).map(([id, config]) => ({
        id,
        ...config,
        unlocked: persistence.isBirdUnlocked(id),
      })),
    [],
  );

  const handleSelect = useCallback(
    (birdId) => {
      const bird = birds.find((b) => b.id === birdId);
      if (bird?.unlocked) {
        audioManager.playButtonClick();
        onSelect?.(birdId);
      } else if (bird) {
        const result = persistence.spendCoins(bird.price);
        if (result.success) {
          persistence.unlockBird(birdId);
          audioManager.playButtonClick();
          onSelect?.(birdId);
        } else {
          audioManager.playButtonClick();
        }
      }
    },
    [birds, onSelect],
  );

  const handleBack = useCallback(() => {
    audioManager.playButtonClick();
    onBack?.();
  }, [onBack]);

  return (
    <ScreenContainer backgroundVariant="menu" className="relative">
      <style>{`
        @keyframes bs-rise { 0%{transform:translateY(20px);opacity:0} 100%{transform:translateY(0);opacity:1} }
        @keyframes bs-float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-5px)} }
        @keyframes bs-pulse { 0%,100%{box-shadow:0 5px 0 rgba(2,6,23,.7),0 0 18px rgba(251,191,36,.35)} 50%{box-shadow:0 5px 0 rgba(2,6,23,.7),0 0 32px rgba(251,191,36,.8)} }
        .bs-rise { animation: bs-rise .45s ease-out both; }
        .bs-float { animation: bs-float 2.8s ease-in-out infinite; }
        .bs-sel { animation: bs-pulse 2.2s ease-in-out infinite; }
        .bs-card { transition: transform .08s, box-shadow .08s; }
        .bs-card:not(:disabled):active { transform: translateY(4px); box-shadow: 0 1px 0 rgba(2,6,23,.7); }
        .bs-title { background: linear-gradient(180deg,#fff 0%,#fff3b0 45%,#fbbf24 100%); -webkit-background-clip:text; background-clip:text; color:transparent; filter: drop-shadow(0 3px 0 #b45309) drop-shadow(0 6px 10px rgba(0,0,0,.4)); }
      `}</style>

      {/* TOP BAR */}
      <button
        type="button"
        aria-label="Back"
        onClick={handleBack}
        className="bs-card absolute left-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-slate-900/60 text-white shadow-[0_3px_0_rgba(2,6,23,0.6)] backdrop-blur-md"
      >
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <CoinPill coins={totalCoins} />

      <div className="mx-auto w-[92%] max-w-md select-none pt-10">
        {/* TITLE */}
        <div className="bs-rise mb-6 text-center">
          <h1 className="bs-title text-4xl font-black uppercase tracking-wider">
            Select Bird
          </h1>
          <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.3em] text-slate-400">
            Choose your fighter
          </p>
        </div>

        {/* BIRD CARDS */}
        <div className="space-y-4">
          {birds.map((bird, i) => {
            const isSelected = selectedBird === bird.id;
            const canAfford = totalCoins >= bird.price;
            const locked = !bird.unlocked;
            const cannotBuy = locked && !canAfford;
            const tier = TIERS[bird.id] || TIERS.classic;

            return (
              <button
                key={bird.id}
                type="button"
                disabled={cannotBuy}
                onClick={() => handleSelect(bird.id)}
                style={{ animationDelay: `${100 + i * 90}ms` }}
                className={`bs-card bs-rise relative flex w-full items-center gap-3 rounded-3xl border-2 p-3 text-left backdrop-blur-md ${
                  isSelected
                    ? "bs-sel border-amber-300/80 bg-gradient-to-b from-slate-700/95 to-slate-900"
                    : "border-white/15 bg-gradient-to-b from-slate-800/90 to-slate-950/95 shadow-[0_5px_0_rgba(2,6,23,0.7),0_12px_20px_rgba(0,0,0,0.3)]"
                } ${cannotBuy ? "opacity-60" : ""}`}
              >
                {/* Sprite frame */}
                <div className={`shrink-0 rounded-2xl bg-gradient-to-br p-[2px] ${tier.ring}`}>
                  <div className="relative flex h-20 w-20 items-center justify-center rounded-[14px] bg-slate-900">
                    <img
                      src={`/assets/images/birds/${bird.id}/bird_${bird.id}_1.png`}
                      alt={`${bird.name} bird`}
                      draggable="false"
                      className={`h-16 w-16 object-contain ${
                        locked ? "brightness-50 grayscale" : isSelected ? "bs-float" : ""
                      }`}
                    />
                    {locked && (
                      <span className="absolute inset-0 flex items-center justify-center text-2xl">🔒</span>
                    )}
                  </div>
                </div>

                {/* Info */}
                <div className="min-w-0 flex-1">
                  <span
                    className={`inline-block rounded-full border px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-widest ${tier.tagClass}`}
                  >
                    {tier.tag}
                  </span>
                  <h3 className="mt-1 truncate text-lg font-black text-white">{bird.name}</h3>
                  <p className="text-sm font-bold tracking-widest text-red-400">
                    {"♥".repeat(bird.lives || 1)}
                    <span className="ml-2 text-[11px] font-semibold tracking-normal text-slate-400">
                      {bird.lives} {bird.lives === 1 ? "Life" : "Lives"}
                    </span>
                  </p>
                </div>

                {/* Status */}
                <div className="shrink-0">
                  {isSelected ? (
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-b from-yellow-300 to-amber-500 text-lg font-black text-amber-950 shadow-[0_3px_0_#92400e]">
                      ✓
                    </div>
                  ) : locked ? (
                    <div
                      className={`flex items-center gap-1 rounded-full border px-3 py-1.5 text-sm font-extrabold ${
                        canAfford
                          ? "border-amber-300/60 bg-amber-400/15 text-amber-300"
                          : "border-red-400/40 bg-red-500/10 text-red-300"
                      }`}
                    >
                      <span>🪙</span>
                      <span className="tabular-nums">{bird.price}</span>
                    </div>
                  ) : (
                    <span className="rounded-full border border-emerald-300/40 bg-emerald-400/15 px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-emerald-300">
                      Select
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <p className="mt-6 text-center text-[11px] font-medium text-slate-500">
          Sab birds ki speed, gravity aur flap same hai. Sirf lives alag hain.
        </p>
      </div>
    </ScreenContainer>
  );
}