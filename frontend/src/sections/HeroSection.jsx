import { Link } from "react-router-dom";
import { FEST_CONFIG } from "../utils/festConfig";

export default function HeroSection({ onExploreEvents }) {
  return (
    <section id="hero" className="herosection">
      <div className="hero-content">
        <p className="hero-date">
          <span className="whitespace-nowrap">{FEST_CONFIG.collegeShort}</span>
          <span>, Thiruvananthapuram, Kerala</span>
        </p>

        <h1 className="hero-title-main">
          <span className="hero-empyrean" aria-label="VIBRANZA">
            <span className="hero-initial-v">{FEST_CONFIG.heroMainPrefix}</span>
            <span>{FEST_CONFIG.heroMainRest}</span>
          </span>
          <span className="hero-technogenesis">
            <span className="block">{FEST_CONFIG.heroSubtitle}</span>
            <span className="hero-college-line block whitespace-nowrap text-[#b75ff6]/90">
              {FEST_CONFIG.collegeShort}
            </span>
          </span>
        </h1>

        <p className="hero-tagline">
          <span className="font-tech font-semibold tracking-wider text-[#fbb144] uppercase">
            {FEST_CONFIG.tagline}
          </span>{" "}
          <br />Two days of Inter-School &amp; Inter-Collegiate Competitions, Creative Contests, Fun
          Zone, and Live Musical Performances.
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
