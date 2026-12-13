import { useState, useRef } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import EventModal from "../components/EventModal";
import MarvelScrollIntro from "../components/MarvelScrollIntro";
import VibranzaHeroScroll from "../sections/VibranzaHeroScroll";
import EventScrollSection from "../sections/EventScrollSection";
import DoomsdayReelSection from "../sections/DoomsdayReelSection";
import EventsShowcaseSection from "../sections/EventsShowcaseSection";
import DoomsdayTimelineSection from "../sections/DoomsdayTimelineSection";
import OrganisersSection from "../sections/OrganisersSection";
import { useEventsData } from "../hooks/useEventsData";
import { prefersReducedMotion } from "../utils/animations";

const INTRO_SESSION_KEY = "vb27_intro_seen";

export default function HomePage() {
  const { events } = useEventsData();
  const [activeEvent, setActiveEvent] = useState(null);
  const [showIntro, setShowIntro] = useState(() => {
    if (typeof window === "undefined") return false;
    if (prefersReducedMotion()) return false;
    return window.sessionStorage.getItem(INTRO_SESSION_KEY) !== "1";
  });
  const rootRef = useRef(null);

  const handleIntroComplete = () => {
    setShowIntro(false);
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
    }
  };

  const handleExploreEvents = () => {
    const target = document.getElementById("event-showcase") || document.getElementById("events");
    target?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div ref={rootRef} className="relative min-h-screen bg-transparent text-[#eafff6]">
      {showIntro && <MarvelScrollIntro onComplete={handleIntroComplete} />}
      <Navbar />

      <main className="relative z-[2] flex flex-col overflow-x-clip">
        <VibranzaHeroScroll
          events={events}
          onSelectEvent={setActiveEvent}
          onExploreEvents={handleExploreEvents}
        />
        <EventScrollSection events={events} onSelectEvent={setActiveEvent} />
        <EventsShowcaseSection events={events} onSelectEvent={setActiveEvent} />
        <DoomsdayTimelineSection />
        <OrganisersSection />
        <DoomsdayReelSection />
      </main>

      <Footer />

      {activeEvent && (
        <EventModal event={activeEvent} onClose={() => setActiveEvent(null)} />
      )}
    </div>
  );
}
