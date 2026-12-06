import { useState } from "react";
import { motion } from "framer-motion";
import { CalendarRange, GraduationCap, Music2, PartyPopper, School } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import HudEventCard from "../components/HudEventCard";
import EventModal from "../components/EventModal";
import { useEventsData } from "../hooks/useEventsData";
import {
  FUN_ZONE_ACTIVITIES,
  LIVE_MUSICAL_SHOWCASES,
  PROGRAM_SECTIONS,
  groupOfficialEvents,
} from "../data/eventsData";
import { FEST_CONFIG } from "../utils/festConfig";
import { prefersReducedMotion } from "../utils/animations";

export default function SchedulePage() {
  const { events } = useEventsData();
  const [day, setDay] = useState(1);
  const [activeEvent, setActiveEvent] = useState(null);
  const reduced = prefersReducedMotion();

  const grouped = groupOfficialEvents(events);
  const dayCompetitions = day === 1 ? grouped.interSchool : grouped.interCollegiate;
  const dayMeta =
    day === 1 ? PROGRAM_SECTIONS.inter_school : PROGRAM_SECTIONS.inter_collegiate;
  const dayMusical = LIVE_MUSICAL_SHOWCASES.find((s) => s.day === day);

  return (
    <div className="relative min-h-screen bg-transparent text-white">
      <Navbar />

      <main className="relative z-[2] pt-28 pb-16">
        <div className="mb-10 px-4 text-center">
          <p className="font-tech text-xs tracking-[0.28em] text-[#b75ff6] uppercase">
            {FEST_CONFIG.locationFull}
          </p>
          <h1 className="page-metallic-title mt-2">SCHEDULE</h1>
        </div>

        {/* Day 01 / Day 02 Animated Switcher */}
        <div className="mx-auto mb-12 grid max-w-3xl grid-cols-1 gap-4 px-4 sm:grid-cols-2">
          {[
            {
              num: 1,
              label: "DAY 01 – SCHOOL LEVEL",
              sub: "High School & Higher Secondary • Inter-School",
              Icon: School,
            },
            {
              num: 2,
              label: "DAY 02 – COLLEGE LEVEL",
              sub: "Undergraduate & Postgraduate • Inter-Collegiate",
              Icon: GraduationCap,
            },
          ].map(({ num, label, sub, Icon }) => {
            const active = day === num;
            return (
              <button
                key={num}
                type="button"
                onClick={() => setDay(num)}
                className={`rounded-xl border px-5 py-4 text-left transition ${
                  active
                    ? "border-[#b75ff6] bg-[#8b2fd6]/25 shadow-[0_0_24px_rgba(183,95,246,0.35)]"
                    : "border-white/15 bg-black/65 hover:border-white/40"
                }`}
              >
                <span className="inline-flex items-center gap-2 font-display text-sm font-bold text-[#b75ff6]">
                  <Icon className="h-4 w-4" />
                  {label}
                </span>
                <span className="mt-1 block font-sans text-xs text-white/75">{sub}</span>
              </button>
            );
          })}
        </div>

        <motion.div
          key={day}
          initial={reduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
          className="mx-auto max-w-[1380px] space-y-14 px-4 sm:px-[6vw]"
        >
            {/* Day-Specific Competitions */}
            <section>
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-4">
                <div>
                  <span className="font-tech text-xs font-bold tracking-[0.2em] text-[#fbb144] uppercase">
                    {dayMeta.levelTitle} • {dayMeta.audience}
                  </span>
                  <h2 className="mt-1 font-display text-2xl font-extrabold text-white uppercase">
                    {dayMeta.heading}
                  </h2>
                </div>
                <span className="font-tech text-xs font-semibold text-white/65 uppercase">
                  {dayCompetitions.length} Competitions
                </span>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {dayCompetitions.map((ev, idx) => (
                  <HudEventCard
                    key={`${ev.day}-${ev.event_name}-${ev.id}`}
                    event={ev}
                    index={idx}
                    onSelect={setActiveEvent}
                  />
                ))}
              </div>
            </section>

            {/* Day-Specific Live Musical Performance Highlight */}
            {dayMusical && (
              <section className="overflow-hidden rounded-2xl border border-[#b75ff6]/40 bg-black/80 p-6 backdrop-blur-md sm:p-8">
                <div className="grid items-center gap-6 md:grid-cols-[260px_1fr]">
                  <div className="overflow-hidden rounded-xl border border-white/15 bg-black">
                    <img
                      src={dayMusical.poster}
                      alt={dayMusical.posterAlt}
                      className="aspect-square w-full object-cover"
                    />
                  </div>
                  <div>
                    <span className="inline-flex items-center gap-2 font-tech text-xs font-bold tracking-[0.2em] text-[#fbb144] uppercase">
                      <Music2 className="h-4 w-4" />
                      {dayMusical.heading}
                    </span>
                    <h3 className="mt-2 font-display text-2xl font-black text-white uppercase sm:text-3xl">
                      {dayMusical.headline}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-white/80 sm:text-base">
                      {dayMusical.supportingText}
                    </p>
                  </div>
                </div>
              </section>
            )}

            {/* Common & Creative Programs Running Across Both Days */}
            <section className="space-y-8 rounded-2xl border border-white/12 bg-black/65 p-6 backdrop-blur-sm sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5">
                  <CalendarRange className="h-5 w-5 text-[#b75ff6]" />
                  <h2 className="font-display text-xl font-bold text-white uppercase">
                    PROGRAMS RUNNING ON BOTH DAYS
                  </h2>
                </div>
                <span className="rounded-full border border-[#fbb144]/40 bg-[#fbb144]/10 px-3 py-1 font-tech text-[11px] font-bold text-[#fbb144] uppercase">
                  Day 01 &amp; Day 02
                </span>
              </div>

              <div>
                <h3 className="mb-4 font-display text-sm font-bold tracking-wider text-[#ebddf7] uppercase">
                  OTHER COMPETITIONS (Open to our college students)
                </h3>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  {grouped.otherCompetitions.map((ev, idx) => (
                    <HudEventCard
                      key={`${ev.day}-${ev.event_name}-${ev.id}`}
                      event={ev}
                      index={idx}
                      onSelect={setActiveEvent}
                    />
                  ))}
                </div>
              </div>

              <div>
                <h3 className="mb-4 font-display text-sm font-bold tracking-wider text-[#ebddf7] uppercase">
                  CREATIVE COMPETITIONS
                </h3>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {grouped.creativeCompetitions.map((ev, idx) => (
                    <HudEventCard
                      key={`${ev.day}-${ev.event_name}-${ev.id}`}
                      event={ev}
                      index={idx}
                      onSelect={setActiveEvent}
                    />
                  ))}
                </div>
              </div>

              <div>
                <h3 className="mb-3 flex items-center gap-2 font-display text-sm font-bold tracking-wider text-[#fbb144] uppercase">
                  <PartyPopper className="h-4 w-4" />
                  FUN ZONE (Both Days)
                </h3>
                <div className="flex flex-wrap gap-2.5">
                  {FUN_ZONE_ACTIVITIES.map((act) => (
                    <span
                      key={act.id}
                      className="rounded-lg border border-white/15 bg-white/[0.04] px-3.5 py-2 font-display text-xs font-semibold text-white uppercase"
                    >
                      {act.name}
                    </span>
                  ))}
                </div>
              </div>
            </section>
          </motion.div>
      </main>

      <Footer />

      {activeEvent && (
        <EventModal event={activeEvent} onClose={() => setActiveEvent(null)} />
      )}
    </div>
  );
}
