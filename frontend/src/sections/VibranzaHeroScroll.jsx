import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FEST_CONFIG } from "../utils/festConfig";
import { useSiteAssets } from "../hooks/useSiteAssets";

/**
 * VIBRANZA hero — scroll-scrubbed frame sequence (3d-scroll-website skill).
 * Frames are extracted from Marcus's hero video (public/hero-frames/).
 * No intro overlay, no Doom video: the fest video itself is the hero.
 * ParticleScene (App.jsx) stays as the ambient background layer.
 */
const FRAME_COUNT = 61;
const frameSrc = (assets, i) =>
  assets?.[`hero-frame-${String(i + 1).padStart(2, "0")}`] ||
  `/hero-frames/frame_${String(i + 1).padStart(4, "0")}.jpg`;

const CARDS = [
  { id: "day1", show: 0.3, hide: 0.56, eyebrow: "DAY 01 — 15 JAN 2027", title: "Inter-School Competitions", body: "Crispello, BizQuest, WebXcelerate AI, Mind Matters, Freeze It, Dance Dhammakka and Rhythm Warriors — closing with DJ Night." },
  { id: "day2", show: 0.6, hide: 0.86, eyebrow: "DAY 02 — 16 JAN 2027", title: "Inter-Collegiate Competitions", body: "Synergy 360°, TechVortex, Spot Choreography, Fashion Fiesta, Beat Blast, Mindscape, Cinemix and IPL Auction — closing with the Live Mega Musical Event." },
];

export default function VibranzaHeroScroll({ onExploreEvents }) {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const titleRef = useRef(null);
  const ctaRef = useRef(null);
  const framesRef = useRef([]);
  const tickingRef = useRef(false);
  const visibleKeyRef = useRef("");
  const [loaded, setLoaded] = useState(0);
  const assets = useSiteAssets();
  const [visibleCards, setVisibleCards] = useState([]);
  const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Preload every frame before scrubbing (loading bar reflects real progress)
  useEffect(() => {
    if (reduced || assets === null) return undefined;
    let cancelled = false;
    let done = 0;
    framesRef.current = Array.from({ length: FRAME_COUNT }, (_, i) => {
      const img = new Image();
      img.src = frameSrc(assets, i);
      img.onload = img.onerror = () => {
        done += 1;
        if (!cancelled) setLoaded(done);
      };
      return img;
    });
    return () => { cancelled = true; };
  }, [reduced, assets]);

  useEffect(() => {
    if (reduced || loaded < FRAME_COUNT) return undefined;
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    const draw = (progress) => {
      const idx = Math.min(FRAME_COUNT - 1, Math.floor(progress * FRAME_COUNT));
      const img = framesRef.current[idx];
      if (!img || !img.complete || !img.naturalWidth) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      const zoom = w < 768 ? 1.3 : 1; // mobile: subject reads larger
      const scale = Math.max((w * dpr) / img.naturalWidth, (h * dpr) / img.naturalHeight) * zoom;
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx.drawImage(img, (w * dpr - dw) / 2, (h * dpr - dh) / 2, dw, dh);
      // Direct-DOM overlay fades (no React state on scroll)
      if (titleRef.current) titleRef.current.style.opacity = String(Math.max(0, 1 - progress / 0.24));
      if (ctaRef.current) {
        const o = Math.min(1, Math.max(0, (progress - 0.88) / 0.1));
        ctaRef.current.style.opacity = String(o);
        ctaRef.current.style.pointerEvents = o > 0.5 ? "auto" : "none";
      }
      const visible = CARDS.filter((c) => progress >= c.show && progress < c.hide).map((c) => c.id);
      const key = visible.join(",");
      if (key !== visibleKeyRef.current) {
        visibleKeyRef.current = key;
        setVisibleCards(visible);
      }
    };

    const update = () => {
      tickingRef.current = false;
      const rect = section.getBoundingClientRect();
      const total = section.offsetHeight - window.innerHeight;
      const progress = Math.min(1, Math.max(0, -rect.top / total));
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

  if (reduced) {
    return (
      <section id="hero" className="vhero vhero--static">
        <video className="vhero-video" src={assets?.["hero-video"] || "/video/vibranza-hero.mp4"} poster={assets?.["hero-poster"] || "/video/vibranza-hero-poster.jpg"} autoPlay muted loop playsInline />
        <HeroTitle />
      </section>
    );
  }

  return (
    <section id="hero" ref={sectionRef} className="vhero-scroll">
      <div className="vhero-sticky">
        <canvas ref={canvasRef} className="vhero-canvas" aria-label="VIBRANZA 2027 hero animation" />
        <div className="vhero-shade" aria-hidden="true" />
        {loaded < FRAME_COUNT && (
          <div className="vhero-loading" role="status">
            <span>VIBRANZA // 2027</span>
            <div className="vhero-loading-bar"><i style={{ width: `${(loaded / FRAME_COUNT) * 100}%` }} /></div>
          </div>
        )}
        <div ref={titleRef} className="vhero-title-wrap">
          <HeroTitle />
          <p className="vhero-scroll-hint">Scroll to enter ↓</p>
        </div>
        {CARDS.map((card) => (
          <aside key={card.id} className={`vhero-card${visibleCards.includes(card.id) ? " is-visible" : ""}`}>
            <p className="vhero-card-eyebrow">{card.eyebrow}</p>
            <h2>{card.title}</h2>
            <p>{card.body}</p>
          </aside>
        ))}
        <div ref={ctaRef} className="vhero-cta">
          <h2>{FEST_CONFIG.tagline}</h2>
          <p>{FEST_CONFIG.datesLabel}</p>
          <div className="hero-buttons-new">
            <Link to="/register" className="hero-btn hero-btn-register">REGISTER</Link>
            <button type="button" onClick={onExploreEvents} className="hero-btn buy-tickets-btn">EXPLORE EVENTS</button>
          </div>
        </div>
      </div>
    </section>
  );
}

function HeroTitle() {
  return (
    <div className="hero-content vhero-title">
      <p className="hero-date">
        <span className="whitespace-nowrap">{FEST_CONFIG.collegeShort}</span>
        <span>, Thiruvananthapuram, Kerala</span>
      </p>
      <h1 className="hero-title-main">
        <span className="hero-empyrean" aria-label="VIBRANZA">
          <span className="hero-initial-v">{FEST_CONFIG.heroMainPrefix}</span>
          <span>{FEST_CONFIG.heroMainRest}</span>
        </span>
        <span className="hero-technogenesis"><span className="block">{FEST_CONFIG.heroSubtitle}</span></span>
      </h1>
      <p className="hero-tagline">
        <span className="font-tech font-semibold tracking-wider text-[#fbb144] uppercase">{FEST_CONFIG.tagline}</span>
        <br />15 &amp; 16 January 2027 — Inter-School &amp; Inter-Collegiate Competitions, Creative Contests, Fun Zone, and Live Musical Performances.
      </p>
    </div>
  );
}
