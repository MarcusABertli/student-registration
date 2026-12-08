import { useEffect, useRef, useState } from "react";
import { Calendar, ChevronLeft, ChevronRight, Trophy, Users } from "lucide-react";
import {
  formatEventAudienceLabel,
  formatEventDayLabel,
  formatEventTeamBadge,
  getEventVisualMeta,
} from "../data/eventsData";
import EventIcon from "./EventIcon";

export default function MobileEventCarousel({
  events = [],
  onSelectEvent,
  accentDefault = "purple",
}) {
  const trackRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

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
        className="absolute top-[42%] left-2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#b75ff6]/60 bg-black/85 text-white shadow-[0_0_16px_rgba(183,95,246,0.45)] backdrop-blur-md transition active:scale-95"
      >
        <ChevronLeft className="h-5 w-5 text-[#b75ff6]" />
      </button>

      <button
        type="button"
        aria-label="Next event"
        onClick={() => scrollToSlide(activeIndex === events.length - 1 ? 0 : activeIndex + 1)}
        className="absolute top-[42%] right-2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#b75ff6]/60 bg-black/85 text-white shadow-[0_0_16px_rgba(183,95,246,0.45)] backdrop-blur-md transition active:scale-95"
      >
        <ChevronRight className="h-5 w-5 text-[#b75ff6]" />
      </button>

      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-[12vw] py-2"
      >
        {events.map((ev, idx) => {
          const meta = getEventVisualMeta(ev);
          const isGold = (meta.accent || accentDefault) === "gold";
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
              className={`relative aspect-[4/4.6] w-[74vw] max-w-[292px] shrink-0 snap-center cursor-pointer overflow-hidden border bg-[#09060e] transition-all duration-300 ${
                isActive
                  ? isGold
                    ? "border-[#fbb144]/85 shadow-[0_0_26px_rgba(251,177,68,0.28)]"
                    : "border-[#b75ff6]/85 shadow-[0_0_26px_rgba(183,95,246,0.32)]"
                  : "border-white/20 opacity-85"
              }`}
            >
              <img
                src={ev.poster || meta.poster}
                alt={displayName}
                loading="lazy"
                className="h-full w-full object-cover object-center opacity-80"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black via-black/55 to-black/25" />

              {/* Top Day & Audience Pill */}
              <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 pr-8">
                <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/80 px-2.5 py-1 font-tech text-[10px] font-bold tracking-widest text-white uppercase backdrop-blur-md">
                  <Calendar className="h-3 w-3 text-[#b75ff6]" />
                  <span>{dayLabel}</span>
                </span>
                {audienceLabel && (
                  <span
                    className={`rounded-full border px-2 py-0.5 font-tech text-[9px] font-bold uppercase backdrop-blur-md ${
                      isGold
                        ? "border-[#fbb144]/50 bg-black/80 text-[#fbb144]"
                        : "border-[#b75ff6]/50 bg-black/80 text-[#ebddf7]"
                    }`}
                  >
                    {audienceLabel}
                  </span>
                )}
              </div>

              {/* Bottom Title Overlay */}
              <div className="absolute right-3 bottom-4 left-3 text-center">
                <div className="mb-1 flex items-center justify-center gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded bg-black/70 px-2 py-0.5 font-tech text-[10px] text-cyan-200 uppercase">
                    <EventIcon name={meta.icon} className="h-3 w-3 text-[#b75ff6]" />
                    <span>{meta.categoryLabel}</span>
                  </span>
                </div>

                <h3 className="line-clamp-2 font-display text-lg font-black leading-tight tracking-wide text-white uppercase">
                  {displayName}
                </h3>

                <div className="mt-2 flex items-center justify-center gap-2 font-tech text-[10px] uppercase">
                  {teamBadge && (
                    <span className="inline-flex items-center gap-1 text-white/80">
                      <Users className="h-3 w-3 text-[#b75ff6]" />
                      {teamBadge}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 font-bold text-[#fbb144]">
                    <Trophy className="h-3 w-3" />
                    {ev.prize_pool}
                  </span>
                </div>

                <span className="mt-2.5 inline-block rounded border border-[#b75ff6]/60 bg-[#8b2fd6]/30 px-3 py-1 font-display text-[10px] font-bold tracking-widest text-white">
                  Know more
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tap Hint + Pagination Dots */}
      <div className="mt-3 flex flex-col items-center gap-2">
        <p className="font-sans text-xs tracking-wide text-white/60">
          Tap card to know more
        </p>
        <div className="flex flex-wrap items-center justify-center gap-1.5 px-4">
          {events.map((ev, idx) => (
            <button
              key={`${ev.id || idx}-dot`}
              type="button"
              aria-label={`Show ${ev.title || ev.event_name}`}
              onClick={() => scrollToSlide(idx)}
              className={`h-1.5 rounded-full transition-all ${
                idx === activeIndex ? "w-6 bg-[#b75ff6]" : "w-2 bg-white/30"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
