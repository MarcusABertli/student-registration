import { useMemo, useRef, useState } from "react";
import { AlertTriangle, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import HudEventCard from "../components/HudEventCard";
import { FEST_CONFIG } from "../utils/festConfig";

const CATEGORIES = [
  "All",
  "Cultural",
  "Technical",
  "Arts & Creativity",
  "Sports",
  "Workshops",
  "Pro Shows",
  "Gaming",
];

export default function ScheduleSection({
  events,
  loading,
  error,
  selectedDay,
  onSelectDay,
  onSelectEvent,
}) {
  const [categoryFilter, setCategoryFilter] = useState("All");
  const trackRef = useRef(null);

  const filtered = useMemo(() => {
    return events.filter((ev) => {
      const dayMatch = selectedDay === "all" || ev.day === selectedDay;
      const catMatch = categoryFilter === "All" || ev.category === categoryFilter;
      return dayMatch && catMatch;
    });
  }, [events, selectedDay, categoryFilter]);

  const scrollTrack = (dir) => {
    if (!trackRef.current) return;
    trackRef.current.scrollBy({ left: dir * 340, behavior: "smooth" });
  };

  return (
    <section id="schedule" className="relative z-[2] w-full scroll-mt-24 py-14">
      <div className="section-heading-wrapper">
        <div className="section-heading-text-group">
          <span className="section-heading-subtext">15-01-2027 &amp; 16-01-2027</span>
          <h2 className="section-heading-text">SCHEDULE &amp; LIVE PASSES</h2>
        </div>
        <div className="section-heading-line" />
        <span className="section-heading-year">{FEST_CONFIG.collegeShort}</span>
      </div>

      <div className="mx-auto max-w-[1380px] px-4 sm:px-[6vw]">
        {/* Day Selector Cards + Slider Arrows */}
        <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="flex flex-wrap gap-3">
            {FEST_CONFIG.days.map((dayInfo) => {
              const active = selectedDay === dayInfo.day;
              return (
                <button
                  key={dayInfo.day}
                  type="button"
                  onClick={() => onSelectDay(dayInfo.day)}
                  className={`flex flex-col items-start rounded border px-5 py-3 text-left transition ${
                    active
                      ? "border-[#b75ff6] bg-[#b75ff6]/20 shadow-[0_0_20px_rgba(183,95,246,0.3)]"
                      : "border-white/15 bg-black/60 hover:border-[#b75ff6]/50"
                  }`}
                >
                  <span className="font-display text-xs font-bold tracking-widest text-[#b75ff6] uppercase">
                    {dayInfo.code} • {dayInfo.date}
                  </span>
                  <span className="mt-1 font-display text-sm font-bold text-white uppercase">
                    {dayInfo.title}
                  </span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => onSelectDay("all")}
              className={`rounded border px-4 py-3 font-display text-xs font-bold tracking-widest uppercase transition ${
                selectedDay === "all"
                  ? "border-[#fbb144] bg-[#fbb144]/15 text-[#fbb144]"
                  : "border-white/15 bg-black/60 text-white/75 hover:border-white/40"
              }`}
            >
              Both Days
            </button>
          </div>

          <div className="flex items-center gap-2 self-end lg:self-auto">
            <button
              type="button"
              aria-label="Scroll schedule events left"
              onClick={() => scrollTrack(-1)}
              className="flex h-11 w-11 items-center justify-center border border-white/15 bg-[#1a1622] text-white transition hover:border-[#b75ff6] hover:bg-[#b75ff6]/20"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              aria-label="Scroll schedule events right"
              onClick={() => scrollTrack(1)}
              className="flex h-11 w-11 items-center justify-center border border-white/15 bg-[#1a1622] text-white transition hover:border-[#b75ff6] hover:bg-[#b75ff6]/20"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mb-7 flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`rounded border px-3 py-1.5 font-display text-xs font-bold tracking-wider uppercase backdrop-blur-sm transition ${
                  active
                    ? "border-[#b75ff6] bg-[#b75ff6]/20 text-[#ebddf7] shadow-[0_0_12px_rgba(183,95,246,0.28)]"
                    : "border-white/12 bg-[#0a0812]/80 text-white/80 hover:border-[#b75ff6]/45 hover:text-white"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Horizontal Event Cards Track */}
        {loading ? (
          <div className="flex h-64 flex-col items-center justify-center gap-3 rounded-xl border border-white/10 bg-black/50">
            <Loader2 className="h-7 w-7 animate-spin text-[#b75ff6]" />
            <p className="font-tech text-xs tracking-widest text-white/60 uppercase">
              Loading VIBRANZE // 27 Events...
            </p>
          </div>
        ) : error ? (
          <div className="flex h-56 flex-col items-center justify-center gap-3 rounded-xl border border-rose-500/40 bg-black/60 p-6 text-center">
            <AlertTriangle className="h-7 w-7 text-rose-400" />
            <p className="text-sm text-rose-200">{error}</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex h-48 items-center justify-center rounded-xl border border-white/10 bg-black/50 text-sm text-white/60">
            No events matched this day and category filter. Try switching to Both Days or All.
          </div>
        ) : (
          <div
            ref={trackRef}
            className="sliider flex gap-6 overflow-x-auto pb-4 pt-2"
          >
            {filtered.map((ev) => (
              <HudEventCard key={ev.id} event={ev} onSelect={onSelectEvent} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
