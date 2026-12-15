import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { FEST_CONFIG } from "../utils/festConfig";
import {
  lockScroll,
  prefersReducedMotion,
  scrollToTarget,
  setBgWaveOccluded,
  subscribeScroll,
  unlockScroll,
} from "../utils/animations";
import {
  isHeroPlaybackStarted,
  markHeroSceneMounted,
  markHomeIntroCompleted,
  shouldRunHomeIntro,
  subscribeHeroPlaybackStarted,
} from "../utils/homeIntroState";
import {
  BG_FRAME_COUNT,
  CHAR_FRAME_COUNT,
  bgFrameSrc,
  canonicalBgIdx,
  ensureHeroFinaleFrame,
  getHeroBgOnlyFrame,
  getSynchronizedHeroFrames,
  isHeroBufferRangeReady,
  isHeroFramePairSettledOrErrored,
  isMobileHeroViewport,
  onHeroFrameReady,
  prepareHeroIntroReadiness,
  warmHeroBitmapWindow,
} from "../utils/heroFramesLoader";

/**
 * VIBRANZA Unified Doomsday Hero (Time-Driven Intro -> 100svh Finale Rest):
 *   Zone A (0.00 -> 0.105): Pitch-Black + Big Bright Silver Wave-Reactive VIBRANZA Logo
 *   Zone B (0.098 -> 0.478): Pitch-Black Pure White/Silver Wave "VIBRANZA" wordmark
 *   Zone C (0.448 -> 1.00): Illuminated 151-Frame Hero -> Comic-Ink Finale Morph into frame_0152.webp
 * Desktop plays Zone A (~1.5s) -> Zone B (~1.5s) -> Zone C frames (~4s) -> resting finale.
 * Mobile (max-width: 767px) skips the 151-frame sequence and transitions directly from Zone B -> frame_0152.webp.
 */
const INTRO_LOGO_DURATION_MS = 1500;
const INTRO_TEXT_DURATION_MS = 1500;
const INTRO_FRAMES_DURATION_MS = 4000;
const INTRO_TOTAL_DURATION_MS =
  INTRO_LOGO_DURATION_MS + INTRO_TEXT_DURATION_MS + INTRO_FRAMES_DURATION_MS;

const MOBILE_LOGO_DURATION_MS = 1500;
const MOBILE_TEXT_DURATION_MS = 1500;
const MOBILE_FINALE_FADE_MS = 650;
const MOBILE_INTRO_TOTAL_DURATION_MS =
  MOBILE_LOGO_DURATION_MS + MOBILE_TEXT_DURATION_MS + MOBILE_FINALE_FADE_MS;

const ZONE_A_END_P = 0.102;
const ZONE_B_END_P = 0.46;
const BUFFER_STALL_TIMEOUT_MS = 3500;
const MAX_TOTAL_BUFFER_STALL_MS = 5000;

const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (edge0, edge1, x) => {
  const t = clamp((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

function desktopElapsedToProgress(elapsedMs) {
  if (elapsedMs <= 0) return 0;
  if (elapsedMs <= INTRO_LOGO_DURATION_MS) {
    return lerp(0, ZONE_A_END_P, elapsedMs / INTRO_LOGO_DURATION_MS);
  }
  const afterLogo = elapsedMs - INTRO_LOGO_DURATION_MS;
  if (afterLogo <= INTRO_TEXT_DURATION_MS) {
    return lerp(ZONE_A_END_P, ZONE_B_END_P, afterLogo / INTRO_TEXT_DURATION_MS);
  }
  const frameElapsed = afterLogo - INTRO_TEXT_DURATION_MS;
  return lerp(ZONE_B_END_P, 1, clamp(frameElapsed / INTRO_FRAMES_DURATION_MS));
}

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
  const activeRenderStateRef = useRef({
    heroReveal: 0,
    frameIdx: 0,
    morphT: 0,
    mobileDirectFinale: false,
  });

  const reduced = prefersReducedMotion();

  // Notify loading screen that hero canvases/DOM are mounted
  useEffect(() => {
    markHeroSceneMounted();
  }, []);

  // Occlusion tracking for reduced-motion static finale
  useEffect(() => {
    if (!reduced) return undefined;
    markHomeIntroCompleted();
    unlockScroll("hero-intro");
    onChromeReveal?.(true);

    const section = sectionRef.current;
    if (!section) return undefined;

    const updateOcclusion = () => {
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

    updateOcclusion();
    const unsubScroll = subscribeScroll(updateOcclusion);
    window.addEventListener("resize", updateOcclusion, { passive: true });
    return () => {
      setBgWaveOccluded("hero", false);
      unsubScroll();
      window.removeEventListener("resize", updateOcclusion);
    };
  }, [reduced, onChromeReveal]);

  // 3D pointer parallax: lockstep across bgCanvas, lit charCanvas, finaleCanvas; pauses when offscreen or settled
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

  // Unified Time-Driven Intro Timeline Renderer (or immediate final comic frame on return visits)
  useEffect(() => {
    if (reduced) return undefined;
    const section = sectionRef.current;
    const bgCanvas = bgCanvasRef.current;
    const charCanvas = charCanvasRef.current;
    const finaleCanvas = finaleCanvasRef.current;
    if (!section || !bgCanvas || !charCanvas) return undefined;

    lastDrawRef.current = {
      syncIdx: -1,
      bgKey: "",
      charKey: "",
      finaleKey: "",
      exactDrawn: false,
      finaleExact: false,
    };

    const runTimedIntro = shouldRunHomeIntro();
    const isMobileIntro = isMobileHeroViewport();

    let introRafId = 0;
    let frameReadyRafId = 0;
    let unsubPlayback = () => {};
    let introFinished = !runTimedIntro;
    let elapsedMs = 0;
    let currentProgress = runTimedIntro ? 0 : 1;
    let mobileTransitionU = runTimedIntro ? 0 : 1;
    let inMobileFinalePhase = false;
    let bufferingPaused = false;
    let bufferPauseStartedAt = 0;
    let totalBufferStallMs = 0;
    let lastWarmedIdx = -1;
    let prewarmedFrame0 = false;
    let prevFrameTime = performance.now();

    const setChrome = (on) => {
      if (chromeVisibleRef.current !== on) {
        chromeVisibleRef.current = on;
        onChromeReveal?.(on);
      }
    };

    const drawFinaleOnly = () => {
      if (!finaleCanvas) return false;
      const finaleIdx = BG_FRAME_COUNT - 1;
      const finaleFrame = getHeroBgOnlyFrame(finaleIdx);
      lastDrawRef.current.finaleExact = finaleFrame.exact;
      if (!finaleFrame.source) return false;
      const fBmp =
        typeof ImageBitmap !== "undefined" && finaleFrame.source instanceof ImageBitmap;
      const nextFinaleKey = `${finaleFrame.resolvedIdx}:${fBmp ? "bmp" : "img"}:${window.innerWidth}x${window.innerHeight}`;
      if (lastDrawRef.current.finaleKey !== nextFinaleKey) {
        if (drawCoverDrawable(finaleCanvas, finaleFrame.source, false)) {
          lastDrawRef.current.finaleKey = nextFinaleKey;
        }
      }
      return true;
    };

    const renderScene = (p) => {
      setChrome(p >= 0.45);

      // 1) Dark Veil: pure pitch black behind Zone A logo & Zone B "VIBRANZA" -> dissolves into Zone C hero
      if (darkVeilRef.current) {
        const revealFade = 1 - smoothstep(0.452, 0.492, p);
        darkVeilRef.current.style.backgroundColor = "rgb(0, 0, 0)";
        darkVeilRef.current.style.opacity = revealFade.toFixed(3);
        darkVeilRef.current.style.visibility = revealFade > 0.005 ? "visible" : "hidden";
      }

      // 2) Zone A: Big Bright Silver Wave-Reactive VIBRANZA Logo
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
      activeRenderStateRef.current = {
        heroReveal,
        frameIdx,
        morphT,
        mobileDirectFinale: false,
      };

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
        // Pre-warm frame 0 onto GPU canvases behind opaque darkVeil before Zone C reveals
        if (!isMobileIntro && !prewarmedFrame0 && p >= 0.34) {
          const preSync = getSynchronizedHeroFrames(0, -1, 1, true);
          if (preSync.resolvedIdx === 0 && preSync.bgSource && preSync.charSource) {
            prewarmedFrame0 = true;
            const sizeSig = `${window.innerWidth}x${window.innerHeight}`;
            const bgBmp =
              typeof ImageBitmap !== "undefined" && preSync.bgSource instanceof ImageBitmap;
            const charBmp =
              typeof ImageBitmap !== "undefined" && preSync.charSource instanceof ImageBitmap;
            if (drawCoverDrawable(bgCanvas, preSync.bgSource, false)) {
              lastDrawRef.current.bgKey = `${canonicalBgIdx(0)}:${bgBmp ? "bmp" : "img"}:${sizeSig}`;
            }
            if (drawCoverDrawable(charCanvas, preSync.charSource, true)) {
              lastDrawRef.current.charKey = `0:${charBmp ? "bmp" : "img"}:${sizeSig}`;
            }
            lastDrawRef.current.syncIdx = 0;
            lastDrawRef.current.exactDrawn = true;
          }
        }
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
          const nextBgKey = `${canonicalBgIdx(sync.resolvedIdx)}:${bgBmp ? "bmp" : "img"}:${sizeSig}`;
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
        } else {
          // Extreme fallback if no motion pair has decoded yet: keep finale bg visible rather than blank black
          const finaleFallback = getHeroBgOnlyFrame(BG_FRAME_COUNT - 1);
          if (finaleFallback.source) {
            drawCoverDrawable(bgCanvas, finaleFallback.source, false);
          }
        }
      }

      // 4b) Comic-Ink Finale Morph into frame_0152.webp with kinetic zoom settle & Doomsday shockwave pulse
      if (finaleLayerRef.current && finaleCanvas) {
        const finaleVis = morphT > 0.005 && heroReveal > 0.008;
        finaleLayerRef.current.style.visibility = finaleVis ? "visible" : "hidden";
        finaleLayerRef.current.style.opacity = (morphT * heroReveal).toFixed(3);

        if (finaleVis) {
          drawFinaleOnly();

          const morphZoom = lerp(1.048, 1.0, morphT);
          const flash = Math.sin(morphT * Math.PI);
          finaleLayerRef.current.style.transform = `scale(${morphZoom.toFixed(4)})`;
          finaleLayerRef.current.style.filter = "none";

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
      if (cueRef.current) {
        const cueOp = introFinished ? 1 : clamp((heroT - 0.92) / 0.08);
        cueRef.current.style.opacity = cueOp.toFixed(3);
        cueRef.current.style.pointerEvents = cueOp > 0.5 ? "auto" : "none";
      }
    };

    // Mobile & direct finale resting renderer: never touches 0..150 frame sequence
    const renderDirectFinale = (u) => {
      setChrome(true);
      activeRenderStateRef.current = {
        heroReveal: 1,
        frameIdx: BG_FRAME_COUNT - 1,
        morphT: 1,
        mobileDirectFinale: true,
      };

      if (introLogoRef.current) {
        introLogoRef.current.style.visibility = "hidden";
        introLogoRef.current.style.opacity = "0";
      }
      if (whiteWaveRef.current) {
        const waveOut = 1 - smoothstep(0.0, 0.45, u);
        whiteWaveRef.current.style.visibility = waveOut > 0.01 ? "visible" : "hidden";
        whiteWaveRef.current.style.opacity = waveOut.toFixed(3);
      }
      if (darkVeilRef.current) {
        const veilOut = 1 - smoothstep(0.05, 0.88, u);
        darkVeilRef.current.style.backgroundColor = "rgb(0, 0, 0)";
        darkVeilRef.current.style.opacity = veilOut.toFixed(3);
        darkVeilRef.current.style.visibility = veilOut > 0.005 ? "visible" : "hidden";
      }
      if (betweenTitleRef.current) {
        betweenTitleRef.current.style.visibility = "hidden";
        betweenTitleRef.current.style.opacity = "0";
      }
      if (bgDepthRef.current) {
        bgDepthRef.current.style.visibility = "hidden";
        bgDepthRef.current.style.opacity = "0";
      }
      if (charDepthRef.current) {
        charDepthRef.current.style.visibility = "hidden";
        charDepthRef.current.style.opacity = "0";
      }

      const finaleIn = smoothstep(0.05, 0.85, u);
      if (glowDepthRef.current) {
        glowDepthRef.current.style.visibility = finaleIn > 0.008 ? "visible" : "hidden";
        glowDepthRef.current.style.opacity = finaleIn.toFixed(3);
      }

      if (finaleLayerRef.current && finaleCanvas) {
        finaleLayerRef.current.style.visibility = finaleIn > 0.005 ? "visible" : "hidden";
        finaleLayerRef.current.style.opacity = finaleIn.toFixed(3);
        drawFinaleOnly();
        const morphZoom = lerp(1.03, 1.0, smoothstep(0.05, 1.0, u));
        finaleLayerRef.current.style.transform = `scale(${morphZoom.toFixed(4)})`;
        finaleLayerRef.current.style.filter = "none";

        if (finalePulseRef.current) {
          const flash = Math.sin(u * Math.PI);
          finalePulseRef.current.style.opacity = (flash * 0.45).toFixed(3);
          finalePulseRef.current.style.transform = `translate(-50%, -50%) scale(${lerp(0.4, 1.7, u).toFixed(3)})`;
        }
      }

      const uiIn = smoothstep(0.3, 1.0, u);
      if (hudWrapRef.current) {
        hudWrapRef.current.style.opacity = uiIn.toFixed(3);
      }
      if (scrubFillRef.current) {
        scrubFillRef.current.style.transform = "scaleX(1)";
      }
      if (ctaRef.current) {
        ctaRef.current.style.opacity = uiIn.toFixed(3);
        ctaRef.current.style.transform = `translate3d(0, ${((1 - uiIn) * 20).toFixed(1)}px, 0)`;
        ctaRef.current.style.pointerEvents = uiIn > 0.5 ? "auto" : "none";
      }
      if (cueRef.current) {
        const cueIn = smoothstep(0.6, 1.0, u);
        cueRef.current.style.opacity = cueIn.toFixed(3);
        cueRef.current.style.pointerEvents = cueIn > 0.5 ? "auto" : "none";
      }
    };

    const renderCurrentState = () => {
      if (introFinished) {
        renderDirectFinale(1);
      } else if (isMobileIntro && inMobileFinalePhase) {
        renderDirectFinale(mobileTransitionU);
      } else {
        renderScene(currentProgress);
      }
    };

    // Occlude ParticleScene background continuously while hero or bridge to EventScrollSection covers viewport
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

    const finishIntro = () => {
      introFinished = true;
      currentProgress = 1;
      mobileTransitionU = 1;
      inMobileFinalePhase = false;
      renderDirectFinale(1);
      markHomeIntroCompleted();
      setChrome(true);
      unlockScroll("hero-intro");
      updateHeroOcclusion();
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

    if (!runTimedIntro) {
      // Returning to `/` within same session or landing from another route: rest directly on final comic frame
      ensureHeroFinaleFrame();
      markHomeIntroCompleted();
      unlockScroll("hero-intro");
      renderDirectFinale(1);
      updateHeroOcclusion();
    } else {
      lockScroll("hero-intro");
      setChrome(false);
      setBgWaveOccluded("hero", true);
      prepareHeroIntroReadiness({ mobile: isMobileIntro });
      renderScene(0);
    }

    const warmForwardForProgress = (tp) => {
      if (isMobileIntro || tp < 0.15) return;
      const tHeroT = clamp((tp - 0.46) / 0.54);
      const tScrubT = clamp(tHeroT / 0.9);
      const tFrameIdx = Math.min(
        CHAR_FRAME_COUNT - 1,
        Math.round(tScrubT * (CHAR_FRAME_COUNT - 1))
      );
      const targetIdx = tHeroT > 0.85 ? BG_FRAME_COUNT - 1 : tFrameIdx;
      if (targetIdx === lastWarmedIdx) return;
      lastWarmedIdx = targetIdx;
      warmHeroBitmapWindow(targetIdx, 1, true);
    };

    const stepIntroClock = (now) => {
      introRafId = 0;
      if (introFinished) return;

      if (document.hidden) {
        prevFrameTime = now;
        return;
      }

      const dtMs = Math.min(50, Math.max(0, now - prevFrameTime));
      prevFrameTime = now;

      if (isMobileIntro) {
        elapsedMs = Math.min(MOBILE_INTRO_TOTAL_DURATION_MS, elapsedMs + dtMs);
        const zoneBEndMs = MOBILE_LOGO_DURATION_MS + MOBILE_TEXT_DURATION_MS;
        if (elapsedMs < zoneBEndMs) {
          inMobileFinalePhase = false;
          currentProgress =
            elapsedMs <= MOBILE_LOGO_DURATION_MS
              ? lerp(0, ZONE_A_END_P, elapsedMs / MOBILE_LOGO_DURATION_MS)
              : lerp(
                  ZONE_A_END_P,
                  ZONE_B_END_P,
                  (elapsedMs - MOBILE_LOGO_DURATION_MS) / MOBILE_TEXT_DURATION_MS
                );
          renderScene(currentProgress);
        } else {
          inMobileFinalePhase = true;
          mobileTransitionU = clamp(
            (elapsedMs - zoneBEndMs) / MOBILE_FINALE_FADE_MS
          );
          renderDirectFinale(mobileTransitionU);
        }

        if (elapsedMs >= MOBILE_INTRO_TOTAL_DURATION_MS) {
          finishIntro();
        } else {
          introRafId = requestAnimationFrame(stepIntroClock);
        }
        return;
      }

      // Desktop time-driven sequence (Logo ~1.5s -> Text ~1.5s -> 151 Frames ~4s -> Finale)
      const candidateElapsed = Math.min(INTRO_TOTAL_DURATION_MS, elapsedMs + dtMs);
      const candidateP = desktopElapsedToProgress(candidateElapsed);
      warmForwardForProgress(candidateP);

      const zoneBEndMs = INTRO_LOGO_DURATION_MS + INTRO_TEXT_DURATION_MS;
      if (candidateElapsed >= zoneBEndMs) {
        const cHeroT = clamp((candidateP - 0.46) / 0.54);
        const cScrubT = clamp(cHeroT / 0.9);
        const cFrameIdx = Math.min(
          CHAR_FRAME_COUNT - 1,
          Math.round(cScrubT * (CHAR_FRAME_COUNT - 1))
        );
        const cMorphT = smoothstep(0.885, 0.985, cHeroT);
        const needChar = cMorphT < 0.995;

        if (cMorphT < 0.995) {
          if (!bufferingPaused) {
            if (
              totalBufferStallMs < MAX_TOTAL_BUFFER_STALL_MS &&
              !isHeroFramePairSettledOrErrored(cFrameIdx, needChar)
            ) {
              bufferingPaused = true;
              bufferPauseStartedAt = now;
              warmHeroBitmapWindow(cFrameIdx, 1, true);
              introRafId = requestAnimationFrame(stepIntroClock);
              return;
            }
          } else {
            const recovered = isHeroBufferRangeReady(cFrameIdx, 1, needChar);
            const stallElapsed = now - bufferPauseStartedAt;
            const hitTotalBudget = totalBufferStallMs + stallElapsed >= MAX_TOTAL_BUFFER_STALL_MS;
            if (!recovered && stallElapsed < BUFFER_STALL_TIMEOUT_MS && !hitTotalBudget) {
              warmHeroBitmapWindow(cFrameIdx, 1, true);
              introRafId = requestAnimationFrame(stepIntroClock);
              return;
            }
            totalBufferStallMs += stallElapsed;
            bufferingPaused = false;
          }
        }
      }

      elapsedMs = candidateElapsed;
      currentProgress = candidateP;
      renderScene(currentProgress);

      if (elapsedMs >= INTRO_TOTAL_DURATION_MS) {
        finishIntro();
      } else {
        introRafId = requestAnimationFrame(stepIntroClock);
      }
    };

    const startIntroPlayback = () => {
      if (introFinished || introRafId) return;
      prevFrameTime = performance.now();
      introRafId = requestAnimationFrame(stepIntroClock);
    };

    if (runTimedIntro) {
      if (isHeroPlaybackStarted()) {
        startIntroPlayback();
      } else {
        unsubPlayback = subscribeHeroPlaybackStarted(startIntroPlayback);
      }
    }

    const unsubScroll = subscribeScroll(() => {
      if (introFinished) {
        updateHeroOcclusion();
      }
    });

    const unsubFrameReady = onHeroFrameReady(({ kind, idx }) => {
      const cur = activeRenderStateRef.current;
      if (cur.heroReveal <= 0.008 && !introFinished) return;
      const isNeededFinale =
        kind === "bg" &&
        (introFinished || cur.mobileDirectFinale || cur.morphT > 0.005) &&
        idx === BG_FRAME_COUNT - 1;
      if (
        isNeededFinale ||
        !lastDrawRef.current.exactDrawn ||
        Math.abs(idx - cur.frameIdx) <= 2
      ) {
        if (!frameReadyRafId && !document.hidden) {
          frameReadyRafId = requestAnimationFrame(() => {
            frameReadyRafId = 0;
            renderCurrentState();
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
      renderCurrentState();
      if (introFinished) {
        updateHeroOcclusion();
      }
    };

    const onVisibilityChange = () => {
      if (!document.hidden && !introFinished && isHeroPlaybackStarted() && !introRafId) {
        prevFrameTime = performance.now();
        introRafId = requestAnimationFrame(stepIntroClock);
      }
    };

    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("orientationchange", onResize, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      cancelAnimationFrame(introRafId);
      cancelAnimationFrame(frameReadyRafId);
      unsubPlayback();
      unsubScroll();
      unsubFrameReady();
      setBgWaveOccluded("hero", false);
      if (!introFinished) {
        unlockScroll("hero-intro");
      }
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [reduced, onChromeReveal]);

  const handleScrollDown = () => {
    const nextEl = sectionRef.current?.nextElementSibling;
    if (nextEl) {
      scrollToTarget(nextEl, { duration: 1.0 });
    } else if (typeof window !== "undefined") {
      scrollToTarget(window.innerHeight, { duration: 1.0 });
    }
  };

  if (reduced) {
    return (
      <section
        id="hero"
        ref={sectionRef}
        className="vhero-scroll relative overflow-hidden bg-black"
      >
        <img
          className="vhero-canvas z-[5]"
          src={bgFrameSrc(BG_FRAME_COUNT - 1)}
          alt="VIBRANZA 2027 finale hero"
        />
        <div className="vhero-shade z-[5]" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-0 z-[9]">
          <div
            className="vhero-cta"
            style={{ opacity: 1, pointerEvents: "auto", transform: "translate3d(0, 0, 0)" }}
          >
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

          <button
            type="button"
            onClick={handleScrollDown}
            aria-label="Scroll down to events"
            className="doom-scroll-cue"
            style={{ opacity: 1, pointerEvents: "auto" }}
          >
            <span className="doom-scroll-cue-label">Scroll down</span>
            <span className="doom-mouse" aria-hidden="true" />
          </button>

          <div className="doom-hero-ui hidden sm:flex" style={{ opacity: 1 }}>
            <div className="hidden flex-col gap-1 sm:flex">
              <span className="doom-hero-kicker">{FEST_CONFIG.collegeShort}</span>
              <span className="doom-hero-line">VIBRANZA 2027</span>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="hero" ref={sectionRef} className="vhero-scroll">
      {/* Stage 1 (z-5): Dark Reality Text Nodes + White Wave Source + Illuminated 151-Frame Hero */}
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
            className="absolute inset-0 will-change-[transform,opacity]"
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
            fetchPriority="high"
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

      {/* Stage 2 Overlay (z-9): Hero CTAs & Minimal HUD */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ zIndex: 9 }}
      >
        <div className="sticky top-0 h-[100svh] overflow-hidden">
          <div
            ref={fgDepthRef}
            className="pointer-events-none absolute inset-0 will-change-transform"
          >
            <button
              ref={cueRef}
              type="button"
              onClick={handleScrollDown}
              aria-label="Scroll down to events"
              className="doom-scroll-cue"
              style={{ opacity: 0, pointerEvents: "none" }}
            >
              <span className="doom-scroll-cue-label">Scroll down</span>
              <span className="doom-mouse" aria-hidden="true" />
            </button>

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

            <div ref={hudWrapRef} className="doom-hero-ui hidden sm:flex" style={{ opacity: 0 }}>
              <div className="hidden flex-col gap-1 sm:flex">
                <span className="doom-hero-kicker">
                  {FEST_CONFIG.collegeShort}
                </span>
                <span className="doom-hero-line">VIBRANZA 2027</span>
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
