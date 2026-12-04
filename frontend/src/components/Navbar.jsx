import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, Search, Ticket, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { FEST_CONFIG } from "../utils/festConfig";

const NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "Events", to: "/events" },
  { label: "Workshops", to: "/workshops" },
  { label: "Schedule", to: "/schedule" },
  { label: "Gallery", to: "/gallery" },
  { label: "Sponsors", to: "/sponsors" },
  { label: "Team", to: "/team" },
  { label: "Contact", to: "/contact" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [lookupOpen, setLookupOpen] = useState(false);
  const [ticketQuery, setTicketQuery] = useState("");
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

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
    <header className={`main-web-nav-wrapper ${scrolled ? "scrolled" : ""}`}>
      {/* Left: College Logo + Christ College Vizhinjam & VIBRANZE // 27 */}
      <div className="nav-left-section">
        <Link to="/" className="nav-logo-link">
          <img
            src={FEST_CONFIG.logoBadge}
            alt="Christ College Vizhinjam Logo"
            className="nav-center-logo"
          />
          <div className="min-w-0">
            <span className="nav-center-text block truncate">
              {FEST_CONFIG.collegeShort}
            </span>
            <span className="nav-center-subtext truncate">
              {FEST_CONFIG.festName} · {FEST_CONFIG.heroMainPrefix}
              {FEST_CONFIG.heroMainRest}
            </span>
          </div>
        </Link>
      </div>

      {/* Center: Cognizance-style Horizontal Navigation Links */}
      <nav aria-label="Primary navigation" className="nav-center-section hidden lg:flex">
        {NAV_LINKS.map((item) => {
          const isActive =
            item.to === "/"
              ? location.pathname === "/"
              : location.pathname.toLowerCase().startsWith(item.to.toLowerCase());
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`main-web-links ${isActive ? "active-link" : ""}`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Right: Ticket Verify + Register Button + Mobile Menu Trigger */}
      <div className="nav-right-section">
        <button
          type="button"
          onClick={() => setLookupOpen((prev) => !prev)}
          aria-label="Verify pass by Ticket ID"
          title="Verify Pass"
          className="flex h-9 w-9 items-center justify-center rounded border border-white/20 bg-white/5 text-white transition hover:border-[#b75ff6] hover:text-[#b75ff6]"
        >
          <Ticket className="h-4 w-4" />
        </button>

        <Link to="/register" className="menu-login-link-inline hidden sm:inline-block">
          REGISTER
        </Link>

        <button
          type="button"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="flex h-9 w-9 items-center justify-center rounded border border-white/20 bg-white/5 text-white transition hover:border-[#b75ff6] lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Ticket Verification Quick Lookup Bar */}
      <AnimatePresence>
        {lookupOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="absolute top-full left-0 right-0 border-b border-[#b75ff6]/30 bg-black/95 px-4 py-3 backdrop-blur-xl"
          >
            <form
              onSubmit={handleTicketLookup}
              className="mx-auto flex max-w-xl items-center gap-2"
            >
              <Search className="h-4 w-4 shrink-0 text-[#b75ff6]" />
              <input
                type="text"
                value={ticketQuery}
                onChange={(e) => setTicketQuery(e.target.value)}
                placeholder="Enter Ticket ID (e.g. VB27-E01-A1B2C3D4)"
                className="w-full rounded border border-white/20 bg-[#120d1a] px-3 py-2 font-tech text-xs text-white placeholder:text-white/40 focus:border-[#b75ff6] focus:outline-none"
              />
              <button
                type="submit"
                className="shrink-0 bg-[#8b2fd6] px-4 py-2 font-display text-xs font-bold tracking-wider text-white uppercase transition hover:bg-[#9d45e6]"
              >
                Verify
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Floating Obsidian Drawer (matches Cognizance .navbar__menu_container-links) */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, x: 24, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 24, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            className="mobile-drawer-panel fixed top-[84px] right-4 z-[200] flex max-h-[82vh] w-[290px] flex-col gap-4 overflow-y-auto p-6 lg:hidden"
          >
            <div className="flex flex-col gap-3">
              {NAV_LINKS.map((item) => {
                const isActive =
                  item.to === "/"
                    ? location.pathname === "/"
                    : location.pathname.toLowerCase().startsWith(item.to.toLowerCase());
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`font-display text-sm tracking-wider uppercase transition ${
                      isActive ? "text-[#b75ff6]" : "text-white/90 hover:text-[#b75ff6]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <Link
                to="/pro-shows"
                className="font-display text-sm tracking-wider text-white/90 uppercase hover:text-[#b75ff6]"
              >
                Pro Shows
              </Link>
            </div>

            <div className="h-px w-full bg-white/10" />

            <form onSubmit={handleTicketLookup} className="flex gap-2">
              <input
                type="text"
                value={ticketQuery}
                onChange={(e) => setTicketQuery(e.target.value)}
                placeholder="Ticket ID (VB27-...)"
                className="w-full rounded border border-white/20 bg-white/5 px-3 py-2 font-tech text-xs text-white placeholder:text-white/40 focus:border-[#b75ff6] focus:outline-none"
              />
              <button
                type="submit"
                className="shrink-0 rounded border border-[#b75ff6]/60 px-3 py-2 font-display text-[11px] font-bold text-[#ebddf7] uppercase"
              >
                Find
              </button>
            </form>

            <Link
              to="/register"
              className="w-full rounded border border-[#eacdff]/60 bg-[#8b2fd6] py-2.5 text-center font-display text-xs font-bold tracking-widest text-white uppercase transition hover:bg-[#9d45e6]"
            >
              Register Now
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
