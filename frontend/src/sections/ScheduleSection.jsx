import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { GraduationCap, Layers, Loader2, School, Sparkles } from "lucide-react";
import HudEventCard from "../components/HudEventCard";
import MobileEventCarousel from "../components/MobileEventCarousel";
import { PROGRAM_SECTIONS, groupOfficialEvents } from "../data/eventsData";
import { FEST_CONFIG } from "../utils/festConfig";
import { prefersReducedMotion } from "../utils/animations";

const JUMP_LINKS = [
  { label: "Day 01 / Day 02", href: "#day-competitions" },
  { label: "Other Competitions", href: "#other-competitions" },
  { label: "Creative Competitions", href: "#creative-competitions" },
  { label: "Fun Zone", href: "#fun-zone" },
  { label: "Live Musical Nights", href: "#live-musical" },
];

export default function ScheduleSection({
  events = [],
  loading,
  error,
  selectedDay,
  onSelectDay,
  onSelectEvent,
}) {
  const reduced = prefersReducedMotion();
  const [internalDay, setInternalDay] = useState(1);
  const activeDay = (selectedDay ?? internalDay) === 2 ? 2 : 1;

  const handleSelectDay = (day) => {
    setInternalDay(day);
    onSelectDay?.(day);
  };

  const { day1Events, day2Events, hasOther, hasCreative } = useMemo(() => {
    const grouped = groupOfficialEvents(events);
    return {
      day1Events: grouped.interSchool,
      day2Events: grouped.interCollegiate,
      hasOther: grouped.otherCompetitions.length > 0,
      hasCreative: grouped.creativeCompetitions.length > 0,
    };
  }, [events]);

  const jumpLinks = JUMP_LINKS.filter((item) => {
    if (item.href === "#other-competitions") return hasOther;
    if (item.href === "#creative-competitions") return hasCreative;
    return true;
  });

  const activeMeta =
    activeDay === 1 ? PROGRAM_SECTIONS.inter_school : PROGRAM_SECTIONS.inter_collegiate;
  const activeList = activeDay === 1 ? day1Events : day2Events;

  const handleJump = (e, href) => {
    e.preventDefault();
    const el = document.querySelector(href);
    el?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <section id="schedule" className="relative z-[2] w-full scroll-mt-24 pt-14 pb-8">
      <div id="events" className="section-heading-wrapper">
        <div className="section-heading-text-group">
          <span className="section-heading-subtext">{FEST_CONFIG.tagline}</span>
          <h2 className="section-heading-text">EVENTS &amp; PROGRAMS</h2>
        </div>
        <div className="section-heading-line" />
        <span className="section-heading-year">{FEST_CONFIG.collegeShort}</span>
      </div>

      <div id="day-competitions" className="mx-auto max-w-[1380px] scroll-mt-24 px-4 sm:px-[6vw]">
        {/* Quick Program Jump Bar */}
        <div className="mb-8 flex flex-wrap items-center gap-2">
          {/*<span className="mr-1 inline-flex items-center gap-1.5 font-tech text-[11px] font-bold tracking-widest text-white/55 uppercase">
            <Layers className="h-3.5 w-3.5 text-[#b75ff6]" />
            Jump To:
          </span>*/}
          {jumpLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => handleJump(e, item.href)}
              className="rounded-full border border-white/15 bg-black/65 px-3.5 py-1.5 font-tech text-[11px] font-semibold tracking-wider text-white/80 uppercase backdrop-blur-sm transition hover:border-[#b75ff6] hover:bg-[#b75ff6]/15 hover:text-white"
            >
              {item.label}
            </a>
          ))}
        </div>

        {/* Horizontal Day 01 / Day 02 Selector with Animated Active Indicator */}
        <div className="mb-10 grid grid-cols-1 gap-4 md:grid-cols-2">
          {[
            {
              day: 1,
              meta: PROGRAM_SECTIONS.inter_school,
              count: day1Events.length,
              Icon: School,
            },
            {
              day: 2,
              meta: PROGRAM_SECTIONS.inter_collegiate,
              count: day2Events.length,
              Icon: GraduationCap,
            },
          ].map(({ day, meta, count, Icon }) => {
            const isActive = activeDay === day;
            const isGold = day === 2;
            return (
              <button
                key={day}
                type="button"
                onClick={() => handleSelectDay(day)}
                aria-pressed={isActive}
                className={`group relative overflow-hidden rounded-2xl border p-5 text-left transition-all duration-300 sm:p-6 ${
                  isActive
                    ? isGold
                      ? "border-[#fbb144]/90 bg-gradient-to-br from-[#231507] via-[#110a18] to-[#07040c] shadow-[0_0_32px_rgba(251,177,68,0.22)]"
                      : "border-[#b75ff6]/90 bg-gradient-to-br from-[#1d0c31] via-[#0d0815] to-[#07040c] shadow-[0_0_32px_rgba(183,95,246,0.26)]"
                    : "border-white/15 bg-[#09060e]/95 hover:border-white/35 hover:bg-[#100a18]"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeDayHighlight"
                    transition={{ type: "spring", stiffness: 360, damping: 32 }}
                    className={`pointer-events-none absolute inset-x-0 top-0 h-1 ${
                      isGold
                        ? "bg-gradient-to-r from-[#fbb144] via-[#ffe39b] to-[#b75ff6]"
                        : "bg-gradient-to-r from-[#b75ff6] via-[#ebddf7] to-[#fbb144]"
                    }`}
                  />
                )}

                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-0.5 font-tech text-[11px] font-bold tracking-widest uppercase ${
                          isActive
                            ? isGold
                              ? "border-[#fbb144]/60 bg-[#fbb144]/15 text-[#fbb144]"
                              : "border-[#b75ff6]/60 bg-[#b75ff6]/20 text-[#ebddf7]"
                            : "border-white/15 bg-white/5 text-white/65"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {meta.levelTitle}
                      </span>
                      <span className="font-tech text-[11px] font-semibold text-white/55 uppercase">
                        {count} Events
                      </span>
                    </div>

                    <h3 className="mt-3 font-display text-lg font-extrabold tracking-wide text-white uppercase sm:text-xl">
                      {meta.heading}
                    </h3>
                    <p className="mt-1 font-sans text-xs font-medium tracking-wide text-white/70 sm:text-sm">
                      {meta.audience}
                    </p>
                  </div>

                  <span
                    className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition ${
                      isActive
                        ? isGold
                          ? "border-[#fbb144] bg-[#fbb144] text-black"
                          : "border-[#b75ff6] bg-[#b75ff6] text-black"
                        : "border-white/20 bg-white/5 text-white/50 group-hover:border-white/40"
                    }`}
                  >
                    <Sparkles className="h-4 w-4" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Day Header Banner */}
        <div className="mb-8 flex flex-col justify-between gap-4 rounded-xl border border-white/15 bg-[#09060e]/95 p-5 backdrop-blur-md sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`rounded px-3 py-1 font-tech text-xs font-bold tracking-widest uppercase ${
                  activeDay === 2
                    ? "bg-[#fbb144] text-black"
                    : "bg-[#b75ff6] text-black"
                }`}
              >
                {activeMeta.levelTitle}
              </span>
              <span className="font-tech text-xs font-semibold tracking-wider text-white/80 uppercase">
                {activeMeta.audience}
              </span>
            </div>
            <h3 className="mt-2.5 font-display text-2xl font-black tracking-wide text-white uppercase sm:text-3xl">
              {activeMeta.heading}
            </h3>
          </div>

          <div className="flex items-center gap-3 self-start rounded-lg border border-white/15 bg-black/80 px-4 py-2.5 sm:self-center">
            <span className="font-tech text-3xl font-extrabold leading-none text-[#fbb144]">
              {activeList.length}
            </span>
            <span className="font-tech text-[11px] leading-tight tracking-widest text-white/75 uppercase">
              Official
              <br />
              Competitions
            </span>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-amber-400/35 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
            {error}
          </div>
        )}

        {/* Responsive Event Cards: Mobile Horizontal Carousel + Desktop/Tablet Grid */}
        {loading ? (
          <div className="flex h-64 flex-col items-center justify-center gap-3 rounded-xl border border-white/10 bg-black/50">
            <Loader2 className="h-7 w-7 animate-spin text-[#b75ff6]" />
            <p className="font-tech text-xs tracking-widest text-white/60 uppercase">
              Loading VIBRANZA 2027 Competitions...
            </p>
          </div>
        ) : (
          <motion.div
            key={activeDay}
            initial={reduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Mobile (< md): Cognizance Live Musical-style Horizontal Swipe Carousel */}
            <div className="-mx-4 md:hidden">
              <MobileEventCarousel
                events={activeList}
                onSelectEvent={onSelectEvent}
              />
            </div>

            {/* Desktop & Tablet (>= md): Original 4-Column Responsive Grid */}
            <div className="hidden grid-cols-1 gap-6 md:grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {activeList.map((ev, idx) => (
                <HudEventCard
                  key={`${ev.day}-${ev.event_name}-${ev.id}`}
                  event={ev}
                  index={idx}
                  onSelect={onSelectEvent}
                />
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}
