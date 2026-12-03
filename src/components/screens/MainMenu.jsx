import { useCallback } from "react";
import { ScreenContainer } from "../ui/ScreenContainer.jsx";
import { GAME_CONFIG } from "../../config/gameConfig.js";
import { audioManager } from "../../systems/audioManager.js";
import { CoinPill } from "../ui/CoinPill.jsx";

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
  const worldIcon =
    selectedWorld === "morning" ? "☀️" : selectedWorld === "midnight" ? "🌙" : "🌅";

  // Sab tiles ka same premium look
  const tile =
    "mm-tile group flex flex-col items-center justify-center gap-1 rounded-2xl border border-white/20 bg-gradient-to-b from-slate-700/90 to-slate-900/95 px-2 py-3 shadow-[0_5px_0_rgba(2,6,23,0.7),0_12px_20px_rgba(0,0,0,0.3)] backdrop-blur-md";

  const roundBtn =
    "mm-tile flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-slate-900/60 text-lg shadow-[0_3px_0_rgba(2,6,23,0.6)] backdrop-blur-md";

  return (
    <ScreenContainer backgroundVariant="home" className="relative">
      <style>{`
        @keyframes mm-rise { 0%{transform:translateY(22px);opacity:0} 100%{transform:translateY(0);opacity:1} }
        @keyframes mm-float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-7px)} }
        @keyframes mm-glow { 0%,100%{box-shadow:0 6px 0 #7c2d12,0 0 22px rgba(251,146,60,.45)} 50%{box-shadow:0 6px 0 #7c2d12,0 0 38px rgba(251,191,36,.9)} }
        @keyframes mm-shine { 0%{transform:translateX(-130%) skewX(-20deg)} 60%,100%{transform:translateX(420%) skewX(-20deg)} }
        .mm-rise { animation: mm-rise .5s ease-out both; }
        .mm-float { animation: mm-float 3.2s ease-in-out infinite; }
        .mm-play { position:relative; overflow:hidden; animation: mm-glow 2.2s ease-in-out infinite; transition: transform .08s; }
        .mm-play:active { transform: translateY(5px); animation:none; box-shadow:0 1px 0 #7c2d12; }
        .mm-play::after { content:''; position:absolute; top:0; left:0; width:22%; height:100%; background:rgba(255,255,255,.45); animation: mm-shine 3s ease-in-out 1s infinite; pointer-events:none; }
        .mm-tile { transition: transform .08s, box-shadow .08s; }
        .mm-tile:active { transform: translateY(4px); box-shadow: 0 0 0 transparent; }
        .mm-title { background: linear-gradient(180deg,#ffffff 0%,#fff3b0 40%,#fbbf24 100%); -webkit-background-clip:text; background-clip:text; color:transparent; filter: drop-shadow(0 3px 0 #b45309) drop-shadow(0 8px 14px rgba(0,0,0,.35)); }
      `}</style>

      {/* TOP BAR: sound/music left, coins right */}
      <div className="absolute left-3 top-3 z-10 flex gap-2">
        <button
          type="button"
          aria-label="Toggle sound"
          onClick={() => audioManager.setSoundEnabled(!soundEnabled)}
          className={roundBtn}
        >
          {soundEnabled ? "🔊" : "🔇"}
        </button>
        <button
          type="button"
          aria-label="Toggle music"
          onClick={() => audioManager.setMusicEnabled(!musicEnabled)}
          className={roundBtn}
        >
          {musicEnabled ? "🎵" : "🔕"}
        </button>
      </div>
      <CoinPill coins={totalCoins} />

      <div className="mx-auto w-[92%] max-w-md select-none text-center">
        {/* LOGO + TITLE */}
        <div className="mm-rise">
          <img
            src="/icons/skyfury-icon-192.png"
            alt="SKYFURY"
            className="mm-float mx-auto h-24 w-24 rounded-3xl border-2 border-white/40 object-cover shadow-[0_10px_24px_rgba(0,0,0,0.35)]"
            draggable="false"
          />
          <h1 className="mm-title mt-3 text-6xl font-black tracking-wider">
            SKYFURY
          </h1>
          <p className="mt-1 text-[11px] font-extrabold uppercase tracking-[0.3em] text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
            Fly high • Survive longer
          </p>
        </div>

        {/* BEST SCORE */}
        <div
          className="mm-rise mx-auto mt-5 inline-flex items-center gap-3 rounded-full border border-amber-300/50 bg-slate-900/55 py-2 pl-3 pr-5 shadow-[0_4px_0_rgba(2,6,23,0.5)] backdrop-blur-md"
          style={{ animationDelay: "100ms" }}
        >
          <span className="text-2xl leading-none">🏆</span>
          <span className="min-w-[3.5rem] text-center leading-tight">
            <span className="block text-[10px] font-bold uppercase tracking-widest text-slate-300">
              Best score
            </span>
            <span className="block text-2xl font-black tabular-nums text-amber-300">
              {bestScore}
            </span>
          </span>
        </div>

        {/* PLAY */}
        <div className="mm-rise mt-6" style={{ animationDelay: "180ms" }}>
          <button
            type="button"
            onClick={handlePlay}
            className="mm-play w-full rounded-2xl border-2 border-amber-100/70 bg-gradient-to-b from-yellow-300 via-amber-400 to-orange-500 py-4 text-2xl font-black uppercase tracking-widest text-amber-950"
            style={{ textShadow: "0 1px 0 rgba(255,255,255,.5)" }}
          >
            ▶ Start Flight
          </button>
        </div>

        {/* TILES */}
        <div
          className="mm-rise mt-6 grid grid-cols-3 gap-3"
          style={{ animationDelay: "260ms" }}
        >
          <button type="button" onClick={handleBirdSelect} className={tile}>
            <span className="flex h-11 items-center justify-center">
              <img
                src={birdImgSrc}
                alt={birdConfig?.name || "Bird"}
                className="h-10 w-12 object-contain"
                draggable="false"
              />
            </span>
            <span className="max-w-full truncate text-xs font-extrabold text-white">
              {birdConfig?.name || "Classic"}
            </span>
            <span className="text-[10px] font-bold tracking-widest text-red-400">
              {"♥".repeat(birdConfig?.lives || 1)}
            </span>
          </button>

          <button type="button" onClick={handleWorldSelect} className={tile}>
            <span className="flex h-11 items-center justify-center text-3xl">
              {worldIcon}
            </span>
            <span className="max-w-full truncate text-xs font-extrabold text-white">
              {worldConfig?.name || "Morning"}
            </span>
            <span className="text-[10px] font-bold uppercase tracking-widest text-cyan-300">
              World
            </span>
          </button>

          <button type="button" onClick={handleSettings} className={tile}>
            <span className="flex h-11 items-center justify-center text-3xl">
              ⚙️
            </span>
            <span className="text-xs font-extrabold text-white">Settings</span>
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Options
            </span>
          </button>
        </div>

        {/* FOOTER */}
        <p
          className="mm-rise mt-7 text-xs font-semibold text-white/90 drop-shadow-[0_1px_3px_rgba(0,0,0,0.6)]"
          style={{ animationDelay: "340ms" }}
        >
          Tap, click or press Space to flap
        </p>
      </div>
    </ScreenContainer>
  );
}