import { Link } from "react-router-dom";
import { CheckCircle2, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { FEST_CONFIG } from "../utils/festConfig";

export default function HeroSection({ onExploreEvents }) {
  const {
    isParticipantAuthenticated,
    participant,
    logout,
  } = useAuth();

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
              {/*FEST_CONFIG.collegeShort}*/}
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
          {isParticipantAuthenticated ? (
            <Link to="/events" className="hero-btn hero-btn-register">
              EXPLORE EVENTS
            </Link>
          ) : (
            <Link to="/register" className="hero-btn hero-btn-register">
              REGISTER
            </Link>
          )}
          <button
            type="button"
            onClick={onExploreEvents}
            className="hero-btn buy-tickets-btn"
          >
            EXPLORE EVENTS
          </button>
        </div>

        {isParticipantAuthenticated && participant && (
          <div className="mt-4 inline-flex flex-wrap items-center gap-3 rounded-full border border-emerald-400/45 bg-black/75 px-4 py-1.5 backdrop-blur-md">
            <span className="inline-flex items-center gap-1.5 font-tech text-[11px] font-semibold text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Verified {participant.category === "SCHOOL" ? "School" : "College"} Account:{" "}
              <strong className="text-white">{participant.full_name}</strong>
            </span>
            <Link
              to="/events"
              className="font-tech text-[10px] font-bold tracking-wider text-[#fbb144] uppercase hover:underline"
            >
              Browse Events →
            </Link>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1 font-tech text-[10px] text-white/60 hover:text-rose-300"
              title="Sign out"
            >
              <LogOut className="h-3 w-3" />
              Sign out
            </button>
          </div>
        )}
      </div>

      {/* Clear right-hand stage area for the WebGL 3D Particle Rocket */}
      <div className="hidden w-[40%] lg:block" aria-hidden="true" />
    </section>
  );
}
