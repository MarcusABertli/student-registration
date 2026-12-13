import { useEffect, useMemo, useRef, useState } from "react";
import "./MarvelScrollIntro.css";

export const DEFAULT_LOGO_TEXT = "CHRIST COLLEGE";

const PANEL_COUNT = 23;
const PANELS = Array.from(
  { length: PANEL_COUNT },
  (_, i) => `/panels/panel- (${i + 1}).jpg`
);

const CINEMA_WIDTH = 1920;
const CINEMA_HEIGHT = 816;
const INTRO_DURATION_MS = 5600;
const HOLD_AFTER_COMPLETE_MS = 550;

function clamp(v, min = 0, max = 1) {
  return Math.min(max, Math.max(min, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function invLerp(a, b, v) {
  if (a === b) return 0;
  return clamp((v - a) / (b - a));
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - clamp(t), 3);
}

function easeInOutQuad(t) {
  const x = clamp(t);
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

function buildSweepSlices(word) {
  const clean = word.trim().toUpperCase() || DEFAULT_LOGO_TEXT;
  const compact = clean.replace(/\s+/g, "");
  if (compact.length <= 3) {
    return Array.from({ length: 8 }, () => compact);
  }
  const out = [];
  for (let i = 0; i < 8; i++) {
    const start = (i * 2) % Math.max(1, compact.length - 2);
    out.push(compact.slice(start, start + 3));
  }
  return out;
}

const SWEEP_PASSES = [
  { start: 0.17, end: 0.24, startX: 340, endX: -280, startY: 50, endY: -30, startScale: 1.05, endScale: 1.28, fontSize: 820, panelOffset: 2 },
  { start: 0.22, end: 0.29, startX: -360, endX: 310, startY: -70, endY: 45, startScale: 1.3, endScale: 0.98, fontSize: 860, panelOffset: 5 },
  { start: 0.27, end: 0.34, startX: 280, endX: -290, startY: 80, endY: -55, startScale: 1.12, endScale: 1.38, fontSize: 900, panelOffset: 9 },
  { start: 0.32, end: 0.39, startX: -300, endX: 270, startY: -40, endY: 55, startScale: 1.34, endScale: 1.02, fontSize: 850, panelOffset: 12 },
  { start: 0.37, end: 0.44, startX: 310, endX: -240, startY: 35, endY: -45, startScale: 1.08, endScale: 1.3, fontSize: 920, panelOffset: 16 },
  { start: 0.42, end: 0.49, startX: -260, endX: 230, startY: -55, endY: 25, startScale: 1.24, endScale: 1.46, fontSize: 940, panelOffset: 19 },
  { start: 0.46, end: 0.53, startX: 190, endX: -140, startY: 30, endY: -20, startScale: 1.18, endScale: 1.52, fontSize: 960, panelOffset: 21 },
];

export default function MarvelScrollIntro({ onComplete }) {
  const [progress, setProgress] = useState(0);
  const [fadingOut, setFadingOut] = useState(false);
  const doneCalledRef = useRef(false);

  const logoText = useMemo(() => {
    if (typeof window === "undefined") return DEFAULT_LOGO_TEXT;
    const param = new URLSearchParams(window.location.search).get("text");
    return (param && param.trim() ? param : DEFAULT_LOGO_TEXT).toUpperCase();
  }, []);

  const finishIntro = () => {
    if (doneCalledRef.current) return;
    doneCalledRef.current = true;
    setFadingOut(true);
    setTimeout(() => {
      onComplete?.();
    }, 420);
  };

  useEffect(() => {
    PANELS.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  // Auto-play the intro sequence smoothly instead of scroll-hijacking
  useEffect(() => {
    let rafId = 0;
    let holdTimer = null;
    const startTime = performance.now();

    const tick = (now) => {
      const elapsed = now - startTime;
      const next = clamp(elapsed / INTRO_DURATION_MS);
      setProgress(next);

      if (next < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        holdTimer = setTimeout(finishIntro, HOLD_AFTER_COMPLETE_MS);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      if (holdTimer) clearTimeout(holdTimer);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  let cumulativeFlips = 0;
  if (progress <= 0.64) {
    const p = progress / 0.64;
    cumulativeFlips = 58 * p + 16 * Math.pow(p, 2.1);
  } else if (progress <= 0.88) {
    const t = (progress - 0.64) / 0.24;
    cumulativeFlips = 74 + (1 - Math.pow(1 - t, 2)) * 5.5;
  } else {
    cumulativeFlips = 79.5;
  }

  const rawIndex = Math.floor(cumulativeFlips);
  const flipFraction = cumulativeFlips - rawIndex;
  const panelIndex = rawIndex % PANEL_COUNT;
  const nextPanelIndex = (rawIndex + 1) % PANEL_COUNT;
  const upcomingPanelIndex = (rawIndex + 2) % PANEL_COUNT;

  let verticalBlurPx = 1.8;
  if (progress < 0.52) {
    verticalBlurPx = lerp(1.6, 5.2, invLerp(0.04, 0.52, progress));
  } else if (progress <= 0.64) {
    const peakT = Math.sin(invLerp(0.52, 0.64, progress) * Math.PI);
    verticalBlurPx = 5.2 + peakT * 14.5;
  } else {
    verticalBlurPx = lerp(5.2, 0.4, invLerp(0.64, 0.8, progress));
  }

  const shakeEnv =
    progress < 0.02 || progress > 0.68
      ? 0
      : progress < 0.56
        ? lerp(0.4, 1.25, invLerp(0.02, 0.52, progress))
        : lerp(1.25, 0, invLerp(0.56, 0.68, progress));
  const shakeX = Math.sin(cumulativeFlips * 2.1) * 4.0 * shakeEnv;
  const shakeY = Math.cos(cumulativeFlips * 3.1) * 5.5 * shakeEnv;
  const shakeRot = Math.sin(cumulativeFlips * 1.4) * 0.28 * shakeEnv;

  const stageFadeIn = progress === 0 ? 1 : easeOutCubic(invLerp(0.0, 0.05, progress));

  let bgFlipOpacity = 1;
  if (progress === 0) {
    bgFlipOpacity = 0.22;
  } else if (progress < 0.05) {
    bgFlipOpacity = lerp(0.22, 1, invLerp(0, 0.05, progress));
  } else if (progress > 0.52 && progress <= 0.64) {
    bgFlipOpacity = lerp(1, 0.72, invLerp(0.52, 0.64, progress));
  } else if (progress > 0.64 && progress <= 0.8) {
    bgFlipOpacity = lerp(0.72, 0.06, easeInOutQuad(invLerp(0.64, 0.8, progress)));
  } else if (progress > 0.8) {
    bgFlipOpacity = lerp(0.06, 0.03, invLerp(0.8, 0.95, progress));
  }

  const crimsonBackdropOpacity = easeInOutQuad(invLerp(0.61, 0.76, progress));

  const easedFlip = easeOutCubic(flipFraction);
  const flipAngle = (1 - easedFlip) * 116;
  const pageOpacity = flipAngle > 82 ? Math.max(0.12, 1 - (flipAngle - 82) / 36) : 1;
  const showUpcoming = flipFraction > 0.58 && progress > 0.01 && progress < 0.88;
  const upcomingProgress = invLerp(0.58, 1.0, flipFraction);
  const upcomingAngle = 116 - upcomingProgress * 42;
  const upcomingOpacity = upcomingProgress * 0.72;

  const showWordmark = progress >= 0.52;
  const wordmarkFadeIn = invLerp(0.52, 0.545, progress);
  let wordmarkScale = 1;
  if (progress <= 0.64) {
    wordmarkScale = lerp(4.2, 1.12, easeOutCubic(invLerp(0.52, 0.64, progress)));
  } else if (progress <= 0.8) {
    wordmarkScale = lerp(1.12, 1.05, easeInOutQuad(invLerp(0.64, 0.8, progress)));
  } else {
    wordmarkScale = lerp(1.05, 0.92, easeInOutQuad(invLerp(0.8, 1.0, progress)));
  }

  const comicInsideOpacity = 1 - easeInOutQuad(invLerp(0.68, 0.8, progress));
  const solidWhiteOpacity = easeInOutQuad(invLerp(0.69, 0.81, progress));

  const lengthFactor = logoText.length > 6 ? Math.max(0.42, 6.2 / logoText.length) : 1;
  const wordmarkFontSize = Math.round(355 * lengthFactor);

  const periodicFlare =
    progress > 0.04 &&
    progress < 0.55 &&
    (panelIndex * 7 + 3) % 5 === 0 &&
    flipFraction < 0.6
      ? Math.sin((flipFraction / 0.6) * Math.PI) * 0.75
      : 0;
  const peakCenterFlare =
    progress >= 0.52 && progress <= 0.65
      ? Math.sin(invLerp(0.52, 0.65, progress) * Math.PI) * 0.95
      : 0;

  const slices = useMemo(() => buildSweepSlices(logoText), [logoText]);

  return (
    <div
      className={`cinemascope-root fixed inset-0 z-[200] transition-opacity duration-500 ${
        fadingOut ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      role="dialog"
      aria-label="VIBRANZA 2027 Cinematic Intro"
    >
      <div className="cinemascope-stage" style={{ opacity: stageFadeIn }}>
        <div
          className="camera-rig"
          style={{
            transform: `translate(${shakeX.toFixed(2)}px, ${shakeY.toFixed(2)}px) rotate(${shakeRot.toFixed(3)}deg)`,
          }}
        >
          <div className="crimson-backdrop" style={{ opacity: crimsonBackdropOpacity }} />

          <svg width="0" height="0" className="hidden-svg" aria-hidden="true">
            <defs>
              <filter id="vertical-blur-main" x="-5%" y="-25%" width="110%" height="150%">
                <feGaussianBlur in="SourceGraphic" stdDeviation={`0 ${verticalBlurPx.toFixed(2)}`} />
              </filter>
            </defs>
          </svg>

          <div className="flipbook-stack" style={{ opacity: bgFlipOpacity }} aria-hidden="true">
            <div
              className="flipbook-blur-layer"
              style={{ filter: verticalBlurPx > 0.5 ? "url(#vertical-blur-main)" : undefined }}
            >
              <div className="page-layer" style={{ transform: `scale(${1.03 - flipFraction * 0.015})` }}>
                <img src={PANELS[panelIndex]} alt="" className="panel-img" draggable={false} />
                <div className="under-page-shadow" style={{ opacity: flipFraction * 0.78 }} />
              </div>

              <div
                className="page-layer page-active"
                style={{
                  opacity: pageOpacity,
                  transform: `translateY(${-(1 - easedFlip) * 10}%) rotateX(${flipAngle}deg) scale(${1.03 - (1 - easedFlip) * 0.02})`,
                }}
              >
                <img src={PANELS[nextPanelIndex]} alt="" className="panel-img" draggable={false} />
                <div className="page-glare" style={{ opacity: Math.sin(flipFraction * Math.PI) * 0.55 }} />
              </div>

              {showUpcoming && (
                <div
                  className="page-layer page-trailing"
                  style={{
                    opacity: upcomingOpacity,
                    transform: `translateY(-12%) rotateX(${upcomingAngle}deg) scale(1.02)`,
                  }}
                >
                  <img src={PANELS[upcomingPanelIndex]} alt="" className="panel-img" draggable={false} />
                </div>
              )}
            </div>

            <div className="duotone-multiply" />
            <div className="duotone-screen" />
          </div>

          {progress >= 0.17 && progress <= 0.54 && (
            <div className="sweeping-layer" aria-hidden="true">
              {SWEEP_PASSES.map((pass, idx) => {
                if (progress < pass.start || progress > pass.end) return null;
                const t = easeInOutQuad(invLerp(pass.start, pass.end, progress));
                const passOpacity =
                  invLerp(pass.start, pass.start + 0.012, progress) *
                  (1 - invLerp(pass.end - 0.015, pass.end, progress));
                const x = lerp(pass.startX, pass.endX, t);
                const y = lerp(pass.startY, pass.endY, t);
                const s = lerp(pass.startScale, pass.endScale, t);
                const sliceText = slices[idx % slices.length];
                const clipId = `sweep-mask-${idx}`;
                const pUrl = PANELS[(panelIndex + pass.panelOffset) % PANEL_COUNT];
                const nUrl = PANELS[(nextPanelIndex + pass.panelOffset) % PANEL_COUNT];
                const cx = CINEMA_WIDTH / 2;
                const cy = CINEMA_HEIGHT / 2;
                const sweepTransform = `translate(${(cx + x).toFixed(1)}, ${(cy + y).toFixed(1)}) scale(${s.toFixed(3)}, ${(s * 1.24).toFixed(3)}) translate(${-cx}, ${-cy})`;

                return (
                  <svg
                    key={idx}
                    viewBox={`0 0 ${CINEMA_WIDTH} ${CINEMA_HEIGHT}`}
                    preserveAspectRatio="xMidYMid slice"
                    className="sweep-svg"
                    style={{ opacity: passOpacity }}
                  >
                    <defs>
                      <clipPath id={clipId}>
                        <text
                          x={cx}
                          y={cy}
                          textAnchor="middle"
                          dominantBaseline="central"
                          className="condensed-svg-text"
                          fontSize={pass.fontSize}
                          transform={sweepTransform}
                        >
                          {sliceText}
                        </text>
                      </clipPath>
                    </defs>

                    <g clipPath={`url(#${clipId})`} filter="url(#vertical-blur-main)">
                      <image
                        href={nUrl}
                        x="-40"
                        y="-25"
                        width={CINEMA_WIDTH + 80}
                        height={CINEMA_HEIGHT + 50}
                        preserveAspectRatio="xMidYMid slice"
                      />
                      <image
                        href={pUrl}
                        x="-40"
                        y={-25 - flipFraction * 95}
                        width={CINEMA_WIDTH + 80}
                        height={CINEMA_HEIGHT + 50}
                        preserveAspectRatio="xMidYMid slice"
                        opacity={Math.max(0, 1 - flipFraction * 0.9)}
                      />
                      <rect width={CINEMA_WIDTH} height={CINEMA_HEIGHT} fill="#FF8C24" opacity="0.22" />
                    </g>
                  </svg>
                );
              })}
            </div>
          )}

          {showWordmark && (
            <div className="wordmark-layer" style={{ opacity: wordmarkFadeIn }}>
              <svg
                viewBox={`0 0 ${CINEMA_WIDTH} ${CINEMA_HEIGHT}`}
                preserveAspectRatio="xMidYMid meet"
                className="wordmark-svg"
                style={{ transform: `scale(${wordmarkScale.toFixed(4)})` }}
              >
                <defs>
                  <clipPath id="full-wordmark-clip">
                    <text
                      x={CINEMA_WIDTH / 2}
                      y={CINEMA_HEIGHT / 2}
                      textAnchor="middle"
                      dominantBaseline="central"
                      className="condensed-svg-text"
                      fontSize={wordmarkFontSize}
                      transform={`translate(${CINEMA_WIDTH / 2}, ${CINEMA_HEIGHT / 2}) scale(1, 1.26) translate(${-CINEMA_WIDTH / 2}, ${-CINEMA_HEIGHT / 2})`}
                    >
                      {logoText}
                    </text>
                  </clipPath>
                </defs>

                {comicInsideOpacity > 0.005 && (
                  <g clipPath="url(#full-wordmark-clip)" filter="url(#vertical-blur-main)" opacity={comicInsideOpacity}>
                    <image
                      href={PANELS[nextPanelIndex]}
                      x="0"
                      y="0"
                      width={CINEMA_WIDTH}
                      height={CINEMA_HEIGHT}
                      preserveAspectRatio="xMidYMid slice"
                    />
                    <image
                      href={PANELS[panelIndex]}
                      x="0"
                      y={-flipFraction * 90}
                      width={CINEMA_WIDTH}
                      height={CINEMA_HEIGHT}
                      preserveAspectRatio="xMidYMid slice"
                      opacity={Math.max(0, 1 - flipFraction * 0.9)}
                    />
                    <rect width={CINEMA_WIDTH} height={CINEMA_HEIGHT} fill="#FF8C24" opacity="0.2" />
                  </g>
                )}

                {solidWhiteOpacity > 0.005 && (
                  <text
                    x={CINEMA_WIDTH / 2}
                    y={CINEMA_HEIGHT / 2}
                    textAnchor="middle"
                    dominantBaseline="central"
                    className="condensed-svg-text"
                    fontSize={wordmarkFontSize}
                    fill="#E5E1DA"
                    opacity={solidWhiteOpacity}
                    transform={`translate(${CINEMA_WIDTH / 2}, ${CINEMA_HEIGHT / 2}) scale(1, 1.26) translate(${-CINEMA_WIDTH / 2}, ${-CINEMA_HEIGHT / 2})`}
                  >
                    {logoText}
                  </text>
                )}
              </svg>
            </div>
          )}
        </div>

        {peakCenterFlare > 0.01 && (
          <div className="peak-flare" style={{ opacity: peakCenterFlare }} aria-hidden="true" />
        )}

        {periodicFlare > 0.01 && (
          <div
            className="periodic-flare"
            style={{
              opacity: periodicFlare,
              left: `${28 + ((panelIndex * 37) % 44)}%`,
              top: `${28 + ((panelIndex * 29) % 44)}%`,
            }}
            aria-hidden="true"
          />
        )}

        <div className="cinema-vignette" aria-hidden="true" />
        <div
          className="cinema-grain"
          style={{ backgroundPosition: `${(rawIndex * 37) % 120}px ${(rawIndex * 53) % 120}px` }}
          aria-hidden="true"
        />
      </div>

      {/* Skip Intro Button (replaces scroll-to-play for the intro) */}
      <button
        type="button"
        onClick={finishIntro}
        className="fixed right-6 bottom-6 z-[250] rounded border border-slate-200/35 bg-black/75 px-5 py-2.5 font-tech text-xs font-bold tracking-[0.24em] text-slate-100 uppercase backdrop-blur-md transition hover:border-emerald-400 hover:bg-emerald-500/20 hover:text-emerald-300"
      >
        Skip Intro →
      </button>
    </div>
  );
}
