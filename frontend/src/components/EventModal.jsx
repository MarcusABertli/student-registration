import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Calendar,
  Clock,
  Gamepad2,
  MapPin,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
  X,
} from "lucide-react";
import RegistrationForm from "./RegistrationForm";
import DigitalTicket from "./DigitalTicket";
import { formatEventDayLabel, getEventVisualMeta } from "../data/eventsData";

export default function EventModal({ event, onClose }) {
  const [registrationResult, setRegistrationResult] = useState(null);

  useEffect(() => {
    setRegistrationResult(null);
  }, [event?.id]);

  useEffect(() => {
    if (!event) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [event, onClose]);

  if (!event) return null;

  const meta = getEventVisualMeta(event);
  const dayLabel = formatEventDayLabel(event);
  const gamesList = (event.games || "")
    .split(",")
    .map((g) => g.trim())
    .filter(Boolean);
  const hasFee = event.registration_fee !== null && event.registration_fee !== undefined && event.registration_fee !== "";
  const feeNumber = hasFee ? Number(event.registration_fee) : null;
  const feeText = feeNumber === null ? "" : feeNumber === 0 ? "Free Entry" : `₹${feeNumber.toFixed(0)}`;
  const rulesList =
    event.rules_list?.length > 0
      ? event.rules_list
      : (event.rules || "").split("\n").filter(Boolean);

  const hasOptionalDetails = Boolean(
    event.date || event.time || event.venue || event.team_size || hasFee
  );

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-[150] flex items-center justify-center bg-black/85 p-3 backdrop-blur-md sm:p-6"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.25 }}
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
          aria-label={event.event_name}
          className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-[#b75ff6]/45 bg-[#09060e] shadow-[0_0_60px_rgba(183,95,246,0.22)]"
        >
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/80 text-white/80 backdrop-blur-md transition hover:border-[#b75ff6] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Poster Banner */}
          <div className="relative h-52 w-full overflow-hidden sm:h-64">
            <img
              src={event.poster || meta.poster}
              alt={event.event_name}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#09060e] via-[#09060e]/60 to-transparent" />
            <div className="absolute right-16 bottom-5 left-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded border border-[#b75ff6]/60 bg-[#b75ff6]/20 px-3 py-1 font-tech text-[11px] font-bold text-[#ebddf7] uppercase">
                  {dayLabel} • {meta.categoryLabel}
                </span>
                {event.prize_pool && (
                  <span className="inline-flex items-center gap-1.5 rounded border border-[#fbb144]/70 bg-[#fbb144]/15 px-3 py-1 font-tech text-xs font-bold text-[#fbb144]">
                    <Trophy className="h-3.5 w-3.5" />
                    Prize: {event.prize_pool}
                  </span>
                )}
              </div>
              <h3 className="mt-2 font-display text-2xl font-extrabold text-white uppercase sm:text-4xl">
                {event.event_name}
              </h3>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            {registrationResult ? (
              <DigitalTicket
                ticket={registrationResult.ticket}
                emailNote={
                  registrationResult.email_mode === "console"
                    ? "Console email logged (SMTP not configured)"
                    : registrationResult.email_sent
                    ? "Pass emailed to inbox"
                    : "Download PDF pass below"
                }
              />
            ) : (
              <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr]">
                <div className="space-y-6">
                  <div>
                    <h4 className="font-tech text-xs font-bold tracking-widest text-[#b75ff6] uppercase">
                      Competition Overview
                    </h4>
                    <p className="mt-2 text-sm leading-relaxed text-white/85">
                      {event.description}
                    </p>
                  </div>

                  {/* Official Level / Audience + Prize Summary */}
                  <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                    <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3.5">
                      <div className="flex items-center gap-1.5 font-tech text-[10px] text-white/55 uppercase">
                        <Sparkles className="h-3.5 w-3.5 text-[#b75ff6]" />
                        Schedule &amp; Level
                      </div>
                      <p className="mt-1 font-semibold text-white">
                        {event.audience || dayLabel}
                      </p>
                    </div>

                    {event.prize_pool && (
                      <div className="rounded-lg border border-[#fbb144]/30 bg-[#fbb144]/10 p-3.5">
                        <div className="flex items-center gap-1.5 font-tech text-[10px] text-[#ffe39b]/80 uppercase">
                          <Trophy className="h-3.5 w-3.5 text-[#fbb144]" />
                          Prize Amount
                        </div>
                        <p className="mt-1 font-display text-lg font-black text-[#fbb144]">
                          {event.prize_pool}
                        </p>
                      </div>
                    )}
                  </div>

                  {gamesList.length > 0 && (
                    <div className="rounded-lg border border-cyan-400/25 bg-cyan-500/10 p-4">
                      <div className="flex items-center gap-2 font-tech text-[11px] font-bold tracking-wider text-cyan-300 uppercase">
                        <Gamepad2 className="h-4 w-4" />
                        Featured E-Games
                      </div>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {gamesList.map((game) => (
                          <span
                            key={game}
                            className="rounded border border-cyan-400/40 bg-black/60 px-3 py-1 font-tech text-xs font-semibold text-cyan-100"
                          >
                            {game}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {hasOptionalDetails && (
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      {event.date && (
                        <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3">
                          <div className="flex items-center gap-1.5 font-tech text-[10px] text-white/50 uppercase">
                            <Calendar className="h-3.5 w-3.5 text-[#b75ff6]" />
                            Date
                          </div>
                          <p className="mt-1 font-semibold text-white">{event.date}</p>
                        </div>
                      )}
                      {event.time && (
                        <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3">
                          <div className="flex items-center gap-1.5 font-tech text-[10px] text-white/50 uppercase">
                            <Clock className="h-3.5 w-3.5 text-[#fbb144]" />
                            Time Slot
                          </div>
                          <p className="mt-1 font-semibold text-white">{event.time}</p>
                        </div>
                      )}
                      {event.venue && (
                        <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3">
                          <div className="flex items-center gap-1.5 font-tech text-[10px] text-white/50 uppercase">
                            <MapPin className="h-3.5 w-3.5 text-[#b75ff6]" />
                            Venue
                          </div>
                          <p className="mt-1 font-semibold text-white">{event.venue}</p>
                        </div>
                      )}
                      {(event.team_size || feeText) && (
                        <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3">
                          <div className="flex items-center gap-1.5 font-tech text-[10px] text-white/50 uppercase">
                            <Users className="h-3.5 w-3.5 text-[#fbb144]" />
                            {feeText ? "Team & Fee" : "Team Format"}
                          </div>
                          <p className="mt-1 font-semibold text-white">
                            {[event.team_size, feeText].filter(Boolean).join(" • ")}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {rulesList.length > 0 && (
                    <div>
                      <h4 className="flex items-center gap-2 font-tech text-xs font-bold tracking-widest text-[#fbb144] uppercase">
                        <ShieldCheck className="h-4 w-4" />
                        Rules &amp; Guidelines
                      </h4>
                      <ul className="mt-3 space-y-2">
                        {rulesList.map((rule, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2.5 text-xs leading-relaxed text-white/75"
                          >
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#b75ff6]" />
                            <span>{rule}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-white/15 bg-[#120b1c]/80 p-5 sm:p-6">
                  <RegistrationForm
                    event={event}
                    onSuccess={(data) => setRegistrationResult(data)}
                  />
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
