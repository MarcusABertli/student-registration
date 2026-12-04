import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, Search, Sparkles, Ticket, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { FEST_CONFIG } from "../utils/festConfig";

const NAV_LINKS = [
  { label: "Schedule", href: "#schedule" },
  { label: "About", href: "#about" },
  { label: "Highlights", href: "#highlights" },
  { label: "Sponsors", href: "#sponsors" },
  { label: "Venue", href: "#venue" },
];

export default function Navbar({ onExploreEvents }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [lookupOpen, setLookupOpen] = useState(false);
  const [ticketQuery, setTicketQuery] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  const handleSectionClick = (e, href) => {
    e.preventDefault();
    setMobileOpen(false);
    if (location.pathname !== "/") {
      navigate("/");
      setTimeout(() => {
        document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
      }, 120);
      return;
    }
    document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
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
    <header className="fixed top-0 left-0 right-0 z-40 border-b border-white/10 bg-[#080B14]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/50 bg-gradient-to-br from-cyan-500/20 to-purple-600/30 shadow-neon-cyan transition-transform group-hover:scale-105">
            <Sparkles className="h-5 w-5 text-cyan-300" />
          </div>
          <div>
            <span className="block font-display text-base font-extrabold tracking-wider text-white sm:text-lg">
              {FEST_CONFIG.festName}
            </span>
            <span className="block font-mono text-[10px] tracking-[0.22em] text-cyan-400 uppercase">
              {FEST_CONFIG.collegeName}
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => handleSectionClick(e, item.href)}
              className="text-sm font-medium text-slate-300 transition-colors hover:text-cyan-300"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className="hidden items-center gap-3 md:flex">
          <button
            type="button"
            onClick={() => setLookupOpen((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold tracking-wider text-slate-200 uppercase transition hover:border-cyan-400/50 hover:text-cyan-300"
          >
            <Ticket className="h-4 w-4 text-purple-400" />
            Find Ticket
          </button>

          <button
            type="button"
            onClick={() => {
              if (location.pathname !== "/") {
                navigate("/");
                setTimeout(() => onExploreEvents?.(), 120);
              } else {
                onExploreEvents?.();
              }
            }}
            className="rounded-lg bg-gradient-to-r from-cyan-400 to-purple-600 px-4 py-2 text-xs font-bold tracking-wider text-slate-950 uppercase shadow-neon-cyan transition hover:brightness-110"
          >
            Register Now
          </button>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          aria-label="Toggle navigation menu"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="rounded-lg border border-white/15 bg-white/5 p-2 text-slate-200 md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Ticket Lookup Drawer */}
      <AnimatePresence>
        {lookupOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="border-t border-cyan-500/20 bg-[#0B1020]/95 px-4 py-3"
          >
            <form
              onSubmit={handleTicketLookup}
              className="mx-auto flex max-w-xl items-center gap-2"
            >
              <Search className="h-4 w-4 text-cyan-400" />
              <input
                type="text"
                value={ticketQuery}
                onChange={(e) => setTicketQuery(e.target.value)}
                placeholder="Enter Ticket ID (e.g. NX26-E01-A1B2C3D4)"
                className="w-full rounded-lg border border-white/15 bg-slate-950/80 px-3 py-2 font-mono text-xs text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
              />
              <button
                type="submit"
                className="shrink-0 rounded-lg bg-cyan-400 px-4 py-2 text-xs font-bold text-slate-950 uppercase hover:bg-cyan-300"
              >
                Verify
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Nav */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="border-t border-white/10 bg-[#0B1020]/95 px-4 py-4 md:hidden"
          >
            <div className="flex flex-col gap-3">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleSectionClick(e, item.href)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-slate-200 hover:bg-white/5 hover:text-cyan-300"
                >
                  {item.label}
                </a>
              ))}
              <form onSubmit={handleTicketLookup} className="mt-2 flex gap-2">
                <input
                  type="text"
                  value={ticketQuery}
                  onChange={(e) => setTicketQuery(e.target.value)}
                  placeholder="Ticket ID (NX26-...)"
                  className="w-full rounded-lg border border-white/15 bg-slate-950/80 px-3 py-2 font-mono text-xs text-white"
                />
                <button
                  type="submit"
                  className="rounded-lg border border-cyan-400/50 px-3 py-2 text-xs font-bold text-cyan-300"
                >
                  Find
                </button>
              </form>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onExploreEvents?.();
                }}
                className="mt-1 w-full rounded-lg bg-gradient-to-r from-cyan-400 to-purple-600 py-2.5 text-xs font-bold tracking-wider text-slate-950 uppercase"
              >
                Explore Events
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
