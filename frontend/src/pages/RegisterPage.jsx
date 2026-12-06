import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Calendar, Clock, Loader2, MapPin, Trophy } from "lucide-react";
import Navbar from "../components/Navbar";
import RegistrationForm from "../components/RegistrationForm";
import DigitalTicket from "../components/DigitalTicket";
import { useEventsData } from "../hooks/useEventsData";
import { formatEventDayLabel, formatEventFee, groupOfficialEvents } from "../data/eventsData";
import { FEST_CONFIG } from "../utils/festConfig";

export default function RegisterPage() {
  const [searchParams] = useSearchParams();
  const { events, loading, error } = useEventsData();
  const [selectedEventId, setSelectedEventId] = useState("");
  const [ticketResult, setTicketResult] = useState(null);

  useEffect(() => {
    const paramId = searchParams.get("event");
    if (paramId && events.some((ev) => String(ev.id) === String(paramId))) {
      setSelectedEventId(String(paramId));
      return;
    }
    if (events.length > 0 && !selectedEventId) {
      setSelectedEventId(String(events[0].id));
    }
  }, [events, selectedEventId, searchParams]);

  const grouped = useMemo(() => groupOfficialEvents(events), [events]);
  const selectedEvent = events.find((ev) => String(ev.id) === String(selectedEventId)) || null;

  return (
    <div className="relative min-h-screen bg-black text-white">
      <Navbar />

      {/* Split-Screen Registration Experience */}
      <div className="grid min-h-screen pt-20 lg:grid-cols-2">
        {/* Left Dramatic Portrait Panel */}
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
              Official competition registration and instant QR pass portal for {FEST_CONFIG.collegeName}.
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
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
                Pick your competition and mint your instant QR pass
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
            ) : loading ? (
              <div className="flex h-48 items-center justify-center gap-3">
                <Loader2 className="h-6 w-6 animate-spin text-[#b75ff6]" />
                <span className="text-sm text-white/70">Loading events...</span>
              </div>
            ) : (
              <div className="space-y-5 rounded-2xl border border-white/15 bg-[#0b0710]/90 p-6 sm:p-7">
                {error && (
                  <div className="rounded-lg border border-amber-400/35 bg-amber-500/10 p-3 text-xs text-amber-200">
                    {error}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="reg-select-event"
                    className="mb-1.5 block font-tech text-xs font-semibold text-white/80 uppercase"
                  >
                    Select Competition *
                  </label>
                  <select
                    id="reg-select-event"
                    value={selectedEventId}
                    onChange={(e) => setSelectedEventId(e.target.value)}
                    className="w-full rounded-lg border border-white/15 bg-black px-4 py-3 text-sm text-white focus:border-[#b75ff6] focus:outline-none"
                  >
                    {grouped.interSchool.length > 0 && (
                      <optgroup label="DAY 01 – SCHOOL LEVEL (INTER-SCHOOL COMPETITIONS)">
                        {grouped.interSchool.map((ev) => (
                          <option key={ev.id} value={ev.id}>
                            Day 01 • {ev.event_name} ({ev.prize_pool})
                          </option>
                        ))}
                      </optgroup>
                    )}
                    {grouped.interCollegiate.length > 0 && (
                      <optgroup label="DAY 02 – COLLEGE LEVEL (INTER-COLLEGIATE COMPETITIONS)">
                        {grouped.interCollegiate.map((ev) => (
                          <option key={ev.id} value={ev.id}>
                            Day 02 • {ev.event_name} ({ev.prize_pool})
                          </option>
                        ))}
                      </optgroup>
                    )}
                    {grouped.otherCompetitions.length > 0 && (
                      <optgroup label="BOTH DAYS – OTHER COMPETITIONS">
                        {grouped.otherCompetitions.map((ev) => (
                          <option key={ev.id} value={ev.id}>
                            Both Days • {ev.event_name} ({ev.prize_pool})
                          </option>
                        ))}
                      </optgroup>
                    )}
                    {grouped.creativeCompetitions.length > 0 && (
                      <optgroup label="BOTH DAYS – CREATIVE COMPETITIONS">
                        {grouped.creativeCompetitions.map((ev) => (
                          <option key={ev.id} value={ev.id}>
                            Both Days • {ev.event_name} ({ev.prize_pool})
                          </option>
                        ))}
                      </optgroup>
                    )}
                  </select>
                </div>

                {selectedEvent && (
                  <>
                    <div className="rounded-xl border border-white/10 bg-black/60 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-tech text-[11px] font-bold tracking-wider text-[#b75ff6] uppercase">
                          {formatEventDayLabel(selectedEvent)} • {selectedEvent.audience || selectedEvent.category}
                        </span>
                        {selectedEvent.prize_pool && (
                          <span className="inline-flex items-center gap-1 font-display text-sm font-black text-[#fbb144]">
                            <Trophy className="h-3.5 w-3.5" />
                            Prize: {selectedEvent.prize_pool}
                          </span>
                        )}
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-white/75">
                        {selectedEvent.description}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 font-tech text-[11px] text-white/70">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-[#b75ff6]" />
                          {selectedEvent.date_display || selectedEvent.date || formatEventDayLabel(selectedEvent)}
                        </span>
                        {selectedEvent.time && (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-[#fbb144]" />
                            {selectedEvent.time}
                          </span>
                        )}
                        {selectedEvent.venue && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-[#b75ff6]" />
                            {selectedEvent.venue}
                          </span>
                        )}
                        <span className="text-[#fbb144]">
                          Fee: {formatEventFee(selectedEvent)}
                        </span>
                      </div>
                      {selectedEvent.games && (
                        <p className="mt-1.5 font-tech text-[11px] text-cyan-300">
                          Games: {selectedEvent.games}
                        </p>
                      )}
                    </div>

                    <RegistrationForm
                      event={selectedEvent}
                      onSuccess={(data) => setTicketResult(data)}
                    />
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
