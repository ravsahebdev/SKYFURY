import { useEffect, useState } from "react";
import { assetRegistry } from "../../utils/assetRegistry.js";
import { ScreenContainer } from "../ui/ScreenContainer.jsx";
const HOME_LOGO_SRC = "/assets/images/home-screen/skyfury_home_logo.png";

export function SplashScreen({ onComplete }) {
  const [progress, setProgress] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let mounted = true;

    const loadAssets = async () => {
      assetRegistry.setProgressCallback((p) => {
        if (mounted) setProgress(p);
      });

      await assetRegistry.preloadAll();

      if (mounted) {
        setLoaded(true);
        setTimeout(() => onComplete?.(), 500);
      }
    };

    loadAssets();

    return () => {
      mounted = false;
    };
  }, [onComplete]);

  const pct = Math.round(progress * 100);
  let starPatterColor = "#ffffff5c";
  return (
    <ScreenContainer backgroundVariant="menu">
      <style>{`
        @keyframes sp-glow { 0%,100%{opacity:.75;transform:scale(1)} 50%{opacity:1;transform:scale(1.06)} }
        @keyframes sp-rise { 0%{transform:translateY(14px);opacity:0} 100%{transform:translateY(0);opacity:1} }
        @keyframes sp-float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
        @keyframes sp-twinkle { 0%,100%{transform:scale(.8) rotate(0);opacity:.7} 50%{transform:scale(1.15) rotate(45deg);opacity:1} }
        .sp-glow { animation: sp-glow 3.2s ease-in-out infinite; }
        .sp-rise { animation: sp-rise .6s ease-out both; }
        .sp-float { animation: sp-float 3.4s ease-in-out infinite; }
        .sp-twinkle { animation: sp-twinkle 1.8s ease-in-out infinite; }
        .sp-title {
          background: linear-gradient(90deg,#FFE9A6 0%,#FFC93C 38%,#FFFFFF 58%,#9BE3FF 100%);
          -webkit-background-clip: text; background-clip: text; color: transparent;
          filter: drop-shadow(0 3px 0 rgba(120,70,0,.75)) drop-shadow(0 8px 14px rgba(0,0,0,.55));
        }
      `}</style>

      {/* Peeche ka raat jaisa asmaan */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "linear-gradient(180deg,#0B1030 0%,#0A0F28 55%,#070B1E 100%)",
        }}
      >
        {/* Icon ke peeche se nikalti kiranen */}
        <div
          className="absolute left-1/2 top-[27%] h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 opacity-50"
          style={{
            background:
              "repeating-conic-gradient(from 0deg at 50% 50%, rgba(255, 215, 140, 0.18) 0deg 5deg, transparent 5deg 15deg)",
            WebkitMaskImage:
              "radial-gradient(circle, #000 0%, transparent 68%)",
            maskImage: "radial-gradient(circle, #000 0%, transparent 68%)",
          }}
        />
      </div>

      <div className="relative z-10 w-full max-w-md px-6 text-center">
        {/* ICON */}
        <div className="sp-rise relative mx-auto mb-7 h-36 w-36">
          <div
            aria-hidden="true"
            className="sp-glow absolute -inset-5 rounded-[40px] blur-xl"
            style={{
              background:
                "radial-gradient(circle, rgba(255,190,60,.55), rgba(150,90,255,.35) 60%, transparent 75%)",
            }}
          />
          <img
            src="/icons/skyfury-icon-192.png"
            alt="SKYFURY Icon"
            draggable="false"
            className="sp-float relative h-full w-full rounded-[32px] border-2 border-amber-300/70 object-cover shadow-[0_10px_40px_rgba(255,170,40,.35)]"
          />
        </div>
        <div className="flex justify-center">
          <img
            src={HOME_LOGO_SRC}
            alt="SKYFURY"
            width={2092}
            height={751}
            draggable="false"
            fetchPriority="high"
            className="-my-1 h-auto w-[min(68vw,285px)] object-contain drop-shadow-[0_6px_16px_rgba(8,13,29,0.55)]"
          />
        </div>
        <div
          className="sp-rise mx-auto mt-4 inline-block rounded-full border border-amber-300/50 bg-black/35 px-5 py-2"
          style={{ animationDelay: "220ms" }}
        >
          <p className="font-grotesk text-xs font-bold uppercase tracking-[0.18em] text-amber-200">
            FLY HIGH. SURVIVE LONGER.
          </p>
        </div>

        {/* PROGRESS */}
        <div className="sp-rise mt-12" style={{ animationDelay: "320ms" }}>
          <div className="relative h-7 rounded-full border-2 border-slate-400/40 bg-black/50 p-[3px] shadow-[inset_0_2px_6px_rgba(0,0,0,.7)]">
            <div
              className="relative h-full rounded-full transition-all duration-500 ease-out"
              style={{
                width: `${Math.max(progress * 100, 3)}%`,
                background:
                  "linear-gradient(90deg,#FFB800 0%,#FFD34D 30%,#5FD0FF 70%,#1E9BFF 100%)",
                boxShadow:
                  "0 0 14px rgba(255,190,60,.55), 0 0 18px rgba(60,180,255,.4)",
              }}
            >
              {/* upar ki halki chamak */}
              <span className="absolute inset-x-2 top-[2px] h-[5px] rounded-full bg-white/35" />
              {/* sire par chamakta tara */}
              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  top: "50%",
                  left: "100%",
                  transform: "translate(-50%, -50%)",
                  width: 50,
                  height: 50,
                  borderRadius: "50%",
                  background: `
      radial-gradient(circle, #ffffff56 0 1%, rgba(255, 255, 255, 0.39) 1%, transparent 15%),
      radial-gradient(circle, ${starPatterColor} 0%, transparent 55%),
      linear-gradient(to right, transparent 1%, rgba(255, 255, 255, 0.59) 50%, transparent 98%) center/100% 1.5px no-repeat,
      linear-gradient(to bottom, transparent 1%, rgba(255, 255, 255, 0.47) 50%, transparent 98%) center/1.5px 100% no-repeat
    `,
                  animation: "sp-star 20s ease-in-out infinite",
                }}
              />
            </div>
          </div>
          <p className="mt-5 font-ubuntu text-lg text-slate-200/90">
            {loaded ? "Ready to fly!" : `Loading... ${pct}%`}
          </p>
        </div>

        <div className="mt-24 flex items-center justify-center gap-3 font-ubuntu text-sm text-slate-500">
          <span>v1.0.0</span>
          <span aria-hidden="true">•</span>
          <span>PWA Ready</span>
        </div>
      </div>
    </ScreenContainer>
  );
}
