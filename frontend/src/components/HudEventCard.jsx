import { motion } from "framer-motion";
import { ArrowUpRight, Calendar, MapPin, ShieldAlert, Trophy, Users } from "lucide-react";
import EventIcon from "./EventIcon";
import {
  formatEventAudienceLabel,
  formatEventDayLabel,
  formatEventFee,
  formatEventTeamBadge,
  getEventVisualMeta,
  hasEventFee,
} from "../data/eventsData";
import { prefersReducedMotion } from "../utils/animations";

const ACCENT_STYLES = {
  purple: {
    borderHover: "hover:border-[#b75ff6]/85",
    glow: "from-[#b75ff6]/25 via-[#8b2fd6]/10 to-transparent",
    badge: "border-[#b75ff6]/45 bg-[#b75ff6]/15 text-[#ebddf7]",
    iconBox: "border-[#b75ff6]/50 bg-[#b75ff6]/15 text-[#ebddf7]",
    prizeBox: "border-[#b75ff6]/35 bg-[#160b25]/90 group-hover:border-[#fbb144]/75",
    cta: "border-[#b75ff6]/60 bg-[#b75ff6]/15 text-white group-hover:bg-[#b75ff6] group-hover:text-black",
  },
  gold: {
    borderHover: "hover:border-[#fbb144]/85",
    glow: "from-[#fbb144]/25 via-[#b75ff6]/10 to-transparent",
    badge: "border-[#fbb144]/45 bg-[#fbb144]/15 text-[#ffe39b]",
    iconBox: "border-[#fbb144]/50 bg-[#fbb144]/15 text-[#fbb144]",
    prizeBox: "border-[#fbb144]/40 bg-[#1a1207]/90 group-hover:border-[#fbb144]",
    cta: "border-[#fbb144]/60 bg-[#fbb144]/15 text-[#ffe39b] group-hover:bg-[#fbb144] group-hover:text-black",
  },
  cyan: {
    borderHover: "hover:border-cyan-400/80",
    glow: "from-cyan-400/20 via-[#b75ff6]/10 to-transparent",
    badge: "border-cyan-400/45 bg-cyan-500/15 text-cyan-200",
    iconBox: "border-cyan-400/50 bg-cyan-500/15 text-cyan-300",
    prizeBox: "border-cyan-400/35 bg-[#091822]/90 group-hover:border-[#fbb144]/75",
    cta: "border-cyan-400/55 bg-cyan-500/15 text-cyan-100 group-hover:bg-cyan-400 group-hover:text-black",
  },
  pink: {
    borderHover: "hover:border-fuchsia-400/80",
    glow: "from-fuchsia-500/25 via-[#8b2fd6]/10 to-transparent",
    badge: "border-fuchsia-400/45 bg-fuchsia-500/15 text-fuchsia-200",
    iconBox: "border-fuchsia-400/50 bg-fuchsia-500/15 text-fuchsia-300",
    prizeBox: "border-fuchsia-400/35 bg-[#1b0b22]/90 group-hover:border-[#fbb144]/75",
    cta: "border-fuchsia-400/55 bg-fuchsia-500/15 text-fuchsia-100 group-hover:bg-fuchsia-400 group-hover:text-black",
  },
  emerald: {
    borderHover: "hover:border-emerald-400/80",
    glow: "from-emerald-500/20 via-[#b75ff6]/10 to-transparent",
    badge: "border-emerald-400/45 bg-emerald-500/15 text-emerald-200",
    iconBox: "border-emerald-400/50 bg-emerald-500/15 text-emerald-300",
    prizeBox: "border-emerald-400/35 bg-[#071a14]/90 group-hover:border-[#fbb144]/75",
    cta: "border-emerald-400/55 bg-emerald-500/15 text-emerald-100 group-hover:bg-emerald-400 group-hover:text-black",
  },
};

export default function HudEventCard({
  event,
  onSelect,
  index = 0,
  className = "",
}) {
  const reduced = prefersReducedMotion();
  const meta = getEventVisualMeta(event);
  const style = ACCENT_STYLES[meta.accent] || ACCENT_STYLES.purple;
  const dayLabel = formatEventDayLabel(event);
  const audienceLabel = formatEventAudienceLabel(event);
  const teamBadge = formatEventTeamBadge(event);
  const isNoDirectReg = String(event.registration_mode || "").toUpperCase() === "NONE";
  const displayName = event.title || event.event_name;
  const gamesList = (event.games || "")
    .split(",")
    .map((g) => g.trim())
    .filter(Boolean);

  return (
    <motion.article
      initial={reduced ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.35,
        delay: reduced ? 0 : Math.min(index * 0.045, 0.32),
        ease: [0.22, 1, 0.36, 1],
      }}
      onClick={() => onSelect?.(event)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect?.(event);
        }
      }}
      className={`hud-event-card group relative flex h-full w-full cursor-pointer flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1.5 hover:scale-[1.015] hover:shadow-[0_18px_42px_rgba(183,95,246,0.24)] ${style.borderHover} ${className}`}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-1 bg-gradient-to-br ${style.glow} opacity-0 blur-xl transition-opacity duration-500 group-hover:opacity-100`}
      />

      {/* Top Visual Banner */}
      <div className="relative h-40 w-full overflow-hidden border-b border-white/10 bg-black">
        <img
          src={event.poster || meta.poster}
          alt={displayName}
          loading="lazy"
          className="h-full w-full object-cover opacity-80 transition duration-700 ease-out group-hover:scale-110 group-hover:opacity-95"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08050d] via-[#08050d]/55 to-black/35" />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-3 left-0 flex flex-col gap-1.5 bg-black/75 px-1 py-1.5"
        >
          {[0, 1, 2, 3].map((dot) => (
            <span key={dot} className="block h-1 w-1 bg-white/85" />
          ))}
        </div>

        <div className="absolute top-3 right-3 left-4 flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1 font-tech text-[10px] font-bold tracking-wider uppercase backdrop-blur-md ${style.badge}`}
          >
            <EventIcon name={meta.icon} className="h-3 w-3" />
            <span>{meta.categoryLabel}</span>
          </span>

          <span className="shrink-0 whitespace-nowrap rounded border border-white/15 bg-black/80 px-2 py-0.5 font-tech text-[10px] font-semibold tracking-wider text-white/85 uppercase backdrop-blur-md">
            {dayLabel}
          </span>
        </div>

        <div className="absolute right-3 bottom-3 left-3 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-display text-lg font-extrabold leading-tight tracking-wide text-white uppercase transition-colors duration-300 group-hover:text-[#ebddf7]">
              {displayName}
            </h3>
          </div>
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border backdrop-blur-md transition-transform duration-300 group-hover:scale-110 ${style.iconBox}`}
          >
            <EventIcon name={meta.icon} className="h-4 w-4" />
          </div>
        </div>
      </div>

      {/* Card Body */}
      <div className="relative z-10 flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div className="space-y-3">
          {/* Concise Metadata Pills */}
          <div className="flex flex-wrap items-center gap-1.5 font-tech text-[10px] font-bold tracking-wider uppercase">
            <span className="rounded border border-white/15 bg-white/5 px-2 py-0.5 text-white/85">
              {dayLabel}
            </span>
            {audienceLabel && (
              <span
                className={`rounded border px-2 py-0.5 ${
                  audienceLabel === "School"
                    ? "border-[#b75ff6]/40 bg-[#b75ff6]/15 text-[#ebddf7]"
                    : audienceLabel === "College"
                    ? "border-[#fbb144]/40 bg-[#fbb144]/15 text-[#ffe39b]"
                    : "border-emerald-400/40 bg-emerald-500/15 text-emerald-200"
                }`}
              >
                {audienceLabel}
              </span>
            )}
            {teamBadge && (
              <span
                className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 ${
                  isNoDirectReg
                    ? "border-amber-400/45 bg-amber-500/15 text-amber-200"
                    : "border-cyan-400/35 bg-cyan-500/10 text-cyan-200"
                }`}
              >
                {isNoDirectReg ? (
                  <ShieldAlert className="h-2.5 w-2.5" />
                ) : (
                  <Users className="h-2.5 w-2.5" />
                )}
                <span>{teamBadge}</span>
              </span>
            )}
          </div>

          {event.subtitle && (
            <p className="font-tech text-[11px] font-semibold tracking-wide text-[#ebddf7]/90">
              {event.subtitle}
            </p>
          )}

          <p className="line-clamp-3 text-[13px] leading-relaxed text-white/80">
            {event.description}
          </p>

          {(event.date || event.venue || event.registration_fee !== null) && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-0.5 font-tech text-[10px] tracking-wider text-white/65 uppercase">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3 w-3 text-[#b75ff6]" />
                {Number(event.day) === 1
                  ? "15 Jan 2027"
                  : Number(event.day) === 2
                  ? "16 Jan 2027"
                  : "15–16 Jan 2027"}
              </span>
              {event.venue && event.venue !== "TBA" && (
                <span className="inline-flex max-w-[165px] items-center gap-1 truncate">
                  <MapPin className="h-3 w-3 shrink-0 text-[#fbb144]" />
                  <span className="truncate">{event.venue}</span>
                </span>
              )}
              <span className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 text-[#fbb144]">
                {hasEventFee(event) ? `Fee: ${formatEventFee(event)}` : `Fee: ${formatEventFee(event)}`}
              </span>
            </div>
          )}

          {gamesList.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <span className="font-tech text-[10px] font-bold tracking-wider text-cyan-300/90 uppercase">
                Games:
              </span>
              {gamesList.map((game) => (
                <span
                  key={game}
                  className="rounded border border-cyan-400/35 bg-cyan-500/10 px-2 py-0.5 font-tech text-[10px] font-semibold text-cyan-200"
                >
                  {game}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Prize Showcase + LEARN MORE CTA (opens existing EventModal cleanly) */}
        <div className="mt-5 space-y-3 border-t border-white/10 pt-3.5">
          <div
            className={`relative flex items-center justify-between overflow-hidden rounded-lg border px-3.5 py-2.5 transition-all duration-300 ${style.prizeBox}`}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-[#fbb144] to-[#b75ff6] transition-all duration-300 group-hover:w-1.5"
            />
            <div className="flex items-center gap-2 pl-1">
              <Trophy className="h-4 w-4 shrink-0 text-[#fbb144] transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6" />
              <span className="font-tech text-[10px] font-bold tracking-[0.2em] text-white/65 uppercase">
                Prize
              </span>
            </div>
            <span className="font-display text-lg font-black tracking-wide text-[#fbb144] transition-transform duration-300 group-hover:scale-105">
              {event.prize_pool}
            </span>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect?.(event);
            }}
            className={`flex w-full items-center justify-center gap-2 rounded border py-2.5 font-display text-xs font-bold tracking-[0.14em] transition-all duration-300 ${style.cta}`}
          >
            <span>Know more</span>
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
