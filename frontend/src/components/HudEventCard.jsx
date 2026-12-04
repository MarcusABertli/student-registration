import { Calendar, Clock, MapPin, Plus } from "lucide-react";

export default function HudEventCard({ event, onSelect }) {
  const feeNum = Number(event.registration_fee || 0);
  const feeText = feeNum === 0 ? "FREE" : `₹${feeNum.toFixed(0)}`;
  const verticalName = (event.event_name || "")
    .replace(/\s+/g, "")
    .slice(0, 12)
    .toUpperCase()
    .split("");

  return (
    <article
      onClick={() => onSelect?.(event)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect?.(event);
        }
      }}
      className="hud-event-card group flex w-[285px] shrink-0 cursor-pointer flex-col overflow-hidden sm:w-[305px]"
    >
      {/* Top Category Pill */}
      <div className="relative z-10 flex justify-center pt-2.5 pb-1">
        <span className="rounded-sm bg-black/80 px-4 py-0.5 font-display text-[10px] font-bold tracking-[0.22em] text-white uppercase border border-white/15">
          {event.category}
        </span>
      </div>

      {/* Framed Artwork with Left 4-Notch Indicator, Hatched Strip & Right Vertical Text */}
      <div className="relative mx-3 mt-1 h-56 overflow-hidden border border-white/10 bg-black">
        <img
          src={event.poster || "/images/fest/event-hackathon.webp"}
          alt={event.event_name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />

        {/* Left 4 white notches + diagonal purple hatch strip (exact Cognizance card chrome) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-4 left-0 flex flex-col gap-2 bg-black/70 px-1 py-2"
        >
          {[0, 1, 2, 3].map((idx) => (
            <span key={idx} className="block h-1.5 w-1.5 bg-white" />
          ))}
        </div>
        <div
          aria-hidden="true"
          className="hud-striped-corner pointer-events-none absolute bottom-10 left-0 h-14 w-2"
        />

        {/* Right Vertical Stacked Event Name */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-3 right-0 flex flex-col items-center bg-black/80 px-1.5 py-2 font-tech text-[9px] font-bold leading-[1.35] text-white/85"
        >
          {verticalName.map((ch, i) => (
            <span key={i}>{ch}</span>
          ))}
        </div>

        {/* Bottom Overlay Title */}
        <div className="absolute right-7 bottom-3 left-4">
          <p className="font-tech text-[10px] tracking-widest text-[#b75ff6] uppercase">
            DAY 0{event.day} • {event.date}
          </p>
          <h3 className="mt-0.5 font-display text-base font-bold leading-snug text-white uppercase transition-colors group-hover:text-[#ebddf7]">
            {event.event_name}
          </h3>
        </div>
      </div>

      {/* Card Body & Price/Action Bar */}
      <div className="flex flex-1 flex-col justify-between px-4 pt-3 pb-4">
        <div className="space-y-1.5 text-xs text-white/75">
          <p className="line-clamp-2 text-[12px] leading-relaxed text-white/70">
            {event.description}
          </p>
          <div className="flex items-center gap-2 pt-1 text-[11px] text-white/65">
            <Clock className="h-3.5 w-3.5 shrink-0 text-[#b75ff6]" />
            <span className="truncate">{event.time}</span>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-white/65">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#fbb144]" />
            <span className="truncate">{event.venue}</span>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
          <div>
            <span className="block font-tech text-[10px] tracking-widest text-white/50 uppercase">
              ENTRY / PRIZE
            </span>
            <div className="flex items-center gap-2">
              <span className="font-display text-sm font-bold text-[#b75ff6]">
                {feeText}
              </span>
              {event.prize_pool && (
                <span className="rounded bg-[#b75ff6]/20 px-1.5 py-0.5 font-tech text-[10px] font-bold text-[#ebddf7]">
                  {event.prize_pool}
                </span>
              )}
            </div>
          </div>

          <span className="flex h-9 w-9 items-center justify-center border border-white/25 bg-white/5 text-white transition group-hover:border-[#b75ff6] group-hover:bg-[#b75ff6] group-hover:text-black">
            <Plus className="h-4 w-4" />
          </span>
        </div>
      </div>
    </article>
  );
}
