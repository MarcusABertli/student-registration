import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { FEST_CONFIG } from "../utils/festConfig";

export default function Footer() {
  const { visibilityConfig } = useAuth();
  const showScheduleLink = Boolean(visibilityConfig?.schedule_visible);

  return (
    <footer className="doom-footer">
      <div className="doom-footer-glow" aria-hidden="true" />

      <div className="doom-footer-inner">
        <div className="doom-footer-brand flex flex-col gap-3.5">
          <div className="doom-footer-mark">
            VIBRANZA<span>.</span>
          </div>
          <p className="doom-footer-tag">
            {FEST_CONFIG.locationFull} — {FEST_CONFIG.datesLabel}. {FEST_CONFIG.tagline}.
          </p>
        </div>

        <nav aria-label="Footer navigation">
          <div className="doom-footer-col-head">Explore</div>
          <div className="doom-footer-links">
            <Link to="/">Overview</Link>
            <Link to="/events">Events &amp; Competitions</Link>
            {showScheduleLink && <Link to="/schedule">Schedule</Link>}
            <Link to="/team">Leadership &amp; Team</Link>
            <Link to="/register">Register &amp; Passes</Link>
          </div>
        </nav>

        <div>
          <div className="doom-footer-col-head">Connect</div>
          <div className="doom-footer-links">
            <a href={FEST_CONFIG.contact.instagram} target="_blank" rel="noreferrer">
              Instagram
            </a>
            <a href={FEST_CONFIG.contact.youtube} target="_blank" rel="noreferrer">
              YouTube
            </a>
            <Link to="/contact">Contact Us</Link>
            <a href={`mailto:${FEST_CONFIG.contact.email}`}>{FEST_CONFIG.contact.email}</a>
          </div>
        </div>
      </div>

      <div className="doom-footer-rule" />

      <div className="doom-footer-base">
        <span>
          © 2027 · {FEST_CONFIG.collegeShort} — {FEST_CONFIG.designedBy}.
        </span>
        <span>{FEST_CONFIG.associationLine} · Built as a cinematic experience.</span>
      </div>
    </footer>
  );
}
