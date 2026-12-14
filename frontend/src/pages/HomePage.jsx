import { useCallback, useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import EventModal from "../components/EventModal";
import VibranzaHeroScroll from "../sections/VibranzaHeroScroll";
import EventScrollSection from "../sections/EventScrollSection";
import DoomsdayReelSection from "../sections/DoomsdayReelSection";
import EventsShowcaseSection from "../sections/EventsShowcaseSection";
import DoomsdayTimelineSection from "../sections/DoomsdayTimelineSection";
import OrganisersSection from "../sections/OrganisersSection";
import { useEventsData } from "../hooks/useEventsData";
import { prefersReducedMotion, scrollToTarget } from "../utils/animations";

export default function HomePage() {
  const { events } = useEventsData();
  const [activeEvent, setActiveEvent] = useState(null);
  const [chromeRevealed, setChromeRevealed] = useState(() =>
    typeof window !== "undefined" &&
    (prefersReducedMotion() || Boolean(window.location.hash))
  );

  // Keep Navbar, ChatAssistant & top scroll bar tucked away only during initial Zone A/B silhouette beats
  useEffect(() => {
    if (!chromeRevealed) {
      document.documentElement.dataset.vb27Cinematic = "1";
    } else {
      delete document.documentElement.dataset.vb27Cinematic;
    }
  }, [chromeRevealed]);

  // Restore chrome visibility when navigating away to another route
  useEffect(
    () => () => {
      delete document.documentElement.dataset.vb27Cinematic;
    },
    []
  );

  const handleChromeReveal = useCallback((visible) => {
    setChromeRevealed(visible);
  }, []);

  const handleExploreEvents = useCallback(() => {
    const target =
      document.getElementById("event-showcase") || document.getElementById("events");
    if (target) scrollToTarget(target, { duration: 1.0 });
  }, []);

  return (
    <div className="relative min-h-screen bg-transparent text-[#eafff6]">
      <Navbar />
      <main className="relative flex flex-col overflow-x-clip">
        <VibranzaHeroScroll
          onExploreEvents={handleExploreEvents}
          onChromeReveal={handleChromeReveal}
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
