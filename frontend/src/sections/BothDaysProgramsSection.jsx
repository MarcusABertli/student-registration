import { motion } from "framer-motion";
import { CalendarRange, Palette, PartyPopper, Sparkles, Trophy } from "lucide-react";
import HudEventCard from "../components/HudEventCard";
import MobileEventCarousel from "../components/MobileEventCarousel";
import EventIcon from "../components/EventIcon";
import { FUN_ZONE_ACTIVITIES, PROGRAM_SECTIONS, groupOfficialEvents } from "../data/eventsData";
import { prefersReducedMotion } from "../utils/animations";

const FUN_TILE_ACCENTS = {
  purple: "border-[#b75ff6]/40 hover:border-[#b75ff6] hover:shadow-[0_0_24px_rgba(183,95,246,0.28)]",
  gold: "border-[#fbb144]/40 hover:border-[#fbb144] hover:shadow-[0_0_24px_rgba(251,177,68,0.26)]",
  pink: "border-fuchsia-400/40 hover:border-fuchsia-400 hover:shadow-[0_0_24px_rgba(232,121,249,0.26)]",
  cyan: "border-cyan-400/40 hover:border-cyan-400 hover:shadow-[0_0_24px_rgba(34,211,238,0.26)]",
  rose: "border-rose-400/40 hover:border-rose-400 hover:shadow-[0_0_24px_rgba(251,113,133,0.28)]",
};

const FUN_ICON_COLOR = {
  purple: "text-[#b75ff6] bg-[#b75ff6]/15 border-[#b75ff6]/45",
  gold: "text-[#fbb144] bg-[#fbb144]/15 border-[#fbb144]/45",
  pink: "text-fuchsia-300 bg-fuchsia-500/15 border-fuchsia-400/45",
  cyan: "text-cyan-300 bg-cyan-500/15 border-cyan-400/45",
  rose: "text-rose-300 bg-rose-500/15 border-rose-400/45",
};

export default function BothDaysProgramsSection({ events = [], onSelectEvent }) {
  const reduced = prefersReducedMotion();

  const { otherCompetitions, creativeCompetitions } = groupOfficialEvents(events);

  return (
    <div className="relative z-[2] w-full space-y-20 py-14">
      {otherCompetitions.length > 0 && (
        <section id="other-competitions" className="scroll-mt-24">
          <div className="section-heading-wrapper">
            <div className="section-heading-text-group">
              <span className="section-heading-subtext">
                {PROGRAM_SECTIONS.other_competitions.badge}
              </span>
              <h2 className="section-heading-text">
                {PROGRAM_SECTIONS.other_competitions.heading}
              </h2>
            </div>
            <div className="section-heading-line" />
            <span className="section-heading-year">
              {PROGRAM_SECTIONS.other_competitions.audience}
            </span>
          </div>

          <motion.div
            initial={reduced ? false : { opacity: 0.92, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.35 }}
            className="mx-auto max-w-[1380px] px-4 sm:px-[6vw]"
          >
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-400/30 bg-[#071110]/95 px-5 py-3.5 backdrop-blur-md">
              <div className="flex items-center gap-2.5">
                <CalendarRange className="h-4 w-4 text-emerald-300" />
                <span className="font-tech text-xs font-bold tracking-wider text-emerald-200 uppercase">
                  Both Days (15–16 Jan 2027) • Football 5s &amp; E-Games
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5 font-tech text-[11px] font-semibold tracking-wider text-[#fbb144] uppercase">
                <Trophy className="h-3.5 w-3.5" />
                Sports &amp; E-Gaming Arena
              </span>
            </div>

            <div className="-mx-4 md:hidden">
              <MobileEventCarousel
                events={otherCompetitions}
                onSelectEvent={onSelectEvent}
              />
            </div>

            <div className="hidden gap-6 md:grid md:grid-cols-2">
              {otherCompetitions.map((ev, idx) => (
                <HudEventCard
                  key={`${ev.day}-${ev.event_name}-${ev.id}`}
                  event={ev}
                  index={idx}
                  onSelect={onSelectEvent}
                />
              ))}
            </div>
          </motion.div>
        </section>
      )}

      {creativeCompetitions.length > 0 && (
        <section id="creative-competitions" className="scroll-mt-24">
          <div className="section-heading-wrapper">
            <div className="section-heading-text-group">
              <span className="section-heading-subtext">
                {PROGRAM_SECTIONS.creative_competitions.badge}
              </span>
              <h2 className="section-heading-text">
                {PROGRAM_SECTIONS.creative_competitions.heading}
              </h2>
            </div>
            <div className="section-heading-line" />
            <span className="section-heading-year">{creativeCompetitions.length} Creative Events</span>
          </div>

          <motion.div
            initial={reduced ? false : { opacity: 0.92, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.35 }}
            className="mx-auto max-w-[1380px] px-4 sm:px-[6vw]"
          >
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#b75ff6]/35 bg-[#10081a]/95 px-5 py-3.5 backdrop-blur-md">
              <div className="flex items-center gap-2.5">
                <Palette className="h-4 w-4 text-[#b75ff6]" />
                <span className="font-tech text-xs font-bold tracking-wider text-[#ebddf7] uppercase">
                  Occurs on Both Days • Visual Arts, Reels, Photography &amp; Styling
                </span>
              </div>
              <span className="font-tech text-[11px] font-bold tracking-widest text-[#fbb144] uppercase">
                {creativeCompetitions.length} Competitions
              </span>
            </div>

            <div className="-mx-4 md:hidden">
              <MobileEventCarousel
                events={creativeCompetitions}
                onSelectEvent={onSelectEvent}
              />
            </div>

            <div className="hidden gap-6 md:grid sm:grid-cols-2 lg:grid-cols-3">
              {creativeCompetitions.map((ev, idx) => (
                <HudEventCard
                  key={`${ev.day}-${ev.event_name}-${ev.id}`}
                  event={ev}
                  index={idx}
                  onSelect={onSelectEvent}
                />
              ))}
            </div>
          </motion.div>
        </section>
      )}

      {/* FUN ZONE — BOTH DAYS */}
      <section id="fun-zone" className="scroll-mt-24">
        <div className="section-heading-wrapper">
          <div className="section-heading-text-group">
            <span className="section-heading-subtext">
              {PROGRAM_SECTIONS.fun_zone.badge}
            </span>
            <h2 className="section-heading-text">
              {PROGRAM_SECTIONS.fun_zone.heading}
            </h2>
          </div>
          <div className="section-heading-line" />
          <span className="section-heading-year">7 Fun Activities</span>
        </div>

        <motion.div
          initial={reduced ? false : { opacity: 0.94, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.35 }}
          className="mx-auto max-w-[1380px] px-4 sm:px-[6vw]"
        >
          <div className="relative overflow-hidden rounded-2xl border border-[#fbb144]/30 bg-gradient-to-br from-[#120920]/95 via-[#08050f] to-[#160d06]/95 p-6 shadow-[0_0_50px_rgba(183,95,246,0.14)] sm:p-8">
            <div className="mb-7 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div className="flex items-center gap-2.5">
                <PartyPopper className="h-5 w-5 text-[#fbb144]" />
                <div>
                  <span className="block font-display text-sm font-bold tracking-wider text-white uppercase sm:text-base">
                    Fun Events • Open Across Both Days (15–16 Jan 2027)
                  </span>
                  <span className="block font-tech text-[11px] tracking-wider text-[#ebddf7]/75 uppercase">
                    Committee In-charge: Dr Arunima Raj
                  </span>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#b75ff6]/45 bg-[#b75ff6]/15 px-3 py-1 font-tech text-[11px] font-bold tracking-widest text-[#ebddf7] uppercase">
                <Sparkles className="h-3 w-3 text-[#fbb144]" />
                Both Days
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {FUN_ZONE_ACTIVITIES.map((activity) => (
                <motion.div
                  key={activity.id}
                  whileHover={reduced ? undefined : { y: -4, scale: 1.02 }}
                  transition={{ duration: 0.2 }}
                  className={`group relative flex items-center gap-4 overflow-hidden rounded-xl border bg-[#090610]/95 p-4 transition-all duration-300 ${
                    FUN_TILE_ACCENTS[activity.accent] || FUN_TILE_ACCENTS.purple
                  }`}
                >
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3 ${
                      FUN_ICON_COLOR[activity.accent] || FUN_ICON_COLOR.purple
                    }`}
                  >
                    <EventIcon name={activity.icon} className="h-5 w-5" />
                  </div>

                  <div className="min-w-0">
                    <span className="block font-tech text-[10px] font-semibold tracking-widest text-white/55 uppercase">
                      Both Days
                    </span>
                    <h3 className="mt-0.5 font-display text-sm font-bold leading-snug text-white uppercase transition-colors group-hover:text-[#ebddf7]">
                      {activity.name}
                    </h3>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
