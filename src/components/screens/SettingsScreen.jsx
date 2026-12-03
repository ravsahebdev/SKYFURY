import { useCallback, useState } from "react";
import { ScreenContainer } from "../ui/ScreenContainer.jsx";
import { persistence } from "../../store/persistence.js";
import { audioManager } from "../../systems/audioManager.js";

// Premium on/off switch
function Switch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-8 w-14 shrink-0 rounded-full border-2 transition-colors duration-200 ${
        checked
          ? "border-emerald-200/60 bg-gradient-to-b from-emerald-400 to-emerald-600 shadow-[0_0_14px_rgba(52,211,153,0.5)]"
          : "border-white/15 bg-slate-700"
      }`}
    >
      <span
        className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow-[0_2px_4px_rgba(0,0,0,0.5)] transition-all duration-200 ${
          checked ? "left-[calc(100%-1.65rem)]" : "left-0.5"
        }`}
      />
    </button>
  );
}

function Section({ title, icon, children, delay = 0 }) {
  return (
    <section
      className="st-rise rounded-3xl border-2 border-white/15 bg-gradient-to-b from-slate-800/95 to-slate-950/95 p-4 shadow-[0_6px_0_rgba(2,6,23,0.7),0_14px_24px_rgba(0,0,0,0.3)] backdrop-blur-md"
      style={{ animationDelay: `${delay}ms` }}
    >
      <h2 className="mb-4 flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.25em] text-amber-300">
        <span className="text-base">{icon}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Row({ icon, label, hint, children }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-black/30 text-xl">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-white">{label}</p>
        {hint && (
          <p className="truncate text-[11px] font-medium text-slate-400">
            {hint}
          </p>
        )}
      </div>
      {children}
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

  const volIcon = volume === 0 ? "🔇" : volume < 0.5 ? "🔈" : "🔊";

  return (
    <ScreenContainer backgroundVariant="menu" className="relative">
      <style>{`
        @keyframes st-rise { 0%{transform:translateY(20px);opacity:0} 100%{transform:translateY(0);opacity:1} }
        @keyframes st-pop { 0%{transform:scale(.85);opacity:0} 100%{transform:scale(1);opacity:1} }
        .st-rise { animation: st-rise .45s ease-out both; }
        .st-pop { animation: st-pop .2s ease-out both; }
        .st-btn { transition: transform .08s, box-shadow .08s; }
        .st-btn:active { transform: translateY(4px); box-shadow: 0 0 0 transparent !important; }
        .st-title { background: linear-gradient(180deg,#fff 0%,#fff3b0 45%,#fbbf24 100%); -webkit-background-clip:text; background-clip:text; color:transparent; filter: drop-shadow(0 3px 0 #b45309) drop-shadow(0 6px 10px rgba(0,0,0,.4)); }
        .st-range { -webkit-appearance:none; appearance:none; width:100%; height:12px; border-radius:999px; outline:none; cursor:pointer;
          background: linear-gradient(to right,#fde047 0%,#f59e0b var(--p),#1e293b var(--p),#1e293b 100%); box-shadow: inset 0 2px 4px rgba(0,0,0,.5); }
        .st-range::-webkit-slider-thumb { -webkit-appearance:none; width:26px; height:26px; border-radius:50%; background:linear-gradient(180deg,#fff,#fde68a); border:3px solid #f59e0b; box-shadow:0 3px 6px rgba(0,0,0,.5); }
        .st-range::-moz-range-thumb { width:22px; height:22px; border-radius:50%; background:linear-gradient(180deg,#fff,#fde68a); border:3px solid #f59e0b; box-shadow:0 3px 6px rgba(0,0,0,.5); }
      `}</style>

      {/* TOP BAR */}
      <button
        type="button"
        aria-label="Back"
        onClick={handleBack}
        className="st-btn absolute left-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-slate-900/60 text-white shadow-[0_3px_0_rgba(2,6,23,0.6)] backdrop-blur-md"
      >
        <svg
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2.5}
            d="M15 19l-7-7 7-7"
          />
        </svg>
      </button>

      <div className="mx-auto w-[92%] max-w-md select-none pt-10">
        {/* TITLE */}
        <div className="st-rise mb-6 text-center">
          <h1 className="st-title text-4xl font-black uppercase tracking-wider">
            Settings
          </h1>
          <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.3em] text-slate-400">
            Make it yours
          </p>
        </div>

        <div className="space-y-5">
          {/* AUDIO */}
          <Section title="Audio" icon="🎧" delay={80}>
            <div className="space-y-5">
              <div>
                <div className="mb-3 flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-black/30 text-xl">
                    {volIcon}
                  </span>
                  <p className="flex-1 text-sm font-bold text-white">
                    Master Volume
                  </p>
                  <span className="rounded-full border border-amber-300/40 bg-amber-400/10 px-3 py-0.5 text-sm font-black tabular-nums text-amber-300">
                    {Math.round(volume * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={volume}
                  onChange={(e) =>
                    handleVolumeChange(parseFloat(e.target.value))
                  }
                  className="st-range"
                  style={{ "--p": `${volume * 100}%` }}
                  aria-label="Master volume"
                />
              </div>

              <Row icon="🔈" label="Sound Effects" hint="Flap, coins, crashes">
                <Switch
                  checked={soundEnabled}
                  onChange={handleSoundToggle}
                  label="Toggle sound effects"
                />
              </Row>

              <Row icon="🎵" label="Background Music" hint="In-game soundtrack">
                <Switch
                  checked={musicEnabled}
                  onChange={handleMusicToggle}
                  label="Toggle background music"
                />
              </Row>
            </div>
          </Section>

          {/* DATA */}
          <Section title="Data" icon="💾" delay={160}>
            <div className="space-y-4">
              <button
                type="button"
                onClick={handleExportData}
                className="st-btn flex w-full items-center gap-3 rounded-2xl border-2 border-sky-200/30 bg-gradient-to-b from-sky-500 to-blue-700 px-4 py-3 text-left shadow-[0_5px_0_#1e3a8a,0_12px_20px_rgba(0,0,0,0.35)]"
              >
                <span className="text-2xl">📤</span>
                <span className="flex-1">
                  <span className="block text-sm font-black uppercase tracking-wider text-white">
                    Export Save
                  </span>
                  <span className="block text-[11px] font-semibold text-sky-100/80">
                    Download your progress
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  audioManager.playButtonClick();
                  setConfirmReset(true);
                }}
                className="st-btn flex w-full items-center gap-3 rounded-2xl border-2 border-red-200/30 bg-gradient-to-b from-red-500 to-red-700 px-4 py-3 text-left shadow-[0_5px_0_#7f1d1d,0_12px_20px_rgba(0,0,0,0.35)]"
              >
                <span className="text-2xl">🗑️</span>
                <span className="flex-1">
                  <span className="block text-sm font-black uppercase tracking-wider text-white">
                    Reset Progress
                  </span>
                  <span className="block text-[11px] font-semibold text-red-100/80">
                    Coins, birds and worlds
                  </span>
                </span>
              </button>
            </div>
          </Section>

          {/* ABOUT */}
          <div
            className="st-rise rounded-3xl border border-white/10 bg-black/30 px-4 py-4 text-center backdrop-blur-md"
            style={{ animationDelay: "240ms" }}
          >
            <p className="text-sm font-black tracking-widest text-white">
              SKYFURY
            </p>
            <p className="mt-0.5 text-[11px] font-bold text-amber-300">
              v1.0.0
            </p>
            <p className="mt-2 text-[11px] font-medium leading-relaxed text-slate-400">
              Progress automatically device par save hota hai.
              <br />
              Built with React • Vite • Tailwind • Canvas
              <br />
              PWA • Offline Ready • Installable
            </p>
          </div>
        </div>
      </div>

      {/* RESET CONFIRM */}
      {confirmReset && (
        <div
          className="absolute inset-0 z-20 flex items-center justify-center bg-black/70 px-6 backdrop-blur-sm"
          onClick={() => setConfirmReset(false)}
        >
          <div
            className="st-pop w-full max-w-xs rounded-3xl border-2 border-red-300/40 bg-gradient-to-b from-slate-800 to-slate-950 p-5 text-center shadow-[0_8px_0_rgba(2,6,23,0.8),0_0_40px_rgba(239,68,68,0.3)]"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="text-5xl">⚠️</div>
            <h3 className="mt-2 text-xl font-black uppercase tracking-wider text-white">
              Reset Everything?
            </h3>
            <p className="mt-2 text-sm font-medium text-slate-400">
              Saare coins, birds aur worlds delete ho jayenge. Ye wapas nahi
              hoga.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="st-btn rounded-2xl border-2 border-white/20 bg-gradient-to-b from-slate-600 to-slate-800 py-2.5 text-sm font-black uppercase tracking-wider text-white shadow-[0_4px_0_#0f172a]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={doReset}
                className="st-btn rounded-2xl border-2 border-red-200/40 bg-gradient-to-b from-red-500 to-red-700 py-2.5 text-sm font-black uppercase tracking-wider text-white shadow-[0_4px_0_#7f1d1d]"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </ScreenContainer>
  );
}
