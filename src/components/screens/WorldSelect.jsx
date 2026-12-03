import { useCallback, useMemo } from "react";
import { ScreenContainer } from "../ui/ScreenContainer.jsx";
import { persistence } from "../../store/persistence.js";
import { GAME_CONFIG } from "../../config/gameConfig.js";
import { audioManager } from "../../systems/audioManager.js";
import { CoinPill } from "../ui/CoinPill.jsx";

// Har world ka preview: sky gradient, icon, pipe ka rang (game ke pipes jaisa)
const worldPreviews = {
  morning: {
    sky: "linear-gradient(180deg,#38bdf8 0%,#7dd3fc 55%,#bae6fd 100%)",
    icon: "☀️",
    pipe: "linear-gradient(90deg,#14532d,#22c55e 55%,#14532d)",
    tag: "Sunny",
    tagClass: "bg-sky-400/20 text-sky-200 border-sky-300/40",
    desc: "Clear blue sky, green pipes",
  },
  midnight: {
    sky: "linear-gradient(180deg,#020617 0%,#1e1b4b 55%,#0c4a6e 100%)",
    icon: "🌙",
    pipe: "linear-gradient(90deg,#0b132b,#22d3ee 55%,#0b132b)",
    tag: "Night",
    tagClass: "bg-indigo-400/20 text-indigo-200 border-indigo-300/40",
    desc: "Starry night, neon pipes",
  },
  evening: {
    sky: "linear-gradient(180deg,#7c3aed 0%,#f43f5e 55%,#fb923c 100%)",
    icon: "🌅",
    pipe: "linear-gradient(90deg,#4a0e2e,#f97316 55%,#4a0e2e)",
    tag: "Sunset",
    tagClass: "bg-orange-400/20 text-orange-200 border-orange-300/40",
    desc: "Golden sunset, fiery pipes",
  },
};

const FALLBACK = worldPreviews.morning;

export function WorldSelect({ selectedWorld, onSelect, onBack, totalCoins }) {
  const worlds = useMemo(
    () =>
      Object.entries(GAME_CONFIG.worlds).map(([id, config]) => ({
        id,
        ...config,
        unlocked: persistence.isWorldUnlocked(id),
        preview: worldPreviews[id] || FALLBACK,
      })),
    [],
  );

  const handleSelect = useCallback(
    (worldId) => {
      const world = worlds.find((w) => w.id === worldId);
      if (world?.unlocked) {
        audioManager.playButtonClick();
        onSelect?.(worldId);
      } else if (world) {
        const result = persistence.spendCoins(world.price);
        if (result.success) {
          persistence.unlockWorld(worldId);
          audioManager.playButtonClick();
          onSelect?.(worldId);
        } else {
          audioManager.playButtonClick();
        }
      }
    },
    [worlds, onSelect],
  );

  const handleBack = useCallback(() => {
    audioManager.playButtonClick();
    onBack?.();
  }, [onBack]);

  return (
    <ScreenContainer backgroundVariant="menu" className="relative">
      <style>{`
        @keyframes ws-rise { 0%{transform:translateY(20px);opacity:0} 100%{transform:translateY(0);opacity:1} }
        @keyframes ws-float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
        @keyframes ws-pulse { 0%,100%{box-shadow:0 5px 0 rgba(2,6,23,.7),0 0 18px rgba(251,191,36,.35)} 50%{box-shadow:0 5px 0 rgba(2,6,23,.7),0 0 32px rgba(251,191,36,.8)} }
        .ws-rise { animation: ws-rise .45s ease-out both; }
        .ws-float { animation: ws-float 3s ease-in-out infinite; }
        .ws-sel { animation: ws-pulse 2.2s ease-in-out infinite; }
        .ws-card { transition: transform .08s, box-shadow .08s; }
        .ws-card:not(:disabled):active { transform: translateY(4px); box-shadow: 0 1px 0 rgba(2,6,23,.7); }
        .ws-title { background: linear-gradient(180deg,#fff 0%,#fff3b0 45%,#fbbf24 100%); -webkit-background-clip:text; background-clip:text; color:transparent; filter: drop-shadow(0 3px 0 #b45309) drop-shadow(0 6px 10px rgba(0,0,0,.4)); }
      `}</style>

      {/* TOP BAR */}
      <button
        type="button"
        aria-label="Back"
        onClick={handleBack}
        className="ws-card absolute left-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-slate-900/60 text-white shadow-[0_3px_0_rgba(2,6,23,0.6)] backdrop-blur-md"
      >
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <CoinPill coins={totalCoins} />

      <div className="mx-auto w-[92%] max-w-md select-none pt-10">
        {/* TITLE */}
        <div className="ws-rise mb-6 text-center">
          <h1 className="ws-title text-4xl font-black uppercase tracking-wider">
            Select World
          </h1>
          <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.3em] text-slate-400">
            Pick your sky
          </p>
        </div>

        {/* WORLD CARDS */}
        <div className="space-y-5">
          {worlds.map((world, i) => {
            const isSelected = selectedWorld === world.id;
            const canAfford = totalCoins >= world.price;
            const locked = !world.unlocked;
            const cannotBuy = locked && !canAfford;
            const p = world.preview;

            return (
              <button
                key={world.id}
                type="button"
                disabled={cannotBuy}
                onClick={() => handleSelect(world.id)}
                style={{ animationDelay: `${100 + i * 90}ms` }}
                className={`ws-card ws-rise relative block w-full overflow-hidden rounded-3xl border-2 text-left ${
                  isSelected
                    ? "ws-sel border-amber-300/80"
                    : "border-white/15 shadow-[0_5px_0_rgba(2,6,23,0.7),0_12px_20px_rgba(0,0,0,0.3)]"
                } ${cannotBuy ? "opacity-70" : ""}`}
              >
                {/* PREVIEW BANNER */}
                <div
                  className={`relative h-28 overflow-hidden ${locked ? "brightness-50 saturate-50" : ""}`}
                  style={{ background: p.sky }}
                >
                  <span className="ws-float absolute right-6 top-3 text-5xl drop-shadow-[0_4px_10px_rgba(0,0,0,0.35)]">
                    {p.icon}
                  </span>
                  {/* mini pipes */}
                  <span
                    className="absolute bottom-0 left-8 h-14 w-7 rounded-t-md border-x border-t border-black/30"
                    style={{ background: p.pipe }}
                  />
                  <span
                    className="absolute left-8 top-0 h-9 w-7 rounded-b-md border-x border-b border-black/30"
                    style={{ background: p.pipe }}
                  />
                  <span
                    className="absolute bottom-0 left-28 h-9 w-7 rounded-t-md border-x border-t border-black/30"
                    style={{ background: p.pipe }}
                  />
                  <span
                    className="absolute left-28 top-0 h-16 w-7 rounded-b-md border-x border-b border-black/30"
                    style={{ background: p.pipe }}
                  />
                  <span className="absolute inset-x-0 bottom-0 h-2 bg-black/35" />
                </div>
                {locked && (
                  <span className="absolute inset-x-0 top-0 flex h-28 items-center justify-center text-4xl">
                    🔒
                  </span>
                )}

                {/* INFO ROW */}
                <div className="flex items-center gap-3 bg-gradient-to-b from-slate-800 to-slate-950 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <span
                      className={`inline-block rounded-full border px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-widest ${p.tagClass}`}
                    >
                      {p.tag}
                    </span>
                    <h3 className="mt-1 truncate text-lg font-black text-white">
                      {world.name}
                    </h3>
                    <p className="truncate text-[11px] font-semibold text-slate-400">
                      {p.desc}
                    </p>
                  </div>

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
                        <span className="tabular-nums">{world.price}</span>
                      </div>
                    ) : (
                      <span className="rounded-full border border-emerald-300/40 bg-emerald-400/15 px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-emerald-300">
                        Select
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <p className="mt-6 text-center text-[11px] font-medium text-slate-500">
          Har world ka sky, pipes aur theme alag hai. Gameplay physics same rehti hai.
        </p>
      </div>
    </ScreenContainer>
  );
}