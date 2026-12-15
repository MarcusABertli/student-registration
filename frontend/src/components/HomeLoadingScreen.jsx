import { useEffect, useRef, useState } from "react";
import {
  isHeroSceneMounted,
  isParticleSceneReady,
  markHeroPlaybackStarted,
  subscribeHeroSceneMounted,
  subscribeParticleSceneReady,
} from "../utils/homeIntroState";

const LOGO_SRC = "/images/fest/vibranza-hero-logo.webp";
const FADE_OUT_MS = 320;
const LOADING_SCREEN_FAILSAFE_MS = 8500;

export default function HomeLoadingScreen({ onComplete }) {
  const [displayProgress, setDisplayProgress] = useState(0);
  const [fadingOut, setFadingOut] = useState(false);

  const assetProgressRef = useRef(0);
  const readinessDoneRef = useRef(false);
  const heroMountedRef = useRef(isHeroSceneMounted());
  const waveReadyRef = useRef(isParticleSceneReady());
  const timedOutRef = useRef(false);
  const completedStartedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    let active = true;
    let rafId = 0;
    let unsubReadiness = () => {};
    let unsubMounted = () => {};
    let unsubWave = () => {};
    let finishTimer = 0;
    let lastTime = performance.now();
    let currentDisplay = 0;

    const computeRealProgress = () => {
      // Combine actual page/chunk readiness (HomePage + ParticleScene) with hero asset readiness
      const pageWeight = 0.14;
      const pageShare =
        (heroMountedRef.current ? 0.07 : 0) + (waveReadyRef.current ? 0.07 : 0);
      return Math.min(1, pageShare + assetProgressRef.current * (1 - pageWeight));
    };

    const tryFinish = () => {
      if (!active || completedStartedRef.current) return;
      const ready =
        heroMountedRef.current &&
        (timedOutRef.current || (readinessDoneRef.current && waveReadyRef.current));
      if (!ready) return;

      completedStartedRef.current = true;
      currentDisplay = 1;
      setDisplayProgress(1);
      markHeroPlaybackStarted();
      setFadingOut(true);

      finishTimer = window.setTimeout(() => {
        if (active) onCompleteRef.current?.();
      }, FADE_OUT_MS);
    };

    const failsafeTimer = window.setTimeout(() => {
      if (!active || completedStartedRef.current) return;
      timedOutRef.current = true;
      tryFinish();
    }, LOADING_SCREEN_FAILSAFE_MS);

    const tickProgress = (now) => {
      if (!active) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
      lastTime = now;

      const real = computeRealProgress();
      const ready =
        heroMountedRef.current &&
        (timedOutRef.current || (readinessDoneRef.current && waveReadyRef.current));
      const cap = ready ? 1 : Math.min(0.99, real);

      if (currentDisplay < cap) {
        currentDisplay += (cap - currentDisplay) * (1 - Math.exp(-14 * dt));
        if (cap - currentDisplay < 0.003) {
          currentDisplay = cap;
        }
        setDisplayProgress(currentDisplay);
      }

      if (!completedStartedRef.current) {
        rafId = requestAnimationFrame(tickProgress);
      }
    };
    rafId = requestAnimationFrame(tickProgress);

    unsubMounted = subscribeHeroSceneMounted(() => {
      heroMountedRef.current = true;
      tryFinish();
    });

    unsubWave = subscribeParticleSceneReady(() => {
      waveReadyRef.current = true;
      tryFinish();
    });

    import("../utils/heroFramesLoader")
      .then((loader) => {
        if (!active) return;
        const mobile = loader.isMobileHeroViewport();
        unsubReadiness = loader.subscribeHeroIntroReadiness((snap) => {
          if (!active) return;
          assetProgressRef.current = snap.progress;
          if (snap.done) {
            readinessDoneRef.current = true;
            assetProgressRef.current = 1;
            tryFinish();
          }
        });
        loader.prepareHeroIntroReadiness({ mobile });
      })
      .catch(() => {
        if (!active) return;
        readinessDoneRef.current = true;
        assetProgressRef.current = 1;
        tryFinish();
      });

    return () => {
      active = false;
      cancelAnimationFrame(rafId);
      clearTimeout(finishTimer);
      clearTimeout(failsafeTimer);
      unsubReadiness();
      unsubMounted();
      unsubWave();
    };
  }, []);

  const pct = Math.min(100, Math.max(0, Math.round(displayProgress * 100)));

  return (
    <div
      role="status"
      aria-label="Loading VIBRANZA 2027"
      className={`fixed inset-0 z-[200] flex items-center justify-center bg-black px-4 transition-opacity duration-300 ${
        fadingOut ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      style={{ paddingBottom: "8vh" }}
    >
      <div className="relative flex items-center justify-center">
        <img
          src={LOGO_SRC}
          alt="VIBRANZA 2027"
          loading="eager"
          decoding="sync"
          fetchPriority="high"
          style={{ width: "min(88vw, 72vh, 760px)", height: "auto" }}
          className="relative object-contain select-none"
        />

        <div className="absolute top-[calc(100%+14px)] left-1/2 flex w-[min(280px,72vw)] -translate-x-1/2 flex-col items-center gap-2">
          <div
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-[3px] w-full overflow-hidden rounded-full bg-white/15"
          >
            <div
              className="h-full w-full origin-left bg-gradient-to-r from-[#00b473] via-[#00ff9c] to-[#9dffd6] shadow-[0_0_12px_rgba(0,255,156,0.75)]"
              style={{ transform: `scaleX(${Math.max(0.02, displayProgress).toFixed(4)})` }}
            />
          </div>
          <span className="font-mono text-[10px] tracking-[0.28em] text-[#9dffd6]/75 uppercase tabular-nums">
            Loading {pct}%
          </span>
        </div>
      </div>
    </div>
  );
}
