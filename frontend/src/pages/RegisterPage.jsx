import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  LogOut,
  MapPin,
  ShieldAlert,
  Trophy,
  Users,
} from "lucide-react";
import Navbar from "../components/Navbar";
import ParticipantAuthPanel from "../components/ParticipantAuthPanel";
import RegistrationForm from "../components/RegistrationForm";
import DigitalTicket from "../components/DigitalTicket";
import { useAuth } from "../context/AuthContext";
import { useEventsData } from "../hooks/useEventsData";
import {
  formatEventDayLabel,
  formatEventFee,
  formatEventTeamBadge,
  groupOfficialEvents,
} from "../data/eventsData";
import { FEST_CONFIG } from "../utils/festConfig";

export default function RegisterPage() {
  const [searchParams] = useSearchParams();
  const { isParticipantAuthenticated, participant, logout } = useAuth();
  const { events, loading, error } = useEventsData();
  const [selectedEventId, setSelectedEventId] = useState("");
  const [ticketResult, setTicketResult] = useState(null);

  useEffect(() => {
    const paramId = searchParams.get("event");
    if (
      paramId &&
      events.some((ev) => String(ev.id) === String(paramId) || ev.slug === paramId)
    ) {
      const matched = events.find(
        (ev) => String(ev.id) === String(paramId) || ev.slug === paramId
      );
      setSelectedEventId(String(matched.id));
      return;
    }
    if (events.length > 0 && !selectedEventId) {
      const firstOpen =
        events.find((ev) => String(ev.registration_mode || "").toUpperCase() !== "NONE") ||
        events[0];
      setSelectedEventId(String(firstOpen.id));
    }
  }, [events, selectedEventId, searchParams]);

  const grouped = useMemo(() => groupOfficialEvents(events), [events]);
  const selectedEvent = events.find((ev) => String(ev.id) === String(selectedEventId)) || null;

  return (
    <div className="relative min-h-screen bg-black text-white">
      <Navbar />

      {/* Original Split-Screen Futuristic Registration Layout */}
      <div className="grid min-h-screen pt-20 lg:grid-cols-2">
        <div className="relative hidden overflow-hidden bg-black lg:block">
          <img
            src="/images/fest/register-hero.webp"
            alt="VIBRANZA 2027 Delegate Portal"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-black/25 to-black" />
          <div className="absolute right-8 bottom-10 left-10">
            <p className="font-tech text-xs tracking-[0.26em] text-[#b75ff6] uppercase">
              {FEST_CONFIG.locationFull}
            </p>
            <h2 className="mt-1 font-display text-3xl font-extrabold text-white uppercase">
              {FEST_CONFIG.tagline}
            </h2>
            <p className="mt-2 max-w-md text-sm text-white/70">
              Official competition registration and instant QR pass portal for{" "}
              {FEST_CONFIG.collegeName}.
            </p>
          </div>
        </div>

        <div className="relative z-[2] flex items-center justify-center px-5 py-12 sm:px-10">
          <div className="w-full max-w-lg">
            <div className="mb-8 flex flex-col items-center text-center">
              <div className="mb-3 flex items-center gap-3">
                <img
                  src={FEST_CONFIG.logoBadge}
                  alt={FEST_CONFIG.collegeShort}
                  className="h-10 w-10 rounded-lg object-contain"
                />
                <span className="font-display text-lg font-extrabold tracking-widest text-white">
                  VIBRANZA <span className="text-[#b75ff6]">2027</span>
                </span>
              </div>
              <h1 className="font-display text-2xl font-bold tracking-wide text-white uppercase">
                FILL THE REGISTRATION FORM
              </h1>
              <p className="mt-1 text-sm text-[#b75ff6]">
                {isParticipantAuthenticated
                  ? "Pick your competition and mint your instant QR pass"
                  : "Verify your participant account to unlock event registrations"}
              </p>
            </div>

            {ticketResult ? (
              <div className="space-y-4">
                <DigitalTicket
                  ticket={ticketResult.ticket}
                  emailNote={
                    ticketResult.email_mode === "console"
                      ? "Console email logged (SMTP not configured)"
                      : ticketResult.email_sent
                      ? "Pass emailed to inbox"
                      : "Download PDF pass below"
                  }
                />
                <button
                  type="button"
                  onClick={() => setTicketResult(null)}
                  className="w-full rounded border border-white/20 py-2.5 font-display text-xs tracking-wider text-white uppercase hover:border-[#b75ff6]"
                >
                  Register For Another Event
                </button>
              </div>
            ) : !isParticipantAuthenticated ? (
              <div className="hud-registration-shell">
                <div className="hud-registration-card p-6 sm:p-8">
                  <div className="hud-registration-frame-accent" aria-hidden="true" />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-6 left-0 flex flex-col gap-1.5 bg-black/75 px-1 py-1.5"
                  >
                    {[0, 1, 2, 3].map((dot) => (
                      <span key={dot} className="block h-1 w-1 bg-white/80" />
                    ))}
                  </div>
                  <div className="relative z-10">
                    <ParticipantAuthPanel showHeader={false} allowTeacherLogin />
                  </div>
                </div>
              </div>
            ) : loading ? (
              <div className="flex h-60 flex-col items-center justify-center gap-3 rounded-xl border border-white/15 bg-white/[0.02]">
                <Loader2 className="h-7 w-7 animate-spin text-[#b75ff6]" />
                <span className="font-tech text-xs text-white/60 uppercase">
                  Loading Events...
                </span>
              </div>
            ) : (
              <div className="hud-registration-shell">
                <div className="hud-registration-card space-y-5 p-6 sm:p-8">
                  <div className="hud-registration-frame-accent" aria-hidden="true" />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-6 left-0 flex flex-col gap-1.5 bg-black/75 px-1 py-1.5"
                  >
                    {[0, 1, 2, 3].map((dot) => (
                      <span key={dot} className="block h-1 w-1 bg-white/80" />
                    ))}
                  </div>
                  {/* Verified Account Quick Strip + Explore Events */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-400/35 bg-emerald-500/10 px-3.5 py-2.5">
                  <span className="inline-flex items-center gap-1.5 font-tech text-xs font-semibold text-emerald-200">
                    <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                    <span>{participant?.full_name}</span>
                  </span>
                  <div className="flex items-center gap-3">
                    <Link
                      to="/events"
                      className="inline-flex items-center gap-1 font-tech text-[11px] font-bold tracking-wider text-[#fbb144] uppercase hover:underline"
                    >
                      <span>Explore Events</span>
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                    <button
                      type="button"
                      onClick={logout}
                      title="Sign out"
                      className="inline-flex items-center gap-1 font-tech text-[11px] text-white/65 hover:text-rose-300"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="rounded border border-amber-400/40 bg-amber-500/10 p-3 text-xs text-amber-200">
                    {error}
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block font-tech text-xs tracking-wider text-white/75 uppercase">
                    Select Competition *
                  </label>
                  <select
                    value={selectedEventId}
                    onChange={(e) => setSelectedEventId(e.target.value)}
                    className="w-full rounded border border-white/15 bg-black/75 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#b75ff6]"
                  >
                    {grouped.interSchool.length > 0 && (
                      <optgroup label="Day 01 – Inter-School Competitions (15 Jan 2027)">
                        {grouped.interSchool.map((ev) => (
                          <option key={ev.id} value={ev.id}>
                            {ev.title || ev.event_name} ({formatEventTeamBadge(ev)})
                          </option>
                        ))}
                      </optgroup>
                    )}
                    {grouped.interCollegiate.length > 0 && (
                      <optgroup label="Day 02 – Inter-Collegiate Competitions (16 Jan 2027)">
                        {grouped.interCollegiate.map((ev) => (
                          <option key={ev.id} value={ev.id}>
                            {ev.title || ev.event_name} ({formatEventTeamBadge(ev)})
                          </option>
                        ))}
                      </optgroup>
                    )}
                    {grouped.otherCompetitions.length > 0 && (
                      <optgroup label="Other Competitions (Sports & E-Gaming)">
                        {grouped.otherCompetitions.map((ev) => (
                          <option key={ev.id} value={ev.id}>
                            {ev.title || ev.event_name} ({formatEventTeamBadge(ev)})
                          </option>
                        ))}
                      </optgroup>
                    )}
                    {grouped.creativeCompetitions.length > 0 && (
                      <optgroup label="Creative Competitions (Arts & Media)">
                        {grouped.creativeCompetitions.map((ev) => (
                          <option key={ev.id} value={ev.id}>
                            {ev.title || ev.event_name} ({formatEventTeamBadge(ev)})
                          </option>
                        ))}
                      </optgroup>
                    )}
                  </select>
                </div>

                {selectedEvent && (
                  <div className="space-y-1.5 rounded-lg border border-white/10 bg-black/55 px-3.5 py-2.5 text-xs text-white/75">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-tech text-[11px] font-bold text-[#b75ff6] uppercase">
                        {formatEventDayLabel(selectedEvent)} • {selectedEvent.category}
                      </span>
                      <span className="inline-flex items-center gap-1 font-tech text-[11px] text-[#fbb144]">
                        <Trophy className="h-3.5 w-3.5" />
                        Prize: {selectedEvent.prize_pool}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-3 text-[11px] text-white/65">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {selectedEvent.date_display || selectedEvent.date || "15–16 Jan 2027"}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {selectedEvent.time}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {selectedEvent.venue}
                      </span>
                      <span className="inline-flex items-center gap-1 text-emerald-300">
                        <Users className="h-3 w-3" />
                        {formatEventTeamBadge(selectedEvent)} • Fee: {formatEventFee(selectedEvent)}
                      </span>
                    </div>
                  </div>
                )}

                {selectedEvent &&
                String(selectedEvent.registration_mode || "").toUpperCase() === "NONE" ? (
                  <div className="rounded-lg border border-amber-400/40 bg-amber-500/10 p-4 text-xs text-amber-200">
                    <div className="flex items-start gap-2">
                      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                      <p>
                        {selectedEvent.no_registration_message ||
                          "This competition is restricted to preliminary-round qualified students; direct registration is not open."}
                      </p>
                    </div>
                  </div>
                ) : (
                  <RegistrationForm
                    event={selectedEvent}
                    onSuccess={(data) => setTicketResult(data)}
                  />
                )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
