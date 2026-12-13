import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { LogOut, Menu, Search, Shield, Ticket, UserCheck, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { useMusic } from "../context/MusicContext";
import { getLenisInstance } from "../utils/animations";

const NAV_LINKS = [
  { label: "Overview", to: "/" },
  { label: "Events", to: "/events" },
  { label: "Team", to: "/team" },
  { label: "Gallery", to: "/gallery" },
  { label: "Contact", to: "/contact" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [pastHeroShowcase, setPastHeroShowcase] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [lookupOpen, setLookupOpen] = useState(false);
  const [audioOpen, setAudioOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("hero");
  const [ticketQuery, setTicketQuery] = useState("");
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === "/";

  const {
    isParticipantAuthenticated,
    isTeacher,
    isStaff,
    participant,
    user,
    logout,
  } = useAuth();

  const { isPlaying, volume, setVolume, togglePlay } = useMusic();

  useEffect(() => {
    const updateNavState = () => {
      const y = window.scrollY;
      setScrolled(y > 24);

      if (!isHome) {
        setPastHeroShowcase(y > 24);
        return;
      }

      const eventsEl = document.getElementById("events");
      const showcaseEl = document.getElementById("event-showcase");
      if (eventsEl) {
        setPastHeroShowcase(eventsEl.getBoundingClientRect().top <= 88);
      } else if (showcaseEl) {
        setPastHeroShowcase(showcaseEl.getBoundingClientRect().bottom <= 88);
      } else {
        setPastHeroShowcase(y > window.innerHeight * 0.85);
      }
    };

    updateNavState();
    window.addEventListener("scroll", updateNavState, { passive: true });
    window.addEventListener("resize", updateNavState, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateNavState);
      window.removeEventListener("resize", updateNavState);
    };
  }, [isHome]);

  useEffect(() => {
    if (!isHome) return undefined;
    const ids = ["hero", "event-showcase", "events", "team", "gallery-archive"];
    const elements = ids.map((id) => document.getElementById(id)).filter(Boolean);
    if (!elements.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { threshold: [0.12, 0.45], rootMargin: "-15% 0px -35% 0px" }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [isHome]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const handleNavClick = (e, item) => {
    setMobileOpen(false);
    if (isHome && item.to === "/") {
      e.preventDefault();
      const lenis = getLenisInstance();
      if (lenis) lenis.scrollTo(0);
      else window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleTicketLookup = (e) => {
    e.preventDefault();
    const cleaned = ticketQuery.trim();
    if (!cleaned) return;
    setLookupOpen(false);
    setMobileOpen(false);
    navigate(`/ticket/${encodeURIComponent(cleaned)}`);
    setTicketQuery("");
  };

  return (
    <header
      className={`doom-header vb27-chrome-hidden ${scrolled ? "is-scrolled" : ""} ${
        pastHeroShowcase ? "is-solid" : ""
      }`}
    >
      {/* Brand Mark (Doomsday diamond + uppercase label) */}
      <Link
        to="/"
        onClick={(e) => handleNavClick(e, { to: "/" })}
        className="doom-brand"
      >
        <span className="doom-mark" aria-hidden="true" />
        <span className="doom-brand-text">
          CHRIST COLLEGE<b>VIBRANZA</b>
        </span>
      </Link>

      {/* Center Minimal Navigation */}
      <nav aria-label="Primary navigation" className="doom-nav hidden lg:flex">
        {NAV_LINKS.map((item) => {
          const isActive =
            item.to === "/"
              ? location.pathname === "/" && activeSection === "hero"
              : location.pathname.toLowerCase().startsWith(item.to.toLowerCase());
          return (
            <Link
              key={item.label}
              to={item.to}
              onClick={(e) => handleNavClick(e, item)}
              className={`doom-nav-link ${isActive ? "is-active" : ""}`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Right Controls: Sound EQ, Ticket Verify, Auth & Doomsday Green CTA */}
      <div className="flex items-center gap-2.5">
        {/*<div className="relative flex items-center">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? "Mute background music" : "Play background music"}
            title={isPlaying ? "Audio On" : "Audio Off"}
            className="doom-sound-btn"
          >
            <span className={`doom-eq ${isPlaying ? "" : "is-muted"}`} aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </span>
            <span className="hidden sm:inline">{isPlaying ? "Sound On" : "Sound"}</span>
          </button>

          <button
            type="button"
            onClick={() => setAudioOpen((prev) => !prev)}
            aria-label="Adjust volume"
            className="ml-1 hidden h-[33px] w-6 items-center justify-center rounded-[2px] border border-[#00ff9c]/25 bg-[#04140f]/50 text-[10px] text-[#9dffd6] transition hover:border-[#00ff9c]/60 sm:flex"
          >
            ▾
          </button>

          <AnimatePresence>
            {audioOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="absolute top-11 right-0 z-[120] w-48 rounded-[2px] border border-[#00ff9c]/30 bg-[#020c08]/95 p-3 shadow-2xl backdrop-blur-xl"
              >
                <div className="mb-2 flex items-center justify-between font-mono text-[10px] tracking-widest text-[#aebbb5] uppercase">
                  <span>Soundtrack</span>
                  <span className="text-[#00ff9c]">{Math.round(volume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.02"
                  value={volume}
                  onChange={(e) => setVolume(Number(e.target.value))}
                  aria-label="Music volume"
                  className="w-full accent-[#00ff9c]"
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>*/}

        <button
          type="button"
          onClick={() => setLookupOpen((prev) => !prev)}
          aria-label="Verify pass by Ticket ID"
          title="Verify Pass"
          className="flex h-[34px] w-[34px] items-center justify-center rounded-[2px] border border-[#00ff9c]/25 bg-[#04140f]/50 text-[#eafff6] transition hover:border-[#00ff9c] hover:text-[#00ff9c]"
        >
          <Ticket className="h-4 w-4" />
        </button>

        {isTeacher || (isStaff && !isParticipantAuthenticated) ? (
          <Link to="/teacher/dashboard" className="doom-cta hidden sm:inline-flex items-center gap-1.5">
            <Shield className="h-3.5 w-3.5" />
            <span>Teacher</span>
          </Link>
        ) : isParticipantAuthenticated ? (
          <div className="hidden sm:flex items-center gap-1.5">
            <Link to="/events" className="doom-cta inline-flex items-center gap-1.5">
              <UserCheck className="h-3.5 w-3.5" />
              <span className="max-w-[90px] truncate">{participant?.full_name?.split(" ")[0]}</span>
            </Link>
            <button
              type="button"
              onClick={logout}
              title="Sign out"
              aria-label="Sign out"
              className="flex h-[34px] w-[34px] items-center justify-center rounded-[2px] border border-[#00ff9c]/25 bg-[#04140f]/50 text-[#aebbb5] transition hover:border-rose-400 hover:text-rose-300"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <Link to="/register" className="doom-cta hidden sm:inline-block">
            Get Passes
          </Link>
        )}

        <button
          type="button"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="flex h-[34px] w-[34px] items-center justify-center rounded-[2px] border border-[#00ff9c]/25 bg-[#04140f]/60 text-[#eafff6] lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Ticket Verification Bar */}
      <AnimatePresence>
        {lookupOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="absolute top-full left-0 right-0 border-b border-[#00ff9c]/25 bg-black/95 px-4 py-3 backdrop-blur-xl"
          >
            <form onSubmit={handleTicketLookup} className="mx-auto flex max-w-xl items-center gap-2">
              <Search className="h-4 w-4 shrink-0 text-[#00ff9c]" />
              <input
                type="text"
                value={ticketQuery}
                onChange={(e) => setTicketQuery(e.target.value)}
                placeholder="Enter Ticket ID (e.g. VB27-E01-A1B2C3D4)"
                className="w-full rounded-[2px] border border-[#00ff9c]/25 bg-[#04140f] px-3 py-2 text-xs text-[#eafff6] placeholder:text-[#aebbb5]/60 focus:border-[#00ff9c] focus:outline-none"
              />
              <button type="submit" className="doom-cta shrink-0">
                Verify
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ duration: 0.2 }}
            className="fixed top-[72px] right-4 z-[200] flex max-h-[82vh] w-[285px] flex-col gap-4 overflow-y-auto rounded-[4px] border border-[#00ff9c]/30 bg-[#020b07]/95 p-6 shadow-2xl backdrop-blur-xl lg:hidden"
          >
            <div className="flex flex-col gap-3">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={(e) => handleNavClick(e, item)}
                  className="text-xs tracking-[0.22em] text-[#eafff6] uppercase transition hover:text-[#00ff9c]"
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="h-px w-full bg-[#00ff9c]/15" />

            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] tracking-[0.2em] text-[#aebbb5] uppercase">
                <span>Soundtrack</span>
                <button
                  type="button"
                  onClick={togglePlay}
                  className="rounded-[2px] border border-[#00ff9c]/40 px-2.5 py-1 text-[10px] text-[#00ff9c] uppercase"
                >
                  {isPlaying ? "Mute" : "Play"}
                </button>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.02"
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                aria-label="Mobile music volume"
                className="w-full accent-[#00ff9c]"
              />
            </div>

            <div className="h-px w-full bg-[#00ff9c]/15" />

            <form onSubmit={handleTicketLookup} className="flex gap-2">
              <input
                type="text"
                value={ticketQuery}
                onChange={(e) => setTicketQuery(e.target.value)}
                placeholder="Ticket ID..."
                className="w-full rounded-[2px] border border-[#00ff9c]/25 bg-[#04140f] px-3 py-2 text-xs text-white placeholder:text-[#aebbb5]/60 focus:border-[#00ff9c] focus:outline-none"
              />
              <button
                type="submit"
                className="shrink-0 rounded-[2px] border border-[#00ff9c]/60 px-3 py-2 text-[10px] font-bold text-[#00ff9c] uppercase"
              >
                Find
              </button>
            </form>

            {isTeacher || (isStaff && !isParticipantAuthenticated) ? (
              <Link to="/teacher/dashboard" className="doom-cta text-center">
                Teacher ({user?.username})
              </Link>
            ) : isParticipantAuthenticated ? (
              <div className="space-y-2">
                <Link to="/events" className="doom-cta block text-center">
                  Events ({participant?.full_name?.split(" ")[0]})
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="w-full rounded-[2px] border border-white/20 py-2 text-[11px] tracking-[0.2em] text-rose-300 uppercase"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <Link to="/register" onClick={() => setMobileOpen(false)} className="doom-cta block text-center">
                Get Passes
              </Link>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
