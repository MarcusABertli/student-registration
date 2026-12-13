import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FEST_CONFIG } from "../utils/festConfig";

/**
 * VIBRANZA Hero — 150-frame scroll-scrubbed canvas sequence extracted from
 * the user's 4x-interpolated video (`interpolated-4x-prepared-video.mp4`),
 * enhanced with 3D pointer parallax depth and scroll-triggered 3D Orbiting
 * Navigation Cards that disappear cleanly before reaching Doom's close-up face.
 */
const FRAME_COUNT = 150;
const frameSrc = (i) => `/hero-frames/frame_${String(i + 1).padStart(4, "0")}.jpg`;

const ORBIT_DESTINATIONS = [
  {
    id: "events",
    tick: "01 · EVENTS",
    title: "Events & Arenas",
    desc: "25+ inter-school, inter-collegiate & creative competitions across two days.",
    video: "https://avengers-doomsday-xi.vercel.app/videos/char-doom.mp4",
    poster: "https://avengers-doomsday-xi.vercel.app/videos/char-doom-poster.jpg",
    fallbackImg: "/images/fest/event-robotics.webp",
    sectionId: "event-showcase",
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
    sectionId: "gallery-archive",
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
    sectionId: "team",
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

export default function VibranzaHeroScroll({ onExploreEvents }) {
  const navigate = useNavigate();
  const sectionRef = useRef(null);
  const stickyRef = useRef(null);
  const canvasRef = useRef(null);
  const bgDepthRef = useRef(null);
  const glowDepthRef = useRef(null);
  const fgDepthRef = useRef(null);
  const titleRef = useRef(null);
  const ctaRef = useRef(null);
  const cueRef = useRef(null);
  const scrubFillRef = useRef(null);
  const orbitLayerRef = useRef(null);
  const orbitCardRefs = useRef([]);
  const framesRef = useRef([]);
  const tickingRef = useRef(false);
  const [loaded, setLoaded] = useState(0);
  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Preload all 150 frames from public/hero-frames/
  useEffect(() => {
    if (reduced) return undefined;
    let cancelled = false;
    let done = 0;
    framesRef.current = Array.from({ length: FRAME_COUNT }, (_, i) => {
      const img = new Image();
      img.src = frameSrc(i);
      img.onload = img.onerror = () => {
        done += 1;
        if (!cancelled) setLoaded(done);
      };
      return img;
    });
    return () => {
      cancelled = true;
    };
  }, [reduced]);

  // 3D pointer-driven multi-layer parallax depth (direct-DOM via RAF lerp)
  useEffect(() => {
    if (reduced || typeof window === "undefined") return undefined;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (!finePointer) return undefined;

    const sticky = stickyRef.current;
    if (!sticky) return undefined;

    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    let rafId = 0;

    const onPointerMove = (e) => {
      const rect = sticky.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      target.x = clamp(nx, -1, 1);
      target.y = clamp(ny, -1, 1);
    };

    const onPointerLeave = () => {
      target.x = 0;
      target.y = 0;
    };

    const animateDepth = () => {
      current.x += (target.x - current.x) * 0.08;
      current.y += (target.y - current.y) * 0.08;
      const x = current.x;
      const y = current.y;

      if (bgDepthRef.current) {
        bgDepthRef.current.style.transform = `translate3d(${(-x * 24).toFixed(2)}px, ${(-y * 16).toFixed(2)}px, -48px) rotateX(${(y * 3.4).toFixed(3)}deg) rotateY(${(-x * 4.4).toFixed(3)}deg) scale(1.085)`;
      }

      if (glowDepthRef.current) {
        glowDepthRef.current.style.transform = `translate3d(${(x * 38).toFixed(2)}px, ${(y * 26).toFixed(2)}px, 0)`;
      }

      if (fgDepthRef.current) {
        fgDepthRef.current.style.transform = `translate3d(${(x * 20).toFixed(2)}px, ${(y * 12).toFixed(2)}px, 40px) rotateX(${(y * 1.4).toFixed(3)}deg) rotateY(${(-x * 1.9).toFixed(3)}deg)`;
      }

      rafId = requestAnimationFrame(animateDepth);
    };

    sticky.addEventListener("pointermove", onPointerMove, { passive: true });
    sticky.addEventListener("pointerleave", onPointerLeave, { passive: true });
    rafId = requestAnimationFrame(animateDepth);

    return () => {
      cancelAnimationFrame(rafId);
      sticky.removeEventListener("pointermove", onPointerMove);
      sticky.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [reduced]);

  // Direct-DOM updater for 3D Orbiting Navigation Cards around Doom:
  // Appears as title clears (0.14..0.22), orbits Doom while he approaches (0.14..0.58),
  // disappears on back side behind Doom, and fades out completely at Doom's close-up face (0.52..0.60).
  const updateOrbitCards = (progress) => {
    const layer = orbitLayerRef.current;
    if (!layer) return;

    const fadeIn = clamp((progress - 0.14) / 0.08);
    const fadeOutAtDoomFace = clamp((0.6 - progress) / 0.08);
    const layerEnvelope = Math.min(fadeIn, fadeOutAtDoomFace);

    if (layerEnvelope <= 0.005) {
      layer.style.visibility = "hidden";
      layer.style.opacity = "0";
      layer.style.pointerEvents = "none";
      return;
    }

    layer.style.visibility = "visible";
    layer.style.opacity = layerEnvelope.toFixed(3);
    layer.style.pointerEvents = layerEnvelope > 0.35 ? "auto" : "none";

    const orbitT = clamp((progress - 0.14) / 0.46);
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const isMobile = vw < 768;
    const radiusX = isMobile ? Math.min(vw * 0.4, 210) : Math.min(vw * 0.38, 560);
    const radiusY = isMobile ? Math.min(vh * 0.12, 85) : Math.min(vh * 0.14, 115);
    const count = ORBIT_DESTINATIONS.length;

    ORBIT_DESTINATIONS.forEach((_, idx) => {
      const card = orbitCardRefs.current[idx];
      if (!card) return;

      const angleRad = (idx / count) * Math.PI * 2 + orbitT * Math.PI * 2.1;
      const sinA = Math.sin(angleRad);
      const cosA = Math.cos(angleRad);
      const depth = (cosA + 1) * 0.5;

      // Completely disappear on the back side (cosA <= -0.05) so cards never cross/overlap behind Doom
      const backVisibility = clamp((cosA + 0.05) / 0.32);

      const tx = sinA * radiusX;
      const ty = cosA * radiusY + (isMobile ? 40 : 54);
      const scale = (isMobile ? 0.54 : 0.5) + depth * (isMobile ? 0.4 : 0.5);
      const rotateY = -sinA * 12.5;
      const opacity = backVisibility * layerEnvelope;
      const zIdx = Math.round(depth * 24) + 2;
      const glow = Math.pow(Math.max(0, cosA), 2);

      const isVisible = opacity > 0.02;
      card.style.visibility = isVisible ? "visible" : "hidden";
      card.style.opacity = opacity.toFixed(3);
      card.style.pointerEvents = opacity > 0.28 ? "auto" : "none";
      card.style.zIndex = String(zIdx);
      card.style.setProperty("--glow", glow.toFixed(3));
      card.style.transform = `translate(-50%, -50%) perspective(1100px) translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0px) rotateY(${rotateY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
    });
  };

  // Scroll-scrubbed 150-frame sequence renderer + orbit driver
  useEffect(() => {
    if (reduced || loaded < FRAME_COUNT) return undefined;
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    const draw = (progress) => {
      const idx = Math.min(FRAME_COUNT - 1, Math.floor(progress * FRAME_COUNT));
      const img = framesRef.current[idx];
      if (img && img.complete && img.naturalWidth) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
          canvas.width = w * dpr;
          canvas.height = h * dpr;
        }
        const zoom = w < 768 ? 1.3 : 1;
        const scale =
          Math.max((w * dpr) / img.naturalWidth, (h * dpr) / img.naturalHeight) * zoom;
        const dw = img.naturalWidth * scale;
        const dh = img.naturalHeight * scale;
        ctx.drawImage(img, (w * dpr - dw) / 2, (h * dpr - dh) / 2, dw, dh);
      }

      if (titleRef.current) {
        const titleOpacity = Math.max(0, 1 - progress / 0.16);
        titleRef.current.style.opacity = String(titleOpacity);
        titleRef.current.style.transform = `translate3d(0, ${(-progress * 70).toFixed(1)}px, 0) scale(${(1 - progress * 0.1).toFixed(4)})`;
      }
      if (cueRef.current) {
        cueRef.current.style.opacity = String(Math.max(0, 1 - progress / 0.08));
      }
      if (scrubFillRef.current) {
        scrubFillRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }
      if (ctaRef.current) {
        const o = clamp((progress - 0.84) / 0.11);
        ctaRef.current.style.opacity = String(o);
        ctaRef.current.style.transform = `translate3d(0, ${((1 - o) * 28).toFixed(1)}px, 0)`;
        ctaRef.current.style.pointerEvents = o > 0.5 ? "auto" : "none";
      }

      updateOrbitCards(progress);
    };

    const update = () => {
      tickingRef.current = false;
      const rect = section.getBoundingClientRect();
      const total = section.offsetHeight - window.innerHeight;
      if (total <= 0) return;
      const progress = clamp(-rect.top / total);
      draw(progress);
    };

    const onScroll = () => {
      if (!tickingRef.current) {
        tickingRef.current = true;
        requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [loaded, reduced]);

  const handleOrbitCardClick = (item) => {
    if (item.sectionId) {
      const target = document.getElementById(item.sectionId);
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    if (item.to) {
      navigate(item.to);
    }
  };

  if (reduced) {
    return (
      <section id="hero" className="vhero vhero--static bg-black">
        <img
          className="vhero-video"
          src={frameSrc(75)}
          alt=""
          aria-hidden="true"
        />
        <HeroTitle />
      </section>
    );
  }

  return (
    <section id="hero" ref={sectionRef} className="vhero-scroll bg-black">
      <div
        ref={stickyRef}
        className="vhero-sticky"
        style={{ perspective: "1400px", transformStyle: "preserve-3d" }}
      >
        {/* Layer 1: Background 3D Parallax Hero Video Canvas */}
        <div
          ref={bgDepthRef}
          className="absolute inset-0 will-change-transform"
          style={{ transform: "scale(1.085)" }}
        >
          <canvas
            ref={canvasRef}
            className="vhero-canvas"
            aria-label="VIBRANZA 2027 hero animation"
          />
        </div>

        {/* Layer 2: Midground Dynamic Emerald Rim Spotlight */}
        <div
          ref={glowDepthRef}
          className="pointer-events-none absolute -inset-24 will-change-transform"
          style={{
            background:
              "radial-gradient(circle at 54% 48%, rgba(0, 255, 156, 0.16) 0%, rgba(8, 59, 42, 0.08) 34%, transparent 64%)",
            mixBlendMode: "screen",
          }}
          aria-hidden="true"
        />

        <div className="vhero-shade" aria-hidden="true" />

        {loaded < FRAME_COUNT && (
          <div className="vhero-loading" role="status">
            <span>VIBRANZA // DOOMSDAY 2027</span>
            <div className="vhero-loading-bar">
              <i style={{ width: `${(loaded / FRAME_COUNT) * 100}%` }} />
            </div>
          </div>
        )}

        {/* Layer 3: Scroll-Triggered 3D Orbiting Section Cards */}
        <div
          ref={orbitLayerRef}
          className="absolute inset-0 z-[5]"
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
              className="doom-orbit-card group"
            >
              <img
                src={item.fallbackImg}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <video
                src={item.video}
                poster={item.poster}
                autoPlay
                muted
                loop
                playsInline
                disablePictureInPicture
                preload="auto"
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

        {/* Layer 4: Foreground Floating 3D Depth Typography & HUD */}
        <div
          ref={fgDepthRef}
          className="pointer-events-none absolute inset-0 z-[6] will-change-transform"
          style={{ transformStyle: "preserve-3d" }}
        >
          <div ref={titleRef} className="vhero-title-wrap">
            <HeroTitle />
          </div>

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

          <div className="doom-hero-ui">
            <div className="hidden flex-col gap-1 sm:flex">
              <span className="doom-hero-kicker">
                Phase 01 · {FEST_CONFIG.collegeShort}
              </span>
              <span className="doom-hero-line">VIBRANZA 2027</span>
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
    </section>
  );
}

function HeroTitle() {
  return (
    <div className="hero-content vhero-title">
      <p className="doom-hero-kicker mb-3">
        {FEST_CONFIG.collegeShort} · THIRUVANANTHAPURAM, KERALA
      </p>
      <h1 className="doom-metallic text-[clamp(3.2rem,9.5vw,8.4rem)] leading-[0.88] tracking-[0.03em] uppercase">
        VIBRANZA
      </h1>
      <p className="mt-2 font-mono text-xs tracking-[0.35em] text-[#aebbb5] uppercase sm:text-sm">
        DOOMSDAY EDITION · 15 &amp; 16 JANUARY 2027
      </p>
      <p className="mt-4 max-w-[46ch] text-sm leading-relaxed text-[#eafff6]/80">
        <span className="font-semibold tracking-[0.2em] text-[#00ff9c] uppercase">
          {FEST_CONFIG.tagline}
        </span>{" "}
        — Inter-School &amp; Inter-Collegiate Competitions, Creative Contests &amp; Live Musical Nights.
      </p>
    </div>
  );
}
