import { useEffect, useRef, useState } from "react";
import { Calendar, ChevronLeft, ChevronRight, Trophy, Users } from "lucide-react";
import {
  formatEventAudienceLabel,
  formatEventDayLabel,
  formatEventTeamBadge,
  getEventVisualMeta,
} from "../data/eventsData";
import { useEventHeroMedia } from "../hooks/useEventHeroMedia";
import EventIcon from "./EventIcon";

export default function MobileEventCarousel({
  events = [],
  onSelectEvent,
}) {
  const trackRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const { getEventHeroImage } = useEventHeroMedia();

  useEffect(() => {
    setActiveIndex(0);
    if (trackRef.current) {
      trackRef.current.scrollTo({ left: 0, behavior: "auto" });
    }
  }, [events]);

  if (!events.length) return null;

  const scrollToSlide = (targetIdx) => {
    const track = trackRef.current;
    if (!track || !events.length) return;
    const bounded = Math.max(0, Math.min(events.length - 1, targetIdx));
    const cards = track.querySelectorAll("[data-event-slide]");
    const card = cards[bounded];
    if (card) {
      track.scrollTo({
        left: card.offsetLeft - (track.clientWidth - card.clientWidth) / 2,
        behavior: "smooth",
      });
    }
    setActiveIndex(bounded);
  };

  const handleScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    const cards = Array.from(track.querySelectorAll("[data-event-slide]"));
    const center = track.scrollLeft + track.clientWidth / 2;
    let closest = 0;
    let minDist = Infinity;
    cards.forEach((card, idx) => {
      const cardCenter = card.offsetLeft + card.clientWidth / 2;
      const dist = Math.abs(cardCenter - center);
      if (dist < minDist) {
        minDist = dist;
        closest = idx;
      }
    });
    setActiveIndex(closest);
  };

  return (
    <div className="relative md:hidden">
      <button
        type="button"
        aria-label="Previous event"
        onClick={() => scrollToSlide(activeIndex === 0 ? events.length - 1 : activeIndex - 1)}
        className="absolute top-[42%] left-2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#00ff9c]/60 bg-[#020c08]/90 text-white shadow-[0_0_16px_rgba(0,255,156,0.35)] backdrop-blur-md transition active:scale-95"
      >
        <ChevronLeft className="h-5 w-5 text-[#00ff9c]" />
      </button>

      <button
        type="button"
        aria-label="Next event"
        onClick={() => scrollToSlide(activeIndex === events.length - 1 ? 0 : activeIndex + 1)}
        className="absolute top-[42%] right-2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#00ff9c]/60 bg-[#020c08]/90 text-white shadow-[0_0_16px_rgba(0,255,156,0.35)] backdrop-blur-md transition active:scale-95"
      >
        <ChevronRight className="h-5 w-5 text-[#00ff9c]" />
      </button>

      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-[12vw] py-2"
      >
        {events.map((ev, idx) => {
          const meta = getEventVisualMeta(ev);
          const heroSrc = getEventHeroImage(ev, idx);
          const isActive = idx === activeIndex;
          const displayName = ev.title || ev.event_name;
          const dayLabel = formatEventDayLabel(ev);
          const audienceLabel = formatEventAudienceLabel(ev);
          const teamBadge = formatEventTeamBadge(ev);

          return (
            <div
              key={`${ev.day}-${ev.id || displayName}`}
              data-event-slide
              role="button"
              tabIndex={0}
              onClick={() => onSelectEvent?.(ev)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectEvent?.(ev);
                }
              }}
              style={{
                clipPath: "polygon(0 0, 86% 0, 100% 13%, 100% 100%, 0 100%)",
              }}
              className={`relative aspect-[4/4.6] w-[74vw] max-w-[292px] shrink-0 snap-center cursor-pointer overflow-hidden border bg-[#030d09] transition-all duration-300 ${
                isActive
                  ? "border-[#00ff9c] shadow-[0_0_26px_rgba(0,255,156,0.3)]"
                  : "border-[#00ff9c]/25 opacity-85"
              }`}
            >
              {heroSrc ? (
                <img
                  src={heroSrc}
                  alt={displayName}
                  loading="lazy"
                  className="h-full w-full object-cover object-top opacity-80"
                />
              ) : (
                <div className="h-full w-full bg-[#04140e]" />
              )}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#020705] via-black/55 to-black/25" />

              {/* Top Day & Audience Pill */}
              <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 pr-8">
                <span className="inline-flex items-center gap-1 rounded-full border border-[#00ff9c]/30 bg-black/80 px-2.5 py-1 font-tech text-[10px] font-bold tracking-widest text-white uppercase backdrop-blur-md">
                  <Calendar className="h-3 w-3 text-[#00ff9c]" />
                  <span>{dayLabel}</span>
                </span>
                {audienceLabel && (
                  <span className="rounded-full border border-[#00ff9c]/45 bg-black/80 px-2 py-0.5 font-tech text-[9px] font-bold text-[#9dffd6] uppercase backdrop-blur-md">
                    {audienceLabel}
                  </span>
                )}
              </div>

              {/* Bottom Title Overlay */}
              <div className="absolute right-3 bottom-4 left-3 text-center">
                <div className="mb-1 flex items-center justify-center gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded border border-[#00ff9c]/25 bg-black/75 px-2 py-0.5 font-tech text-[10px] text-[#9dffd6] uppercase">
                    <EventIcon name={meta.icon} className="h-3 w-3 text-[#00ff9c]" />
                    <span>{meta.categoryLabel}</span>
                  </span>
                </div>

                <h3 className="line-clamp-2 font-display text-lg leading-tight font-bold tracking-wide text-[#eafff6] uppercase">
                  {displayName}
                </h3>

                <div className="mt-2 flex items-center justify-center gap-2 font-tech text-[10px] uppercase">
                  {teamBadge && (
                    <span className="inline-flex items-center gap-1 text-[#aebbb5]">
                      <Users className="h-3 w-3 text-[#00ff9c]" />
                      {teamBadge}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 font-bold text-[#00ff9c]">
                    <Trophy className="h-3 w-3" />
                    {ev.prize_pool}
                  </span>
                </div>

                <span className="mt-2.5 inline-block rounded-[2px] border border-[#00ff9c]/60 bg-[#00ff9c]/15 px-3 py-1 font-display text-[10px] font-bold tracking-widest text-[#eafff6] uppercase">
                  + Know more
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tap Hint + Pagination Dots */}
      <div className="mt-3 flex flex-col items-center gap-2">
        <p className="font-mono text-[11px] tracking-widest text-[#9dffd6]/65 uppercase">
          Tap card to open dossier
        </p>
        <div className="flex flex-wrap items-center justify-center gap-1.5 px-4">
          {events.map((ev, idx) => (
            <button
              key={`${ev.id || idx}-dot`}
              type="button"
              aria-label={`Show ${ev.title || ev.event_name}`}
              onClick={() => scrollToSlide(idx)}
              className={`h-1.5 rounded-full transition-all ${
                idx === activeIndex ? "w-6 bg-[#00ff9c]" : "w-2 bg-white/30"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
