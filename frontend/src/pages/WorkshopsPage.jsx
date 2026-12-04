import { useState } from "react";
import { Loader2 } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import HudEventCard from "../components/HudEventCard";
import EventModal from "../components/EventModal";
import PartnerLogo from "../components/PartnerLogo";
import { useEventsData } from "../hooks/useEventsData";
import { FEST_CONFIG } from "../utils/festConfig";

export default function WorkshopsPage() {
  const { events, loading } = useEventsData();
  const [activeEvent, setActiveEvent] = useState(null);

  const workshops = events.filter((ev) => ev.category === "Workshops");

  return (
    <div className="relative min-h-screen bg-transparent text-white">
      <Navbar />

      <main className="relative z-[2] pt-28 pb-16">
        <div className="mb-12 px-4 text-center">
          <p className="font-tech text-xs tracking-[0.28em] text-[#b75ff6] uppercase">
            CERTIFIED HANDS-ON LABS • {FEST_CONFIG.collegeShort}
          </p>
          <h1 className="page-metallic-title mt-2">WORKSHOPS</h1>
        </div>

        <div className="mx-auto mb-16 max-w-[1380px] px-4 sm:px-[6vw]">
          <div className="mb-8 flex items-center gap-4">
            <span className="h-3 w-3 rounded-full bg-[#fbb144] shadow-[0_0_12px_rgba(251,177,68,0.85)]" />
            <h2 className="font-display text-xl font-bold text-[#ebddf7] uppercase sm:text-2xl">
              FEATURED WORKSHOPS
            </h2>
            <div className="h-px flex-1 bg-white/25" />
          </div>

          {loading ? (
            <div className="flex h-52 items-center justify-center">
              <Loader2 className="h-7 w-7 animate-spin text-[#b75ff6]" />
            </div>
          ) : (
            <div className="flex flex-wrap gap-6">
              {workshops.map((ev) => (
                <HudEventCard key={ev.id} event={ev} onSelect={setActiveEvent} />
              ))}
            </div>
          )}
        </div>

        <div className="section-heading-wrapper">
          <div className="section-heading-text-group">
            <span className="section-heading-subtext">ECOSYSTEM</span>
            <h2 className="section-heading-text">WORKSHOP PARTNERS</h2>
          </div>
          <div className="section-heading-line" />
          <span className="section-heading-year">{FEST_CONFIG.festName}</span>
        </div>

        <div className="sponsors-grid">
          {FEST_CONFIG.partners.map((partner) => (
            <div key={partner.id} className="sponsor-card">
              <PartnerLogo partner={partner} />
            </div>
          ))}
        </div>
      </main>

      <Footer />

      {activeEvent && (
        <EventModal event={activeEvent} onClose={() => setActiveEvent(null)} />
      )}
    </div>
  );
}
