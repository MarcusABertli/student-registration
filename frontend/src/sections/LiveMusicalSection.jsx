import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Disc3, Music2, Radio, Sparkles } from "lucide-react";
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
        { y: 14 },
        {
          y: -14,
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
      className={`group relative overflow-hidden rounded-3xl border bg-[#07040d]/95 p-6 shadow-2xl transition-colors duration-500 sm:p-8 lg:p-10 ${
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
        } h-96 w-96 rounded-full blur-3xl ${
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

      <div
        className={`relative z-10 grid items-center gap-8 lg:grid-cols-12 lg:gap-10 ${
          reversed ? "lg:[&>*:first-child]:order-2" : ""
        }`}
      >
        {/* Official Artist Poster Frame with Subtle Scroll Parallax */}
        <div className="lg:col-span-6">
          <div
            ref={posterRef}
            className={`relative overflow-hidden rounded-2xl border bg-black shadow-[0_24px_60px_rgba(0,0,0,0.85)] ${
              isGold ? "border-[#fbb144]/45" : "border-[#b75ff6]/50"
            }`}
          >
            <div className="aspect-[16/15] w-full overflow-hidden bg-black">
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
        <div className="flex flex-col justify-center space-y-5 lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 font-tech text-xs font-bold tracking-[0.2em] uppercase ${
                isGold
                  ? "border-[#fbb144]/60 bg-[#fbb144]/15 text-[#ffe39b]"
                  : "border-[#b75ff6]/65 bg-[#b75ff6]/20 text-[#ebddf7]"
              }`}
            >
              <Radio className="h-3.5 w-3.5" />
              {show.heading}
            </span>
          </div>

          <h3 className="font-display text-3xl font-black leading-tight tracking-wide text-white uppercase sm:text-4xl lg:text-[2.6rem]">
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
          <div className="flex flex-wrap gap-2.5">
            {show.artists.map((artist) => (
              <span
                key={artist}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 font-display text-xs font-bold tracking-wider uppercase sm:text-sm ${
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
            className={`h-0.5 w-40 rounded-full ${
              isGold
                ? "bg-gradient-to-r from-[#fbb144] to-transparent"
                : "bg-gradient-to-r from-[#b75ff6] to-transparent"
            }`}
          />

          <p className="text-base leading-relaxed text-white/85 sm:text-lg">
            {show.supportingText}
          </p>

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

export default function LiveMusicalSection() {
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

      <div className="mx-auto max-w-[1380px] space-y-10 px-4 sm:px-[6vw]">
        {LIVE_MUSICAL_SHOWCASES.map((show, idx) => (
          <ConcertShowcaseCard
            key={show.id}
            show={show}
            reversed={idx % 2 === 1}
          />
        ))}
      </div>
    </section>
  );
}
