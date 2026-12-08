import { useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { Loader2, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import HudEventCard from "../components/HudEventCard";
import EventIcon from "../components/EventIcon";
import EventModal from "../components/EventModal";
import LiveMusicalSection from "../sections/LiveMusicalSection";
import { useEventsData } from "../hooks/useEventsData";
import {
  FUN_ZONE_ACTIVITIES,
  PROGRAM_SECTIONS,
  groupOfficialEvents,
} from "../data/eventsData";
import { FEST_CONFIG } from "../utils/festConfig";

const TABS = [
  { key: "all", label: "All" },
  { key: "day1", label: "Day 1" },
  { key: "day2", label: "Day 2" },
  { key: "other_competitions", label: "Other" },
  { key: "creative_competitions", label: "Creative" },
  { key: "fun_zone", label: "Fun Zone" },
  { key: "live_musical", label: "Pro Shows" },
];

const TRACK_TO_TAB = {
  "day-1": "day1",
  "day-01": "day1",
  "inter-school": "day1",
  inter_school: "day1",
  "day-2": "day2",
  "day-02": "day2",
  "inter-collegiate": "day2",
  inter_collegiate: "day2",
  other: "other_competitions",
  other_competitions: "other_competitions",
  sports: "other_competitions",
  gaming: "other_competitions",
  creative: "creative_competitions",
  creative_competitions: "creative_competitions",
  arts: "creative_competitions",
  "fun-zone": "fun_zone",
  fun_zone: "fun_zone",
  "pro-shows": "live_musical",
  live_musical: "live_musical",
};

export default function EventsPage() {
  const { track } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { events, loading, error } = useEventsData();
  const [activeEvent, setActiveEvent] = useState(null);

  const rawParam = track || searchParams.get("group") || searchParams.get("day") || "all";
  const initialTab = TRACK_TO_TAB[rawParam.toLowerCase()] || "all";
  const [selectedTab, setSelectedTab] = useState(initialTab);

  useEffect(() => {
    const param = track || searchParams.get("group") || searchParams.get("day") || "all";
    setSelectedTab(TRACK_TO_TAB[param.toLowerCase()] || "all");
  }, [track, searchParams]);

  const handleTabChange = (key) => {
    setSelectedTab(key);
    if (key === "all") {
      setSearchParams({});
    } else {
      setSearchParams({ group: key });
    }
  };

  const grouped = useMemo(() => groupOfficialEvents(events), [events]);

  const filteredEvents = useMemo(() => {
    if (selectedTab === "day1") {
      return events.filter((e) => Number(e.day) === 1 || Number(e.day) === 0);
    }
    if (selectedTab === "day2") {
      return events.filter((e) => Number(e.day) === 2 || Number(e.day) === 0);
    }
    if (selectedTab === "other_competitions") {
      return grouped.otherCompetitions;
    }
    if (selectedTab === "creative_competitions") {
      return grouped.creativeCompetitions;
    }
    return events;
  }, [events, grouped, selectedTab]);

  return (
    <div className="relative min-h-screen bg-transparent text-white">
      <Navbar />

      <main className="relative z-[2] pt-28 pb-16">
        <div className="mb-10 px-4 text-center">
          <p className="font-tech text-xs tracking-[0.28em] text-[#b75ff6] uppercase">
            {FEST_CONFIG.collegeShort} • {FEST_CONFIG.tagline}
          </p>
          <h1 className="page-metallic-title mt-2">EVENTS &amp; PROGRAMS</h1>
        </div>

        {/* Selection Filter Options (matching Gallery selection style) */}
        <div className="mb-12 flex flex-wrap justify-center gap-4 px-4">
          {TABS.map((tab) => {
            const active = selectedTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => handleTabChange(tab.key)}
                className={`border-b-2 px-4 py-1.5 font-display text-xs font-bold tracking-widest uppercase transition sm:text-sm ${
                  active
                    ? "border-[#b75ff6] text-[#b75ff6]"
                    : "border-transparent text-white/75 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {error && (
          <div className="mx-auto mb-8 max-w-4xl px-4">
            <div className="rounded-lg border border-amber-400/35 bg-amber-500/10 px-4 py-2.5 text-center text-xs text-amber-200">
              {error}
            </div>
          </div>
        )}

        {loading ? (
          <div className="mx-auto flex h-64 max-w-4xl flex-col items-center justify-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-[#b75ff6]" />
            <p className="font-tech text-xs tracking-widest text-white/60 uppercase">
              Loading Official VIBRANZA 2027 Events...
            </p>
          </div>
        ) : selectedTab === "fun_zone" ? (
          <section className="mx-auto mb-16 max-w-[1380px] px-4 sm:px-[6vw]">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-4">
              <div>
                <span className="font-tech text-xs font-bold tracking-[0.2em] text-[#fbb144] uppercase">
                  {PROGRAM_SECTIONS.fun_zone.badge}
                </span>
                <h2 className="mt-1 font-display text-2xl font-extrabold tracking-wide text-white uppercase sm:text-3xl">
                  {PROGRAM_SECTIONS.fun_zone.heading}
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#b75ff6]/40 bg-[#b75ff6]/15 px-3.5 py-1.5 font-tech text-xs font-bold text-[#ebddf7] uppercase">
                <Sparkles className="h-3.5 w-3.5 text-[#fbb144]" />
                7 Fun Activities
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {FUN_ZONE_ACTIVITIES.map((item) => (
                <motion.div
                  key={item.id}
                  whileHover={{ y: -3, scale: 1.01 }}
                  className="flex items-center gap-4 rounded-xl border border-white/15 bg-black/75 p-4 backdrop-blur-sm transition hover:border-[#b75ff6]/75"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#b75ff6]/45 bg-[#b75ff6]/15 text-[#ebddf7]">
                    <EventIcon name={item.icon} className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="block font-tech text-[10px] tracking-widest text-white/50 uppercase">
                      Both Days
                    </span>
                    <h3 className="font-display text-sm font-bold text-white uppercase">
                      {item.name}
                    </h3>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>
        ) : selectedTab === "live_musical" ? (
          <LiveMusicalSection />
        ) : (
          <section className="mx-auto mb-16 max-w-[1380px] px-4 sm:px-[6vw]">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredEvents.map((ev, idx) => (
                <HudEventCard
                  key={`${ev.day}-${ev.event_name}-${ev.id}`}
                  event={ev}
                  index={idx}
                  onSelect={setActiveEvent}
                />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />

      {activeEvent && (
        <EventModal event={activeEvent} onClose={() => setActiveEvent(null)} />
      )}
    </div>
  );
}
