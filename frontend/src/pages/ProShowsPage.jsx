import { useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import PerformersSection from "../sections/PerformersSection";
import HudEventCard from "../components/HudEventCard";
import EventModal from "../components/EventModal";
import { useEventsData } from "../hooks/useEventsData";
import { FEST_CONFIG } from "../utils/festConfig";

export default function ProShowsPage() {
  const { events } = useEventsData();
  const [activeEvent, setActiveEvent] = useState(null);

  const proShows = events.filter((ev) => ev.category === "Pro Shows");

  return (
    <div className="relative min-h-screen bg-transparent text-white">
      <Navbar />

      <main className="relative z-[2] pt-28 pb-16">
        <div className="mb-6 px-4 text-center">
          <p className="font-tech text-xs tracking-[0.28em] text-[#b75ff6] uppercase">
            EVENINGS AT {FEST_CONFIG.collegeShort} • {FEST_CONFIG.datesNumeric}
          </p>
          <h1 className="page-metallic-title mt-2">PRO SHOWS</h1>
        </div>

        <PerformersSection />

        <div className="mx-auto mt-10 max-w-[1380px] px-4 sm:px-[6vw]">
          <div className="mb-8 flex items-center gap-4">
            <span className="h-3 w-3 rounded-full bg-[#b75ff6] shadow-[0_0_12px_rgba(183,95,246,0.9)]" />
            <h2 className="font-display text-xl font-bold text-white uppercase sm:text-2xl">
              HEADLINER STAGE PASSES
            </h2>
            <div className="h-px flex-1 bg-white/25" />
          </div>

          <div className="flex flex-wrap gap-6">
            {proShows.map((ev) => (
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
