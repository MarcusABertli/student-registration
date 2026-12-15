import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { FEST_CONFIG } from "../utils/festConfig";
import { setBgWaveOccluded, subscribeScroll } from "../utils/animations";
import {
  BG_FRAME_COUNT,
  CHAR_FRAME_COUNT,
  bgFrameSrc,
  charFrameSrc,
  getHeroBgOnlyFrame,
  getSynchronizedHeroFrames,
  onHeroFrameReady,
  preloadHeroEntryFrames,
  warmHeroBitmapWindow,
} from "../utils/heroFramesLoader";

/**
 * VIBRANZA Unified Doomsday Scroll Hero (Zones A -> C):
 *   Zone A (0.00 -> 0.105): Pitch-Black + Big Bright Silver Wave-Reactive VIBRANZA Logo (fast scroll transition)
 *   Zone B (0.095 -> 0.478): Pitch-Black Pure White/Silver Wave "VIBRANZA" wordmark
 *   Zone C (0.448 -> 1.00): Illuminated 151-Frame Hero (bgCanvas z-1 -> VIBRANZA z-3 -> lit Doom z-5 -> Finale/CTA z-9)
 * Smoothness Engine: CacheStorage blobs + off-main-thread downscaled ImageBitmaps + continuous damped RAF lerping.
 */
const FRAME_COUNT = BG_FRAME_COUNT;

const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (edge0, edge1, x) => {
  const t = clamp((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

function getSourceDims(source) {
  if (!source) return { w: 0, h: 0 };
  if (typeof ImageBitmap !== "undefined" && source instanceof ImageBitmap) {
    return { w: source.width, h: source.height };
  }
  if (source.complete && source.naturalWidth) {
    return { w: source.naturalWidth, h: source.naturalHeight };
  }
  return { w: 0, h: 0 };
}

function drawCoverDrawable(canvas, source, clearFirst = false) {
  if (!canvas || !source) return false;
  const { w: sw, h: sh } = getSourceDims(source);
  if (!sw || !sh) return false;

  const ctx = canvas.getContext("2d", { alpha: clearFirst });
  if (!ctx) return false;

  // Cap DPR at 1 for mobile/integrated-GPU performance while preserving crisp 1:1 canvas blits
  const dpr = Math.min(window.devicePixelRatio || 1, 1);
  const w = canvas.clientWidth || window.innerWidth;
  const h = canvas.clientHeight || window.innerHeight;
  const targetW = Math.max(1, Math.round(w * dpr));
  const targetH = Math.max(1, Math.round(h * dpr));
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  if (clearFirst) {
    ctx.clearRect(0, 0, targetW, targetH);
  }

  const zoom = w < 768 ? 1.3 : 1;
  const scale = Math.max(targetW / sw, targetH / sh) * zoom;
  const dw = sw * scale;
  const dh = sh * scale;
  ctx.drawImage(source, (targetW - dw) / 2, (targetH - dh) / 2, dw, dh);
  return true;
}

export default function VibranzaHeroScroll({
  onExploreEvents,
  onChromeReveal,
}) {
  const sectionRef = useRef(null);
  const bgCanvasRef = useRef(null);
  const charCanvasRef = useRef(null);
  const finaleCanvasRef = useRef(null);
  const bgDepthRef = useRef(null);
  const charDepthRef = useRef(null);
  const finaleDepthRef = useRef(null);
  const finaleLayerRef = useRef(null);
  const finalePulseRef = useRef(null);
  const darkVeilRef = useRef(null);
  const glowDepthRef = useRef(null);
  const betweenTitleRef = useRef(null);
  const introLogoRef = useRef(null);
  const whiteWaveRef = useRef(null);
  const fgDepthRef = useRef(null);
  const ctaRef = useRef(null);
  const cueRef = useRef(null);
  const scrubFillRef = useRef(null);
  const hudWrapRef = useRef(null);

  const lastPaintedProgressRef = useRef(-1);
  const chromeVisibleRef = useRef(null);
  const waveZoneRef = useRef("logo");
  const lastDrawRef = useRef({
    syncIdx: -1,
    bgKey: "",
    charKey: "",
    finaleKey: "",
    exactDrawn: false,
    finaleExact: false,
  });
  const prevFrameIdxRef = useRef(0);
  const scrollDirRef = useRef(1);
  const activeRenderStateRef = useRef({ heroReveal: 0, frameIdx: 0, morphT: 0 });

  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Immediate progressive seed of Zone C entry + 2-frame keyframe spine (non-blocking)
  useEffect(() => {
    if (reduced) return undefined;
    preloadHeroEntryFrames();
    return undefined;
  }, [reduced]);

  // 3D pointer parallax: lockstep across bgCanvas, lit charCanvas, pauses when offscreen or settled
  useEffect(() => {
    if (reduced || typeof window === "undefined") return undefined;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (!finePointer) return undefined;

    const section = sectionRef.current;
    if (!section) return undefined;

    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    let rafId = 0;
    let inView = true;
    let prevTime = performance.now();

    const applyDepth = (x, y) => {
      const stageTransform = `translate3d(${(-x * 18).toFixed(2)}px, ${(-y * 12).toFixed(2)}px, -20px) rotateX(${(y * 2.4).toFixed(3)}deg) rotateY(${(-x * 3.1).toFixed(3)}deg) scale(1.085)`;

      if (bgDepthRef.current) {
        bgDepthRef.current.style.transform = stageTransform;
      }
      if (charDepthRef.current) {
        charDepthRef.current.style.transform = stageTransform;
      }
      if (finaleDepthRef.current) {
        finaleDepthRef.current.style.transform = stageTransform;
      }
      if (glowDepthRef.current) {
        glowDepthRef.current.style.transform = `translate3d(${(x * 30).toFixed(2)}px, ${(y * 20).toFixed(2)}px, 0)`;
      }
      if (betweenTitleRef.current) {
        const px = x * 16;
        const py = y * 10;
        const p = Number(betweenTitleRef.current.dataset.heroProgress || 0);
        betweenTitleRef.current.dataset.parallaxX = px.toFixed(2);
        betweenTitleRef.current.dataset.parallaxY = py.toFixed(2);
        betweenTitleRef.current.style.transform = `translate3d(${px.toFixed(1)}px, ${(py - p * 82).toFixed(1)}px, 0) scale(${(1 - p * 0.14).toFixed(4)})`;
      }
      if (fgDepthRef.current) {
        fgDepthRef.current.style.transform = `translate3d(${(x * 14).toFixed(2)}px, ${(y * 9).toFixed(2)}px, 36px) rotateX(${(y * 1.1).toFixed(3)}deg) rotateY(${(-x * 1.4).toFixed(3)}deg)`;
      }
    };

    const animateDepth = (now) => {
      rafId = 0;
      if (!inView || document.hidden) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) * 0.001));
      prevTime = now;

      const alpha = 1 - Math.exp(-7.5 * dt);
      current.x += (target.x - current.x) * alpha;
      current.y += (target.y - current.y) * alpha;

      const settled =
        Math.abs(target.x - current.x) < 0.00025 &&
        Math.abs(target.y - current.y) < 0.00025;
      if (settled) {
        current.x = target.x;
        current.y = target.y;
      }

      applyDepth(current.x, current.y);
      if (!settled) {
        rafId = requestAnimationFrame(animateDepth);
      }
    };

    const scheduleDepth = () => {
      if (!rafId && inView && !document.hidden) {
        prevTime = performance.now();
        rafId = requestAnimationFrame(animateDepth);
      }
    };

    const onPointerMove = (e) => {
      const vw = window.innerWidth || 1;
      const vh = window.innerHeight || 1;
      target.x = clamp((e.clientX / vw - 0.5) * 2, -1, 1);
      target.y = clamp((e.clientY / vh - 0.5) * 2, -1, 1);
      scheduleDepth();
    };

    const onPointerLeave = () => {
      target.x = 0;
      target.y = 0;
      scheduleDepth();
    };

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              inView = Boolean(entries[0]?.isIntersecting);
              if (inView) scheduleDepth();
            },
            { threshold: 0 }
          )
        : null;
    io?.observe(section);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      io?.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
    };
  }, [reduced]);

  // Unified Damped RAF Timeline Renderer (tau = 0.33s exponential scrub smoothing)
  useEffect(() => {
    if (reduced) return undefined;
    const section = sectionRef.current;
    const bgCanvas = bgCanvasRef.current;
    const charCanvas = charCanvasRef.current;
    const finaleCanvas = finaleCanvasRef.current;
    if (!section || !bgCanvas || !charCanvas) return undefined;

    const SCRUB_TAU = 0.33;
    const SETTLE_EPSILON = 0.0004;

    let scrubRafId = 0;
    let frameReadyRafId = 0;
    let targetProgress = 0;
    let lastTargetProgress = 0;
    let displayedProgress = 0;
    let prevScrubTime = performance.now();

    const renderScene = (p) => {
      // Notify App/Home chrome visibility cleanly only on threshold crossings
      const chromeOn = p >= 0.45;
      if (chromeVisibleRef.current !== chromeOn) {
        chromeVisibleRef.current = chromeOn;
        onChromeReveal?.(chromeOn);
      }

      // 1) Dark Veil: pure pitch black behind Zone A logo & Zone B "VIBRANZA" -> dissolves into Zone C hero
      if (darkVeilRef.current) {
        const revealFade = 1 - smoothstep(0.452, 0.492, p);
        darkVeilRef.current.style.backgroundColor = "rgb(0, 0, 0)";
        darkVeilRef.current.style.opacity = revealFade.toFixed(3);
        darkVeilRef.current.style.visibility = revealFade > 0.005 ? "visible" : "hidden";
      }

      // 2) Zone A: Big Bright Silver Wave-Reactive VIBRANZA Logo (short scroll span -> quickly reveals "VIBRANZA" text)
      if (introLogoRef.current) {
        const logoOut = 1 - smoothstep(0.068, 0.105, p);
        const logoT = smoothstep(0.0, 0.105, p);
        const logoScale = lerp(1.0, 1.06, logoT);
        const logoY = lerp(0, -16, logoT);
        introLogoRef.current.style.visibility = logoOut > 0.008 ? "visible" : "hidden";
        introLogoRef.current.style.opacity = logoOut.toFixed(3);
        introLogoRef.current.style.transform = `translate3d(0, ${logoY.toFixed(1)}px, 0) scale(${logoScale.toFixed(4)})`;
      }

      // 3) Zone B: Pitch-Black Large Bright Pure White Wave "VIBRANZA" (0.098 -> 0.478)
      if (whiteWaveRef.current) {
        const waveIn = smoothstep(0.098, 0.138, p);
        const waveOut = 1 - smoothstep(0.438, 0.478, p);
        const waveOp = Math.min(waveIn, waveOut);
        const waveT = smoothstep(0.098, 0.465, p);
        const waveScale = lerp(0.95, 1.05, waveT);
        whiteWaveRef.current.style.visibility = waveOp > 0.01 ? "visible" : "hidden";
        whiteWaveRef.current.style.opacity = waveOp.toFixed(3);
        whiteWaveRef.current.style.transform = `translate3d(0, ${lerp(18, -14, waveT).toFixed(1)}px, 0) scale(${waveScale.toFixed(4)})`;
      }

      const nextZone = p >= 0.098 ? "wordmark" : "logo";
      if (waveZoneRef.current !== nextZone) {
        waveZoneRef.current = nextZone;
        window.dispatchEvent(new Event("vb27:wave-pulse"));
      }

      // 4) Zone C: Illuminated Hero (151 dual bg/char frames -> Comic-Ink Finale Morph into frame_0152.webp)
      const heroReveal = smoothstep(0.448, 0.488, p);
      const heroT = clamp((p - 0.46) / 0.54);
      const scrubT = clamp(heroT / 0.9);
      const frameIdx = Math.min(CHAR_FRAME_COUNT - 1, Math.round(scrubT * (CHAR_FRAME_COUNT - 1)));
      const morphT = smoothstep(0.885, 0.985, heroT);

      if (frameIdx !== prevFrameIdxRef.current) {
        scrollDirRef.current = frameIdx > prevFrameIdxRef.current ? 1 : -1;
        prevFrameIdxRef.current = frameIdx;
      }
      activeRenderStateRef.current = { heroReveal, frameIdx, morphT };

      if (bgDepthRef.current) {
        bgDepthRef.current.style.visibility = heroReveal > 0.008 ? "visible" : "hidden";
        bgDepthRef.current.style.opacity = heroReveal.toFixed(3);
      }
      if (charDepthRef.current) {
        const charOp = heroReveal * (1 - morphT);
        charDepthRef.current.style.visibility = charOp > 0.008 ? "visible" : "hidden";
        charDepthRef.current.style.opacity = charOp.toFixed(3);
      }
      if (glowDepthRef.current) {
        glowDepthRef.current.style.visibility = heroReveal > 0.008 ? "visible" : "hidden";
        glowDepthRef.current.style.opacity = heroReveal.toFixed(3);
      }

      if (heroReveal <= 0.008) {
        lastDrawRef.current.syncIdx = -1;
      } else {
        const needChar = morphT < 0.995;
        const sync = getSynchronizedHeroFrames(
          frameIdx,
          lastDrawRef.current.syncIdx,
          scrollDirRef.current,
          needChar
        );
        lastDrawRef.current.exactDrawn = sync.exact;

        if (sync.resolvedIdx >= 0 && sync.bgSource) {
          lastDrawRef.current.syncIdx = sync.resolvedIdx;
          const sizeSig = `${window.innerWidth}x${window.innerHeight}`;
          const bgBmp =
            typeof ImageBitmap !== "undefined" && sync.bgSource instanceof ImageBitmap;
          const nextBgKey = `${sync.resolvedIdx}:${bgBmp ? "bmp" : "img"}:${sizeSig}`;
          if (lastDrawRef.current.bgKey !== nextBgKey) {
            if (drawCoverDrawable(bgCanvas, sync.bgSource, false)) {
              lastDrawRef.current.bgKey = nextBgKey;
            }
          }

          if (needChar && sync.charSource) {
            const charBmp =
              typeof ImageBitmap !== "undefined" && sync.charSource instanceof ImageBitmap;
            const nextCharKey = `${sync.resolvedIdx}:${charBmp ? "bmp" : "img"}:${sizeSig}`;
            if (lastDrawRef.current.charKey !== nextCharKey) {
              if (drawCoverDrawable(charCanvas, sync.charSource, true)) {
                lastDrawRef.current.charKey = nextCharKey;
              }
            }
          }
        }
      }

      // 4b) Comic-Ink Finale Morph into frame_0152.webp with kinetic zoom settle & Doomsday shockwave pulse
      if (finaleLayerRef.current && finaleCanvas) {
        const finaleVis = morphT > 0.005 && heroReveal > 0.008;
        finaleLayerRef.current.style.visibility = finaleVis ? "visible" : "hidden";
        finaleLayerRef.current.style.opacity = (morphT * heroReveal).toFixed(3);

        if (finaleVis) {
          const finaleIdx = BG_FRAME_COUNT - 1;
          const finaleFrame = getHeroBgOnlyFrame(finaleIdx);
          lastDrawRef.current.finaleExact = finaleFrame.exact;
          const fBmp =
            typeof ImageBitmap !== "undefined" && finaleFrame.source instanceof ImageBitmap;
          if (finaleFrame.source) {
            const nextFinaleKey = `${finaleFrame.resolvedIdx}:${fBmp ? "bmp" : "img"}:${window.innerWidth}x${window.innerHeight}`;
            if (lastDrawRef.current.finaleKey !== nextFinaleKey) {
              if (drawCoverDrawable(finaleCanvas, finaleFrame.source, false)) {
                lastDrawRef.current.finaleKey = nextFinaleKey;
              }
            }
          }

          const morphZoom = lerp(1.048, 1.0, morphT);
          const flash = Math.sin(morphT * Math.PI);
          finaleLayerRef.current.style.transform = `scale(${morphZoom.toFixed(4)})`;
          finaleLayerRef.current.style.filter =
            morphT < 0.992
              ? `contrast(${lerp(1.26, 1.0, morphT).toFixed(3)}) brightness(${(1 + flash * 0.24).toFixed(3)})`
              : "none";

          if (finalePulseRef.current) {
            finalePulseRef.current.style.opacity = (flash * 0.65).toFixed(3);
            finalePulseRef.current.style.transform = `translate(-50%, -50%) scale(${lerp(0.28, 1.9, morphT).toFixed(3)})`;
          }
        } else if (finalePulseRef.current) {
          finalePulseRef.current.style.opacity = "0";
        }
      }

      // Between-layer VIBRANZA illuminates cleanly behind lit Doom and recedes smoothly
      if (betweenTitleRef.current) {
        const btIn = smoothstep(0.46, 0.495, p);
        const btOut = 1 - smoothstep(0.555, 0.625, p);
        const titleOp = Math.min(btIn, btOut);
        const px = Number(betweenTitleRef.current.dataset.parallaxX || 0);
        const py = Number(betweenTitleRef.current.dataset.parallaxY || 0);
        betweenTitleRef.current.dataset.heroProgress = heroT.toFixed(4);
        betweenTitleRef.current.style.visibility = titleOp > 0.008 ? "visible" : "hidden";
        betweenTitleRef.current.style.opacity = titleOp.toFixed(3);
        betweenTitleRef.current.style.transform = `translate3d(${px.toFixed(1)}px, ${(py - heroT * 82).toFixed(1)}px, 0) scale(${(1 - heroT * 0.14).toFixed(4)})`;
      }

      // Bottom Scroll Cue shows right at start of Reality Beats & gently exits once scrolling
      if (cueRef.current) {
        const cueOp = 1 - smoothstep(0.015, 0.065, p);
        cueRef.current.style.opacity = cueOp.toFixed(3);
      }

      if (hudWrapRef.current) {
        hudWrapRef.current.style.opacity = heroReveal.toFixed(3);
      }
      if (scrubFillRef.current) {
        scrubFillRef.current.style.transform = `scaleX(${heroT.toFixed(4)})`;
      }
      if (ctaRef.current) {
        const o = clamp((heroT - 0.68) / 0.14);
        ctaRef.current.style.opacity = o.toFixed(3);
        ctaRef.current.style.transform = `translate3d(0, ${((1 - o) * 28).toFixed(1)}px, 0)`;
        ctaRef.current.style.pointerEvents = o > 0.5 ? "auto" : "none";
      }
    };

    const computeTargetProgress = () => {
      const rect = section.getBoundingClientRect();
      const total = section.offsetHeight - window.innerHeight;
      return total > 0 ? clamp(-rect.top / total) : 0;
    };

    const warmAtTarget = (tp, prevTp) => {
      if (tp < 0.2) return;
      const tHeroT = clamp((tp - 0.46) / 0.54);
      const tScrubT = clamp(tHeroT / 0.9);
      const tFrameIdx = Math.min(
        CHAR_FRAME_COUNT - 1,
        Math.round(tScrubT * (CHAR_FRAME_COUNT - 1))
      );
      const dir = tp === prevTp ? scrollDirRef.current : tp > prevTp ? 1 : -1;
      warmHeroBitmapWindow(
        tHeroT > 0.82 ? BG_FRAME_COUNT - 1 : tFrameIdx,
        dir
      );
    };

    // Occlude ParticleScene background continuously while opaque pitch-black Zone A/B or Zone C covers viewport (no gaps)
    const updateHeroOcclusion = () => {
      const rect = section.getBoundingClientRect();
      const coversViewport = rect.top <= 2 && rect.bottom >= window.innerHeight - 2;
      const nextEl = section.nextElementSibling;
      const bridgesToOpaqueNext =
        Boolean(nextEl && nextEl.id === "event-showcase") &&
        rect.top <= 2 &&
        rect.bottom > 0 &&
        (() => {
          const nr = nextEl.getBoundingClientRect();
          return nr.top <= rect.bottom + 2 && nr.bottom >= window.innerHeight - 2;
        })();
      setBgWaveOccluded("hero", coversViewport || bridgesToOpaqueNext);
    };

    const snapNow = () => {
      if (scrubRafId) {
        cancelAnimationFrame(scrubRafId);
        scrubRafId = 0;
      }
      const nextP = computeTargetProgress();
      lastTargetProgress = targetProgress;
      targetProgress = nextP;
      displayedProgress = nextP;
      warmAtTarget(nextP, lastTargetProgress);
      lastPaintedProgressRef.current = nextP;
      renderScene(displayedProgress);
      updateHeroOcclusion(displayedProgress);
    };

    const stepScrub = (now) => {
      scrubRafId = 0;
      if (document.hidden) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - prevScrubTime) * 0.001));
      prevScrubTime = now;

      const diff = targetProgress - displayedProgress;
      if (Math.abs(diff) < SETTLE_EPSILON) {
        displayedProgress = targetProgress;
      } else {
        displayedProgress += diff * (1 - Math.exp(-dt / SCRUB_TAU));
        if (Math.abs(targetProgress - displayedProgress) < SETTLE_EPSILON) {
          displayedProgress = targetProgress;
        }
      }

      if (
        Math.abs(displayedProgress - lastPaintedProgressRef.current) >= 0.0001 ||
        displayedProgress === targetProgress
      ) {
        lastPaintedProgressRef.current = displayedProgress;
        renderScene(displayedProgress);
      }
      updateHeroOcclusion(displayedProgress);

      if (displayedProgress !== targetProgress) {
        scrubRafId = requestAnimationFrame(stepScrub);
      }
    };

    const scheduleScrub = () => {
      if (!scrubRafId && !document.hidden && displayedProgress !== targetProgress) {
        prevScrubTime = performance.now();
        scrubRafId = requestAnimationFrame(stepScrub);
      }
    };

    const onScroll = () => {
      if (document.hidden) return;
      const nextP = computeTargetProgress();
      lastTargetProgress = targetProgress;
      targetProgress = nextP;
      warmAtTarget(targetProgress, lastTargetProgress);
      if (Math.abs(targetProgress - displayedProgress) < SETTLE_EPSILON) {
        if (scrubRafId) {
          cancelAnimationFrame(scrubRafId);
          scrubRafId = 0;
        }
        if (displayedProgress !== targetProgress) {
          displayedProgress = targetProgress;
          lastPaintedProgressRef.current = displayedProgress;
          renderScene(displayedProgress);
        }
        updateHeroOcclusion(displayedProgress);
        return;
      }
      scheduleScrub();
    };

    // Pre-size Zone C canvases up front at DPR 1
    const syncCanvasDimensions = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1);
      [bgCanvas, charCanvas, finaleCanvas].forEach((cvs) => {
        if (!cvs) return;
        const w = cvs.clientWidth || window.innerWidth;
        const h = cvs.clientHeight || window.innerHeight;
        const tw = Math.max(1, Math.round(w * dpr));
        const th = Math.max(1, Math.round(h * dpr));
        if (cvs.width !== tw || cvs.height !== th) {
          cvs.width = tw;
          cvs.height = th;
        }
      });
    };
    syncCanvasDimensions();

    // First paint snaps immediately (no lag)
    snapNow();

    const unsubScroll = subscribeScroll(onScroll);

    // Frame-ready redraws redraw strictly at smoothed displayedProgress (never snap)
    const unsubFrameReady = onHeroFrameReady(({ kind, idx }) => {
      const cur = activeRenderStateRef.current;
      if (cur.heroReveal <= 0.008) return;
      const isNeededFinale =
        kind === "bg" && cur.morphT > 0.005 && idx === BG_FRAME_COUNT - 1;
      if (
        !lastDrawRef.current.exactDrawn ||
        (isNeededFinale && !lastDrawRef.current.finaleExact) ||
        Math.abs(idx - cur.frameIdx) <= 2
      ) {
        if (!frameReadyRafId && !document.hidden) {
          frameReadyRafId = requestAnimationFrame(() => {
            frameReadyRafId = 0;
            renderScene(displayedProgress);
          });
        }
      }
    });

    const onResize = () => {
      syncCanvasDimensions();
      lastDrawRef.current = {
        syncIdx: -1,
        bgKey: "",
        charKey: "",
        finaleKey: "",
        exactDrawn: false,
        finaleExact: false,
      };
      snapNow();
    };
    const onHashChange = () => {
      snapNow();
    };
    const onVisibilityChange = () => {
      if (!document.hidden && displayedProgress !== targetProgress) {
        scheduleScrub();
      }
    };

    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("hashchange", onHashChange, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      cancelAnimationFrame(scrubRafId);
      cancelAnimationFrame(frameReadyRafId);
      setBgWaveOccluded("hero", false);
      unsubScroll();
      unsubFrameReady();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("hashchange", onHashChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [reduced, onChromeReveal]);

  if (reduced) {
    return (
      <section id="hero" className="vhero vhero--static bg-black">
        <img
          className="vhero-video z-[1]"
          src={bgFrameSrc(74)}
          alt=""
          aria-hidden="true"
        />
        <div className="pointer-events-none absolute inset-0 z-[3] flex flex-col items-center justify-center px-4 text-center">
          <HeroBetweenTitle />
        </div>
        <img
          className="vhero-video z-[5]"
          src={charFrameSrc(74)}
          alt="Doctor Doom foreground"
        />
      </section>
    );
  }

  return (
    <section id="hero" ref={sectionRef} className="vhero-scroll">
      {/* Sticky Stage 1 (z-5): Dark Reality Text Nodes + White Wave Source + Illuminated 151-Frame Hero */}
      <div className="vhero-sticky z-[5]">
        {/* Layer 1 (z-1): Background 151 Frames */}
        <div
          ref={bgDepthRef}
          className="absolute inset-0 z-[1] will-change-[transform,opacity]"
          style={{ transform: "scale(1.085)", opacity: 0 }}
        >
          <canvas
            ref={bgCanvasRef}
            className="vhero-canvas"
            aria-label="VIBRANZA 2027 atmospheric hero backdrop"
          />
        </div>

        {/* Layer 2 (z-2): Dynamic Emerald Rim Atmospheric Glow */}
        <div
          ref={glowDepthRef}
          className="pointer-events-none absolute -inset-24 z-[2] will-change-[transform,opacity]"
          style={{
            opacity: 0,
            background:
              "radial-gradient(circle at 52% 46%, rgba(0, 255, 156, 0.2) 0%, rgba(8, 59, 42, 0.1) 36%, transparent 66%)",
            mixBlendMode: "screen",
          }}
          aria-hidden="true"
        />

        {/* Layer 3 (z-3): Massive VIBRANZA Title Placed IN BETWEEN Background and Character */}
        <div
          ref={betweenTitleRef}
          className="pointer-events-none absolute inset-0 z-[3] flex flex-col items-center justify-center px-4 text-center will-change-[transform,opacity]"
          style={{ paddingBottom: "8vh", visibility: "hidden", opacity: 0 }}
        >
          <HeroBetweenTitle />
        </div>

        {/* Zone A / B Veil (z-4): Pure Pitch Black (#000) behind Logo & VIBRANZA Wordmark -> Dissolves for Hero */}
        <div
          ref={darkVeilRef}
          className="pointer-events-none absolute inset-0 z-[4] will-change-[opacity]"
          style={{ backgroundColor: "rgb(0, 0, 0)", opacity: 1 }}
          aria-hidden="true"
        />

        {/* Layer 4 (z-5): Illuminated Transparent Character WebP Frames Drawn OVER Between-VIBRANZA */}
        <div
          ref={charDepthRef}
          className="pointer-events-none absolute inset-0 z-[5] will-change-[transform,opacity]"
          style={{ transform: "scale(1.085)", opacity: 0 }}
        >
          <canvas
            ref={charCanvasRef}
            className="vhero-canvas"
            aria-label="Doctor Doom foreground layer"
          />
        </div>

        {/* Layer 4b (z-5): Comic-Ink Finale Morph into frame_0152.webp */}
        <div
          ref={finaleDepthRef}
          className="pointer-events-none absolute inset-0 z-[5] will-change-transform"
          style={{ transform: "scale(1.085)" }}
          aria-hidden="true"
        >
          <div
            ref={finaleLayerRef}
            className="absolute inset-0 will-change-[transform,opacity,filter]"
            style={{ visibility: "hidden", opacity: 0 }}
          >
            <canvas ref={finaleCanvasRef} className="vhero-canvas" />
          </div>
          <div
            ref={finalePulseRef}
            className="pointer-events-none absolute top-[44%] left-1/2 h-[72vmin] w-[72vmin] rounded-full will-change-[transform,opacity]"
            style={{
              opacity: 0,
              background:
                "radial-gradient(circle, rgba(0,255,156,0.34) 0%, rgba(0,255,156,0.14) 42%, transparent 70%)",
              mixBlendMode: "screen",
            }}
          />
        </div>

        {/* Subtle Bottom Vignette Blending Into Next Section */}
        <div className="vhero-shade z-[5]" aria-hidden="true" />

        {/* Zone A (z-6 inside Stage 1 -> wave-reactive at z-7 via ParticleScene fgRef): Big Bright Silver VIBRANZA Logo on Black */}
        <div
          ref={introLogoRef}
          className="pointer-events-none absolute inset-0 z-[6] flex items-center justify-center px-4 will-change-[transform,opacity]"
          style={{
            paddingBottom: "8vh",
            visibility: "visible",
            opacity: 1,
            transform: "translate3d(0, 0px, 0) scale(1)",
          }}
        >
          <img
            data-wave-text
            data-wave-logo
            src="/images/fest/vibranza-hero-logo.webp"
            alt="VIBRANZA 2027"
            loading="eager"
            decoding="sync"
            fetchpriority="high"
            style={{ width: "min(88vw, 72vh, 760px)", height: "auto" }}
            className="relative object-contain select-none"
          />
        </div>

        {/* Zone B (z-6 inside Stage 1 -> painted at z-7 by ParticleScene fgRef): Large Pure White Wave VIBRANZA */}
        <div
          ref={whiteWaveRef}
          className="pointer-events-none absolute inset-0 z-[6] flex items-center justify-center px-4 text-center will-change-[transform,opacity]"
          style={{ paddingBottom: "8vh", visibility: "hidden", opacity: 0 }}
        >
          <h2 data-wave-text className="doom-white-wave-wordmark">
            VIBRANZA
          </h2>
        </div>
      </div>

      {/* Sticky Stage 2 Overlay (z-9): Hero CTAs & Minimal HUD */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ zIndex: 9 }}
      >
        <div className="sticky top-0 h-[100svh] overflow-hidden">
          <div
            ref={fgDepthRef}
            className="pointer-events-none absolute inset-0 will-change-transform"
          >
            <div ref={cueRef} className="doom-scroll-cue" aria-hidden="true">
              <span className="doom-scroll-cue-label">Scroll to begin</span>
              <span className="doom-mouse" />
            </div>

            <div ref={ctaRef} className="vhero-cta">
              <h2>{FEST_CONFIG.tagline}</h2>
              <p>{FEST_CONFIG.datesLabel}</p>
              <div className="hero-buttons-new">
                <Link to="/register" className="doom-cta px-8 py-4 text-xs">
                  REGISTER NOW
                </Link>
                <button
                  type="button"
                  onClick={onExploreEvents}
                  className="doom-sound-btn px-8 py-4 text-xs"
                >
                  EXPLORE EVENTS
                </button>
              </div>
            </div>

            <div ref={hudWrapRef} className="doom-hero-ui" style={{ opacity: 0 }}>
              <div className="hidden flex-col gap-1 sm:flex">
                <span className="doom-hero-kicker">
                  {FEST_CONFIG.collegeShort}
                </span>
                <span className="doom-hero-line">VIBRANZA 2027</span>
              </div>
              <div className="doom-hero-scrub ml-auto">
                <span className="doom-hero-scrub-label">Scroll to reveal</span>
                <span className="doom-scrub-track">
                  <span
                    ref={scrubFillRef}
                    className="doom-scrub-fill"
                    style={{ transform: "scaleX(0)" }}
                  />
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function HeroBetweenTitle() {
  return (
    <div className="flex flex-col items-center">
      <p className="doom-hero-kicker mb-2 tracking-[0.42em] text-[#9dffd6]/90">
        {FEST_CONFIG.collegeShort} · 15 &amp; 16 JANUARY 2027
      </p>
      <h1 className="doom-hero-between-wordmark">VIBRANZA</h1>
    </div>
  );
}
