import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { AlertTriangle, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import HudEventCard from "../components/HudEventCard";
import EventModal from "../components/EventModal";
import { useEventsData } from "../hooks/useEventsData";
import { FEST_CONFIG } from "../utils/festConfig";

const TABS = [
  { key: "All", label: "ALL TRACKS" },
  { key: "Cultural", label: "CULTURAL EVENTS" },
  { key: "Technical", label: "TECHNICAL EVENTS" },
  { key: "Arts & Creativity", label: "ARTS & CREATIVITY" },
  { key: "Sports", label: "SPORTS" },
  { key: "Workshops", label: "WORKSHOPS" },
  { key: "Pro Shows", label: "PRO SHOWS" },
  { key: "Gaming", label: "GAMING" },
];

const TRACK_SLUG_MAP = {
  cultural: "Cultural",
  technical: "Technical",
  arts: "Arts & Creativity",
  sports: "Sports",
  workshops: "Workshops",
  "pro-shows": "Pro Shows",
  gaming: "Gaming",
};

function CategoryRow({ title, list, onSelect }) {
  const rowRef = useRef(null);
  return (
    <div className="mb-14">
      <div className="mx-auto mb-6 flex max-w-[1380px] items-center gap-5 px-4 sm:px-[6vw]">
        <span className="h-3 w-3 shrink-0 rounded-full bg-[#fbb144] shadow-[0_0_12px_rgba(251,177,68,0.85)]" />
        <h2 className="font-display text-xl font-bold tracking-wider text-[#ebddf7] uppercase sm:text-2xl">
          {title}
        </h2>
        <div className="h-px flex-1 bg-white/25" />
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={`Scroll ${title} left`}
            onClick={() => rowRef.current?.scrollBy({ left: -330, behavior: "smooth" })}
            className="flex h-10 w-10 items-center justify-center border border-white/15 bg-[#1b1724] text-white transition hover:border-[#b75ff6]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label={`Scroll ${title} right`}
            onClick={() => rowRef.current?.scrollBy({ left: 330, behavior: "smooth" })}
            className="flex h-10 w-10 items-center justify-center border border-white/15 bg-[#1b1724] text-white transition hover:border-[#b75ff6]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={rowRef}
        className="sliider mx-auto flex max-w-[1380px] gap-6 overflow-x-auto px-4 pb-4 sm:px-[6vw]"
      >
        {list.map((ev) => (
          <HudEventCard key={ev.id} event={ev} onSelect={onSelect} />
        ))}
      </div>
    </div>
  );
}

export default function EventsPage() {
  const { track } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { events, loading, error } = useEventsData();
  const [activeEvent, setActiveEvent] = useState(null);

  const initialTab =
    (track && TRACK_SLUG_MAP[track.toLowerCase()]) ||
    searchParams.get("category") ||
    "All";
  const [selectedTab, setSelectedTab] = useState(initialTab);

  useEffect(() => {
    const next =
      (track && TRACK_SLUG_MAP[track.toLowerCase()]) ||
      searchParams.get("category") ||
      "All";
    setSelectedTab(next);
  }, [track, searchParams]);

  const handleTabChange = (key) => {
    setSelectedTab(key);
    if (key === "All") {
      setSearchParams({});
    } else {
      setSearchParams({ category: key });
    }
  };

  const grouped = useMemo(() => {
    const visible =
      selectedTab === "All"
        ? events
        : events.filter((ev) => ev.category.toLowerCase() === selectedTab.toLowerCase());
    const map = new Map();
    visible.forEach((ev) => {
      if (!map.has(ev.category)) map.set(ev.category, []);
      map.get(ev.category).push(ev);
    });
    return Array.from(map.entries());
  }, [events, selectedTab]);

  return (
    <div className="relative min-h-screen bg-transparent text-white">
      <Navbar />

      <main className="relative z-[2] pt-28 pb-16">
        <div className="mb-10 px-4 text-center">
          <p className="font-tech text-xs tracking-[0.28em] text-[#b75ff6] uppercase">
            {FEST_CONFIG.festName} • {FEST_CONFIG.datesNumeric}
          </p>
          <h1 className="page-metallic-title mt-2">EVENTS</h1>
        </div>

        {/* Cognizance-style Horizontal Track Tabs */}
        <div className="mx-auto mb-14 flex max-w-6xl flex-wrap items-center justify-center gap-x-7 gap-y-3 px-4">
          {TABS.map((tab) => {
            const active = selectedTab.toLowerCase() === tab.key.toLowerCase();
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => handleTabChange(tab.key)}
                className={`border-b-2 pb-2 font-display text-xs font-bold tracking-widest uppercase transition sm:text-sm ${
                  active
                    ? "border-[#b75ff6] text-[#b75ff6]"
                    : "border-transparent text-white/80 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="mx-auto flex h-64 max-w-4xl flex-col items-center justify-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-[#b75ff6]" />
            <p className="font-tech text-xs tracking-widest text-white/60 uppercase">
              Syncing Events Arena...
            </p>
          </div>
        ) : error ? (
          <div className="mx-auto flex max-w-xl flex-col items-center justify-center gap-3 rounded-xl border border-rose-500/40 bg-black/70 p-8 text-center">
            <AlertTriangle className="h-8 w-8 text-rose-400" />
            <p className="text-sm text-rose-200">{error}</p>
          </div>
        ) : grouped.length === 0 ? (
          <div className="mx-auto max-w-xl py-16 text-center text-white/65">
            No events available for this category right now.
          </div>
        ) : (
          grouped.map(([category, list]) => (
            <CategoryRow
              key={category}
              title={category}
              list={list}
              onSelect={setActiveEvent}
            />
          ))
        )}
      </main>

      <Footer />

      {activeEvent && (
        <EventModal event={activeEvent} onClose={() => setActiveEvent(null)} />
      )}
    </div>
  );
}
