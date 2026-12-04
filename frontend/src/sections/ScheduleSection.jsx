import { motion } from "framer-motion";
import { ArrowRight, CalendarDays, Cpu, Gamepad2, Layers } from "lucide-react";
import { FEST_CONFIG } from "../utils/festConfig";
import { fadeUpVariant, prefersReducedMotion } from "../utils/animations";

export default function ScheduleSection({ dayCounts, onSelectDay, selectedDay }) {
  const reduced = prefersReducedMotion();

  return (
    <section id="schedule" className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <motion.div
        variants={fadeUpVariant}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.25 }}
        className="mb-12 text-center"
      >
        <p className="font-mono text-xs font-semibold tracking-[0.28em] text-cyan-400 uppercase">
          01 // TWO-DAY ARENA MATRIX
        </p>
        <h2 className="mt-3 font-display text-3xl font-extrabold text-white sm:text-5xl">
          CHOOSE YOUR <span className="text-cyan-400">BATTLE DAY</span>
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-400 sm:text-base">
          Select either protocol day below to unlock its live horizontal event showcase,
          inspect tournament brackets, and mint your QR event pass.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {FEST_CONFIG.days.map((dayInfo, idx) => {
          const isCyan = dayInfo.accent === "cyan";
          const isSelected = selectedDay === dayInfo.day;
          const eventCount = dayCounts[dayInfo.day] ?? 0;

          return (
            <motion.div
              key={dayInfo.day}
              variants={fadeUpVariant}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              custom={idx * 0.12}
              whileHover={reduced ? undefined : { y: -6, scale: 1.01 }}
              onClick={() => onSelectDay(dayInfo.day)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectDay(dayInfo.day);
                }
              }}
              className={`group relative cursor-pointer overflow-hidden rounded-3xl p-7 transition-all duration-300 sm:p-9 ${
                isCyan
                  ? "glass-panel border-cyan-400/30 hover:border-cyan-400/80 hover:shadow-neon-cyan"
                  : "glass-panel border-purple-500/30 hover:border-purple-400/80 hover:shadow-neon-purple"
              } ${isSelected ? "ring-2 ring-cyan-400/80" : ""}`}
            >
              {/* Theme-specific background artwork */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute -right-14 -top-14 h-64 w-64 rounded-full blur-3xl transition-opacity duration-300 group-hover:opacity-90 ${
                  isCyan ? "bg-cyan-500/15" : "bg-purple-600/20"
                }`}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-6 top-6 opacity-10 transition-transform duration-500 group-hover:scale-110 group-hover:opacity-20"
              >
                {isCyan ? (
                  <Cpu className="h-36 w-36 text-cyan-300" />
                ) : (
                  <Gamepad2 className="h-36 w-36 text-purple-300" />
                )}
              </div>

              <div className="relative z-10 flex h-full flex-col justify-between">
                <div>
                  {/* Badge + Date */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span
                      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[11px] font-semibold tracking-widest uppercase ${
                        isCyan
                          ? "border-cyan-400/40 bg-cyan-500/10 text-cyan-300"
                          : "border-purple-400/40 bg-purple-500/10 text-purple-300"
                      }`}
                    >
                      <Layers className="h-3.5 w-3.5" />
                      {dayInfo.badge}
                    </span>

                    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-300">
                      <CalendarDays className="h-4 w-4 text-slate-400" />
                      {dayInfo.date}
                    </span>
                  </div>

                  {/* Large Day Number & Heading */}
                  <div className="mt-6 flex items-baseline gap-4">
                    <span
                      className={`font-display text-6xl font-black tracking-tight sm:text-7xl ${
                        isCyan
                          ? "bg-gradient-to-b from-cyan-200 to-cyan-500 bg-clip-text text-transparent"
                          : "bg-gradient-to-b from-purple-200 to-pink-500 bg-clip-text text-transparent"
                      }`}
                    >
                      0{dayInfo.day}
                    </span>
                    <div>
                      <p className="font-mono text-xs tracking-widest text-slate-400 uppercase">
                        {dayInfo.code} – {dayInfo.date}
                      </p>
                      <h3 className="mt-1 font-display text-xl font-bold text-white sm:text-2xl">
                        {dayInfo.title}
                      </h3>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="mt-5 text-sm leading-relaxed text-slate-300 sm:text-base">
                    {dayInfo.description}
                  </p>
                </div>

                {/* Footer stats & CTA */}
                <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-5">
                  <div>
                    <span className="block font-mono text-[11px] text-slate-400 uppercase">
                      Scheduled Lineup
                    </span>
                    <span className="font-display text-lg font-bold text-white">
                      {eventCount} {eventCount === 1 ? "Event" : "Events"}
                    </span>
                  </div>

                  <span
                    className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold tracking-wider uppercase transition-all ${
                      isCyan
                        ? "bg-cyan-400/15 text-cyan-300 border border-cyan-400/40 group-hover:bg-cyan-400 group-hover:text-slate-950"
                        : "bg-purple-500/15 text-purple-300 border border-purple-400/40 group-hover:bg-purple-500 group-hover:text-white"
                    }`}
                  >
                    Explore Day 0{dayInfo.day}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
