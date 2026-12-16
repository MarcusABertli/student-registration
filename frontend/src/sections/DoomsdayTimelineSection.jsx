import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FEST_CONFIG } from "../utils/festConfig";
import {
  prefersReducedMotion,
  setBgWaveOccluded,
  subscribeScroll,
} from "../utils/animations";

/**
 * Recreates the Avengers: Doomsday `.timeline-module` + `.cinematic-module` chapter beats.
 */
export default function DoomsdayTimelineSection() {
  const reduced = prefersReducedMotion();
  const sectionRef = useRef(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return undefined;

    const checkOcclusion = () => {
      const rect = el.getBoundingClientRect();
      const coversViewport = rect.top <= 2 && rect.bottom >= window.innerHeight - 2;
      setBgWaveOccluded("timeline", coversViewport);
    };

    checkOcclusion();
    const unsubScroll = subscribeScroll(checkOcclusion);
    window.addEventListener("resize", checkOcclusion, { passive: true });
    return () => {
      setBgWaveOccluded("timeline", false);
      unsubScroll();
      window.removeEventListener("resize", checkOcclusion);
    };
  }, []);

  return (
    <section
      id="timeline-showcase"
      ref={sectionRef}
      className="relative w-full overflow-hidden bg-[#020503] py-28 sm:py-36"
      aria-label="Road to VIBRANZA 2027"
    >
      {/* Atmospheric backdrop */}
      <div className="pointer-events-none absolute inset-0 opacity-20">
        <img
          src="/images/fest/Vibranza 2K27_ Dark.webp"
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />
      </div>
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(rgba(0,0,0,0.65) 0%, rgba(1,6,4,0.22) 30%, rgba(1,6,4,0.28) 75%, rgba(0,0,0,0.65) 100%)",
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-[12vw] -bottom-[14vh] h-[60vh] w-[70vw] opacity-60 blur-[32px]"
        style={{
          background: "radial-gradient(circle at 68% 70%, rgba(0, 255, 156, 0.28), transparent 60%)",
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto flex max-w-[1360px] flex-col gap-12 px-6 sm:px-[6vw]">
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col items-center text-center"
        >
          <span className="font-mono text-xs tracking-[0.55em] text-[#9dffd6]/85 uppercase">
            15 &amp; 16 JANUARY 2027
          </span>
          <h2 className="font-display mt-3 text-[clamp(2rem,5.2vw,4.2rem)] font-extrabold leading-[1.06] tracking-[0.04em] text-[#eafff6] uppercase">
            THE ROAD TO VIBRANZA
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#eafff6]/80">
            Two days of high-stakes inter-school and inter-collegiate arenas, creative showdowns,
            DJ Sibin Live Night, and the Day 02 Mega Musical Finale at {FEST_CONFIG.locationFull}.
          </p>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-2">
          {FEST_CONFIG.days.map((day) => (
            <div
              key={day.day}
              className="rounded-xl border border-[#00ff9c]/25 bg-[#02100b]/80 p-7 backdrop-blur-md transition hover:border-[#00ff9c]/65"
            >
              <span className="font-mono text-[11px] tracking-[0.34em] text-[#00ff9c] uppercase">
                {day.level}
              </span>
              <h3 className="mt-2 font-display text-xl font-bold tracking-wider text-[#eafff6] uppercase sm:text-2xl">
                {day.heading}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#aebbb5]">{day.heading2}<br/>{day.description}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to={`/events?group=${day.day === 1 ? "inter_school" : "inter_collegiate"}`}
                  className="doom-cta"
                >
                  Explore {day.code}
                </Link>
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap justify-center gap-4">
          <Link to="/register" className="doom-cta px-9 py-3.5 text-xs">
            Claim Your Fest Pass
          </Link>
          <Link to="/events" className="doom-sound-btn px-8 py-3.5 text-xs">
            Browse Full Event Roster
          </Link>
        </div>
      </div>
    </section>
  );
}
