import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Clock,
  GraduationCap,
  Loader2,
  Lock,
  MapPin,
  School,
} from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import CountdownBanner from "../components/CountdownBanner";
import EventModal from "../components/EventModal";
import { fetchPublicSchedules } from "../api/client";
import { useEventsData } from "../hooks/useEventsData";
import { FEST_CONFIG } from "../utils/festConfig";
import { prefersReducedMotion } from "../utils/animations";

export default function SchedulePage() {
  const { events } = useEventsData();
  const [scheduleData, setScheduleData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [day, setDay] = useState(1);
  const [activeEvent, setActiveEvent] = useState(null);
  const reduced = prefersReducedMotion();

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchPublicSchedules()
      .then((res) => {
        if (active) setScheduleData(res);
      })
      .catch(() => {
        if (active) setScheduleData(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const visibility = scheduleData?.visibility || {};
  const isScheduleVisible = Boolean(visibility.schedule_visible);
  const dayAllowed =
    day === 1
      ? Boolean(visibility.day1_schedule_visible)
      : Boolean(visibility.day2_schedule_visible);
  const activeSlots =
    day === 1 ? scheduleData?.day1_items || [] : scheduleData?.day2_items || [];

  const handleOpenSlotEvent = (slot) => {
    if (!slot?.event) return;
    const found = events.find((e) => Number(e.id) === Number(slot.event));
    if (found) setActiveEvent(found);
  };

  return (
    <div className="relative min-h-screen bg-transparent text-[#eafff6]">
      <Navbar />

      <main className="relative z-[2] pt-28 pb-16">
        <div className="mb-10 px-4 text-center">
          <p className="font-mono text-xs font-bold tracking-[0.28em] text-[#00ff9c] uppercase">
            {FEST_CONFIG.locationFull}
          </p>
          <h1 data-wave-text className="page-metallic-title mt-2">
            SCHEDULE
          </h1>
        </div>

        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-[#00ff9c]" />
          </div>
        ) : !isScheduleVisible ? (
          <div className="px-4">
            <CountdownBanner
              targetIso={visibility.fest_start_at || "2027-01-15T08:30:00+05:30"}
              badge="SCHEDULE HIDDEN UNTIL EVENT DAY"
              title="Event Schedule Locked by Administration"
              message="The public event schedule is currently hidden and will be opened by Main Administration on the day of VIBRANZA 2027. Browse competitions and register now!"
            >
              <Link
                to="/events"
                className="doom-cta inline-flex items-center gap-2 px-6 py-3 text-xs"
              >
                <span>Explore &amp; Register for Events</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </CountdownBanner>
          </div>
        ) : (
          <>
            {/* Day 01 / Day 02 Switcher */}
            <div className="mx-auto mb-10 grid max-w-3xl grid-cols-1 gap-4 px-4 sm:grid-cols-2">
              {[
                {
                  num: 1,
                  label: "DAY 01 – 15 JAN 2027",
                  sub: "School Level • Inter-School Competitions & DJ Night",
                  Icon: School,
                },
                {
                  num: 2,
                  label: "DAY 02 – 16 JAN 2027",
                  sub: "College Level • Inter-Collegiate & Mega Musical",
                  Icon: GraduationCap,
                },
              ].map(({ num, label, sub, Icon }) => {
                const active = day === num;
                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setDay(num)}
                    className={`rounded-[4px] border px-5 py-4 text-left backdrop-blur-md transition ${
                      active
                        ? "border-[#00ff9c] bg-[#041d14]/90 shadow-[0_0_24px_rgba(0,255,156,0.28)]"
                        : "border-[#00ff9c]/20 bg-[#030f0a]/80 hover:border-[#00ff9c]/55"
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 font-['Chakra_Petch',sans-serif] text-sm font-bold text-[#00ff9c]">
                      <Icon className="h-4 w-4" />
                      {label}
                    </span>
                    <span className="mt-1 block font-sans text-xs text-[#c7ddd4]">{sub}</span>
                  </button>
                );
              })}
            </div>

            {!dayAllowed ? (
              <div className="mx-auto max-w-2xl px-4">
                <div className="rounded-[4px] border border-[#00ff9c]/25 bg-[#030f0a]/85 p-8 text-center backdrop-blur-md">
                  <Lock className="mx-auto mb-3 h-7 w-7 text-[#00ff9c]" />
                  <h2 className="font-display text-xl font-bold tracking-wide text-[#eafff6] uppercase sm:text-2xl">
                    Day 0{day} Schedule Opens on 1{day === 1 ? "5" : "6"} January 2027 IST
                  </h2>
                  <p className="mt-2 text-xs text-[#aebbb5]">
                    The Day 02 timetable becomes active automatically on Day 02 or via Admin override.
                  </p>
                </div>
              </div>
            ) : (
              <motion.div
                key={day}
                initial={reduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22 }}
                className="mx-auto max-w-4xl space-y-4 px-4"
              >
                {activeSlots.length === 0 ? (
                  <div className="rounded-[4px] border border-[#00ff9c]/20 bg-[#030f0a]/80 p-8 text-center font-mono text-xs text-[#9dffd6]/65">
                    No active schedule slots published for Day 0{day} yet.
                  </div>
                ) : (
                  activeSlots.map((slot) => (
                    <div
                      key={slot.id}
                      className="flex flex-col justify-between gap-4 rounded-[4px] border border-[#00ff9c]/22 bg-[#030f0a]/85 p-5 backdrop-blur-md transition hover:border-[#00ff9c] sm:flex-row sm:items-center"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-bold uppercase">
                          <span className="inline-flex items-center gap-1 rounded-[2px] border border-[#00ff9c]/35 bg-[#00ff9c]/15 px-2.5 py-0.5 text-[#9dffd6]">
                            <Clock className="h-3 w-3 text-[#00ff9c]" />
                            {slot.time_label}
                          </span>
                          <span className="text-[#00ff9c]">{slot.category}</span>
                        </div>
                        <h3 className="font-display text-base font-bold tracking-wide text-[#eafff6] uppercase sm:text-lg">
                          {slot.title}
                        </h3>
                        {slot.description && (
                          <p className="text-xs text-[#b8ccc3]">{slot.description}</p>
                        )}
                        <p className="inline-flex items-center gap-1.5 pt-0.5 font-mono text-[11px] text-[#9dffd6]/75">
                          <MapPin className="h-3 w-3 text-[#00ff9c]" />
                          {slot.venue}
                        </p>
                      </div>

                      {slot.event && (
                        <button
                          type="button"
                          onClick={() => handleOpenSlotEvent(slot)}
                          className="doom-cta shrink-0 px-4 py-2 text-xs"
                        >
                          Know more
                        </button>
                      )}
                    </div>
                  ))
                )}
              </motion.div>
            )}
          </>
        )}
      </main>

      <Footer />

      {activeEvent && (
        <EventModal event={activeEvent} onClose={() => setActiveEvent(null)} />
      )}
    </div>
  );
}
