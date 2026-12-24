import { useCallback, useMemo } from "react";
import { persistence } from "../../store/persistence.js";
import { GAME_CONFIG } from "../../config/gameConfig.js";
import { audioManager } from "../../systems/audioManager.js";
import { CoinPill } from "../ui/CoinPill.jsx";
import { Icon } from "../ui/Icon.jsx";

// Har bird ka apna badge rang aur image ka border
const TIERS = {
  classic: {
    tag: "CLASSIC",
    tagClass: "bg-dark-primary-container/15 text-dark-primary border-gold-core/30",
    thumb: "border-gold-core/60 shadow-lg",
  },
  premium: {
    tag: "PREMIUM",
    tagClass: "bg-dark-secondary/15 text-dark-secondary border-dark-secondary/30",
    thumb: "border-dark-secondary/40",
  },
  legendary: {
    tag: "LEGENDARY",
    tagClass: "bg-dark-primary-container/15 text-dark-primary border-gold-core/30",
    thumb: "border-gold-core/40",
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
          audioManager.playPurchase();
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
            SELECT BIRD
          </h1>
          <div className="flex items-center gap-2">
            <span aria-hidden="true" className="h-0.5 w-4 rounded-full bg-gold-core/60" />
            <p className="font-grotesk text-label-sm uppercase tracking-widest text-dark-on-surface-variant">
              CHOOSE YOUR FIGHTER
            </p>
            <span aria-hidden="true" className="h-0.5 w-4 rounded-full bg-gold-core/60" />
          </div>
        </div>

        {/* BIRD CARDS */}
        <section aria-label="Fighter roster" className="flex flex-col gap-3">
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
                style={{ animationDelay: `${80 + i * 80}ms` }}
                className={`sf-rise bird-select-card bird-select-card--${bird.id in TIERS ? bird.id : "classic"} flex w-full items-center justify-between gap-3 rounded-[20px] p-4 text-left transition-transform duration-100 enabled:active:scale-[0.98] ${
                  isSelected ? "bird-select-card--selected" : ""
                } ${cannotBuy ? "opacity-75" : ""}`}
              >
                {/* Translucent veil above decorative CSS background & below content */}
                <div aria-hidden="true" className="bird-select-card-veil" />

                <div className="flex min-w-0 items-center gap-4">
                  {/* Bird image */}
                  <div
                    className="bird-thumb relative h-20 w-20 shrink-0 rounded-[20px]"
                  >
                    <img
                      src={`/assets/images/birds/${bird.id}/bird_${bird.id}_1.png`}
                      alt={`${bird.name} bird`}
                      draggable="false"
                      className={`h-full w-full object-contain p-2 ${
                        locked ? "opacity-55 brightness-50 grayscale" : ""
                      }`}
                    />
                    {locked && (
                      <span className="absolute inset-0 z-10 flex items-center justify-center bg-dark-surface-container-lowest/45">
                        <Icon name="lock" fill className="h-6 w-6 text-dark-primary" />
                      </span>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex min-w-0 flex-col items-start gap-1">
                    <span
                      className={`bird-select-card-text inline-flex items-center rounded-full border px-2 py-1 font-grotesk text-label-sm uppercase ${tier.tagClass}`}
                    >
                      {tier.tag}
                    </span>
                    <h2 className="bird-select-card-text max-w-full truncate font-grotesk text-headline-md text-dark-on-surface">
                      {bird.name}
                    </h2>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: bird.lives || 1 }, (_, idx) => (
                        <Icon key={idx} name="favorite" fill className="h-3.5 w-3.5 text-crimson-core drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]" />
                      ))}
                      <span className="bird-select-card-text font-ubuntu text-body-sm text-dark-on-surface-variant">
                        {bird.lives} {bird.lives === 1 ? "Life" : "Lives"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Status */}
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
                        {bird.price}
                      </span>
                    </span>
                  ) : (
                    <span className="inline-flex min-h-11 items-center justify-center rounded-full border border-dark-surface-bright bg-dark-surface-container-high px-3 py-2 font-grotesk text-label-sm uppercase tracking-wider text-dark-on-surface">
                      SELECT
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </section>

        <p className="text-center font-ubuntu text-body-sm text-dark-on-surface-variant">
          Sab birds ki speed, gravity aur flap same hai. Sirf lives alag hain.
        </p>
      </div>
    </div>
  );
}
