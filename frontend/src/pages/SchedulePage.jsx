import { useState } from "react";
import { Clock, MapPin } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import HudEventCard from "../components/HudEventCard";
import EventModal from "../components/EventModal";
import { useEventsData } from "../hooks/useEventsData";
import { FEST_CONFIG } from "../utils/festConfig";

export default function SchedulePage() {
  const { events } = useEventsData();
  const [day, setDay] = useState(1);
  const [activeEvent, setActiveEvent] = useState(null);

  const timeline =
    FEST_CONFIG.scheduleTimeline.find((item) => item.day === day) ||
    FEST_CONFIG.scheduleTimeline[0];
  const dayEvents = events.filter((ev) => ev.day === day);

  return (
    <div className="relative min-h-screen bg-transparent text-white">
      <Navbar />

      <main className="relative z-[2] pt-28 pb-16">
        <div className="mb-10 px-4 text-center">
          <p className="font-tech text-xs tracking-[0.28em] text-[#b75ff6] uppercase">
            {FEST_CONFIG.datesNumeric} • {FEST_CONFIG.collegeName}
          </p>
          <h1 className="page-metallic-title mt-2">SCHEDULE</h1>
        </div>

        {/* Day Switcher */}
        <div className="mx-auto mb-12 flex max-w-xl justify-center gap-4 px-4">
          {FEST_CONFIG.days.map((d) => (
            <button
              key={d.day}
              type="button"
              onClick={() => setDay(d.day)}
              className={`flex-1 rounded border px-5 py-3 text-center transition ${
                day === d.day
                  ? "border-[#b75ff6] bg-[#8b2fd6]/25 shadow-[0_0_20px_rgba(183,95,246,0.35)]"
                  : "border-white/15 bg-black/60 hover:border-white/40"
              }`}
            >
              <span className="block font-display text-sm font-bold text-[#b75ff6]">
                {d.code}
              </span>
              <span className="block font-tech text-xs text-white/80">{d.date}</span>
            </button>
          ))}
        </div>

        {/* Chronological Timeline */}
        <div className="mx-auto mb-16 max-w-4xl px-4">
          <div className="space-y-4">
            {timeline.slots.map((slot) => (
              <div
                key={`${slot.time}-${slot.title}`}
                className="flex flex-col justify-between gap-3 rounded-lg border border-white/12 bg-black/65 p-5 backdrop-blur-sm sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-4">
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded border border-[#b75ff6]/40 bg-[#b75ff6]/15 px-3 py-1 font-tech text-xs font-bold text-[#ebddf7]">
                    <Clock className="h-3.5 w-3.5 text-[#b75ff6]" />
                    {slot.time}
                  </span>
                  <div>
                    <h3 className="font-display text-sm font-bold text-white uppercase sm:text-base">
                      {slot.title}
                    </h3>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-white/65">
                      <MapPin className="h-3.5 w-3.5 text-[#fbb144]" />
                      {slot.venue}
                    </p>
                  </div>
                </div>
                <span className="self-start rounded border border-white/15 bg-white/5 px-2.5 py-1 font-tech text-[10px] font-semibold tracking-wider text-white/80 uppercase sm:self-center">
                  {slot.category}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Live Events For Selected Day */}
        <div className="mx-auto max-w-[1380px] px-4 sm:px-[6vw]">
          <div className="mb-8 flex items-center gap-4">
            <h2 className="font-display text-xl font-bold text-white uppercase sm:text-2xl">
              DAY 0{day} REGISTRABLE EVENTS
            </h2>
            <div className="h-px flex-1 bg-white/25" />
          </div>

          <div className="flex flex-wrap gap-6">
            {dayEvents.map((ev) => (
              <HudEventCard key={ev.id} event={ev} onSelect={setActiveEvent} />
            ))}
          </div>
        </div>
      </main>

      <Footer />

      {activeEvent && (
        <EventModal event={activeEvent} onClose={() => setActiveEvent(null)} />
      )}
    </div>
  );
}
