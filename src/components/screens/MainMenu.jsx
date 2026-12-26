import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import { ScreenContainer } from "../ui/ScreenContainer.jsx";
import { GAME_CONFIG } from "../../config/gameConfig.js";
import { audioManager } from "../../systems/audioManager.js";
import { CoinPill } from "../ui/CoinPill.jsx";
import { Icon } from "../ui/Icon.jsx";

const HOME_BG_SRC = "/assets/images/ui/home_screen.png";
const HOME_LARGE_BG_SRC = "/assets/images/ui/home_large_screen.png";
const HOME_LOGO_SRC = "/assets/images/home-screen/skyfury_home_logo.png";
const SMALL_SCREEN_QUERY = "(max-width: 480px)";

const subscribeSmallScreen = (callback) => {
  const mediaQuery = window.matchMedia(SMALL_SCREEN_QUERY);
  mediaQuery.addEventListener("change", callback);
  return () => mediaQuery.removeEventListener("change", callback);
};

const getIsSmallScreen = () => window.matchMedia(SMALL_SCREEN_QUERY).matches;
const getServerIsSmallScreen = () => true;
const HOME_VIDEOS = {
  leaves: "/assets/images/home-screen/leaves.webm",
  grassFlowers: "/assets/images/home-screen/grass_flowers.webm",
  portal: "/assets/images/home-screen/portal_diamond_rotate.webm",
  temple: "/assets/images/home-screen/temple.webm",
};

const preventContextMenu = (event) => event.preventDefault();

function MenuVideo({ src, width, height, className = "" }) {
  const videoRef = useRef(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.defaultMuted = true;
    el.muted = true;
    el.loop = true;
    el.controls = false;
    el.playsInline = true;
    el.setAttribute("webkit-playsinline", "");
    el.setAttribute(
      "controlslist",
      "nodownload noplaybackrate noremoteplayback nofullscreen",
    );
    el.play().catch(() => {});
  }, [src]);

  return (
    <video
      ref={videoRef}
      src={src}
      width={width}
      height={height}
      autoPlay
      loop
      muted
      playsInline
      preload="auto"
      tabIndex={-1}
      aria-hidden="true"
      disablePictureInPicture
      disableRemotePlayback
      draggable={false}
      onContextMenu={preventContextMenu}
      className={`menu-bg-video pointer-events-none block h-auto select-none ${className}`}
    />
  );
}

// Har world ka icon aur rang
const WORLD_ICON = {
  morning: { name: "wb_sunny", color: "text-gold-core" },
  midnight: { name: "bedtime", color: "text-dark-secondary" },
  evening: { name: "wb_twilight", color: "text-gold-core" },
};

// Neeche ke 3 glass tiles ka same base look
const TILE =
  "home-tile flex h-full flex-col items-center justify-between gap-1.5 rounded-[22px] px-1.5 py-3 text-center transition-transform duration-100 active:scale-95";

export function MainMenu({
  onPlay,
  onBirdSelect,
  onWorldSelect,
  onSettings,
  onDailyRewards,
  hasClaimableRewards = false,
  selectedBird,
  selectedWorld,
  totalCoins,
  bestScore,
}) {
  const isSmallScreen = useSyncExternalStore(
    subscribeSmallScreen,
    getIsSmallScreen,
    getServerIsSmallScreen,
  );

  const click = useCallback(
    (fn) => () => {
      audioManager.playButtonClick();
      fn?.();
    },
    [],
  );

  const handlePlay = click(onPlay);
  const handleBirdSelect = click(onBirdSelect);
  const handleWorldSelect = click(onWorldSelect);
  const handleSettings = click(onSettings);
  const handleDailyRewards = click(onDailyRewards);

  const birdConfig = GAME_CONFIG.birds[selectedBird];
  const worldConfig = GAME_CONFIG.worlds[selectedWorld];
  const birdImgSrc = `/assets/images/birds/${selectedBird}/bird_${selectedBird}_1.png`;
  const worldIcon = WORLD_ICON[selectedWorld] || WORLD_ICON.morning;

  return (
    <ScreenContainer
      backgroundVariant="home"
      className="relative overflow-hidden"
    >
      {/* <=480px: home_screen.png + 5 looping videos | 481px+: full-viewport home_large_screen.png (no videos) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 select-none overflow-hidden min-[481px]:fixed"
      >
        <picture className="block h-full w-full">
          <source media="(min-width: 481px)" srcSet={HOME_LARGE_BG_SRC} />
          <img
            src={HOME_BG_SRC}
            alt=""
            draggable="false"
            fetchPriority="high"
            className="h-full w-full object-cover object-center"
          />
        </picture>

        {isSmallScreen && (
          <>
            {/* Left side: portal */}
            <MenuVideo
              src={HOME_VIDEOS.portal}
              width={1236}
              height={1274}
              className="absolute -left-1 top-[41%] z-1 w-[min(40%,20dvh)]"
            />

            {/* Right side: temple */}
            <div className="pointer-events-none absolute inset-x-0 top-[30%] -right-1 z-1 flex justify-end">
              <MenuVideo
                src={HOME_VIDEOS.temple}
                width={1088}
                height={1445}
                className="w-[min(36%,20dvh)]"
              />
            </div>

            {/* Top hanging leaves */}
            <MenuVideo
              src={HOME_VIDEOS.leaves}
              width={1088}
              height={320}
              className="absolute inset-x-0 top-0 z-2 w-full"
            />

            {/* Bottom grass and flowers */}
            <MenuVideo
              src={HOME_VIDEOS.grassFlowers}
              width={1088}
              height={408}
              className="absolute inset-x-0 bottom-0 z-2 w-full"
            />
          </>
        )}

        {/* Aasman ke upar halka dark parda, taaki text saaf dikhe */}
        <div className="pointer-events-none absolute inset-0 z-3 bg-linear-to-b from-dark-surface-container-lowest/5 via-dark-surface/5 to-dark-surface-container-lowest/60" />
      </div>

      <button
        type="button"
        onClick={handleDailyRewards}
        aria-label={
          hasClaimableRewards
            ? "Daily Rewards (rewards available to claim)"
            : "Daily Rewards"
        }
        className="specular-card absolute left-3 top-3 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full border border-gold-core/60 bg-dark-surface-container-lowest/90 text-gold-core backdrop-blur-md transition-transform duration-100 active:scale-95"
      >
        <Icon name="card_giftcard" fill className="h-5 w-5" />
        {hasClaimableRewards && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-0.5 -top-0.5 flex h-3 w-3"
          >
            <span className="dr-dot-ping absolute inset-0 rounded-full bg-crimson-core" />
            <span className="relative h-3 w-3 rounded-full border-2 border-dark-surface-container-lowest bg-crimson-core" />
          </span>
        )}
      </button>

      <CoinPill coins={totalCoins} />

      <div className="relative z-10 flex w-full flex-1 select-none flex-col justify-between px-[7vw] sm:px-[4vw] pb-5">
        {/* HERO: crest, title, best score */}
        <main className="my- flex flex-col items-center gap-[clamp(12px,2.6dvh,20px)] py-3 text-center">
          <div className="flex flex-col items-center gap-[clamp(10px,2dvh,16px)]">
            <div className="relative flex items-center justify-center">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute h-32 w-32 rounded-full bg-gold-core/25 blur-xl"
              />
              <div className="sf-float relative h-[clamp(72px,12.5dvh,112px)] w-[clamp(72px,12.5dvh,112px)] rounded-[28px] border border-dark-primary/60 bg-linear-to-b from-gold-core via-dark-primary-container to-light-primary p-1 shadow-2xl">
                <img
                  src="/icons/skyfury-icon-192.png"
                  alt="SKYFURY"
                  draggable="false"
                  className="h-full w-full rounded-[20px] border border-gold-core/40 object-cover"
                />
              </div>
            </div>

            <div className="flex flex-col items-center gap-2">
              <div className="flex justify-center">
                <img
                  src={HOME_LOGO_SRC}
                  alt="SKYFURY"
                  width={2092}
                  height={751}
                  draggable="false"
                  fetchPriority="high"
                  className="-my-1 h-auto w-[min(66vw,285px)] object-contain drop-shadow-[0_6px_16px_rgba(8,13,29,0.55)]"
                />
              </div>
            </div>
          </div>

          {/* BEST SCORE */}
          <div className="specular-card relative inline-flex items-center gap-3 overflow-hidden rounded-[26px] border border-gold-core/35 bg-dark-surface-container-lowest/80 px-3.5 py-[clamp(8px,1.6dvh,10px)] shadow-[inset_0_1px_0_rgba(255,255,255,0.12),inset_0_-2px_5px_rgba(0,0,0,0.3),0_8px_24px_rgba(0,0,0,0.28)] backdrop-blur-xl">
            {/* Subtle metallic highlight */}
            <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-linear-to-r from-transparent via-gold-core/60 to-transparent" />

            <div className="relative flex h-11.5 w-11 shrink-0 items-center justify-center rounded-[17px] border border-gold-core/45 bg-linear-to-br from-gold-core/20 via-dark-primary-container/20 to-transparent shadow-[inset_0_1px_3px_rgba(255,255,255,0.16),0_4px_12px_rgba(0,0,0,0.3)]">
              <div className="absolute inset-0.75 rounded-[13px] border border-gold-core/10" />
              <Icon
                name="trophy"
                fill
                className="h-6 w-6 text-gold-core drop-shadow-[0_0_8px_rgba(255,193,7,0.4)]"
              />
            </div>

            <div className="flex flex-col items-start gap-px">
              <span className="font-grotesk text-label-sm font-semibold tracking-[0.2em] text-gold-core/80">
                BEST
              </span>
              <span className="font-spacemono text-mono-lg text-2xl font-bold tabular-nums tracking-wide text-dark-primary drop-shadow-[0_0_8px_rgba(255,255,255,0.12)]">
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
            className="sf-shine gold-cta-shadow relative inline-flex min-h-[clamp(52px,7.4dvh,60px)] w-full items-center justify-center gap-2 overflow-hidden rounded-[20px] border-b-4 border-light-primary bg-linear-to-b from-gold-core to-dark-primary-container px-6 py-3 font-grotesk text-title-lg uppercase tracking-wider text-dark-on-primary-container transition-transform duration-100 hover:brightness-105 active:translate-y-0.5"
          >
            <Icon name="play_arrow" fill className="relative z-10 h-7 w-7" />
            <span className="relative z-10">START FLIGHT</span>
          </button>

          <nav
            aria-label="Game menu"
            className="grid grid-cols-3 items-stretch gap-2"
          >
            <button
              type="button"
              onClick={handleBirdSelect}
              className={`${TILE} home-tile--gold`}
            >
              <span className="home-tile-icon home-tile-icon--gold flex h-12 w-12 items-center justify-center rounded-2xl">
                <img
                  src={birdImgSrc}
                  alt={birdConfig?.name || "Bird"}
                  draggable="false"
                  className="h-full w-full object-contain p-1"
                />
              </span>
              <span className="home-tile-text max-w-full truncate font-grotesk text-[13px] leading-5 font-bold text-dark-on-surface">
                {birdConfig?.name || "Classic"}
              </span>
              <span
                className="inline-flex gap-0.5 text-crimson-core drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)]"
                aria-label={`${birdConfig?.lives || 1} lives`}
              >
                {Array.from({ length: birdConfig?.lives || 1 }, (_, i) => (
                  <Icon key={i} name="favorite" fill className="h-3.5 w-3.5" />
                ))}
              </span>
            </button>

            <button
              type="button"
              onClick={handleWorldSelect}
              className={`${TILE} home-tile--gold`}
            >
              <span className="home-tile-icon home-tile-icon--gold flex h-12 w-12 items-center justify-center rounded-2xl">
                <Icon
                  name={worldIcon.name}
                  fill
                  className={`h-6 w-6 ${worldIcon.color}`}
                />
              </span>
              <span className="home-tile-text max-w-full truncate font-grotesk text-[13px] leading-5 font-bold text-dark-on-surface">
                {worldConfig?.name || "Morning Sky"}
              </span>
              <span className="home-tile-text inline-flex items-center gap-1 font-grotesk text-label-sm uppercase text-dark-primary">
                <span
                  aria-hidden="true"
                  className="h-px w-2.5 bg-dark-primary/45"
                />
                WORLD
                <span
                  aria-hidden="true"
                  className="h-px w-2.5 bg-dark-primary/45"
                />
              </span>
            </button>

            <button
              type="button"
              onClick={handleSettings}
              className={`${TILE} home-tile--gold`}
            >
              <span className="home-tile-icon home-tile-icon--gold flex h-12 w-12 items-center justify-center rounded-2xl">
                <Icon
                  name="settings"
                  fill
                  className="h-6 w-6 text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.5)]"
                />
              </span>
              <span className="home-tile-text font-grotesk text-[13px] leading-5 font-bold text-dark-on-surface">
                Settings
              </span>
              <span className="home-tile-text inline-flex items-center gap-1 font-grotesk text-label-sm uppercase text-dark-primary">
                <span
                  aria-hidden="true"
                  className="h-px w-2 bg-dark-primary/45"
                />
                OPTIONS
                <span
                  aria-hidden="true"
                  className="h-px w-2 bg-dark-primary/45"
                />
              </span>
            </button>
          </nav>
        </footer>
      </div>
    </ScreenContainer>
  );
}
