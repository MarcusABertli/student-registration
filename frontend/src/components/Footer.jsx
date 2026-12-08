import { Link } from "react-router-dom";
import { Instagram, Linkedin, Mail, MapPin, Phone, Twitter, Youtube } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { FEST_CONFIG } from "../utils/festConfig";

export default function Footer() {
  const { isParticipantAuthenticated, visibilityConfig } = useAuth();
  const showScheduleLink = Boolean(visibilityConfig?.schedule_visible);
  return (
    <footer className="footer-wrapper">
      {/* Top CTA Hero with Stylized Peeking Robot */}
      <div className="footer-top">
        <div className="footer-cta-container">
          <img
            src="/images/fest/footer-robot.png"
            alt="VIBRANZA 2027 Mascot"
            className="footer-robot"
            loading="lazy"
          />

          <h2 className="footer-cta-text">
            BOOK YOUR
            <br />
            SLOTS <span className="text-[#b75ff6]">NOW</span>
          </h2>

          <div className="footer-cta-row">
            {/*isParticipantAuthenticated ? (
              <Link to="/events" className="footer-book-btn">
                EXPLORE EVENTS
              </Link>
            ) : (
              <Link to="/register" className="footer-book-btn">
                REGISTER NOW
              </Link>
            )}*/}

            <div className="footer-socials">
              <span className="font-display text-xs font-semibold tracking-wider text-white uppercase sm:text-sm">
                SOCIAL MEDIA:
              </span>
              <div className="flex items-center gap-4 text-white">
                <a
                  href={FEST_CONFIG.contact.instagram}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                  className="transition hover:text-[#b75ff6]"
                >
                  <Instagram className="h-4 w-4" />
                </a>
                <a
                  href={FEST_CONFIG.contact.youtube}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="YouTube"
                  className="transition hover:text-[#b75ff6]"
                >
                  <Youtube className="h-4 w-4" />
                </a>
                {/*<a
                  href={FEST_CONFIG.contact.twitter}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="X"
                  className="transition hover:text-[#b75ff6]"
                >
                  <Twitter className="h-4 w-4" />
                </a>
                <a
                  href={FEST_CONFIG.contact.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn"
                  className="transition hover:text-[#b75ff6]"
                >
                  <Linkedin className="h-4 w-4" />
                </a>*/}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Footer Content + Web Design Club Credit */}
      <div className="footer-bottom">
        <div className="footer-content">
          <div className="footer-info">
            <div className="mb-3 flex items-center gap-3">
              <img
                src={FEST_CONFIG.logoBadge}
                alt="Christ College Vizhinjam"
                className="h-10 w-10 rounded-lg object-contain"
              />
              <h3 className="footer-logo m-0">
                VIBRANZA <span className="text-[#b75ff6]">2027</span>
              </h3>
            </div>
            <p className="footer-desc">
              College Fest 2027 of {FEST_CONFIG.locationFull}. {FEST_CONFIG.tagline} — Inter-School
              Competitions, Inter-Collegiate Level Competitions, Creative Contests, Fun Zone &amp;
              Live Musical Performances.
            </p>
            <div className="mt-4 space-y-1.5 font-sans text-xs text-white/70">
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-[#b75ff6]" />
                <span>{FEST_CONFIG.address}</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-[#b75ff6]" />
                <a href={`mailto:${FEST_CONFIG.contact.email}`} className="hover:text-[#b75ff6]">
                  {FEST_CONFIG.contact.email}
                </a>
                <span className="text-white/30">•</span>
                <Phone className="h-3.5 w-3.5 text-[#fbb144]" />
                <span>{FEST_CONFIG.contact.phone}</span>
              </p>
            </div>
          </div>

          <div className="footer-links-grid">
            <div className="footer-col">
              <Link to="/#about">About Us</Link>
              <Link to="/events?group=inter_school">Day 01 • Inter-School</Link>
              <Link to="/events?group=inter_collegiate">Day 02 • Inter-Collegiate</Link>
              <Link to="/events?group=other_competitions">Other Competitions</Link>
            </div>
            <div className="footer-col">
              <Link to="/events?group=creative_competitions">Creative Competitions</Link>
              <Link to="/events?group=fun_zone">Fun Zone</Link>
              <Link to="/pro-shows">Live Musical Shows</Link>
              {showScheduleLink && <Link to="/schedule">Schedule</Link>}
            </div>
            <div className="footer-col">
              <Link to="/gallery">Gallery</Link>
              <Link to="/sponsors">Sponsors</Link>
              <Link to="/team">Organisers &amp; Team</Link>
              <Link to="/contact">Contact &amp; Register</Link>
            </div>
          </div>
        </div>

        <div className="footer-divider" />

        <div className="flex flex-col items-center justify-center gap-1.5 py-2 text-center">
          <p className="font-tech text-xs tracking-[0.2em] text-white/60 uppercase">
            Designed by
          </p>
          <p className="font-display text-sm font-bold tracking-wider text-[#ebddf7]">
            {FEST_CONFIG.designedBy}
          </p>
          <p className="font-sans text-xs text-[#b75ff6]/90">
            {FEST_CONFIG.associationLine}
          </p>
          <p className="mt-2 text-[11px] text-white/45">
            © 2027 VIBRANZA 2027 — {FEST_CONFIG.collegeShort}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
