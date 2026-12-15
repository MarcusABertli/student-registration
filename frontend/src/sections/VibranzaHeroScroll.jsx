import { useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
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
 * VIBRANZA Unified Doomsday Scroll Hero (Stages 3 -> 5):
 *   Zone A (0.00 -> 0.41): Dark Wave Cosmos + Scrolled Reality Beats (wave-reactive emerald ink)
 *   Zone B (0.41 -> 0.56): Pitch-Black Pure White Wave "VIBRANZA" + Dark Shadow Silhouette Man (z-8)
 *   Zone C (0.56 -> 1.00): Illuminated 151-Frame Hero (bgCanvas z-1 -> VIBRANZA z-3 -> lit Doom z-5 -> Orbit/CTA z-9)
 * Smoothness Engine: CacheStorage blobs + off-main-thread downscaled ImageBitmaps + continuous damped RAF lerping.
 */
const FRAME_COUNT = BG_FRAME_COUNT;

const REALITY_BEATS = [
  {
    id: "beat-0",
    lines: ["REALITY IS UNRAVELING"],
    start: 0.0,
    end: 0.056,
    holdStart: true,
    chroma: true,
  },
  {
    id: "beat-1",
    lines: ["THE RIFT OPENS"],
    start: 0.046,
    end: 0.106,
    glow: true,
  },
  {
    id: "beat-2",
    kicker: "I",
    lines: ["A NEW THREAT"],
    start: 0.096,
    end: 0.156,
  },
  {
    id: "beat-3",
    kicker: "II",
    lines: ["THE MULTIVERSE", "IS BREAKING"],
    start: 0.146,
    end: 0.208,
    multiline: true,
  },
  {
    id: "beat-4",
    kicker: "III",
    lines: ["THEY ARE COMING"],
    start: 0.198,
    end: 0.258,
  },
  {
    id: "beat-5",
    kicker: "IV",
    lines: ["ONLY LEGENDS REMAIN"],
    start: 0.248,
    end: 0.306,
  },
  {
    id: "beat-6",
    lines: ["THE END BEGINS"],
    start: 0.296,
    end: 0.345,
    metallic: true,
  },
];

const ORBIT_DESTINATIONS = [
  {
    id: "events",
    tick: "01 · EVENTS",
    title: "Events & Arenas",
    desc: "25+ inter-school, inter-collegiate & creative competitions across two days.",
    video: "https://avengers-doomsday-xi.vercel.app/videos/char-doom.mp4",
    poster: "https://avengers-doomsday-xi.vercel.app/videos/char-doom-poster.jpg",
    fallbackImg: "/images/fest/event-robotics.webp",
    to: "/events",
  },
  {
    id: "gallery",
    tick: "02 · GALLERY",
    title: "Fest Gallery",
    desc: "Stage moments, campus visuals, and live leaderboard highlights.",
    video: "https://avengers-doomsday-xi.vercel.app/videos/char-blackpanther.mp4",
    poster: "https://avengers-doomsday-xi.vercel.app/videos/char-blackpanther-poster.jpg",
    fallbackImg: "/images/fest/event-cultural.webp",
    to: "/gallery",
  },
  {
    id: "team",
    tick: "03 · TEAM",
    title: "Organizers & Team",
    desc: "Patrons, overall coordinator, and 22 faculty event committees.",
    video: "https://avengers-doomsday-xi.vercel.app/videos/char-cyclops.mp4",
    poster: "https://avengers-doomsday-xi.vercel.app/videos/char-cyclops-poster.jpg",
    fallbackImg: "/images/campus/christ-college-main.jpg",
    to: "/team",
  },
  {
    id: "sponsors",
    tick: "04 · SPONSORS",
    title: "Official Sponsors",
    desc: "Partners and collaborators powering VIBRANZA 2027.",
    video: "https://avengers-doomsday-xi.vercel.app/videos/char-mystique.mp4",
    poster: "https://avengers-doomsday-xi.vercel.app/videos/char-mystique-poster.jpg",
    fallbackImg: "/images/fest/event-arts.webp",
    to: "/sponsors",
  },
  {
    id: "proshows",
    tick: "05 · PRO SHOWS",
    title: "Live Musicals",
    desc: "DJ Sibin Night & Day 02 Live Mega Musical with Jassi Gift.",
    video: "https://avengers-doomsday-xi.vercel.app/videos/char-gambit.mp4",
    poster: "https://avengers-doomsday-xi.vercel.app/videos/char-gambit-poster.jpg",
    fallbackImg: "/images/fest/dj-sibin.webp",
    to: "/pro-shows",
  },
  {
    id: "register",
    tick: "06 · PASSES",
    title: "Register & Passes",
    desc: "Verify your student profile and claim your digital QR fest pass.",
    video: "https://avengers-doomsday-xi.vercel.app/videos/char-namor.mp4",
    poster: "https://avengers-doomsday-xi.vercel.app/videos/char-namor-poster.jpg",
    fallbackImg: "/images/fest/register-hero.webp",
    to: "/register",
  },
];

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

  // Cap DPR at 1.25 for crisp 60fps canvas blits while eliminating redundant full-res raster fill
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
  const navigate = useNavigate();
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
  const realityLayerRef = useRef(null);
  const realityBeatRefs = useRef([]);
  const whiteWaveRef = useRef(null);
  const fgDepthRef = useRef(null);
  const ctaRef = useRef(null);
  const cueRef = useRef(null);
  const scrubFillRef = useRef(null);
  const hudWrapRef = useRef(null);
  const orbitLayerRef = useRef(null);
  const orbitCardRefs = useRef([]);
  const orbitVideoRefs = useRef([]);
  const orbitDriftRafRef = useRef(0);
  const heroInViewRef = useRef(true);

  const lastPaintedProgressRef = useRef(-1);
  const chromeVisibleRef = useRef(null);
  const activeBeatRef = useRef(-1);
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

  const pauseOrbitVideos = () => {
    orbitVideoRefs.current.forEach((v) => {
      if (v && !v.paused) v.pause();
    });
  };

  const updateOrbitCards = (heroT) => {
    const layer = orbitLayerRef.current;
    if (!layer) return;

    const fadeIn = clamp((heroT - 0.12) / 0.08);
    const fadeOutAtDoomFace = clamp((0.72 - heroT) / 0.09);
    const layerEnvelope = Math.min(fadeIn, fadeOutAtDoomFace);

    if (layerEnvelope <= 0.005) {
      if (orbitDriftRafRef.current) {
        cancelAnimationFrame(orbitDriftRafRef.current);
        orbitDriftRafRef.current = 0;
      }
      layer.style.visibility = "hidden";
      layer.style.opacity = "0";
      layer.style.pointerEvents = "none";
      orbitCardRefs.current.forEach((card) => {
        if (card) {
          card.style.visibility = "hidden";
          card.style.pointerEvents = "none";
        }
      });
      pauseOrbitVideos();
      return;
    }

    layer.style.visibility = "visible";
    layer.style.opacity = layerEnvelope.toFixed(3);
    layer.style.pointerEvents = layerEnvelope > 0.35 ? "auto" : "none";

    const orbitT = clamp((heroT - 0.12) / 0.6);
    // Reference timing: orbit turns 0.85 of a full circle across the section,
    // plus a slow idle drift of 0.045 rad/s even when not scrolling.
    const orbitAngle = orbitT * Math.PI * 2 * 0.85 + (performance.now() / 1000) * 0.045;
    if (!orbitDriftRafRef.current && !document.hidden) {
      orbitDriftRafRef.current = requestAnimationFrame(() => {
        orbitDriftRafRef.current = 0;
        updateOrbitCards(heroT);
      });
    }
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const isMobile = vw < 768;
    const radiusX = isMobile ? Math.min(vw * 0.4, 210) : vw * 0.3;
    const radiusY = isMobile ? Math.min(vh * 0.12, 85) : vh * 0.15;
    const count = ORBIT_DESTINATIONS.length;
    const allowPlayback = heroInViewRef.current && !document.hidden;
    // Only the front-most orbit card plays video; the rest stay on posters.
    let frontVideoIdx = -1;
    let frontDepth = 0.58;
    ORBIT_DESTINATIONS.forEach((_, idx) => {
      const angleRad = (idx / count) * Math.PI * 2 + orbitAngle;
      const depth = (Math.cos(angleRad) + 1) * 0.5;
      const opacity = clamp((Math.cos(angleRad) + 0.05) / 0.32) * layerEnvelope;
      if (allowPlayback && opacity > 0.35 && depth > frontDepth) {
        frontDepth = depth;
        frontVideoIdx = idx;
      }
    });

    ORBIT_DESTINATIONS.forEach((_, idx) => {
      const card = orbitCardRefs.current[idx];
      if (!card) return;

      const angleRad = (idx / count) * Math.PI * 2 + orbitAngle;
      const sinA = Math.sin(angleRad);
      const cosA = Math.cos(angleRad);
      const depth = (cosA + 1) * 0.5;

      // Staggered entry like the reference: card i starts at 0.05 + 0.055*i,
      // eases in over 0.16 of progress, sliding from +55vw.
      const entry = smoothstep(0.05 + 0.055 * idx, 0.21 + 0.055 * idx, orbitT);
      const tx = sinA * radiusX + vw * 0.55 * (1 - entry);
      const ty = cosA * radiusY + (isMobile ? 40 : 54);
      const scale =
        (isMobile ? 0.54 + depth * 0.4 : lerp(0.6, 1.06, depth)) * lerp(0.5, 1, entry);
      const rotateY = -sinA * 12;
      const opacity = lerp(0.32, 1, depth) * entry * layerEnvelope;
      const zIdx = Math.round(depth * 24) + 2;
      const glow = Math.pow(Math.max(0, cosA), 2);

      const isVisible = opacity > 0.02;
      card.style.visibility = isVisible ? "visible" : "hidden";
      card.style.opacity = opacity.toFixed(3);
      card.style.pointerEvents = opacity > 0.28 && depth > 0.65 ? "auto" : "none";
      card.style.zIndex = String(zIdx);
      card.style.setProperty("--glow", glow.toFixed(3));
      card.style.transform = `translate(-50%, -50%) perspective(1100px) translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0px) rotateY(${rotateY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;

      const vid = orbitVideoRefs.current[idx];
      if (vid) {
        const shouldPlayVideo = idx === frontVideoIdx;
        if (shouldPlayVideo) {
          if (vid.paused) {
            if (vid.preload === "none") vid.preload = "metadata";
            vid.play().catch(() => {});
          }
        } else if (!vid.paused) {
          vid.pause();
        }
      }
    });
  };

  // Unified 60fps Damped RAF Timeline Renderer (Reality Beats -> Pitch-Black Silhouette -> 151-Frame Hero)
  useEffect(() => {
    if (reduced) return undefined;
    const section = sectionRef.current;
    const bgCanvas = bgCanvasRef.current;
    const charCanvas = charCanvasRef.current;
    const finaleCanvas = finaleCanvasRef.current;
    if (!section || !bgCanvas || !charCanvas) return undefined;

    let rafId = 0;

    const renderScene = (p) => {
      // Notify App/Home chrome visibility cleanly only on threshold crossings
      const chromeOn = p >= 0.45;
      if (chromeVisibleRef.current !== chromeOn) {
        chromeVisibleRef.current = chromeOn;
        onChromeReveal?.(chromeOn);
      }

      // 1) Dark Veil: subtle translucent darkness in Zone A -> pure pitch black in Zone B -> fades out into Zone C
      if (darkVeilRef.current) {
        const blackMix = smoothstep(0.3, 0.35, p);
        const revealFade = 1 - smoothstep(0.452, 0.492, p);
        const veilAlpha = lerp(0.58, 1.0, blackMix) * revealFade;
        const r = Math.round(lerp(1, 0, blackMix));
        const g = Math.round(lerp(5, 0, blackMix));
        const b = Math.round(lerp(3, 0, blackMix));
        darkVeilRef.current.style.backgroundColor = `rgb(${r}, ${g}, ${b})`;
        darkVeilRef.current.style.opacity = veilAlpha.toFixed(3);
        darkVeilRef.current.style.visibility = veilAlpha > 0.005 ? "visible" : "hidden";
      }

      // 2) Zone A: Dark Reality Sequence Beats (wave-reactive green text)
      if (realityLayerRef.current) {
        const realityEnvelope = 1 - smoothstep(0.328, 0.355, p);
        realityLayerRef.current.style.visibility =
          realityEnvelope > 0.01 ? "visible" : "hidden";

        let leadingIdx = -1;
        REALITY_BEATS.forEach((beat, idx) => {
          const el = realityBeatRefs.current[idx];
          if (!el) return;
          const span = beat.end - beat.start;
          const local = clamp((p - beat.start) / span);
          const inWindow = p >= beat.start - 0.004 && p <= beat.end + 0.004;

          if (!inWindow || realityEnvelope <= 0.01) {
            el.style.opacity = "0";
            el.style.visibility = "hidden";
            return;
          }

          let fadeIn = beat.holdStart ? 1 : smoothstep(0, 0.24, local);
          let fadeOut = 1 - smoothstep(0.72, 1.0, local);
          const op = fadeIn * fadeOut * realityEnvelope;
          if (op > 0.45) leadingIdx = idx;

          const translateY = beat.holdStart
            ? -local * 34
            : (1 - smoothstep(0, 0.35, local)) * 38 - smoothstep(0.68, 1, local) * 32;
          const sc = 0.94 + smoothstep(0, 0.42, local) * 0.08 + local * 0.04;

          el.style.visibility = op > 0.02 ? "visible" : "hidden";
          el.style.opacity = op.toFixed(3);
          el.style.transform = `translate3d(0, ${translateY.toFixed(1)}px, 0) scale(${sc.toFixed(4)})`;
        });

        if (leadingIdx >= 0 && activeBeatRef.current !== leadingIdx) {
          activeBeatRef.current = leadingIdx;
          window.dispatchEvent(new Event("vb27:wave-pulse"));
        }
      }

      // 3) Zone B: Pitch-Black Large Bright Pure White Wave "VIBRANZA"
      if (whiteWaveRef.current) {
        const waveIn = smoothstep(0.34, 0.375, p);
        const waveOut = 1 - smoothstep(0.445, 0.478, p);
        const waveOp = Math.min(waveIn, waveOut);
        const waveScale = lerp(0.95, 1.05, smoothstep(0.34, 0.465, p));
        whiteWaveRef.current.style.visibility = waveOp > 0.01 ? "visible" : "hidden";
        whiteWaveRef.current.style.opacity = waveOp.toFixed(3);
        whiteWaveRef.current.style.transform = `translate3d(0, ${lerp(18, -14, smoothstep(0.34, 0.465, p)).toFixed(1)}px, 0) scale(${waveScale.toFixed(4)})`;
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

      if (p >= 0.2) {
        warmHeroBitmapWindow(
          heroT > 0.82 ? BG_FRAME_COUNT - 1 : frameIdx,
          scrollDirRef.current
        );
      }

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

      updateOrbitCards(heroT);
    };

    // Reference hero timing: GSAP scrub:1 catch-up — displayed progress
    // eases toward the scroll target, settling in about 1 second
    // (exponential smoothing, tau = 0.33s), on top of Lenis smooth scroll.
    let targetProgress = -1;
    let displayedProgress = -1;
    let scrubRafId = 0;
    let lastScrubTime = 0;

    const scrubStep = (now) => {
      scrubRafId = 0;
      if (document.hidden) return;
      const dt = lastScrubTime ? Math.min(0.05, (now - lastScrubTime) / 1000) : 1 / 60;
      lastScrubTime = now;
      const diff = targetProgress - displayedProgress;
      if (Math.abs(diff) < 0.0004) {
        displayedProgress = targetProgress;
      } else {
        displayedProgress += diff * (1 - Math.exp(-dt / 0.33));
      }
      if (Math.abs(displayedProgress - lastPaintedProgressRef.current) >= 0.0001) {
        lastPaintedProgressRef.current = displayedProgress;
        renderScene(displayedProgress);
      }
      if (displayedProgress !== targetProgress) {
        scrubRafId = requestAnimationFrame(scrubStep);
      } else {
        lastScrubTime = 0;
      }
    };

    const syncAndRender = (force = false) => {
      if (document.hidden) return;
      const rect = section.getBoundingClientRect();
      const total = section.offsetHeight - window.innerHeight;
      const p = total > 0 ? clamp(-rect.top / total) : 0;

      // Mark ParticleScene background occluded cleanly during pitch-black Zone B and opaque Zone C
      const coversViewport = rect.top <= 2 && rect.bottom >= window.innerHeight - 2;
      setBgWaveOccluded("hero", coversViewport && p >= 0.35);

      targetProgress = p;
      // Pre-warm frames at the scroll target, ahead of the smoothed display,
      // so fast scrolls do not outrun the frame loader.
      if (p >= 0.2) {
        const targetHeroT = clamp((p - 0.46) / 0.54);
        const targetFrame = Math.min(
          CHAR_FRAME_COUNT - 1,
          Math.round(clamp(targetHeroT / 0.9) * (CHAR_FRAME_COUNT - 1))
        );
        warmHeroBitmapWindow(targetFrame, p >= displayedProgress ? 1 : -1);
      }

      if (force || displayedProgress < 0) {
        displayedProgress = p;
        lastPaintedProgressRef.current = p;
        renderScene(p);
        return;
      }
      if (!scrubRafId && Math.abs(targetProgress - displayedProgress) >= 0.0004) {
        lastScrubTime = 0;
        scrubRafId = requestAnimationFrame(scrubStep);
      }
    };

    // Pre-size Zone C canvases up front so entering Zone C mid-scroll never reallocates backing stores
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

    // Initial synchronous paint right on entry (handles top, mid-page refresh, and hash anchors)
    syncAndRender(true);

    // Execute directly in authoritative scroll vsync stream (eliminates 1-frame tear behind Lenis)
    const unsubScroll = subscribeScroll(() => syncAndRender(false));

    const sectionIo =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            ([entry]) => {
              heroInViewRef.current = Boolean(entry?.isIntersecting);
              if (!heroInViewRef.current) {
                pauseOrbitVideos();
              } else {
                updateOrbitCards(clamp((lastPaintedProgressRef.current - 0.46) / 0.54));
              }
            },
            { threshold: 0 }
          )
        : null;
    sectionIo?.observe(section);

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
        if (!rafId && !document.hidden) {
          rafId = requestAnimationFrame(() => {
            rafId = 0;
            // Redraw at the smoothed position; do not snap to the target.
            if (displayedProgress >= 0) renderScene(displayedProgress);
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
      syncAndRender(true);
    };
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(scrubRafId);
      sectionIo?.disconnect();
      setBgWaveOccluded("hero", false);
      pauseOrbitVideos();
      unsubScroll();
      unsubFrameReady();
      window.removeEventListener("resize", onResize);
    };
  }, [reduced, onChromeReveal]);

  const handleOrbitCardClick = (item) => {
    if (item.to) {
      navigate(item.to);
    }
  };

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

        {/* Zone A / B Veil (z-4): Translucent Dark Cosmos in Zone A -> Pure Pitch Black (#000) in Zone B -> Dissolves for Hero */}
        <div
          ref={darkVeilRef}
          className="pointer-events-none absolute inset-0 z-[4] will-change-[opacity]"
          style={{ backgroundColor: "rgb(1, 5, 3)", opacity: 0.58 }}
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

        {/* Zone A (z-6 inside Stage 1): Scrolled Reality Beats (rendered via ParticleScene fgRef z-7 with emerald wave ripple) */}
        <div
          ref={realityLayerRef}
          className="pointer-events-none absolute inset-0 z-[6] flex items-center justify-center overflow-hidden px-6"
          aria-live="off"
        >
          {REALITY_BEATS.map((beat, idx) => (
            <div
              key={beat.id}
              ref={(el) => {
                realityBeatRefs.current[idx] = el;
              }}
              className="doom-reality-beat absolute max-w-6xl"
              style={{
                opacity: idx === 0 ? 1 : 0,
                visibility: idx === 0 ? "visible" : "hidden",
              }}
            >
              {beat.kicker && (
                <span className="doom-reality-kicker">{beat.kicker}</span>
              )}
              {beat.lines.map((line) => (
                <span
                  key={line}
                  data-wave-text
                  data-text={line}
                  className={`doom-reality-line ${
                    beat.multiline ? "is-multiline" : ""
                  } ${beat.chroma ? "is-chroma" : ""} ${
                    beat.metallic ? "is-metallic" : ""
                  }`}
                >
                  {line}
                </span>
              ))}
            </div>
          ))}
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

      {/* Sticky Stage 2 Overlay (z-9): Orbiting Navigation Cards, Hero CTAs & Minimal HUD */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ zIndex: 9 }}
      >
        <div className="sticky top-0 h-[100svh] overflow-hidden">
          <div
            ref={orbitLayerRef}
            className="absolute inset-0"
            style={{ visibility: "hidden", opacity: 0, pointerEvents: "none" }}
            aria-label="VIBRANZA quick section orbit"
          >
            {ORBIT_DESTINATIONS.map((item, idx) => (
              <button
                key={item.id}
                ref={(el) => {
                  orbitCardRefs.current[idx] = el;
                }}
                type="button"
                onClick={() => handleOrbitCardClick(item)}
                style={{ visibility: "hidden" }}
                className="doom-orbit-card group pointer-events-auto"
              >
                <img
                  src={item.fallbackImg}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <video
                  ref={(el) => {
                    orbitVideoRefs.current[idx] = el;
                  }}
                  src={item.video}
                  poster={item.poster}
                  muted
                  loop
                  playsInline
                  disablePictureInPicture
                  preload="none"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(rgba(0,0,0,0) 42%, rgba(0,10,7,0.45) 72%, rgba(0,10,7,0.92) 100%), radial-gradient(120% 100% at 50% 0, rgba(0,0,0,0) 58%, rgba(0,0,0,0.4) 100%)",
                  }}
                />
                <div className="doom-orbit-frame" />
                <div className="doom-orbit-tick">
                  <span className="doom-orbit-dot" />
                  <span>{item.tick}</span>
                </div>
                <div className="doom-orbit-info">
                  <div className="doom-orbit-name">{item.title}</div>
                  <div className="doom-orbit-desc">{item.desc}</div>
                </div>
              </button>
            ))}
          </div>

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
                  Phase 01 · {FEST_CONFIG.collegeShort}
                </span>
                <span className="doom-hero-line">VIBRANZA 2027 · DOOMSDAY EDITION</span>
              </div>
              <div className="doom-hero-scrub ml-auto">
                <span className="doom-hero-scrub-label">Scroll to orbit &amp; reveal</span>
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
