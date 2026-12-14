import { Link } from "react-router-dom";
import { Instagram, Mail, MapPin, Phone, Youtube } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { FEST_CONFIG } from "../utils/festConfig";

export default function Footer() {
  const { isParticipantAuthenticated, visibilityConfig } = useAuth();
  const showScheduleLink = Boolean(visibilityConfig?.schedule_visible);

  return (
    <footer className="doom-footer">
      <div className="doom-footer-glow" aria-hidden="true" />

      {/* Top CTA Hero (main-branch structure in Doomsday aesthetic) */}
      <div className="doom-footer-top">
        <div className="doom-footer-cta-container">
          <h2 className="doom-footer-cta-text">
            BOOK YOUR
            <br />
            SLOTS <span className="text-[#00ff9c]">NOW</span>
          </h2>

          <div className="doom-footer-cta-row">
            <Link
              to={isParticipantAuthenticated ? "/events" : "/register"}
              className="doom-footer-book-btn"
            >
              BOOK MY SLOT
            </Link>

            <div className="doom-footer-socials">
              <span className="font-['Orbitron',sans-serif] text-xs font-semibold tracking-wider text-[#eafff6] uppercase sm:text-sm">
                SOCIAL MEDIA:
              </span>
              <div className="flex items-center gap-4 text-[#eafff6]">
                <a
                  href={FEST_CONFIG.contact.instagram}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-sm transition hover:text-[#00ff9c]"
                >
                  <Instagram className="h-4 w-4" />
                </a>
                <a
                  href={FEST_CONFIG.contact.youtube}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="YouTube"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-sm transition hover:text-[#00ff9c]"
                >
                  <Youtube className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Footer Content + Web Design Club Credit */}
      <div className="doom-footer-bottom">
        <div className="doom-footer-content">
          <div className="doom-footer-info">
            <div className="mb-3 flex items-center gap-3">
              <img
                src={FEST_CONFIG.logoBadge}
                alt="Christ College Vizhinjam"
                className="h-10 w-10 rounded-lg border border-[#00ff9c]/35 bg-[#03130d] object-contain p-0.5"
              />
              <h3 className="doom-footer-logo m-0">
                VIBRANZA <span className="text-[#00ff9c]">2027</span>
              </h3>
            </div>
            <p className="doom-footer-desc">
              College Fest 2027 of {FEST_CONFIG.locationFull}. {FEST_CONFIG.tagline} — Inter-School
              Competitions, Inter-Collegiate Level Competitions, Creative Contests, Fun Zone &amp;
              Live Musical Performances.
            </p>
            <div className="mt-4 space-y-1.5 font-sans text-xs text-[#d6ece2]/75">
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#00ff9c]" />
                <span>{FEST_CONFIG.address}</span>
              </p>
              <p className="flex flex-wrap items-center gap-2">
                <Mail className="h-3.5 w-3.5 shrink-0 text-[#00ff9c]" />
                <a
                  href={`mailto:${FEST_CONFIG.contact.email}`}
                  className="transition hover:text-[#00ff9c]"
                >
                  {FEST_CONFIG.contact.email}
                </a>
                <span className="text-[#9dffd6]/30">•</span>
                <Phone className="h-3.5 w-3.5 shrink-0 text-[#9dffd6]" />
                <span>{FEST_CONFIG.contact.phone}</span>
              </p>
            </div>
          </div>

          <nav aria-label="Footer navigation" className="doom-footer-links-grid">
            <div className="doom-footer-col">
              <Link to="/">Home / Overview</Link>
              <Link to="/events?group=inter_school">Day 01 • Inter-School</Link>
              <Link to="/events?group=inter_collegiate">Day 02 • Inter-Collegiate</Link>
              <Link to="/events?group=other_competitions">Other Competitions</Link>
            </div>
            <div className="doom-footer-col">
              <Link to="/events?group=creative_competitions">Creative Competitions</Link>
              <Link to="/events?group=fun_zone">Fun Zone</Link>
              <Link to="/pro-shows">Live Musical Shows</Link>
              {showScheduleLink && <Link to="/schedule">Schedule</Link>}
            </div>
            <div className="doom-footer-col">
              <Link to="/gallery">Gallery</Link>
              <Link to="/sponsors">Sponsors</Link>
              <Link to="/team">Organisers &amp; Team</Link>
              <Link to="/contact">Contact &amp; Register</Link>
            </div>
          </nav>
        </div>

        <div className="doom-footer-rule" />

        <div className="flex flex-col items-center justify-center gap-1.5 py-2 text-center">
          <p className="font-mono text-[11px] tracking-[0.22em] text-[#9dffd6]/60 uppercase">
            Designed by
          </p>
          <p className="font-['Anton',sans-serif] text-base tracking-[0.06em] text-[#eafff6] uppercase">
            {FEST_CONFIG.designedBy}
          </p>
          <p className="font-sans text-xs text-[#00ff9c]/90">
            {FEST_CONFIG.associationLine}
          </p>
          <p className="mt-2 font-mono text-[11px] text-[#9dffd6]/50">
            © 2027 VIBRANZA 2027 — {FEST_CONFIG.collegeShort}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
