import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "framer-motion";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Disc3,
  ExternalLink,
  Music2,
  Radio,
  Sparkles,
  Ticket,
  X,
} from "lucide-react";
import { LIVE_MUSICAL_SHOWCASES } from "../data/eventsData";
import { FEST_CONFIG } from "../utils/festConfig";
import { prefersReducedMotion } from "../utils/animations";

gsap.registerPlugin(ScrollTrigger);

function BookMyShowButton({ show, className = "" }) {
  if (Number(show?.day) !== 2) return null;

  const externalUrl = (show.bookMyShowUrl || "").trim();
  const content = (
    <>
      <Ticket className="h-3.5 w-3.5 shrink-0" />
      <span>BOOK MY SHOW</span>
      {externalUrl && <ExternalLink className="h-3 w-3 shrink-0" />}
    </>
  );

  if (externalUrl) {
    return (
      <a
        href={externalUrl}
        target="_blank"
        rel="noreferrer"
        onClick={(e) => e.stopPropagation()}
        className={`doom-cta inline-flex items-center justify-center gap-1.5 ${className}`}
      >
        {content}
      </a>
    );
  }

  const targetRoute = `/register?event=${encodeURIComponent(
    show.registerEventSlug || "day-02-mega-musical"
  )}`;

  return (
    <Link
      to={targetRoute}
      onClick={(e) => e.stopPropagation()}
      className={`doom-cta inline-flex items-center justify-center gap-1.5 ${className}`}
    >
      {content}
    </Link>
  );
}

function ConcertShowcaseCard({ show, reversed = false, onSelect }) {
  const cardRef = useRef(null);
  const posterRef = useRef(null);
  const isGold = show.accent === "gold";
  const verticalChars = (show.day === 1 ? "PROSHOW01" : "MEGAFINALE").split("");

  useEffect(() => {
    if (prefersReducedMotion() || !cardRef.current || !posterRef.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        posterRef.current,
        { y: 12 },
        {
          y: -12,
          ease: "none",
          scrollTrigger: {
            trigger: cardRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.6,
          },
        }
      );
    }, cardRef);

    return () => ctx.revert();
  }, []);

  return (
    <article
      ref={cardRef}
      onClick={() => onSelect?.(show)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect?.(show);
        }
      }}
      className="cogni-card-wrapper is-yellow-pop-frame group relative flex !h-full flex-col overflow-hidden p-6 pt-8 shadow-2xl backdrop-blur-md lg:p-7 lg:pt-9"
    >
      {/* Cognizance Event Card Yellow Glow & Doomsday Ambient Field */}
      <div className="cogni-hover-glow-top" aria-hidden="true" />
      <div className="cogni-hover-glow-bottom" aria-hidden="true" />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -top-24 ${
          reversed ? "-left-24" : "-right-24"
        } h-80 w-80 rounded-full blur-3xl ${
          isGold
            ? "bg-[radial-gradient(circle,rgba(250,199,56,0.2)_0%,rgba(0,255,156,0.1)_48%,transparent_72%)]"
            : "bg-[radial-gradient(circle,rgba(0,255,156,0.22)_0%,rgba(250,199,56,0.1)_48%,transparent_72%)]"
        }`}
      />

      {/* Top Centered Notched Event Card Tab */}
      <div className="pointer-events-none absolute top-0 left-1/2 z-20 -translate-x-1/2">
        <span
          className="inline-block border-x border-b border-[#00ff9c]/45 bg-[#02120b] px-5 py-1 font-['Orbitron',sans-serif] text-[9px] font-bold tracking-[0.26em] text-[#9dffd6] uppercase transition-colors duration-300 group-hover:border-[#fac738] group-hover:text-[#fac738]"
          style={{ clipPath: "polygon(0 0, 100% 0, 92% 100%, 8% 100%)" }}
        >
          {show.dayCode} · PRO SHOW
        </span>
      </div>

      {/* Left 4 White Boxes + Doomsday Striped Accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-14 left-1.5 z-20 flex flex-col items-center gap-2"
      >
        <div className="flex flex-col gap-1.5">
          {[0, 1, 2, 3].map((dot) => (
            <span key={dot} className="block h-1.5 w-1.5 bg-white/85" />
          ))}
        </div>
        <div className="hud-striped-corner mt-1 h-24 w-2 opacity-80" />
      </div>

      {/* Right Vertical Stacked Event Ribbon */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-14 right-2 z-20 hidden flex-col items-center sm:flex"
      >
        {verticalChars.map((ch, idx) => (
          <span
            key={idx}
            className="block font-['Orbitron',sans-serif] text-[7.5px] leading-[1.45] font-semibold text-[#9dffd6]/55 uppercase transition-colors duration-300 group-hover:text-[#fac738]/75"
          >
            {ch}
          </span>
        ))}
      </div>

      <div className="relative z-10 flex h-full flex-col justify-between gap-6 px-2">
        {/* Official Artist Poster Frame (exact main-branch aspect-[16/12] + zoom-out hover matching event cards) */}
        <div>
          <div
            ref={posterRef}
            className="relative overflow-hidden border border-[#00ff9c]/40 bg-black shadow-[0_24px_60px_rgba(0,0,0,0.85)] transition-colors duration-300 group-hover:border-[#fac738]/75"
            style={{
              clipPath:
                "polygon(0 10px, 10px 0, calc(100% - 10px) 0, 100% 10px, 100% calc(100% - 10px), calc(100% - 10px) 100%, 10px 100%, 0 calc(100% - 10px))",
            }}
          >
            <div className="aspect-[16/12] w-full overflow-hidden bg-black">
              <img
                src={show.poster}
                alt={show.posterAlt}
                loading="lazy"
                className="h-full w-full scale-[1.06] object-cover object-center transition duration-500 ease-out group-hover:scale-100"
              />
            </div>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/85 to-transparent" />
            <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-[2px] border border-[#00ff9c]/45 bg-[#020c08]/90 px-3 py-1 backdrop-blur-md transition-colors duration-300 group-hover:border-[#fac738]/75">
              {isGold ? (
                <Music2 className="h-3.5 w-3.5 text-[#fac738]" />
              ) : (
                <Disc3
                  className="h-3.5 w-3.5 animate-spin text-[#00ff9c]"
                  style={{ animationDuration: "6s" }}
                />
              )}
              <span className="font-mono text-[10px] font-bold tracking-widest text-[#eafff6] uppercase">
                {show.dayCode} • LIVE ON STAGE
              </span>
            </div>
          </div>
        </div>

        {/* Artist Showcase Typography & Concert Visualizers (exact main-branch hierarchy in Doomsday palette) */}
        <div className="flex flex-1 flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-[2px] border px-3 py-1 font-mono text-[11px] font-bold tracking-[0.18em] uppercase ${
                  isGold
                    ? "border-[#fac738]/55 bg-[#fac738]/12 text-[#fac738]"
                    : "border-[#00ff9c]/55 bg-[#00ff9c]/12 text-[#9dffd6]"
                }`}
              >
                <Radio className="h-3.5 w-3.5" />
                {show.heading}
              </span>
              <span className="font-['Orbitron',sans-serif] text-[10px] font-bold tracking-[0.18em] text-[#fac738]/85 opacity-0 transition-opacity duration-300 group-hover:opacity-100 uppercase">
                [ VIEW DETAILS ]
              </span>
            </div>

            <h3 className="font-display text-2xl font-black leading-tight tracking-wide text-[#eafff6] uppercase transition-colors duration-300 group-hover:text-[#fac738] lg:text-3xl">
              {show.day === 1
                ? show.headline
                : "THEKKINKADU BAND • ATTAM KALASAMITHY • JASSI GIFT"}
            </h3>

            {/* Artist Chips */}
            <div className="flex flex-wrap gap-2">
              {show.artists.map((artist) => (
                <span
                  key={artist}
                  className={`inline-flex items-center gap-1.5 rounded-[2px] border px-3 py-1.5 font-['Chakra_Petch',sans-serif] text-xs font-bold tracking-wider uppercase transition-colors duration-300 ${
                    isGold
                      ? "border-[#fac738]/40 bg-[#fac738]/10 text-[#fac738]"
                      : "border-[#00ff9c]/40 bg-[#00ff9c]/10 text-[#9dffd6]"
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5 shrink-0" />
                  {artist}
                </span>
              ))}
            </div>

            <div
              className={`h-0.5 w-36 rounded-full ${
                isGold
                  ? "bg-gradient-to-r from-[#fac738] to-transparent"
                  : "bg-gradient-to-r from-[#00ff9c] to-transparent"
              }`}
            />

            <p className="text-sm leading-relaxed text-[#b8ccc3] lg:text-base">
              {show.supportingText}
            </p>

            {show.day === 2 && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="rounded-[2px] border border-[#fac738]/55 bg-[#fac738]/12 px-2.5 py-1 font-mono text-[10px] font-bold tracking-wider text-[#fac738] uppercase">
                  {show.eligibilityLabel || "College Students Only"}
                </span>
                <span className="rounded-[2px] border border-[#00ff9c]/55 bg-[#00ff9c]/12 px-2.5 py-1 font-mono text-[10px] font-bold tracking-wider text-[#9dffd6] uppercase">
                  Entry Fee: {show.entryFeeLabel || "₹200"}
                </span>
              </div>
            )}
          </div>

          {/* Subtle Equalizer Lighting Bar & Day 2 Book My Show CTA */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex items-end gap-1.5" aria-hidden="true">
              {[42, 74, 56, 92, 68, 86, 48, 78, 62, 88, 52, 70].map((heightPct, i) => (
                <span
                  key={i}
                  style={{ height: `${Math.round(heightPct * 0.28)}px` }}
                  className={`w-1.5 rounded-[1px] transition-all duration-500 group-hover:brightness-125 ${
                    isGold
                      ? i % 2 === 0
                        ? "bg-[#fac738]/85"
                        : "bg-[#00ff9c]/75"
                      : i % 2 === 0
                      ? "bg-[#00ff9c]/85"
                      : "bg-[#fac738]/75"
                  }`}
                />
              ))}
            </div>
            <BookMyShowButton show={show} />
          </div>
        </div>
      </div>
    </article>
  );
}

function MobileNightShowcaseCarousel({ onSelectShow }) {
  const trackRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const total = LIVE_MUSICAL_SHOWCASES.length;

  const goToSlide = (nextIdx) => {
    const wrapped = (nextIdx + total) % total;
    setActiveIndex(wrapped);
    const el = trackRef.current;
    if (!el) return;
    const cards = el.querySelectorAll("[data-night-card]");
    const target = cards[wrapped];
    if (target) {
      const targetLeft =
        target.offsetLeft - (el.clientWidth - target.clientWidth) / 2;
      el.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: prefersReducedMotion() ? "auto" : "smooth",
      });
    }
  };

  const handleScroll = () => {
    const el = trackRef.current;
    if (!el) return;
    const center = el.scrollLeft + el.clientWidth / 2;
    const cards = Array.from(el.querySelectorAll("[data-night-card]"));
    let closest = 0;
    let bestDist = Infinity;
    cards.forEach((card, idx) => {
      const cardCenter = card.offsetLeft + card.clientWidth / 2;
      const dist = Math.abs(cardCenter - center);
      if (dist < bestDist) {
        bestDist = dist;
        closest = idx;
      }
    });
    if (closest !== activeIndex) {
      setActiveIndex(closest);
    }
  };

  return (
    <div className="relative mx-auto w-full max-w-[440px] overflow-hidden md:hidden">
      {/* Left Arrow (<) */}
      <button
        type="button"
        aria-label="Previous night showcase"
        onClick={() => goToSlide(activeIndex - 1)}
        className="absolute top-[42%] left-2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#00ff9c] bg-[#020c08]/90 text-[#00ff9c] shadow-[0_0_16px_rgba(0,255,156,0.38)] backdrop-blur-md transition active:scale-95 hover:border-[#fac738] hover:bg-[#fac738] hover:text-black"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>

      {/* Right Arrow (>) */}
      <button
        type="button"
        aria-label="Next night showcase"
        onClick={() => goToSlide(activeIndex + 1)}
        className="absolute top-[42%] right-2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#00ff9c] bg-[#020c08]/90 text-[#00ff9c] shadow-[0_0_16px_rgba(0,255,156,0.38)] backdrop-blur-md transition active:scale-95 hover:border-[#fac738] hover:bg-[#fac738] hover:text-black"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      {/* Side-by-side horizontal track matching main-branch dimensions */}
      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="sliider flex snap-x snap-mandatory flex-row items-stretch gap-4 overflow-x-auto px-[13vw] py-2"
      >
        {LIVE_MUSICAL_SHOWCASES.map((show, idx) => {
          const isGold = show.accent === "gold";
          const isActive = idx === activeIndex;
          return (
            <div
              key={show.id}
              data-night-card
              role="button"
              tabIndex={0}
              onClick={() => onSelectShow(show)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectShow(show);
                }
              }}
              className={`cogni-card-wrapper is-yellow-pop-frame group relative !h-auto aspect-[4/4.4] w-[74vw] max-w-[292px] shrink-0 snap-center cursor-pointer overflow-hidden transition-all duration-300 ${
                isActive ? "border-[#fac738]/85 shadow-[0_0_24px_rgba(250,199,56,0.24)]" : "opacity-85"
              }`}
            >
              <img
                src={show.poster}
                alt={show.posterAlt}
                className="h-full w-full scale-105 object-cover object-center transition duration-500 group-hover:scale-100"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#020805] via-black/45 to-black/20" />

              {/* Day pill */}
              <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-[2px] border border-[#00ff9c]/45 bg-[#020c08]/90 px-2.5 py-1 backdrop-blur-md">
                {isGold ? (
                  <Music2 className="h-3 w-3 text-[#fac738]" />
                ) : (
                  <Disc3 className="h-3 w-3 text-[#00ff9c]" />
                )}
                <span className="font-mono text-[10px] font-bold tracking-widest text-[#eafff6] uppercase">
                  {show.day === 1 ? "DAY 01 • 15 JAN" : "DAY 02 • 16 JAN"}
                </span>
              </div>

              {/* Bottom title matching Cognizance event card overlay */}
              <div className="absolute right-3 bottom-4 left-3 text-center">
                <p
                  className={`font-mono text-[10px] font-bold tracking-[0.2em] uppercase ${
                    isGold ? "text-[#fac738]" : "text-[#00ff9c]"
                  }`}
                >
                  {show.heading}
                </p>
                <h3 className="mt-1 font-display text-lg font-black leading-tight tracking-wide text-[#eafff6] uppercase">
                  {show.day === 1 ? show.headline : "MEGA MUSICAL EVENT"}
                </h3>
                {show.day === 2 && (
                  <p className="mt-1 line-clamp-1 font-['Chakra_Petch',sans-serif] text-[10px] text-[#b8ccc3] uppercase">
                    College Students Only • Fee: {show.entryFeeLabel || "₹200"}
                  </p>
                )}
                {show.day === 2 ? (
                  <div className="mt-2.5 flex flex-col items-center gap-2">
                    <BookMyShowButton show={show} className="px-4 py-2 text-[10px]" />
                    <span className="inline-block font-['Orbitron',sans-serif] text-[9px] font-bold tracking-[0.2em] text-[#fac738] uppercase">
                      [ VIEW DETAILS ]
                    </span>
                  </div>
                ) : (
                  <span className="mt-2 inline-block font-['Orbitron',sans-serif] text-[9px] font-bold tracking-[0.2em] text-[#fac738] uppercase">
                    [ VIEW DETAILS ]
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Tap hint + slide indicator */}
      <div className="mt-3 flex flex-col items-center gap-2">
        <p className="font-mono text-xs tracking-wide text-[#9dffd6]/70">
          Tap card to know more
        </p>
        <div className="flex items-center gap-2">
          {LIVE_MUSICAL_SHOWCASES.map((show, idx) => (
            <button
              key={show.id}
              type="button"
              aria-label={`Show ${show.heading}`}
              onClick={() => goToSlide(idx)}
              className={`h-1.5 rounded-full transition-all ${
                idx === activeIndex ? "w-6 bg-[#00ff9c]" : "w-2 bg-white/30"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function LiveMusicalSection() {
  const [activeShow, setActiveShow] = useState(null);

  useEffect(() => {
    if (!activeShow) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setActiveShow(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeShow]);

  return (
    <section
      id="live-musical"
      className="live-musical-section relative z-[2] w-full scroll-mt-24 py-14"
    >
      <div className="section-heading-wrapper">
        <div className="section-heading-text-group">
          <span className="section-heading-subtext text-[#00ff9c]">
            NIGHT SHOWCASES
          </span>
          <h2 data-wave-text className="section-heading-text">
            LIVE MUSICAL PERFORMANCES
          </h2>
        </div>
        <div className="section-heading-line" />
        <span className="section-heading-year">
          {FEST_CONFIG.festBrand} {FEST_CONFIG.festYear}
        </span>
      </div>

      {/* Mobile: Side-by-side swipeable & arrow-controlled carousel (main-branch dimensions + Doomsday styling) */}
      <MobileNightShowcaseCarousel onSelectShow={setActiveShow} />

      {/* Desktop / Tablet: Both showcases side by side (exact main-branch 2-col layout + Doomsday event-card style) */}
      <div className="mx-auto hidden max-w-[1380px] gap-6 px-4 sm:px-[6vw] md:grid md:grid-cols-2 lg:gap-8">
        {LIVE_MUSICAL_SHOWCASES.map((show, idx) => (
          <ConcertShowcaseCard
            key={show.id}
            show={show}
            reversed={idx % 2 === 1}
            onSelect={setActiveShow}
          />
        ))}
      </div>

      {/* Pro Show Detail Popup (Doomsday Event-Card Styling) */}
      <AnimatePresence>
        {activeShow && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveShow(null)}
            className="fixed inset-0 z-[160] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={activeShow.headline}
              className="cogni-card-wrapper is-yellow-pop-frame !h-auto max-h-[88vh] w-full max-w-md overflow-y-auto"
            >
              <button
                type="button"
                aria-label="Close showcase details"
                onClick={() => setActiveShow(null)}
                className="absolute top-3 right-3 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-[#00ff9c]/45 bg-black/85 text-white hover:border-[#fac738] hover:text-[#fac738]"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="relative aspect-[16/14] w-full overflow-hidden bg-black">
                <img
                  src={activeShow.poster}
                  alt={activeShow.posterAlt}
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#030f0a] via-transparent to-black/25" />
              </div>

              <div className="space-y-4 p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#00ff9c]/55 bg-[#00ff9c]/15 px-3 py-1 font-mono text-[11px] font-bold text-[#9dffd6] uppercase">
                    <Radio className="h-3 w-3 text-[#00ff9c]" />
                    {activeShow.heading}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#fac738]">
                    <Calendar className="h-3 w-3" />
                    {activeShow.day === 1 ? "15 January 2027" : "16 January 2027"}
                  </span>
                </div>

                <h3 className="font-display text-xl font-black tracking-wide text-[#eafff6] uppercase">
                  {activeShow.headline}
                </h3>

                <div className="flex flex-wrap gap-2">
                  {activeShow.artists.map((artist) => (
                    <span
                      key={artist}
                      className="inline-flex items-center gap-1 rounded-[2px] border border-[#00ff9c]/45 bg-[#00ff9c]/10 px-2.5 py-1 font-['Chakra_Petch',sans-serif] text-xs font-bold text-[#9dffd6] uppercase"
                    >
                      <Sparkles className="h-3 w-3 text-[#00ff9c]" />
                      {artist}
                    </span>
                  ))}
                </div>

                <p className="text-sm leading-relaxed text-[#b8ccc3]">
                  {activeShow.supportingText}
                </p>

                {activeShow.day === 2 && (
                  <div className="space-y-3 pt-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-[2px] border border-[#fac738]/55 bg-[#fac738]/12 px-2.5 py-1 font-mono text-[10px] font-bold tracking-wider text-[#fac738] uppercase">
                        {activeShow.eligibilityLabel || "College Students Only"}
                      </span>
                      <span className="rounded-[2px] border border-[#00ff9c]/55 bg-[#00ff9c]/12 px-2.5 py-1 font-mono text-[10px] font-bold tracking-wider text-[#9dffd6] uppercase">
                        Entry Fee: {activeShow.entryFeeLabel || "₹200"}
                      </span>
                    </div>
                    <BookMyShowButton show={activeShow} className="w-full py-3" />
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
