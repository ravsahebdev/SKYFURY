import { useCallback, useState } from "react";
import { persistence } from "../../store/persistence.js";
import { GAME_CONFIG } from "../../config/gameConfig.js";
import { audioManager } from "../../systems/audioManager.js";
import { Toggle } from "../ui/Toggle.jsx";
import { Icon } from "../ui/Icon.jsx";

// Card ka header: icon + chhota title
function SectionTitle({ icon, children }) {
  return (
    <div className="flex items-center gap-2">
      <Icon name={icon} className="h-6 w-6 text-dark-secondary" />
      <h2 className="font-grotesk text-label-sm uppercase tracking-widest text-dark-primary">
        {children}
      </h2>
    </div>
  );
}

// Toggle wali row: icon + title + hint + switch
function ToggleRow({ icon, title, hint, checked, onChange, label }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2">
        <Icon name={icon} className="h-6 w-6 text-dark-on-surface-variant" />
        <div className="flex min-w-0 flex-col">
          <span className="font-ubuntu text-title-md text-dark-on-surface">
            {title}
          </span>
          <span className="font-ubuntu text-body-sm text-dark-on-surface-variant">
            {hint}
          </span>
        </div>
      </div>
      <Toggle checked={checked} onChange={onChange} aria-label={label} />
    </div>
  );
}

const LIM = GAME_CONFIG.physicsLimits;
const DEF_GRAVITY = GAME_CONFIG.physics.gravity;
const DEF_FLAP = -GAME_CONFIG.physics.flapStrength;
const clampTo = (v, lo, hi) => Math.min(hi, Math.max(lo, Number(v) || lo));

// Slider wali row: title + value + range
function SliderRow({
  icon,
  title,
  hint,
  value,
  min,
  max,
  step,
  onChange,
  label,
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <Icon name={icon} className="h-6 w-6 text-dark-secondary" />
          <div className="flex min-w-0 flex-col">
            <span className="font-ubuntu text-title-md text-dark-on-surface">
              {title}
            </span>
            <span className="font-ubuntu text-body-sm text-dark-on-surface-variant">
              {hint}
            </span>
          </div>
        </div>
        <span className="rounded-full border border-gold-core/40 bg-dark-surface-container-high px-2 py-1 font-spacemono text-body-sm tabular-nums text-dark-primary">
          {value}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="sf-range"
        style={{ "--p": `${pct}%` }}
        aria-label={label}
      />
    </div>
  );
}

export function SettingsScreen({
  soundEnabled,
  musicEnabled,
  onBack,
  onResetProgress: _onResetProgress,
}) {
  const [musicVolume, setMusicVolume] = useState(() => persistence.getMusicVolume());
  const [sfxVolume, setSfxVolume] = useState(() => persistence.getSfxVolume());
  const [confirmReset, setConfirmReset] = useState(false);
  const [gravity, setGravity] = useState(() =>
    clampTo(
      persistence.get("skyfury_gravity", DEF_GRAVITY),
      LIM.gravity.min,
      LIM.gravity.max,
    ),
  );
  const [flap, setFlap] = useState(() =>
    clampTo(
      persistence.get("skyfury_flap", DEF_FLAP),
      LIM.flap.min,
      LIM.flap.max,
    ),
  );

  const handleGravity = useCallback((v) => {
    const val = clampTo(v, LIM.gravity.min, LIM.gravity.max);
    setGravity(val);
    persistence.set("skyfury_gravity", val);
  }, []);

  const handleFlap = useCallback((v) => {
    const val = clampTo(v, LIM.flap.min, LIM.flap.max);
    setFlap(val);
    persistence.set("skyfury_flap", val);
  }, []);

  const resetFeel = useCallback(() => {
    audioManager.playButtonClick();
    setGravity(DEF_GRAVITY);
    setFlap(DEF_FLAP);
    persistence.set("skyfury_gravity", DEF_GRAVITY);
    persistence.set("skyfury_flap", DEF_FLAP);
  }, []);

  const handleBack = useCallback(() => {
    audioManager.playButtonClick();
    onBack?.();
  }, [onBack]);

  const handleSoundToggle = useCallback((enabled) => {
    audioManager.setSoundEnabled(enabled);
  }, []);

  const handleMusicToggle = useCallback((enabled) => {
    audioManager.setMusicEnabled(enabled);
  }, []);

  const handleMusicVolumeChange = useCallback((value) => {
    setMusicVolume(value);
    audioManager.setMusicVolume(value);
  }, []);

  const handleSfxVolumeChange = useCallback((value) => {
    setSfxVolume(value);
    audioManager.setSfxVolume(value);
  }, []);
 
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

      <div className="mx-auto flex w-full max-w-md select-none flex-col gap-5 px-4 pb-8 pt-[72px]">
        {/* TITLE */}
        <div className="sf-rise flex flex-col items-center gap-1 text-center">
          <h1 className="font-grotesk text-display-md-mobile uppercase tracking-wide text-dark-primary">
            SETTINGS
          </h1>
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-0.5 w-4 rounded-full bg-gold-core/60"
            />
            <p className="font-grotesk text-label-sm uppercase tracking-widest text-dark-on-surface-variant">
              MAKE IT YOURS
            </p>
            <span
              aria-hidden="true"
              className="h-0.5 w-4 rounded-full bg-gold-core/60"
            />
          </div>
        </div>

        <main className="flex flex-col gap-4">
          {/* AUDIO */}
          <section
            aria-label="Audio settings"
            className="sf-rise specular-card flex flex-col gap-4 rounded-[20px] border border-dark-surface-bright bg-dark-surface-container p-5"
            style={{ animationDelay: "80ms" }}
          >
            <SectionTitle icon="graphic_eq">AUDIO</SectionTitle>

            {/* Background Music Volume */}
            <div className={`flex flex-col gap-2 transition-opacity duration-200 ${musicEnabled ? "" : "opacity-40 grayscale"}`}>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Icon
                    name={!musicEnabled || musicVolume === 0 ? "music_off" : "music_note"}
                    className="h-6 w-6 text-dark-secondary"
                  />
                  <span className="font-ubuntu text-title-md text-dark-on-surface">
                    Background Music
                  </span>
                </div>
                <span className="rounded-full border border-gold-core/40 bg-dark-surface-container-high px-2 py-1 font-spacemono text-body-sm tabular-nums text-dark-primary">
                  {Math.round(musicVolume * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={musicVolume}
                disabled={!musicEnabled}
                onChange={(e) => handleMusicVolumeChange(parseFloat(e.target.value))}
                className={`sf-range ${musicEnabled ? "" : "cursor-not-allowed"}`}
                style={{ "--p": `${musicVolume * 100}%` }}
                aria-label="Background Music volume"
              />
            </div>

            {/* Sound Effects Volume */}
            <div className={`flex flex-col gap-2 transition-opacity duration-200 ${soundEnabled ? "" : "opacity-40 grayscale"}`}>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Icon
                    name={!soundEnabled || sfxVolume === 0 ? "volume_off" : "volume_up"}
                    className="h-6 w-6 text-dark-secondary"
                  />
                  <span className="font-ubuntu text-title-md text-dark-on-surface">
                    Sound Effects
                  </span>
                </div>
                <span className="rounded-full border border-gold-core/40 bg-dark-surface-container-high px-2 py-1 font-spacemono text-body-sm tabular-nums text-dark-primary">
                  {Math.round(sfxVolume * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={sfxVolume}
                disabled={!soundEnabled}
                onChange={(e) => handleSfxVolumeChange(parseFloat(e.target.value))}
                className={`sf-range ${soundEnabled ? "" : "cursor-not-allowed"}`}
                style={{ "--p": `${sfxVolume * 100}%` }}
                aria-label="Sound Effects volume"
              />
            </div>

            <ToggleRow
              icon="campaign"
              title="Sound Effects"
              hint="Flap, coins, crashes"
              checked={soundEnabled}
              onChange={handleSoundToggle}
              label="Toggle sound effects"
            />

            <ToggleRow
              icon="music_note"
              title="Background Music"
              hint="In-game soundtrack"
              checked={musicEnabled}
              onChange={handleMusicToggle}
              label="Toggle background music"
            />
          </section>

          {/* GAMEPLAY FEEL */}
          <section
            aria-label="Gameplay settings"
            className="sf-rise specular-card flex flex-col gap-4 rounded-[20px] border border-dark-surface-bright bg-dark-surface-container p-5"
            style={{ animationDelay: "120ms" }}
          >
            <SectionTitle icon="graphic_eq">GAMEPLAY FEEL</SectionTitle>

            <SliderRow
              icon="arrow_downward"
              title="Gravity"
              hint="Higher = faster fall and faster game"
              value={gravity}
              min={LIM.gravity.min}
              max={LIM.gravity.max}
              step={5}
              onChange={handleGravity}
              label="Gravity"
            />
            <SliderRow
              icon="arrow_upward"
              title="Jump"
              hint="Higher = bird jumps higher with each tap"
              value={flap}
              min={LIM.flap.min}
              max={LIM.flap.max}
              step={1}
              onChange={handleFlap}
              label="Jump strength"
            />

            <button
              type="button"
              onClick={resetFeel}
              className="mt-2 self-start rounded-full border border-white/[0.06] bg-gradient-to-br from-[#242a42] to-[#161b2a] px-5 py-2.5 font-grotesk text-label-sm uppercase tracking-widest text-dark-primary shadow-[-4px_-4px_10px_rgba(255,255,255,0.06),5px_5px_12px_rgba(4,7,18,0.82),inset_1px_1px_1px_rgba(255,255,255,0.1)] transition-all duration-150 active:scale-[0.97] active:shadow-[inset_3px_3px_7px_rgba(4,7,18,0.88),inset_-2px_-2px_6px_rgba(255,255,255,0.06)]"
            >
              Reset to default
            </button>
          </section>
 
          {/* ABOUT */}
          <footer
            className="sf-rise flex flex-col gap-1 rounded-[20px] border border-dark-surface-bright/60 bg-dark-surface-container-low p-4 text-center"
            style={{ animationDelay: "240ms" }}
          >
            <span className="font-grotesk text-title-md text-dark-on-surface">
              SKYFURY
            </span>
            <span className="font-spacemono text-body-sm text-dark-primary">
              v1.0.0
            </span>
            <p className="font-ubuntu text-body-sm text-dark-on-surface-variant">
              Progress is saved automatically on your device.
            </p>
            <p className="font-ubuntu text-body-sm text-dark-on-surface-variant">
              Built with React • Vite • Tailwind • Canvas
            </p>
            <p className="font-ubuntu text-body-sm text-dark-on-surface-variant">
              PWA • Offline Ready • Installable
            </p>
          </footer>
        </main>
      </div> 
    </div>
  );
}
