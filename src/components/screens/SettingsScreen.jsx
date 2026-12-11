import { useCallback, useState } from "react";
import { persistence } from "../../store/persistence.js";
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
          <span className="font-ubuntu text-title-md text-dark-on-surface">{title}</span>
          <span className="font-ubuntu text-body-sm text-dark-on-surface-variant">{hint}</span>
        </div>
      </div>
      <Toggle checked={checked} onChange={onChange} aria-label={label} />
    </div>
  );
}

export function SettingsScreen({
  soundEnabled,
  musicEnabled,
  masterVolume,
  onBack,
  onResetProgress,
}) {
  const [volume, setVolume] = useState(masterVolume);
  const [confirmReset, setConfirmReset] = useState(false);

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

  const handleVolumeChange = useCallback((value) => {
    setVolume(value);
    audioManager.setMasterVolume(value);
  }, []);

  const doReset = useCallback(() => {
    audioManager.playButtonClick();
    persistence.clear();
    setConfirmReset(false);
    onResetProgress?.();
  }, [onResetProgress]);

  const handleExportData = useCallback(() => {
    audioManager.playButtonClick();
    const data = persistence.exportData();
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "skyfury-save.json";
    a.click();
    URL.revokeObjectURL(url);
  }, []);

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

      <div className="mx-auto flex w-full max-w-md select-none flex-col gap-5 px-4 pb-8 pt-[72px]">
        {/* TITLE */}
        <div className="sf-rise flex flex-col items-center gap-1 text-center">
          <h1 className="font-grotesk text-display-md-mobile uppercase tracking-wide text-dark-primary">
            SETTINGS
          </h1>
          <div className="flex items-center gap-2">
            <span aria-hidden="true" className="h-0.5 w-4 rounded-full bg-gold-core/60" />
            <p className="font-grotesk text-label-sm uppercase tracking-widest text-dark-on-surface-variant">
              MAKE IT YOURS
            </p>
            <span aria-hidden="true" className="h-0.5 w-4 rounded-full bg-gold-core/60" />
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

            {/* Master volume */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Icon
                    name={volume === 0 ? "volume_off" : "volume_up"}
                    className="h-6 w-6 text-dark-secondary"
                  />
                  <span className="font-ubuntu text-title-md text-dark-on-surface">
                    Master Volume
                  </span>
                </div>
                <span className="rounded-full border border-gold-core/40 bg-dark-surface-container-high px-2 py-1 font-spacemono text-body-sm tabular-nums text-dark-primary">
                  {Math.round(volume * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={volume}
                onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                className="sf-range"
                style={{ "--p": `${volume * 100}%` }}
                aria-label="Master volume"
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

          {/* DATA */}
          <section
            aria-label="Data management"
            className="sf-rise specular-card flex flex-col gap-3 rounded-[20px] border border-dark-surface-bright bg-dark-surface-container p-5"
            style={{ animationDelay: "160ms" }}
          >
            <SectionTitle icon="save">DATA</SectionTitle>

            <button
              type="button"
              onClick={handleExportData}
              className="flex min-h-14 w-full items-center justify-start gap-3 rounded-[20px] border-b-4 border-light-secondary bg-dark-secondary-container px-4 py-3 text-left text-dark-on-secondary-container transition-transform duration-100 hover:brightness-105 active:translate-y-0.5"
            >
              <Icon name="download" className="h-7 w-7" />
              <span className="flex flex-col">
                <span className="font-grotesk text-label-lg uppercase">EXPORT SAVE</span>
                <span className="font-ubuntu text-body-sm">Download your progress</span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                audioManager.playButtonClick();
                setConfirmReset(true);
              }}
              className="flex min-h-14 w-full items-center justify-start gap-3 rounded-[20px] border border-crimson-core/40 bg-dark-error-container px-4 py-3 text-left text-dark-on-error-container transition-transform duration-100 hover:brightness-110 active:translate-y-0.5"
            >
              <Icon name="delete_forever" className="h-7 w-7" />
              <span className="flex flex-col">
                <span className="font-grotesk text-label-lg uppercase">RESET PROGRESS</span>
                <span className="font-ubuntu text-body-sm">Coins, birds and worlds</span>
              </span>
            </button>
          </section>

          {/* ABOUT */}
          <footer
            className="sf-rise flex flex-col gap-1 rounded-[20px] border border-dark-surface-bright/60 bg-dark-surface-container-low p-4 text-center"
            style={{ animationDelay: "240ms" }}
          >
            <span className="font-grotesk text-title-md text-dark-on-surface">SKYFURY</span>
            <span className="font-spacemono text-body-sm text-dark-primary">v1.0.0</span>
            <p className="font-ubuntu text-body-sm text-dark-on-surface-variant">
              Progress automatically device par save hota hai.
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

      {/* RESET CONFIRM */}
      {confirmReset && (
        <div
          className="fixed inset-0 z-20 mx-auto flex max-w-[500px] items-center justify-center bg-dark-surface-container-lowest/80 px-6 backdrop-blur-sm"
          onClick={() => setConfirmReset(false)}
        >
          <div
            className="sf-rise specular-card w-full max-w-xs rounded-[28px] border border-crimson-core/40 bg-dark-surface-container p-5 text-center"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-[20px] border border-crimson-core/40 bg-dark-error-container/60">
              <Icon name="warning" fill className="h-8 w-8 text-dark-on-error-container" />
            </div>
            <h3 className="mt-3 font-grotesk text-headline-md uppercase tracking-wide text-dark-on-surface">
              Reset Everything?
            </h3>
            <p className="mt-2 font-ubuntu text-body-md text-dark-on-surface-variant">
              Saare coins, birds aur worlds delete ho jayenge. Ye wapas nahi hoga.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-11 rounded-[20px] border border-dark-surface-bright bg-dark-surface-container-high py-3 font-grotesk text-label-lg uppercase tracking-wider text-dark-on-surface transition-transform duration-100 active:translate-y-0.5"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={doReset}
                className="min-h-11 rounded-[20px] border border-crimson-core/40 bg-dark-error-container py-3 font-grotesk text-label-lg uppercase tracking-wider text-dark-on-error-container transition-transform duration-100 active:translate-y-0.5"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
