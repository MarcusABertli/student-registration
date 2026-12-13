import { useEffect, useRef, useState } from "react";
import {
  BG_FRAME_COUNT,
  CHAR_FRAME_COUNT,
  getCachedHeroFrames,
  PANEL_COUNT,
  preloadHeroExperienceAssets,
  TOTAL_PRELOAD_COUNT,
  unsubscribeHeroPreload,
} from "../utils/heroFramesLoader";

export default function DoomsdayPreloader({ onComplete }) {
  const [state, setState] = useState(() => getCachedHeroFrames().progress);
  const [exiting, setExiting] = useState(false);
  const completedRef = useRef(false);

  useEffect(() => {
    const finish = (assets) => {
      if (completedRef.current) return;
      completedRef.current = true;
      setExiting(true);
      window.setTimeout(() => {
        onComplete?.(assets);
      }, 360);
    };

    const cached = getCachedHeroFrames();
    if (cached.completed) {
      setState(cached.progress);
      finish({
        bgFrames: cached.bgFrames,
        charFrames: cached.charFrames,
        panelFrames: cached.panelFrames,
      });
      return undefined;
    }

    const handleProgress = (next) => {
      setState(next);
    };

    let active = true;
    preloadHeroExperienceAssets(handleProgress).then((assets) => {
      if (active) finish(assets);
    });

    // Safety fallback in case a single image request hangs cleanly beyond 18s
    const safetyTimer = window.setTimeout(() => {
      if (active && !completedRef.current) {
        const latest = getCachedHeroFrames();
        finish({
          bgFrames: latest.bgFrames,
          charFrames: latest.charFrames,
          panelFrames: latest.panelFrames,
        });
      }
    }, 18000);

    return () => {
      active = false;
      window.clearTimeout(safetyTimer);
      unsubscribeHeroPreload(handleProgress);
    };
  }, [onComplete]);

  const pct = Math.min(100, Math.max(0, state.percent || 0));

  return (
    <div
      className={`fixed inset-0 z-[30] flex flex-col items-center justify-center bg-[#010503]/38 px-6 backdrop-blur-[2px] transition-opacity duration-400 ${
        exiting ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      aria-label="Loading VIBRANZA 2027 experience frames"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(0,255,156,0.16),rgba(1,5,3,0.58)_65%)]"
      />

      <div className="relative z-10 flex w-full max-w-md flex-col items-center text-center">
        <span className="font-mono text-[10px] font-bold tracking-[0.42em] text-[#00ff9c]/80 uppercase">
          CHRIST COLLEGE VIZHINJAM // DOOMSDAY PROTOCOL
        </span>

        <h1 className="mt-3 font-['Orbitron',sans-serif] text-xl font-extrabold tracking-[0.28em] text-[#eafff6] uppercase sm:text-2xl">
          VIBRANZA // DOOMSDAY 2027
        </h1>

        <div className="vhero-loading-bar mt-6 !h-[4px] !w-full max-w-[360px]">
          <i
            style={{
              width: `${pct}%`,
              background: "linear-gradient(90deg, #00b473 0%, #00ff9c 65%, #9dffd6 100%)",
              boxShadow: "0 0 18px rgba(0, 255, 156, 0.7)",
            }}
          />
        </div>

        <div className="mt-4 flex w-full max-w-[360px] items-center justify-between font-mono text-[11px] tracking-[0.2em] text-[#9dffd6]/80 uppercase">
          <span>
            LOADING FRAMES · {state.loaded || 0} / {state.total || TOTAL_PRELOAD_COUNT}
          </span>
          <span className="font-bold text-[#00ff9c]">{pct}%</span>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-4 font-mono text-[9px] tracking-[0.22em] text-[#aebbb5]/65 uppercase">
          <span>SCENE {state.bgLoaded || 0}/{BG_FRAME_COUNT}</span>
          <span>•</span>
          <span>CHARACTER {state.charLoaded || 0}/{CHAR_FRAME_COUNT}</span>
          <span>•</span>
          <span>PANELS {state.panelsLoaded || 0}/{PANEL_COUNT}</span>
        </div>
      </div>
    </div>
  );
}
