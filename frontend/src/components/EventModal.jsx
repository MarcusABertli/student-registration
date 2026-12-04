import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Calendar,
  Clock,
  MapPin,
  ShieldCheck,
  Trophy,
  Users,
  X,
} from "lucide-react";
import RegistrationForm from "./RegistrationForm";
import DigitalTicket from "./DigitalTicket";

export default function EventModal({ event, onClose }) {
  const [registrationResult, setRegistrationResult] = useState(null);

  useEffect(() => {
    setRegistrationResult(null);
  }, [event?.id]);

  useEffect(() => {
    if (!event) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [event, onClose]);

  if (!event) return null;

  const feeNumber = Number(event.registration_fee || 0);
  const feeText = feeNumber === 0 ? "Free Entry" : `₹${feeNumber.toFixed(0)}`;
  const rulesList =
    event.rules_list?.length > 0
      ? event.rules_list
      : (event.rules || "").split("\n").filter(Boolean);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-6"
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
          className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-cyan-400/35 bg-[#0B1020] shadow-[0_0_60px_rgba(34,211,238,0.18)]"
        >
          {/* Close Button */}
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-slate-950/80 text-slate-300 backdrop-blur-md transition hover:border-cyan-400 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Poster Banner */}
          <div className="relative h-52 w-full overflow-hidden sm:h-64">
            <img
              src={event.poster || "/images/posters/cyberhack.svg"}
              alt={event.event_name}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B1020] via-[#0B1020]/50 to-transparent" />
            <div className="absolute bottom-5 left-6 right-16">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-cyan-400/50 bg-cyan-500/15 px-3 py-1 font-mono text-[11px] font-bold text-cyan-300 uppercase">
                  Day 0{event.day} • {event.category}
                </span>
                {event.prize_pool && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/50 bg-amber-500/15 px-3 py-1 font-mono text-[11px] font-bold text-amber-300">
                    <Trophy className="h-3 w-3" />
                    Pool: {event.prize_pool}
                  </span>
                )}
              </div>
              <h3 className="mt-2 font-display text-2xl font-black text-white sm:text-4xl">
                {event.event_name}
              </h3>
            </div>
          </div>

          {/* Modal Content */}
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
                {/* Left: Event Details & Rules */}
                <div className="space-y-6">
                  <div>
                    <h4 className="font-mono text-xs font-semibold tracking-widest text-cyan-400 uppercase">
                      Mission Briefing
                    </h4>
                    <p className="mt-2 text-sm leading-relaxed text-slate-300">
                      {event.description}
                    </p>
                  </div>

                  {/* Specs Grid */}
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                      <div className="flex items-center gap-1.5 font-mono text-[10px] text-slate-400 uppercase">
                        <Calendar className="h-3.5 w-3.5 text-cyan-400" />
                        Date
                      </div>
                      <p className="mt-1 font-semibold text-white">{event.date}</p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                      <div className="flex items-center gap-1.5 font-mono text-[10px] text-slate-400 uppercase">
                        <Clock className="h-3.5 w-3.5 text-purple-400" />
                        Time Slot
                      </div>
                      <p className="mt-1 font-semibold text-white">{event.time}</p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                      <div className="flex items-center gap-1.5 font-mono text-[10px] text-slate-400 uppercase">
                        <MapPin className="h-3.5 w-3.5 text-pink-400" />
                        Venue
                      </div>
                      <p className="mt-1 font-semibold text-white">{event.venue}</p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                      <div className="flex items-center gap-1.5 font-mono text-[10px] text-slate-400 uppercase">
                        <Users className="h-3.5 w-3.5 text-cyan-400" />
                        Team &amp; Fee
                      </div>
                      <p className="mt-1 font-semibold text-white">
                        {event.team_size} • {feeText}
                      </p>
                    </div>
                  </div>

                  {/* Rules */}
                  <div>
                    <h4 className="flex items-center gap-2 font-mono text-xs font-semibold tracking-widest text-purple-400 uppercase">
                      <ShieldCheck className="h-4 w-4" />
                      Rules &amp; Guidelines
                    </h4>
                    <ul className="mt-3 space-y-2">
                      {rulesList.map((rule, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-300"
                        >
                          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                          <span>{rule}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Right: Registration Form */}
                <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 sm:p-6">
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
