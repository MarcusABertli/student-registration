import { useCallback, useEffect, useRef, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import EventModal from "../components/EventModal";
import DoomsdayPreloader from "../components/DoomsdayPreloader";
import MarvelScrollIntro from "../components/MarvelScrollIntro";
import VibranzaHeroScroll from "../sections/VibranzaHeroScroll";
import EventScrollSection from "../sections/EventScrollSection";
import DoomsdayReelSection from "../sections/DoomsdayReelSection";
import EventsShowcaseSection from "../sections/EventsShowcaseSection";
import DoomsdayTimelineSection from "../sections/DoomsdayTimelineSection";
import OrganisersSection from "../sections/OrganisersSection";
import { useEventsData } from "../hooks/useEventsData";
import { getLenisInstance, prefersReducedMotion } from "../utils/animations";
import { getCachedHeroFrames } from "../utils/heroFramesLoader";

// Track within current document load: full reload plays full sequence; SPA nav back jumps straight to Hero
let hasCompletedOpeningSequence = false;

export default function HomePage() {
  const { events } = useEventsData();
  const [activeEvent, setActiveEvent] = useState(null);
  const [returningToHero] = useState(() =>
    typeof window !== "undefined" &&
    hasCompletedOpeningSequence &&
    getCachedHeroFrames().completed
  );
  const [chromeRevealed, setChromeRevealed] = useState(() =>
    typeof window !== "undefined" &&
    (prefersReducedMotion() ||
      (hasCompletedOpeningSequence && getCachedHeroFrames().completed))
  );

  const [phase, setPhase] = useState(() => {
    if (typeof window === "undefined") return "hero";
    if (prefersReducedMotion()) return "hero";
    if (hasCompletedOpeningSequence && getCachedHeroFrames().completed) return "hero";
    return "loading";
  });

  const rootRef = useRef(null);

  // Lock background scroll only during preloader & Marvel comic intro;
  // immediately unlock on entering dark Reality -> Pitch-Black Silhouette -> Main Hero scroll sequence
  useEffect(() => {
    const lenis = getLenisInstance();
    if (phase !== "hero") {
      document.documentElement.style.overflow = "hidden";
      lenis?.stop();
    } else {
      document.documentElement.style.overflow = "";
      lenis?.start();
    }
    return () => {
      document.documentElement.style.overflow = "";
      getLenisInstance()?.start();
    };
  }, [phase]);

  // Keep Navbar, ChatAssistant & top scroll bar hidden during Preloader, Marvel Intro, Reality Beats & Pitch-Black Silhouette
  useEffect(() => {
    if (phase !== "hero" || !chromeRevealed) {
      document.documentElement.dataset.vb27Cinematic = "1";
    } else {
      delete document.documentElement.dataset.vb27Cinematic;
    }
  }, [phase, chromeRevealed]);

  // Ensure cinematic chrome lock is always restored if navigating away to another route
  useEffect(
    () => () => {
      delete document.documentElement.dataset.vb27Cinematic;
    },
    []
  );

  const handlePreloadComplete = useCallback(() => {
    if (prefersReducedMotion()) {
      hasCompletedOpeningSequence = true;
      setChromeRevealed(true);
      setPhase("hero");
    } else if (hasCompletedOpeningSequence) {
      setChromeRevealed(true);
      setPhase("hero");
    } else {
      setPhase("intro");
    }
  }, []);

  const handleIntroComplete = useCallback(() => {
    hasCompletedOpeningSequence = true;
    const lenis = getLenisInstance();
    if (lenis) lenis.scrollTo(0, { immediate: true });
    else window.scrollTo({ top: 0, behavior: "instant" });
    setChromeRevealed(false);
    setPhase("hero");
  }, []);

  const handleChromeReveal = useCallback((visible) => {
    setChromeRevealed(visible);
  }, []);

  const handleExploreEvents = () => {
    const target =
      document.getElementById("event-showcase") || document.getElementById("events");
    target?.scrollIntoView({ behavior: "smooth" });
  };

  const heroVisible = phase === "hero";

  return (
    <div ref={rootRef} className="relative min-h-screen bg-transparent text-[#eafff6]">
      {phase === "loading" && <DoomsdayPreloader onComplete={handlePreloadComplete} />}
      {phase === "intro" && <MarvelScrollIntro onComplete={handleIntroComplete} />}

      {heroVisible && (
        <>
          <Navbar />
          <main className="relative flex flex-col overflow-x-clip">
            <VibranzaHeroScroll
              onExploreEvents={handleExploreEvents}
              onChromeReveal={handleChromeReveal}
              skipOpeningBeats={returningToHero}
              isActive={heroVisible}
            />
            <EventScrollSection events={events} onSelectEvent={setActiveEvent} />
            <EventsShowcaseSection events={events} onSelectEvent={setActiveEvent} />
            <DoomsdayTimelineSection />
            <OrganisersSection />
            <DoomsdayReelSection />
          </main>
          <Footer />
        </>
      )}

      {activeEvent && (
        <EventModal event={activeEvent} onClose={() => setActiveEvent(null)} />
      )}
    </div>
  );
}
