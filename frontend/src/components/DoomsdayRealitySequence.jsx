import { useEffect, useMemo, useRef, useState } from "react";

/**
 * Post-intro Doomsday sequence modeled directly after the glowing green text beats
 * from avengers-doomsday-gamma.vercel.app ("REALITY IS UNRAVELING" -> "THE END BEGINS"),
 * followed by giant liquid-wave "VIBRANZA" on dark backdrop that dissolves cleanly
 * into the layered Background + VIBRANZA + Transparent Character Hero reveal.
 */
const REALITY_BEATS = [
  { id: "unravel", lines: ["REALITY IS UNRAVELING"], variant: "rise", ms: 1120 },
  { id: "rift", lines: ["THE RIFT OPENS"], variant: "chroma", ms: 1020 },
  { id: "threat", lines: ["A NEW THREAT"], variant: "rise", kicker: "I", ms: 940 },
  {
    id: "multiverse",
    lines: ["THE MULTIVERSE", "IS BREAKING"],
    variant: "chroma",
    kicker: "II",
    ms: 1080,
  },
  { id: "coming", lines: ["THEY ARE COMING"], variant: "loom", kicker: "III", ms: 980 },
  {
    id: "legends",
    lines: ["ONLY LEGENDS REMAIN"],
    variant: "metallic",
    kicker: "IV",
    ms: 1020,
  },
  { id: "end", lines: ["THE END BEGINS"], variant: "rise", ms: 1080 },
];

const WAVE_TITLE_DURATION_MS = 2600;

const smoothstep = (edge0, edge1, x) => {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
};

export default function DoomsdayRealitySequence({ onComplete }) {
  const [stage, setStage] = useState("reality"); // "reality" | "wave" | "exit"
  const [beatIndex, setBeatIndex] = useState(0);
  const beatRef = useRef(null);
  const waveTitleRef = useRef(null);
  const waveHeadingRef = useRef(null);
  const doneCalledRef = useRef(false);

  const particles = useMemo(
    () =>
      Array.from({ length: 34 }, (_, idx) => ({
        id: idx,
        left: `${((idx * 29 + 11) % 94) + 3}%`,
        top: `${((idx * 47 + 7) % 92) + 4}%`,
        size: (idx % 3) + 1.5,
        delay: `${((idx * 0.37) % 4).toFixed(2)}s`,
        duration: `${(3.2 + (idx % 4) * 0.9).toFixed(2)}s`,
      })),
    []
  );

  const finishSequence = () => {
    if (doneCalledRef.current) return;
    doneCalledRef.current = true;
    setStage("exit");
    window.setTimeout(() => {
      onComplete?.();
    }, 520);
  };

  // Stage A: Sequential progression through the glowing green reality text beats
  useEffect(() => {
    if (stage !== "reality") return undefined;

    const currentBeat = REALITY_BEATS[beatIndex];
    if (!currentBeat) {
      setStage("wave");
      return undefined;
    }

    let rafId = 0;
    const start = performance.now();
    const duration = currentBeat.ms;

    const animateBeat = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const fadeIn = smoothstep(0, 0.24, p);
      const fadeOut = smoothstep(0.72, 1, p);
      const opacity = fadeIn * (1 - fadeOut);
      const translateY = (1 - fadeIn) * 38 - 32 * fadeOut;
      const blurPx = (1 - fadeIn) * 11 + 9 * fadeOut;
      const scale = currentBeat.variant === "loom" ? 1.35 - 0.35 * fadeIn : 1;

      const node = beatRef.current;
      if (node) {
        node.style.opacity = opacity.toFixed(3);
        node.style.transform = `translate3d(0, ${translateY.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
        node.style.filter = blurPx > 0.12 ? `blur(${blurPx.toFixed(1)}px)` : "none";
      }

      if (p < 1) {
        rafId = requestAnimationFrame(animateBeat);
      } else if (beatIndex + 1 < REALITY_BEATS.length) {
        setBeatIndex((idx) => idx + 1);
      } else {
        setStage("wave");
      }
    };

    rafId = requestAnimationFrame(animateBeat);
    return () => cancelAnimationFrame(rafId);
  }, [stage, beatIndex]);

  // Stage B: Giant "VIBRANZA" over live dark liquid wave -> wave ripple sweep -> dissolve
  useEffect(() => {
    if (stage !== "wave") return undefined;

    window.dispatchEvent(new CustomEvent("vb27:wave-pulse"));
    const pulseTimer = window.setInterval(() => {
      window.dispatchEvent(new CustomEvent("vb27:wave-pulse"));
    }, 760);

    let rafId = 0;
    const start = performance.now();

    const animateWaveWord = (now) => {
      const p = Math.min(1, (now - start) / WAVE_TITLE_DURATION_MS);
      const fadeIn = smoothstep(0, 0.14, p);
      const fadeOut = smoothstep(0.76, 1, p);
      const opacity = fadeIn * (1 - fadeOut);
      const scale = 0.96 + fadeIn * 0.04 + fadeOut * 0.08;

      const node = waveTitleRef.current;
      const heading = waveHeadingRef.current;
      if (node) {
        node.style.opacity = opacity.toFixed(3);
        node.style.transform = `scale(${scale.toFixed(3)})`;
      }
      if (heading) {
        heading.style.opacity = opacity.toFixed(3);
      }

      if (p < 1) {
        rafId = requestAnimationFrame(animateWaveWord);
      } else {
        finishSequence();
      }
    };

    rafId = requestAnimationFrame(animateWaveWord);
    return () => {
      cancelAnimationFrame(rafId);
      window.clearInterval(pulseTimer);
    };
  }, [stage]); // eslint-disable-line react-hooks/exhaustive-deps

  const beat = REALITY_BEATS[beatIndex] || REALITY_BEATS[0];
  const isMultiLine = beat.lines.length > 1;

  return (
    <div
      className={`fixed inset-0 z-[5] flex items-center justify-center overflow-hidden transition-all duration-500 ${
        stage === "reality"
          ? "bg-[#010503]/95"
          : stage === "wave"
            ? "bg-[#010503]/48"
            : "pointer-events-none bg-transparent opacity-0"
      }`}
      aria-label="VIBRANZA Doomsday Opening Sequence"
    >
      {/* Subtle floating Doomsday cosmos sparks during reality beats */}
      {stage === "reality" && (
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          {particles.map((pt) => (
            <span
              key={pt.id}
              className="doom-reality-spark"
              style={{
                left: pt.left,
                top: pt.top,
                width: `${pt.size}px`,
                height: `${pt.size}px`,
                animationDelay: pt.delay,
                animationDuration: pt.duration,
              }}
            />
          ))}
        </div>
      )}

      {/* Stage A: Copied green bright reality beats from avengers-doomsday-gamma */}
      {stage === "reality" && (
        <div className="pointer-events-none relative z-10 flex w-full max-w-6xl flex-col items-center justify-center px-6 text-center">
          <div ref={beatRef} className="doom-reality-beat">
            {beat.kicker && <span className="doom-reality-kicker">{beat.kicker}</span>}
            {beat.lines.map((line, i) => (
              <span
                key={`${beat.id}-${i}`}
                data-text={line}
                className={`doom-reality-line ${isMultiLine ? "is-multiline" : ""} ${
                  beat.variant === "chroma"
                    ? "is-chroma"
                    : beat.variant === "metallic"
                      ? "is-metallic"
                      : ""
                }`}
              >
                {line}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Stage B: Giant VIBRANZA in dark wave background rendered via ParticleScene fgRef (z-[7]) */}
      {stage === "wave" && (
        <div
          ref={waveTitleRef}
          style={{ opacity: 0 }}
          className="pointer-events-none relative z-10 flex flex-col items-center justify-center px-4 text-center"
        >
          <span className="mb-3 font-mono text-[11px] font-bold tracking-[0.55em] text-[#9dffd6]/80 uppercase">
            ENTER THE CONVERGENCE
          </span>
          <h2
            ref={waveHeadingRef}
            data-wave-text
            style={{ opacity: 0 }}
            className="doom-wave-stage-wordmark"
          >
            VIBRANZA
          </h2>
        </div>
      )}

      {/* Minimal non-intrusive Skip button positioned clear of bottom-right chat launcher */}
      <button
        type="button"
        onClick={finishSequence}
        className="fixed right-24 bottom-7 z-20 rounded border border-[#9dffd6]/35 bg-black/80 px-4 py-2 font-tech text-[11px] font-bold tracking-[0.22em] text-[#eafff6] uppercase backdrop-blur-md transition hover:border-[#00ff9c] hover:text-[#00ff9c]"
      >
        Skip →
      </button>
    </div>
  );
}
