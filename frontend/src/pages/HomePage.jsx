import { useCallback, useEffect, useState } from "react";
import Footer from "../components/Footer";
import EventModal from "../components/EventModal";
import VibranzaHeroScroll from "../sections/VibranzaHeroScroll";
import EventScrollSection from "../sections/EventScrollSection";
import DoomsdayReelSection from "../sections/DoomsdayReelSection";
import EventsShowcaseSection from "../sections/EventsShowcaseSection";
import DoomsdayTimelineSection from "../sections/DoomsdayTimelineSection";
import OrganisersSection from "../sections/OrganisersSection";
import { useEventsData } from "../hooks/useEventsData";
import { scrollToTarget } from "../utils/animations";
import { shouldRunHomeIntro } from "../utils/homeIntroState";

export default function HomePage() {
  const { events } = useEventsData();
  const [activeEvent, setActiveEvent] = useState(null);

  // Keep Navbar, ChatAssistant & top scroll bar tucked away only during initial Zone A/B silhouette beats
  useEffect(() => {
    if (shouldRunHomeIntro()) {
      document.documentElement.dataset.vb27Cinematic = "1";
    } else {
      delete document.documentElement.dataset.vb27Cinematic;
    }
    return () => {
      delete document.documentElement.dataset.vb27Cinematic;
    };
  }, []);

  // Mutate attribute directly so toggling chrome mid-intro never re-renders all below-fold sections
  const handleChromeReveal = useCallback((visible) => {
    if (visible) {
      delete document.documentElement.dataset.vb27Cinematic;
    } else {
      document.documentElement.dataset.vb27Cinematic = "1";
    }
  }, []);

  const handleExploreEvents = useCallback(() => {
    const target =
      document.getElementById("event-showcase") || document.getElementById("events");
    if (target) scrollToTarget(target, { duration: 1.0 });
  }, []);

  return (
    <div className="relative min-h-screen bg-transparent text-[#eafff6]">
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
