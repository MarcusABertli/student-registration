import { useEffect, useRef, useState } from "react";
import { useSiteAssets } from "../hooks/useSiteAssets";

/**
 * One-by-one scroll sequence (like the reference site's hero scroll),
 * but each panel shows a VIBRANZA event's details over a hero photo from Marcus's WebP pack instead of a hero name.
 */
const PHOTOS = [
  "/heroes/01.webp",
  "/heroes/02.webp",
  "/heroes/03.webp",
  "/heroes/04.webp",
  "/heroes/05.webp",
  "/heroes/06.webp",
  "/heroes/07.webp",
  "/heroes/08.webp",
  "/heroes/09.webp",
  "/heroes/10.webp",
  "/heroes/11.webp",
  "/heroes/12.webp",
  "/heroes/13.webp",
  "/heroes/14.webp",
  "/heroes/15.webp",
  "/heroes/16.webp",
  "/heroes/17.webp",
  "/heroes/18.webp",
  "/heroes/19.webp",
  "/heroes/20.webp",
  "/heroes/21.webp",
  "/heroes/22.webp",
  "/heroes/23.webp",
  "/heroes/24.webp",
];

const dayLabel = (day) => (day === 1 ? "DAY 01 · SCHOOL LEVEL · 15 JAN" : day === 2 ? "DAY 02 · COLLEGE LEVEL · 16 JAN" : "BOTH DAYS · 15 & 16 JAN");

export default function EventScrollSection({ events = [], onSelectEvent }) {
  const sectionRef = useRef(null);
  const tickingRef = useRef(false);
  const [active, setActive] = useState(0);
  const assets = useSiteAssets();
  const photos = PHOTOS.map((fallback, i) => assets?.[`hero-photo-${String(i + 1).padStart(2, "0")}`] || fallback);

  useEffect(() => {
    if (!events.length) return undefined;
    const update = () => {
      tickingRef.current = false;
      const section = sectionRef.current;
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const total = section.offsetHeight - window.innerHeight;
      const progress = Math.min(1, Math.max(0, -rect.top / total));
      const idx = Math.min(events.length - 1, Math.floor(progress * events.length));
      setActive((prev) => (prev === idx ? prev : idx));
    };
    const onScroll = () => {
      if (!tickingRef.current) {
        tickingRef.current = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [events.length]);

  if (!events.length) return null;
  const event = events[active];

  return (
    <section
      ref={sectionRef}
      className="event-scroll"
      style={{ height: `${events.length * 55}vh` }}
      aria-label="VIBRANZA events"
    >
      <div className="event-scroll-sticky">
        {photos.map((src, i) => (
          <img
            key={src}
            src={src}
            alt=""
            aria-hidden="true"
            className={`event-scroll-photo${active === i ? " is-active" : ""}`}
          />
        ))}
        <div className="event-scroll-shade" aria-hidden="true" />
        <div className="event-scroll-inner">
          <p className="event-scroll-eyebrow">
            {dayLabel(event.day)} · {event.category}
          </p>
          <h2 key={event.id || event.event_name} className="event-scroll-title">
            {event.event_name || event.title}
          </h2>
          {event.subtitle && <p className="event-scroll-subtitle">{event.subtitle}</p>}
          <p className="event-scroll-desc">
            {(event.description || "").slice(0, 220)}
            {(event.description || "").length > 220 ? "…" : ""}
          </p>
          <div className="event-scroll-meta">
            {event.venue && <span>📍 {event.venue}</span>}
            {event.time && event.time !== "TBA" && <span>🕘 {event.time}</span>}
            {event.prize_pool && event.prize_pool !== "TBA" && <span>🏆 {event.prize_pool}</span>}
            {event.registration_fee && <span>₹{Number(event.registration_fee).toLocaleString("en-IN")}</span>}
            <span>{event.participation_type === "TEAM" ? `Team of ${event.min_team_size}–${event.max_team_size}` : "Individual"}</span>
          </div>
          <button type="button" className="hero-btn hero-btn-register" onClick={() => onSelectEvent?.(event)}>
            VIEW &amp; REGISTER
          </button>
        </div>
        <div className="event-scroll-count" aria-hidden="true">
          {String(active + 1).padStart(2, "0")} / {String(events.length).padStart(2, "0")}
        </div>
        <div className="event-scroll-progress" aria-hidden="true">
          <i style={{ height: `${((active + 1) / events.length) * 100}%` }} />
        </div>
      </div>
    </section>
  );
}
