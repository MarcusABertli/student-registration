import { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ChevronLeft, ChevronRight, Loader2, AlertTriangle } from "lucide-react";
import EventCard from "../components/EventCard";
import { FEST_CONFIG } from "../utils/festConfig";
import { staggerContainer, scaleRevealVariant } from "../utils/animations";

const CATEGORIES = ["All", "Technical", "Gaming", "Non-Technical"];

export default function EventsShowcaseSection({
  selectedDay,
  events,
  loading,
  error,
  onBackToDays,
  onSwitchDay,
  onSelectEvent,
}) {
  const trackRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [isDragging, setIsDragging] = useState(false);
  const dragState = useRef({ startX: 0, scrollLeft: 0, moved: false });

  const dayMeta = useMemo(
    () => FEST_CONFIG.days.find((d) => d.day === selectedDay) || FEST_CONFIG.days[0],
    [selectedDay]
  );

  const filteredEvents = useMemo(() => {
    if (categoryFilter === "All") return events;
    return events.filter((ev) => ev.category === categoryFilter);
  }, [events, categoryFilter]);

  const scrollByCard = (direction) => {
    const container = trackRef.current;
    if (!container) return;
    const step = window.innerWidth < 640 ? 320 : 384;
    container.scrollBy({ left: direction * step, behavior: "smooth" });
    setActiveIndex((prev) =>
      Math.max(0, Math.min(filteredEvents.length - 1, prev + direction))
    );
  };

  // Smooth mouse-wheel horizontal scroll only when track can scroll further in wheel direction
  const handleWheel = (e) => {
    const container = trackRef.current;
    if (!container) return;
    if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;

    const atLeft = container.scrollLeft <= 1;
    const atRight =
      container.scrollLeft + container.clientWidth >= container.scrollWidth - 1;

    if ((e.deltaY < 0 && atLeft) || (e.deltaY > 0 && atRight)) {
      return;
    }
    e.preventDefault();
    container.scrollLeft += e.deltaY * 1.15;
  };

  // Drag-to-scroll on desktop
  const handleMouseDown = (e) => {
    if (e.target.closest("button")) return;
    const container = trackRef.current;
    if (!container) return;
    setIsDragging(true);
    dragState.current = {
      startX: e.pageX - container.offsetLeft,
      scrollLeft: container.scrollLeft,
      moved: false,
    };
  };

  const handleMouseMove = (e) => {
    if (!isDragging || !trackRef.current) return;
    e.preventDefault();
    const x = e.pageX - trackRef.current.offsetLeft;
    const walk = (x - dragState.current.startX) * 1.3;
    if (Math.abs(walk) > 6) dragState.current.moved = true;
    trackRef.current.scrollLeft = dragState.current.scrollLeft - walk;
  };

  const stopDragging = () => setIsDragging(false);

  return (
    <motion.section
      id="events-showcase"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.4 }}
      className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
    >
      {/* Top Bar: Back to Days + Day Quick Switcher */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackToDays}
          className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold tracking-wider text-slate-200 uppercase transition hover:border-cyan-400/60 hover:text-cyan-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Days
        </button>

        <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-slate-900/70 p-1">
          {[1, 2].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => {
                setCategoryFilter("All");
                setActiveIndex(0);
                onSwitchDay(d);
              }}
              className={`rounded-lg px-4 py-1.5 font-mono text-xs font-bold uppercase transition ${
                selectedDay === d
                  ? "bg-gradient-to-r from-cyan-400 to-purple-600 text-slate-950"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Day 0{d}
            </button>
          ))}
        </div>
      </div>

      {/* Dynamic Heading & Controls */}
      <div className="mb-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <p className="font-mono text-xs font-semibold tracking-[0.26em] text-cyan-400 uppercase">
            {dayMeta.code} • {dayMeta.date}
          </p>
          <h2 className="mt-2 font-display text-3xl font-extrabold text-white sm:text-4xl">
            {dayMeta.title}
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">{dayMeta.description}</p>
        </div>

        {/* Category Filter + Prev/Next Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategoryFilter(cat);
                  setActiveIndex(0);
                }}
                className={`rounded-lg border px-3 py-1.5 font-mono text-xs uppercase transition ${
                  categoryFilter === cat
                    ? "border-cyan-400 bg-cyan-400/15 text-cyan-300"
                    : "border-white/10 bg-white/5 text-slate-400 hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous event"
              onClick={() => scrollByCard(-1)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-200 transition hover:border-cyan-400 hover:text-cyan-300"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              aria-label="Next event"
              onClick={() => scrollByCard(1)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-200 transition hover:border-cyan-400 hover:text-cyan-300"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* States: Loading / Error / Horizontal Showcase */}
      {loading ? (
        <div className="glass-panel flex h-72 flex-col items-center justify-center gap-3 rounded-3xl">
          <Loader2 className="h-8 w-8 animate-spin text-cyan-400" />
          <p className="font-mono text-xs tracking-widest text-slate-400 uppercase">
            Syncing Day 0{selectedDay} Arena Data...
          </p>
        </div>
      ) : error ? (
        <div className="glass-panel flex h-64 flex-col items-center justify-center gap-3 rounded-3xl border-rose-500/40 p-6 text-center">
          <AlertTriangle className="h-8 w-8 text-rose-400" />
          <p className="text-sm font-semibold text-rose-200">{error}</p>
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="glass-panel flex h-56 items-center justify-center rounded-3xl text-sm text-slate-400">
          No events found in the {categoryFilter} category for Day 0{selectedDay}.
        </div>
      ) : (
        <div>
          <motion.div
            ref={trackRef}
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            onWheel={handleWheel}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={stopDragging}
            onMouseLeave={stopDragging}
            className={`no-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto pb-6 pt-2 ${
              isDragging ? "cursor-grabbing" : "cursor-grab"
            }`}
          >
            {filteredEvents.map((ev, index) => (
              <motion.div key={ev.id} variants={scaleRevealVariant}>
                <EventCard
                  event={ev}
                  isActive={index === activeIndex}
                  onHover={() => setActiveIndex(index)}
                  onSelect={(clicked) => {
                    if (!dragState.current.moved) onSelectEvent(clicked);
                  }}
                />
              </motion.div>
            ))}
          </motion.div>

          <p className="mt-2 text-center font-mono text-[11px] tracking-widest text-slate-500 uppercase">
            Scroll sideways, drag, swipe, or use arrows to browse • Click any card to view
            rules &amp; register
          </p>
        </div>
      )}
    </motion.section>
  );
}
