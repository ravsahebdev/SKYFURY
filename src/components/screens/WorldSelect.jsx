import { useCallback, useMemo } from "react";
import { persistence } from "../../store/persistence.js";
import { GAME_CONFIG } from "../../config/gameConfig.js";
import { audioManager } from "../../systems/audioManager.js";
import { CoinPill } from "../ui/CoinPill.jsx";
import { Icon } from "../ui/Icon.jsx";

// Har world ka preview: card banner image, sky fallback gradient, icon, badge
const worldPreviews = {
  morning: {
    sky: "linear-gradient(180deg,#38bdf8 0%,#7dd3fc 55%,#bae6fd 100%)",
    image: "/assets/images/select-world/select_world_vibrant_morning.png",
    icon: "wb_sunny",
    iconColor: "text-gold-core",
    iconBorder: "border-gold-core/40",
    tag: "SUNNY",
    tagClass:
      "bg-dark-secondary/15 text-dark-secondary border-dark-secondary/30",
    desc: "Clear blue sky, green pipes",
  },
  midnight: {
    sky: "linear-gradient(180deg,#020617 0%,#1e1b4b 55%,#0c4a6e 100%)",
    image: "/assets/images/select-world/select_world_moonlit.png",
    icon: "bedtime",
    iconColor: "text-dark-secondary",
    iconBorder: "border-dark-secondary/30",
    tag: "NIGHT",
    tagClass:
      "bg-dark-surface-container-highest text-dark-secondary border-dark-secondary/30",
    desc: "Starry night, neon pipes",
  },
  evening: {
    sky: "linear-gradient(180deg,#7c3aed 0%,#f43f5e 55%,#fb923c 100%)",
    image: "/assets/images/select-world/select_world_desert_sunset.png",
    icon: "wb_twilight",
    iconColor: "text-gold-core",
    iconBorder: "border-gold-core/30",
    tag: "SUNSET",
    tagClass:
      "bg-dark-primary-container/15 text-dark-primary border-gold-core/30",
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
        className="absolute left-3 top-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/[0.06] bg-gradient-to-br from-[#242a42] to-[#161b2a] text-dark-on-surface shadow-[-4px_-4px_10px_rgba(255,255,255,0.06),5px_5px_12px_rgba(4,7,18,0.82),inset_1px_1px_1px_rgba(255,255,255,0.1)] transition-all duration-150 active:scale-[0.95] active:shadow-[inset_3px_3px_7px_rgba(4,7,18,0.88),inset_-2px_-2px_6px_rgba(255,255,255,0.06)]"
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
            <span
              aria-hidden="true"
              className="h-0.5 w-4 rounded-full bg-gold-core/60"
            />
            <p className="font-grotesk text-label-sm uppercase tracking-widest text-dark-on-surface-variant">
              PICK YOUR SKY
            </p>
            <span
              aria-hidden="true"
              className="h-0.5 w-4 rounded-full bg-gold-core/60"
            />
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
                className={`sf-rise relative block w-full overflow-hidden rounded-[20px] bg-dark-surface-container text-left transition-transform duration-100 enabled:active:scale-[0.98] ${
                  isSelected
                    ? "selected-glow border-2 border-gold-core"
                    : "specular-card border border-dark-surface-bright"
                } ${cannotBuy ? "opacity-75" : ""}`}
                style={{
                  animationDelay: `${80 + i * 80}ms`,
                  background: p.sky,
                }}
              >
                {/* FULL CARD BACKGROUND IMAGE (contain, no crop, top to bottom) */}
                <div  className="h-55">
                  <img
                    src={p.image}
                    alt=""
                    draggable="false"
                    className="block h-full w-full"
                  />
                </div>

                {/* TRANSLUCENT DARK OVERLAY (taaki image dikhe + text crisp/premium lage) */}
                <div
                  className={`pointer-events-none absolute inset-0 ${
                    locked
                      ? "bg-linear-to-t from-dark-surface-container-lowest/95 via-dark-surface-container-lowest/45 to-dark-surface-container-lowest/30"
                      : "bg-linear-to-t from-dark-surface-container-lowest/85 via-dark-surface-container-lowest/25 to-transparent"
                  }`}
                />

                {/* LOCK BADGE (upper open area me, info row se upar) */}
                {locked && (
                  <div className="pointer-events-none absolute inset-x-0 bottom-24 top-0 flex items-center justify-center">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full border border-gold-core/40 bg-dark-surface-container/85 shadow-lg backdrop-blur-md">
                      <Icon
                        name="lock"
                        fill
                        className="h-6 w-6 text-dark-primary"
                      />
                    </span>
                  </div>
                )}

                {/* WEATHER ICON */}
                <span
                  className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border bg-dark-surface-container-lowest/75 shadow-md backdrop-blur-md ${p.iconBorder}`}
                >
                  <Icon
                    name={p.icon}
                    fill
                    className={`h-5 w-5 ${p.iconColor}`}
                  />
                </span>

                {/* INFO ROW (image ke upar, card ke bottom par) */}
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 p-4">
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
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-dark-primary-container text-dark-on-primary-container shadow-md"
                      >
                        <Icon name="check" className="h-5 w-5" />
                      </span>
                    ) : locked ? (
                      <span
                        className={`inline-flex min-h-10 items-center gap-1 rounded-full border bg-dark-surface-container-high px-3 py-2 ${
                          canAfford
                            ? "border-gold-core/50"
                            : "border-crimson-core/50"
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
                            canAfford
                              ? "text-dark-on-surface"
                              : "text-crimson-core"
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
      </div>
    </div>
  );
}
