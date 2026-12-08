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
    <div className="relative min-h-screen bg-transparent text-white">
      <Navbar />

      <main className="relative z-[2] pt-28 pb-16">
        <div className="mb-10 px-4 text-center">
          <p className="font-tech text-xs tracking-[0.28em] text-[#b75ff6] uppercase">
            {FEST_CONFIG.locationFull}
          </p>
          <h1 className="page-metallic-title mt-2">SCHEDULE</h1>
        </div>

        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-[#b75ff6]" />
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
                className="inline-flex items-center gap-2 rounded-lg bg-[#8b2fd6] px-6 py-3 font-display text-xs font-bold tracking-widest text-white uppercase shadow-[0_0_24px_rgba(139,47,214,0.45)] hover:bg-[#a148ec]"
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

            {!dayAllowed ? (
              <div className="mx-auto max-w-2xl px-4">
                <div className="rounded-2xl border border-white/15 bg-black/70 p-8 text-center">
                  <Lock className="mx-auto mb-3 h-7 w-7 text-[#fbb144]" />
                  <h2 className="font-display text-lg font-bold text-white uppercase">
                    Day 0{day} Schedule Opens on 1{day === 1 ? "5" : "6"} January 2027 IST
                  </h2>
                  <p className="mt-2 text-xs text-white/70">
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
                  <div className="rounded-xl border border-white/10 bg-black/65 p-8 text-center text-xs text-white/65">
                    No active schedule slots published for Day 0{day} yet.
                  </div>
                ) : (
                  activeSlots.map((slot) => (
                    <div
                      key={slot.id}
                      className="flex flex-col justify-between gap-4 rounded-xl border border-white/12 bg-black/75 p-5 backdrop-blur-sm transition hover:border-[#b75ff6]/65 sm:flex-row sm:items-center"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 font-tech text-[11px] font-bold uppercase">
                          <span className="inline-flex items-center gap-1 rounded bg-[#b75ff6]/20 px-2.5 py-0.5 text-[#ebddf7]">
                            <Clock className="h-3 w-3 text-[#b75ff6]" />
                            {slot.time_label}
                          </span>
                          <span className="text-[#fbb144]">{slot.category}</span>
                        </div>
                        <h3 className="font-display text-lg font-bold text-white uppercase">
                          {slot.title}
                        </h3>
                        {slot.description && (
                          <p className="text-xs text-white/70">{slot.description}</p>
                        )}
                        <p className="inline-flex items-center gap-1.5 pt-0.5 font-tech text-[11px] text-white/60">
                          <MapPin className="h-3 w-3 text-[#fbb144]" />
                          {slot.venue}
                        </p>
                      </div>

                      {slot.event && (
                        <button
                          type="button"
                          onClick={() => handleOpenSlotEvent(slot)}
                          className="shrink-0 rounded border border-[#b75ff6]/60 bg-[#b75ff6]/15 px-4 py-2 font-display text-xs font-bold tracking-wider text-white transition hover:bg-[#b75ff6] hover:text-black"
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
