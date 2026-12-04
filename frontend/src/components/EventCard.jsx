import { motion } from "framer-motion";
import { ArrowUpRight, Calendar, Clock, MapPin, Users } from "lucide-react";
import { prefersReducedMotion } from "../utils/animations";

const CATEGORY_STYLES = {
  Technical: "border-cyan-400/45 bg-cyan-500/15 text-cyan-300",
  Gaming: "border-pink-500/45 bg-pink-500/15 text-pink-300",
  "Non-Technical": "border-purple-400/45 bg-purple-500/15 text-purple-300",
};

export default function EventCard({ event, isActive, onSelect, onHover }) {
  const reduced = prefersReducedMotion();
  const feeNumber = Number(event.registration_fee || 0);
  const feeLabel = feeNumber === 0 ? "FREE ENTRY" : `₹${feeNumber.toFixed(0)}`;
  const badgeStyle =
    CATEGORY_STYLES[event.category] || "border-slate-500/40 bg-slate-800 text-slate-200";

  return (
    <motion.article
      onMouseEnter={onHover}
      onFocus={onHover}
      whileHover={reduced ? undefined : { y: -6 }}
      animate={
        reduced
          ? undefined
          : {
              scale: isActive ? 1.02 : 0.985,
            }
      }
      transition={{ duration: 0.28, ease: "easeOut" }}
      className={`group relative flex w-[305px] shrink-0 snap-center flex-col overflow-hidden rounded-2xl transition-all duration-300 sm:w-[360px] ${
        isActive
          ? "glass-panel-glow border-cyan-400/60 shadow-neon-cyan"
          : "glass-panel border-white/10 hover:border-purple-400/50"
      }`}
    >
      {/* Poster Image */}
      <div className="relative h-44 w-full overflow-hidden bg-slate-950">
        <img
          src={event.poster || "/images/posters/cyberhack.svg"}
          alt={event.event_name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1020] via-transparent to-transparent" />

        {/* Category + Fee pills */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          <span
            className={`rounded-full border px-2.5 py-1 font-mono text-[10px] font-bold tracking-wider uppercase backdrop-blur-md ${badgeStyle}`}
          >
            {event.category}
          </span>
          <span className="rounded-full border border-white/20 bg-slate-950/80 px-2.5 py-1 font-mono text-[10px] font-bold text-emerald-300 backdrop-blur-md">
            {feeLabel}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <h3 className="font-display text-lg font-bold tracking-wide text-white group-hover:text-cyan-300 transition-colors">
            {event.event_name}
          </h3>
          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-400 sm:text-sm">
            {event.description}
          </p>

          {/* Compact Metadata Grid */}
          <div className="mt-4 space-y-2 border-t border-white/10 pt-3 text-xs text-slate-300">
            <div className="flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
              <span>{event.date}</span>
              <span className="text-slate-600">•</span>
              <Clock className="h-3.5 w-3.5 shrink-0 text-purple-400" />
              <span className="truncate">{event.time}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-pink-400" />
              <span className="truncate">{event.venue}</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
              <span>Team: {event.team_size}</span>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <button
          type="button"
          onClick={() => onSelect(event)}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-400/40 bg-gradient-to-r from-cyan-500/15 to-purple-600/20 py-2.5 text-xs font-bold tracking-wider text-cyan-200 uppercase transition-all hover:from-cyan-400 hover:to-purple-600 hover:text-slate-950 hover:shadow-neon-cyan"
        >
          View Details / Register
          <ArrowUpRight className="h-4 w-4" />
        </button>
      </div>
    </motion.article>
  );
}
