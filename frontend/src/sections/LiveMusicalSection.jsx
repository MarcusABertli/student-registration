import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "framer-motion";
import { Calendar, ChevronLeft, ChevronRight, Disc3, Music2, Radio, Sparkles, X } from "lucide-react";
import { LIVE_MUSICAL_SHOWCASES } from "../data/eventsData";
import { FEST_CONFIG } from "../utils/festConfig";
import { prefersReducedMotion } from "../utils/animations";

gsap.registerPlugin(ScrollTrigger);

function ConcertShowcaseCard({ show, reversed = false }) {
  const cardRef = useRef(null);
  const posterRef = useRef(null);
  const isGold = show.accent === "gold";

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
      className={`group relative flex h-full flex-col overflow-hidden rounded-3xl border bg-[#07040d]/95 p-6 shadow-2xl transition-colors duration-500 lg:p-7 ${
        isGold
          ? "border-[#fbb144]/40 hover:border-[#fbb144]/85"
          : "border-[#b75ff6]/45 hover:border-[#b75ff6]/90"
      }`}
    >
      {/* Concert Stage Atmospheric Spotlights */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -top-24 ${
          reversed ? "-left-24" : "-right-24"
        } h-80 w-80 rounded-full blur-3xl ${
          isGold
            ? "bg-[radial-gradient(circle,rgba(251,177,68,0.28)_0%,rgba(245,158,11,0.12)_48%,transparent_72%)]"
            : "bg-[radial-gradient(circle,rgba(183,95,246,0.34)_0%,rgba(34,211,238,0.16)_48%,transparent_72%)]"
        }`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 opacity-35 ${
          isGold
            ? "bg-[radial-gradient(circle_at_80%_20%,rgba(251,177,68,0.22),transparent_55%),radial-gradient(circle_at_15%_85%,rgba(183,95,246,0.18),transparent_50%)]"
            : "bg-[radial-gradient(circle_at_20%_20%,rgba(183,95,246,0.28),transparent_55%),radial-gradient(circle_at_85%_80%,rgba(56,189,248,0.2),transparent_50%)]"
        }`}
      />

      <div className="relative z-10 flex h-full flex-col justify-between gap-6">
        {/* Official Artist Poster Frame with Subtle Scroll Parallax */}
        <div>
          <div
            ref={posterRef}
            className={`relative overflow-hidden rounded-2xl border bg-black shadow-[0_24px_60px_rgba(0,0,0,0.85)] ${
              isGold ? "border-[#fbb144]/45" : "border-[#b75ff6]/50"
            }`}
          >
            <div className="aspect-[16/12] w-full overflow-hidden bg-black">
              <img
                src={show.poster}
                alt={show.posterAlt}
                loading="lazy"
                className="h-full w-full object-cover object-center transition duration-700 ease-out group-hover:scale-[1.03]"
              />
            </div>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/80 to-transparent" />
            <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full border border-white/20 bg-black/80 px-3 py-1 backdrop-blur-md">
              {isGold ? (
                <Music2 className="h-3.5 w-3.5 text-[#fbb144]" />
              ) : (
                <Disc3
                  className="h-3.5 w-3.5 animate-spin text-[#b75ff6]"
                  style={{ animationDuration: "6s" }}
                />
              )}
              <span className="font-tech text-[10px] font-bold tracking-widest text-white uppercase">
                {show.dayCode} • LIVE ON STAGE
              </span>
            </div>
          </div>
        </div>

        {/* Artist Showcase Typography & Concert Visualizers */}
        <div className="flex flex-1 flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-tech text-[11px] font-bold tracking-[0.18em] uppercase ${
                  isGold
                    ? "border-[#fbb144]/60 bg-[#fbb144]/15 text-[#ffe39b]"
                    : "border-[#b75ff6]/65 bg-[#b75ff6]/20 text-[#ebddf7]"
                }`}
              >
                <Radio className="h-3.5 w-3.5" />
                {show.heading}
              </span>
            </div>

            <h3 className="font-display text-2xl font-black leading-tight tracking-wide text-white uppercase lg:text-3xl">
              {show.day === 1 ? (
                <span className="bg-gradient-to-r from-white via-[#ebddf7] to-[#b75ff6] bg-clip-text text-transparent">
                  {show.headline}
                </span>
              ) : (
                <span className="bg-gradient-to-r from-[#ffe39b] via-white to-[#fbb144] bg-clip-text text-transparent">
                  THEKKINKADU BAND • ATTAM KALASAMITHY • JASSI GIFT
                </span>
              )}
            </h3>

            {/* Artist Chips */}
            <div className="flex flex-wrap gap-2">
              {show.artists.map((artist) => (
                <span
                  key={artist}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-display text-xs font-bold tracking-wider uppercase ${
                    isGold
                      ? "border-[#fbb144]/40 bg-[#fbb144]/10 text-[#ffe39b]"
                      : "border-[#b75ff6]/45 bg-[#b75ff6]/12 text-[#ebddf7]"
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
                  ? "bg-gradient-to-r from-[#fbb144] to-transparent"
                  : "bg-gradient-to-r from-[#b75ff6] to-transparent"
              }`}
            />

            <p className="text-sm leading-relaxed text-white/85 lg:text-base">
              {show.supportingText}
            </p>
          </div>

          {/* Subtle Equalizer Lighting Bar */}
          <div className="flex items-end gap-1.5 pt-2" aria-hidden="true">
            {[42, 74, 56, 92, 68, 86, 48, 78, 62, 88, 52, 70].map((heightPct, i) => (
              <span
                key={i}
                style={{ height: `${Math.round(heightPct * 0.28)}px` }}
                className={`w-1.5 rounded-full transition-all duration-500 group-hover:brightness-125 ${
                  isGold
                    ? i % 2 === 0
                      ? "bg-[#fbb144]/80"
                      : "bg-[#b75ff6]/70"
                    : i % 2 === 0
                    ? "bg-[#b75ff6]/85"
                    : "bg-cyan-400/75"
                }`}
              />
            ))}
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
    setActiveIndex(closest);
  };

  return (
    <div className="relative mx-auto w-full max-w-[440px] overflow-hidden md:hidden">
      {/* Left Arrow (<) matching Cognizance mobile card carousel */}
      <button
        type="button"
        aria-label="Previous night showcase"
        onClick={() => goToSlide(activeIndex - 1)}
        className="absolute top-[42%] left-2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#b75ff6] bg-black/80 text-white shadow-[0_0_16px_rgba(183,95,246,0.45)] backdrop-blur-md transition active:scale-95 hover:bg-[#b75ff6] hover:text-black"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>

      {/* Right Arrow (>) matching Cognizance mobile card carousel */}
      <button
        type="button"
        aria-label="Next night showcase"
        onClick={() => goToSlide(activeIndex + 1)}
        className="absolute top-[42%] right-2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#b75ff6] bg-black/80 text-white shadow-[0_0_16px_rgba(183,95,246,0.45)] backdrop-blur-md transition active:scale-95 hover:bg-[#b75ff6] hover:text-black"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      {/* Side-by-side horizontal track */}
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
              style={{
                clipPath: "polygon(0 0, 86% 0, 100% 13%, 100% 100%, 0 100%)",
              }}
              className={`relative aspect-[4/4.4] w-[74vw] max-w-[292px] shrink-0 snap-center cursor-pointer overflow-hidden border bg-[#09060e] transition-all duration-300 ${
                isActive
                  ? isGold
                    ? "border-[#fbb144]/85 shadow-[0_0_26px_rgba(251,177,68,0.28)]"
                    : "border-[#b75ff6]/85 shadow-[0_0_26px_rgba(183,95,246,0.32)]"
                  : "border-white/20 opacity-85"
              }`}
            >
              <img
                src={show.poster}
                alt={show.posterAlt}
                className="h-full w-full object-cover object-center"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black via-black/45 to-black/20" />

              {/* Day pill */}
              <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full border border-white/20 bg-black/80 px-2.5 py-1 backdrop-blur-md">
                {isGold ? (
                  <Music2 className="h-3 w-3 text-[#fbb144]" />
                ) : (
                  <Disc3 className="h-3 w-3 text-[#b75ff6]" />
                )}
                <span className="font-tech text-[10px] font-bold tracking-widest text-white uppercase">
                  {show.day === 1 ? "DAY 01 • 15 JAN" : "DAY 02 • 16 JAN"}
                </span>
              </div>

              {/* Bottom title matching Cognizance mobile card overlay */}
              <div className="absolute right-3 bottom-4 left-3 text-center">
                <p
                  className={`font-tech text-[10px] font-bold tracking-[0.2em] uppercase ${
                    isGold ? "text-[#fbb144]" : "text-[#ebddf7]"
                  }`}
                >
                  {show.heading}
                </p>
                <h3 className="mt-1 font-display text-lg font-black leading-tight tracking-wide text-white uppercase">
                  {show.day === 1 ? show.headline : "MEGA MUSICAL EVENT"}
                </h3>
                {show.day === 2 && (
                  <p className="mt-1 line-clamp-1 font-tech text-[10px] text-white/80 uppercase">
                    Thekkinkadu Band • Attam • Jassi Gift
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Tap hint + slide indicator */}
      <div className="mt-3 flex flex-col items-center gap-2">
        <p className="font-sans text-xs tracking-wide text-white/60">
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
                idx === activeIndex
                  ? "w-6 bg-[#b75ff6]"
                  : "w-2 bg-white/30"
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
          <span className="section-heading-subtext">NIGHT SHOWCASES</span>
          <h2 className="section-heading-text">LIVE MUSICAL PERFORMANCES</h2>
        </div>
        <div className="section-heading-line" />
        <span className="section-heading-year">
          {FEST_CONFIG.festBrand} {FEST_CONFIG.festYear}
        </span>
      </div>

      {/* Mobile: Side-by-side swipeable & arrow-controlled carousel (Cognizance mobile layout) */}
      <MobileNightShowcaseCarousel onSelectShow={setActiveShow} />

      {/* Desktop / Tablet: Both showcases side by side */}
      <div className="mx-auto hidden max-w-[1380px] gap-6 px-4 sm:px-[6vw] md:grid md:grid-cols-2 lg:gap-8">
        {LIVE_MUSICAL_SHOWCASES.map((show, idx) => (
          <ConcertShowcaseCard
            key={show.id}
            show={show}
            reversed={idx % 2 === 1}
          />
        ))}
      </div>

      {/* Mobile tap detail modal */}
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
              className="relative max-h-[88vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#b75ff6]/50 bg-[#09060e] shadow-[0_0_50px_rgba(183,95,246,0.28)]"
            >
              <button
                type="button"
                aria-label="Close showcase details"
                onClick={() => setActiveShow(null)}
                className="absolute top-3 right-3 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/80 text-white"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="relative aspect-[16/14] w-full overflow-hidden bg-black">
                <img
                  src={activeShow.poster}
                  alt={activeShow.posterAlt}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#09060e] via-transparent to-black/25" />
              </div>

              <div className="space-y-4 p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#b75ff6]/60 bg-[#b75ff6]/15 px-3 py-1 font-tech text-[11px] font-bold text-[#ebddf7] uppercase">
                    <Radio className="h-3 w-3" />
                    {activeShow.heading}
                  </span>
                  <span className="inline-flex items-center gap-1 font-tech text-[11px] text-[#fbb144]">
                    <Calendar className="h-3 w-3" />
                    {activeShow.day === 1 ? "15 January 2027" : "16 January 2027"}
                  </span>
                </div>

                <h3 className="font-display text-xl font-black text-white uppercase">
                  {activeShow.headline}
                </h3>

                <div className="flex flex-wrap gap-2">
                  {activeShow.artists.map((artist) => (
                    <span
                      key={artist}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#fbb144]/40 bg-[#fbb144]/10 px-2.5 py-1 font-display text-xs font-bold text-[#ffe39b] uppercase"
                    >
                      <Sparkles className="h-3 w-3" />
                      {artist}
                    </span>
                  ))}
                </div>

                <p className="text-sm leading-relaxed text-white/80">
                  {activeShow.supportingText}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
