import { getEventVisualMeta } from "../data/eventsData";
import { useEventHeroMedia } from "../hooks/useEventHeroMedia";

/**
 * Cognizance 2027 Stepped Card in Avengers: Doomsday Aesthetic:
 * - Resting: cropped zoomed Hero artwork (`scale(1.16)`), top notched category label,
 *   left 4 white boxes + diagonal stripe bar, right stacked vertical letters, bottom title.
 * - Hover: image zooms OUT (`scale(1)`), yellow outer border pops out (`#fac738`),
 *   and ONLY title + short tagline + PRIZES WORTH + bracketed VIEW DETAILS button appear.
 */
export default function HudEventCard({
  event,
  onSelect,
  index = 0,
  className = "",
  posterSrc = "",
  topLabelOverride = "",
  prizeLabel = "PRIZES WORTH",
  prizeValueOverride = "",
  actionLabel = "VIEW DETAILS",
}) {
  const meta = getEventVisualMeta(event);
  const { getEventHeroImage } = useEventHeroMedia();
  const resolvedSrc = posterSrc || getEventHeroImage(event, index);

  const displayName = (event?.title || event?.event_name || "VIBRANZA EVENT").trim();
  const verticalChars = displayName
    .toUpperCase()
    .replace(/\s+/g, " ")
    .slice(0, 10)
    .split("");
  const topLabel = (topLabelOverride || meta.categoryLabel || "COMPETITION").toUpperCase();
  const shortTagline =
    event?.subtitle ||
    (event?.description ? `${event.description.slice(0, 74).trim()}...` : "VIBRANZA 2027 Arena Showcase");
  const prizeValue = prizeValueOverride || event?.prize_pool || "Official Award";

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
      className={`cogni-card-wrapper group select-none ${className}`}
    >
      {/* Yellow Popout Stepped Border + Top/Bottom Flare */}
      <div className="cogni-card-border" aria-hidden="true" />
      <div className="cogni-hover-glow-top" aria-hidden="true" />
      <div className="cogni-hover-glow-bottom" aria-hidden="true" />

      {/* Top Centered Notched Category Label */}
      <div className="pointer-events-none absolute top-[1.5px] left-1/2 z-20 -translate-x-1/2">
        <span className="block whitespace-nowrap font-['Orbitron',sans-serif] text-[9px] font-bold tracking-[0.26em] text-white uppercase transition-colors duration-300 group-hover:text-[#fac738]">
          {topLabel}
        </span>
      </div>

      {/* Left Notch Elements: 4 White Boxes + Doomsday Striped Bar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[14%] left-[4px] z-20 flex h-[45%] flex-col items-center justify-between py-1"
      >
        <div className="flex flex-col gap-2">
          {[0, 1, 2, 3].map((dot) => (
            <span key={dot} className="block h-1.5 w-1.5 bg-white shadow-[0_0_5px_rgba(255,255,255,0.6)]" />
          ))}
        </div>
        <div className="hud-striped-corner mt-2 h-24 w-[9px] opacity-85" />
      </div>

      {/* Right Notch Elements: Vertical Stacked Title */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[19%] right-[2px] z-20 flex h-[32%] flex-col items-center justify-center px-1"
      >
        <div className="flex flex-col items-center justify-center overflow-hidden">
          {verticalChars.map((ch, idx) => (
            <span
              key={idx}
              className="block font-['Orbitron',sans-serif] text-[7px] leading-[1.3] font-semibold text-white/85 uppercase"
            >
              {ch === " " ? "\u00A0" : ch}
            </span>
          ))}
        </div>
      </div>

      {/* Stepped Card Body */}
      <div className="cogni-card-inner">
        {resolvedSrc ? (
          <img
            src={resolvedSrc}
            alt={displayName}
            loading="lazy"
            decoding="async"
            draggable={false}
            className="cogni-card-img"
          />
        ) : (
          <div className="h-full w-full bg-[#04140e]" />
        )}

        {/* Base & Hover Dark Vignettes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black via-black/35 to-black/25 transition-opacity duration-300 group-hover:opacity-95"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#020604] via-[#020604]/55 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />

        {/* Resting State Bottom Heading (fades upward on hover) */}
        <div className="pointer-events-none absolute right-7 bottom-5 left-7 z-20 text-center transition-all duration-300 group-hover:-translate-y-2.5 group-hover:opacity-0 group-focus-visible:opacity-0">
          <h3 className="font-['Orbitron',sans-serif] text-base leading-snug font-bold tracking-[0.06em] text-white uppercase drop-shadow-[0_4px_12px_rgba(0,0,0,0.95)]">
            {displayName}
          </h3>
        </div>

        {/* Hover State: Minimal Clean Reveal (Title + Short Tagline + Prize Worth + VIEW DETAILS Button) */}
        <div className="absolute inset-0 z-30 flex translate-y-2 flex-col justify-end px-7 pt-5 pb-6 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
          <div className="mb-4">
            <h3 className="font-['Orbitron',sans-serif] text-base leading-tight font-bold tracking-[0.05em] text-[#fac738] uppercase">
              {displayName}
            </h3>
            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#e5ede9]">
              {shortTagline}
            </p>
          </div>

          <div className="flex items-end justify-between gap-3">
            <div>
              <span className="block font-['Chakra_Petch',sans-serif] text-[10px] font-semibold tracking-[0.2em] text-[#d6e0dc] uppercase">
                {prizeLabel}
              </span>
              <span className="mt-0.5 block font-['Chakra_Petch',sans-serif] text-base font-bold tracking-wide text-[#fac738] uppercase">
                {prizeValue}
              </span>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelect?.(event);
              }}
              className="cogni-view-brackets shrink-0"
            >
              {actionLabel}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
