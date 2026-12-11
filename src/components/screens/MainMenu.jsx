import { useCallback } from "react";
import { ScreenContainer } from "../ui/ScreenContainer.jsx";
import { GAME_CONFIG } from "../../config/gameConfig.js";
import { audioManager } from "../../systems/audioManager.js";
import { CoinPill } from "../ui/CoinPill.jsx";
import { Icon } from "../ui/Icon.jsx";

// Har world ka icon aur rang
const WORLD_ICON = {
  morning: { name: "wb_sunny", color: "text-gold-core" },
  midnight: { name: "bedtime", color: "text-dark-secondary" },
  evening: { name: "wb_twilight", color: "text-gold-core" },
};

// Upar-left wale round sound / music buttons
function AudioButton({ active, onClick, icon, mutedIcon, label }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      className="specular-card inline-flex h-11 w-11 items-center justify-center rounded-full border border-dark-surface-bright bg-dark-surface-container-high/90 backdrop-blur-md transition-transform duration-100 active:scale-95"
    >
      <Icon
        name={active ? icon : mutedIcon}
        fill
        className={`h-[22px] w-[22px] ${active ? "text-dark-secondary" : "text-dark-on-surface-variant"}`}
      />
    </button>
  );
}

// Neeche ke 3 tiles ka same look
const TILE =
  "specular-card flex h-full flex-col items-center justify-between gap-1 rounded-[20px] border bg-dark-surface-container/90 px-1.5 py-3 text-center backdrop-blur-md transition-transform duration-100 active:scale-95";

export function MainMenu({
  onPlay,
  onBirdSelect,
  onWorldSelect,
  onSettings,
  selectedBird,
  selectedWorld,
  totalCoins,
  bestScore,
  soundEnabled,
  musicEnabled,
}) {
  const click = useCallback((fn) => () => {
    audioManager.playButtonClick();
    fn?.();
  }, []);

  const handlePlay = click(onPlay);
  const handleBirdSelect = click(onBirdSelect);
  const handleWorldSelect = click(onWorldSelect);
  const handleSettings = click(onSettings);

  const birdConfig = GAME_CONFIG.birds[selectedBird];
  const worldConfig = GAME_CONFIG.worlds[selectedWorld];
  const birdImgSrc = `/assets/images/birds/${selectedBird}/bird_${selectedBird}_1.png`;
  const worldIcon = WORLD_ICON[selectedWorld] || WORLD_ICON.morning;

  return (
    <ScreenContainer backgroundVariant="home" className="relative">
      {/* Aasman ke upar halka dark parda, taaki text saaf dikhe */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-gradient-to-b from-dark-surface-container-lowest/35 via-dark-surface/25 to-dark-surface-container-lowest/95"
      />

      {/* TOP BAR: sound / music left, coins right */}
      <div className="absolute left-3 top-3 z-10 flex gap-2">
        <AudioButton
          active={soundEnabled}
          onClick={() => audioManager.setSoundEnabled(!soundEnabled)}
          icon="volume_up"
          mutedIcon="volume_off"
          label="Toggle sound effects"
        />
        <AudioButton
          active={musicEnabled}
          onClick={() => audioManager.setMusicEnabled(!musicEnabled)}
          icon="music_note"
          mutedIcon="music_off"
          label="Toggle background music"
        />
      </div>
      <CoinPill coins={totalCoins} />

      <div className="relative z-10 flex w-full flex-1 select-none flex-col justify-between px-4 pb-4 pt-12">
        {/* HERO: crest, title, best score */}
        <main className="my-auto flex flex-col items-center gap-[clamp(12px,2.6dvh,20px)] py-3 text-center">
          <div className="flex flex-col items-center gap-[clamp(10px,2dvh,16px)]">
            <div className="relative flex items-center justify-center">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute h-32 w-32 rounded-full bg-gold-core/25 blur-xl"
              />
              <div className="sf-float relative h-[clamp(72px,12.5dvh,112px)] w-[clamp(72px,12.5dvh,112px)] rounded-[28px] border border-dark-primary/60 bg-gradient-to-b from-gold-core via-dark-primary-container to-light-primary p-1 shadow-2xl">
                <img
                  src="/icons/skyfury-icon-192.png"
                  alt="SKYFURY"
                  draggable="false"
                  className="h-full w-full rounded-[20px] border border-gold-core/40 object-cover"
                />
              </div>
            </div>

            <div className="flex flex-col items-center gap-2">
              <h1 className="font-grotesk text-display-lg-mobile uppercase tracking-wider text-light-on-primary hero-title-glow">
                SKYFURY
              </h1>
              <div className="inline-flex items-center gap-2 rounded-full border border-gold-core/30 bg-dark-surface-container-lowest/75 px-3 py-1 backdrop-blur-sm">
                <span aria-hidden="true" className="h-0.5 w-4 rounded-full bg-gold-core/80" />
                <p className="font-grotesk text-label-sm uppercase tracking-widest text-dark-primary">
                  FLY HIGH • SURVIVE LONGER
                </p>
                <span aria-hidden="true" className="h-0.5 w-4 rounded-full bg-gold-core/80" />
              </div>
            </div>
          </div>

          {/* BEST SCORE */}
          <div className="specular-card inline-flex items-center gap-4 rounded-[28px] border border-gold-core/35 bg-dark-surface-container-lowest/80 px-6 py-[clamp(8px,1.6dvh,12px)] backdrop-blur-md">
            <div className="flex h-11 w-11 items-center justify-center rounded-[20px] border border-gold-core/40 bg-dark-primary-container/20">
              <Icon name="trophy" fill className="h-6 w-6 text-gold-core" />
            </div>
            <div className="flex flex-col items-start">
              <span className="font-grotesk text-label-sm uppercase text-dark-on-surface-variant">
                BEST SCORE
              </span>
              <span className="font-spacemono text-mono-lg tabular-nums text-dark-primary">
                {bestScore}
              </span>
            </div>
          </div>
        </main>

        {/* ACTIONS: play + 3 tiles */}
        <footer className="flex flex-col gap-3">
          <button
            type="button"
            onClick={handlePlay}
            className="sf-shine gold-cta-shadow relative inline-flex min-h-[clamp(52px,7.4dvh,60px)] w-full items-center justify-center gap-2 overflow-hidden rounded-[20px] border-b-4 border-light-primary bg-gradient-to-b from-gold-core to-dark-primary-container px-6 py-3 font-grotesk text-title-lg uppercase tracking-wider text-dark-on-primary-container transition-transform duration-100 hover:brightness-105 active:translate-y-0.5"
          >
            <Icon name="play_arrow" fill className="relative z-10 h-7 w-7" />
            <span className="relative z-10">START FLIGHT</span>
          </button>

          <nav aria-label="Game menu" className="grid grid-cols-3 items-stretch gap-2">
            <button
              type="button"
              onClick={handleBirdSelect}
              className={`${TILE} border-gold-core/35`}
            >
              <img
                src={birdImgSrc}
                alt={birdConfig?.name || "Bird"}
                draggable="false"
                className="h-11 w-11 rounded-2xl border border-gold-core/50 bg-dark-surface-container-lowest object-contain p-0.5"
              />
              <span className="max-w-full truncate font-grotesk text-[13px] leading-5 font-bold text-dark-on-surface">
                {birdConfig?.name || "Classic"}
              </span>
              <span className="inline-flex gap-0.5 text-crimson-core" aria-label={`${birdConfig?.lives || 1} lives`}>
                {Array.from({ length: birdConfig?.lives || 1 }, (_, i) => (
                  <Icon key={i} name="favorite" fill className="h-3.5 w-3.5" />
                ))}
              </span>
            </button>

            <button
              type="button"
              onClick={handleWorldSelect}
              className={`${TILE} border-dark-secondary/35`}
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-dark-secondary/40 bg-dark-secondary/15">
                <Icon name={worldIcon.name} fill className={`h-6 w-6 ${worldIcon.color}`} />
              </span>
              <span className="max-w-full truncate font-grotesk text-[13px] leading-5 font-bold text-dark-on-surface">
                {worldConfig?.name || "Morning Sky"}
              </span>
              <span className="font-grotesk text-label-sm uppercase text-dark-secondary">
                WORLD
              </span>
            </button>

            <button
              type="button"
              onClick={handleSettings}
              className={`${TILE} border-dark-surface-bright`}
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-dark-surface-bright bg-dark-surface-container-highest">
                <Icon name="settings" fill className="h-6 w-6 text-dark-on-surface" />
              </span>
              <span className="font-grotesk text-[13px] leading-5 font-bold text-dark-on-surface">
                Settings
              </span>
              <span className="font-grotesk text-label-sm uppercase text-dark-on-surface-variant">
                OPTIONS
              </span>
            </button>
          </nav>

          <p className="pt-1 text-center font-ubuntu text-body-sm text-dark-on-surface-variant [@media(max-height:560px)]:hidden">
            Tap, click or press Space to flap
          </p>
        </footer>
      </div>
    </ScreenContainer>
  );
}
