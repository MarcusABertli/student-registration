import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import EventModal from "../components/EventModal";
import HeroSection from "../sections/HeroSection";
import AboutSection from "../sections/AboutSection";
import ScheduleSection from "../sections/ScheduleSection";
import OrganisersSection from "../sections/OrganisersSection";
import PartnersSection from "../sections/PartnersSection";
import GalleryPreviewSection from "../sections/GalleryPreviewSection";
import FaqSection from "../sections/FaqSection";
import { useEventsData } from "../hooks/useEventsData";
import { initSmoothWheelScroll, prefersReducedMotion } from "../utils/animations";

gsap.registerPlugin(ScrollTrigger);

export default function HomePage() {
  const { events, loading, error } = useEventsData();
  const [selectedDay, setSelectedDay] = useState("all");
  const [activeEvent, setActiveEvent] = useState(null);
  const rootRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    gsap.ticker.lagSmoothing(0);
    const stopWheelSmooth = initSmoothWheelScroll();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".hero-content > *",
        { opacity: 0.9, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.4,
          stagger: 0.05,
          ease: "power2.out",
          clearProps: "opacity,transform",
        }
      );

      [
        ".about-section",
        ".organisers-section",
        ".workshop-landing-section",
        ".faqgrid",
      ].forEach((selector) => {
        const target = document.querySelector(selector);
        if (!target) return;
        gsap.fromTo(
          target,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
            ease: "power2.out",
            clearProps: "opacity,transform",
            scrollTrigger: {
              trigger: target,
              start: "top 96%",
              once: true,
              fastScrollEnd: true,
            },
          }
        );
      });
    }, rootRef);

    return () => {
      stopWheelSmooth();
      ctx.revert();
    };
  }, []);

  // Re-calculate ScrollTrigger positions whenever async events settle or filter changes
  useEffect(() => {
    if (!loading) {
      const id = setTimeout(() => {
        ScrollTrigger.refresh();
        window.dispatchEvent(new Event("vibranze:refresh-scroll"));
      }, 60);
      return () => clearTimeout(id);
    }
    return undefined;
  }, [loading, selectedDay]);

  const handleExploreEvents = () => {
    const target = document.getElementById("schedule") || document.getElementById("about");
    target?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div ref={rootRef} className="relative min-h-screen bg-transparent text-white">
      <div className="particle-mobile-overlay" aria-hidden="true" />
      <Navbar />

      <main className="relative z-[2] flex flex-col justify-between overflow-x-clip">
        <HeroSection onExploreEvents={handleExploreEvents} />
        <AboutSection />

        <div className="relative z-[2] flex flex-col">
          <ScheduleSection
            events={events}
            loading={loading}
            error={error}
            selectedDay={selectedDay}
            onSelectDay={setSelectedDay}
            onSelectEvent={setActiveEvent}
          />
          <OrganisersSection />
          <PartnersSection />
          <GalleryPreviewSection />
          <FaqSection />
        </div>
      </main>

      <Footer />

      {activeEvent && (
        <EventModal event={activeEvent} onClose={() => setActiveEvent(null)} />
      )}
    </div>
  );
}
