import { useCallback, useMemo } from "react";
import { persistence } from "../../store/persistence.js";
import { GAME_CONFIG } from "../../config/gameConfig.js";
import { audioManager } from "../../systems/audioManager.js";
import { CoinPill } from "../ui/CoinPill.jsx";
import { Icon } from "../ui/Icon.jsx";

// Har world ka preview: sky gradient, mini pipes ka rang (game ke pipes jaisa), icon, badge
const worldPreviews = {
  morning: {
    sky: "linear-gradient(180deg,#38bdf8 0%,#7dd3fc 55%,#bae6fd 100%)",
    pipe: "linear-gradient(90deg,#14532d,#22c55e 55%,#14532d)",
    icon: "wb_sunny",
    iconColor: "text-gold-core",
    iconBorder: "border-gold-core/40",
    tag: "SUNNY",
    tagClass: "bg-dark-secondary/15 text-dark-secondary border-dark-secondary/30",
    desc: "Clear blue sky, green pipes",
  },
  midnight: {
    sky: "linear-gradient(180deg,#020617 0%,#1e1b4b 55%,#0c4a6e 100%)",
    pipe: "linear-gradient(90deg,#0b132b,#22d3ee 55%,#0b132b)",
    icon: "bedtime",
    iconColor: "text-dark-secondary",
    iconBorder: "border-dark-secondary/30",
    tag: "NIGHT",
    tagClass: "bg-dark-surface-container-highest text-dark-secondary border-dark-secondary/30",
    desc: "Starry night, neon pipes",
  },
  evening: {
    sky: "linear-gradient(180deg,#7c3aed 0%,#f43f5e 55%,#fb923c 100%)",
    pipe: "linear-gradient(90deg,#4a0e2e,#f97316 55%,#4a0e2e)",
    icon: "wb_twilight",
    iconColor: "text-gold-core",
    iconBorder: "border-gold-core/30",
    tag: "SUNSET",
    tagClass: "bg-dark-primary-container/15 text-dark-primary border-gold-core/30",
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
          audioManager.playPurchase();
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
    <div className="sf-scroll relative h-dvh w-full bg-gradient-to-b from-dark-surface via-dark-surface-container-low to-dark-surface-container-lowest">
      {/* TOP BAR */}
      <button
        type="button"
        aria-label="Back"
        onClick={handleBack}
        className="specular-card absolute left-3 top-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-dark-surface-bright bg-dark-surface-container-high text-dark-on-surface transition-transform duration-100 active:scale-95"
      >
        <Icon name="arrow_back_ios_new" className="h-5 w-5" />
      </button>
      <CoinPill coins={totalCoins} />

      <div className="mx-auto flex w-full max-w-md select-none flex-col gap-5 px-4 pb-8 pt-[72px]">
        {/* TITLE */}
        <div className="sf-rise flex flex-col items-center gap-1 text-center">
          <h1 className="font-grotesk text-display-md-mobile uppercase tracking-wide text-dark-primary">
            SELECT WORLD
          </h1>
          <div className="flex items-center gap-2">
            <span aria-hidden="true" className="h-0.5 w-4 rounded-full bg-gold-core/60" />
            <p className="font-grotesk text-label-sm uppercase tracking-widest text-dark-on-surface-variant">
              PICK YOUR SKY
            </p>
            <span aria-hidden="true" className="h-0.5 w-4 rounded-full bg-gold-core/60" />
          </div>
        </div>

        {/* WORLD CARDS */}
        <main className="flex flex-col gap-4">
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
                style={{ animationDelay: `${80 + i * 80}ms` }}
                className={`sf-rise block w-full overflow-hidden rounded-[20px] bg-dark-surface-container text-left transition-transform duration-100 enabled:active:scale-[0.98] ${
                  isSelected
                    ? "selected-glow border-2 border-gold-core"
                    : "specular-card border border-dark-surface-bright"
                } ${cannotBuy ? "opacity-70" : ""}`}
              >
                {/* PREVIEW BANNER */}
                <div className="relative h-28 w-full overflow-hidden" style={{ background: p.sky }}>
                  {/* mini pipes */}
                  <span className="absolute bottom-0 left-8 h-14 w-7 rounded-t-md border-x border-t border-black/30" style={{ background: p.pipe }} />
                  <span className="absolute left-8 top-0 h-9 w-7 rounded-b-md border-x border-b border-black/30" style={{ background: p.pipe }} />
                  <span className="absolute bottom-0 left-28 h-9 w-7 rounded-t-md border-x border-t border-black/30" style={{ background: p.pipe }} />
                  <span className="absolute left-28 top-0 h-16 w-7 rounded-b-md border-x border-b border-black/30" style={{ background: p.pipe }} />
                  <span className="absolute inset-x-0 bottom-0 h-2 bg-black/35" />

                  {locked ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-dark-surface-container-lowest/55">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full border border-gold-core/40 bg-dark-surface-container/90 shadow-lg backdrop-blur-md">
                        <Icon name="lock" fill className="h-6 w-6 text-dark-primary" />
                      </span>
                    </div>
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-t from-dark-surface-container via-transparent to-transparent" />
                  )}

                  <span
                    className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border bg-dark-surface-container-lowest/85 shadow-md backdrop-blur-md ${p.iconBorder}`}
                  >
                    <Icon name={p.icon} fill className={`h-5 w-5 ${p.iconColor}`} />
                  </span>
                </div>

                {/* INFO ROW */}
                <div className="flex items-center justify-between gap-3 p-4">
                  <div className="flex min-w-0 flex-col items-start gap-1">
                    <span
                      className={`inline-flex items-center rounded-full border px-2 py-1 font-grotesk text-label-sm uppercase ${p.tagClass}`}
                    >
                      {p.tag}
                    </span>
                    <h2 className="max-w-full truncate font-grotesk text-headline-md text-dark-on-surface">
                      {world.name}
                    </h2>
                    <p className="max-w-full truncate font-ubuntu text-body-sm text-dark-on-surface-variant">
                      {p.desc}
                    </p>
                  </div>

                  <div className="shrink-0">
                    {isSelected ? (
                      <span
                        aria-label="Selected"
                        className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-dark-primary-container text-dark-on-primary-container shadow-md"
                      >
                        <Icon name="check" className="h-6 w-6" />
                      </span>
                    ) : locked ? (
                      <span
                        className={`inline-flex min-h-11 items-center gap-1 rounded-full border bg-dark-surface-container-high px-3 py-2 ${
                          canAfford ? "border-gold-core/50" : "border-crimson-core/50"
                        }`}
                      >
                        <img
                          src="/assets/images/coins/coin.png"
                          alt=""
                          draggable="false"
                          className="h-5 w-5 object-contain"
                        />
                        <span
                          className={`font-spacemono text-mono-md tabular-nums ${
                            canAfford ? "text-dark-on-surface" : "text-crimson-core"
                          }`}
                        >
                          {world.price}
                        </span>
                      </span>
                    ) : (
                      <span className="inline-flex min-h-11 items-center justify-center rounded-full border border-dark-surface-bright bg-dark-surface-container-high px-3 py-2 font-grotesk text-label-sm uppercase tracking-wider text-dark-on-surface">
                        SELECT
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </main>

        <p className="text-center font-ubuntu text-body-sm text-dark-on-surface-variant">
          Har world ka sky, pipes aur theme alag hai. Gameplay physics same rehti hai.
        </p>
      </div>
    </div>
  );
}
