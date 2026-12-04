import { useEffect, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import EventModal from "../components/EventModal";
import HeroSection from "../sections/HeroSection";
import ScheduleSection from "../sections/ScheduleSection";
import EventsShowcaseSection from "../sections/EventsShowcaseSection";
import AboutSection from "../sections/AboutSection";
import HighlightsSection from "../sections/HighlightsSection";
import SponsorsSection from "../sections/SponsorsSection";
import VenueSection from "../sections/VenueSection";
import { getAllEvents, getEventsByDay } from "../api/client";

export default function HomePage() {
  const [selectedDay, setSelectedDay] = useState(null);
  const [dayCounts, setDayCounts] = useState({ 1: 0, 2: 0 });
  const [dayEvents, setDayEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [eventsError, setEventsError] = useState("");
  const [activeEvent, setActiveEvent] = useState(null);
  const scheduleContainerRef = useRef(null);

  // Fetch initial event counts for Day 01 & Day 02 from Django API
  useEffect(() => {
    let active = true;
    getAllEvents()
      .then((list) => {
        if (!active) return;
        const counts = { 1: 0, 2: 0 };
        list.forEach((ev) => {
          if (ev.day === 1 || ev.day === 2) counts[ev.day] += 1;
        });
        setDayCounts(counts);
      })
      .catch(() => {
        // Counts remain 0 if backend is offline until user opens a day
      });
    return () => {
      active = false;
    };
  }, []);

  const loadDayEvents = async (day) => {
    setSelectedDay(day);
    setLoadingEvents(true);
    setEventsError("");
    try {
      const data = await getEventsByDay(day);
      setDayEvents(data);
    } catch {
      setEventsError(
        "Could not load events from the server. Ensure the Django backend is running on port 8000."
      );
      setDayEvents([]);
    } finally {
      setLoadingEvents(false);
    }
  };

  const handleSelectDay = (day) => {
    loadDayEvents(day);
    setTimeout(() => {
      scheduleContainerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
  };

  const handleExploreEvents = () => {
    scheduleContainerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleQuickRegister = () => {
    if (!selectedDay) {
      loadDayEvents(1);
    }
    setTimeout(() => {
      scheduleContainerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
  };

  return (
    <div className="relative min-h-screen bg-[#080B14] text-slate-100">
      <div aria-hidden="true" className="cyber-grid-bg pointer-events-none fixed inset-0 z-0 opacity-65" />
      <div aria-hidden="true" className="bg-cyber-radial pointer-events-none fixed inset-0 z-0" />

      <Navbar onExploreEvents={handleExploreEvents} />

      <main className="relative z-10">
        <HeroSection
          onExploreEvents={handleExploreEvents}
          onRegisterNow={handleQuickRegister}
        />

        {/* Day Selection <-> Horizontal Events Showcase Transition */}
        <div ref={scheduleContainerRef} className="scroll-mt-20">
          <AnimatePresence mode="wait">
            {selectedDay === null ? (
              <ScheduleSection
                key="schedule-days"
                dayCounts={dayCounts}
                selectedDay={selectedDay}
                onSelectDay={handleSelectDay}
              />
            ) : (
              <EventsShowcaseSection
                key={`day-showcase-${selectedDay}`}
                selectedDay={selectedDay}
                events={dayEvents}
                loading={loadingEvents}
                error={eventsError}
                onBackToDays={() => setSelectedDay(null)}
                onSwitchDay={loadDayEvents}
                onSelectEvent={(ev) => setActiveEvent(ev)}
              />
            )}
          </AnimatePresence>
        </div>

        <AboutSection />
        <HighlightsSection onExploreEvents={handleQuickRegister} />
        <SponsorsSection />
        <VenueSection />
      </main>

      <Footer />

      {activeEvent && (
        <EventModal event={activeEvent} onClose={() => setActiveEvent(null)} />
      )}
    </div>
  );
}
