import { Link } from "react-router-dom";
import { FEST_CONFIG } from "../utils/festConfig";

export default function HeroSection({ onExploreEvents }) {
  return (
    <section id="hero" className="herosection">
      <div className="hero-content">
        <p className="hero-date">
          {FEST_CONFIG.datesNumeric} • {FEST_CONFIG.collegeShort}
        </p>

        <h1 className="hero-title-main">
          <span className="hero-empyrean" aria-label="VIBRANZA">
            <span className="hero-initial-v">{FEST_CONFIG.heroMainPrefix}</span>
            <span>{FEST_CONFIG.heroMainRest}</span>
          </span>
          <span className="hero-technogenesis">
            {FEST_CONFIG.heroSubtitle}
            <span className="block text-[#b75ff6]/90 sm:ml-2 sm:inline">
              <span className="hidden sm:inline">• </span>
              {FEST_CONFIG.festName}
            </span>
          </span>
        </h1>

        <p className="hero-tagline">
          <span className="font-tech font-semibold tracking-wider text-[#fbb144] uppercase">
            {FEST_CONFIG.tagline}
          </span>{" "}
          — {FEST_CONFIG.collegeName} presents two days of Cultural Showdowns, Technical Arenas,
          Arts &amp; Creativity, Sports, Workshops, and Pro Nights.
        </p>

        <div className="hero-buttons-new">
          <Link to="/register" className="hero-btn hero-btn-register">
            REGISTER
          </Link>
          <button
            type="button"
            onClick={onExploreEvents}
            className="hero-btn buy-tickets-btn"
          >
            EXPLORE EVENTS
          </button>
        </div>
      </div>

      {/* Clear right-hand stage area for the WebGL 3D Particle Rocket */}
      <div className="hidden w-[40%] lg:block" aria-hidden="true" />
    </section>
  );
}
