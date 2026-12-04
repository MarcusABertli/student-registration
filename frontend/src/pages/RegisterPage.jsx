import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import Navbar from "../components/Navbar";
import RegistrationForm from "../components/RegistrationForm";
import DigitalTicket from "../components/DigitalTicket";
import { useEventsData } from "../hooks/useEventsData";
import { FEST_CONFIG } from "../utils/festConfig";

export default function RegisterPage() {
  const { events, loading, error } = useEventsData();
  const [selectedEventId, setSelectedEventId] = useState("");
  const [ticketResult, setTicketResult] = useState(null);

  useEffect(() => {
    if (events.length > 0 && !selectedEventId) {
      setSelectedEventId(String(events[0].id));
    }
  }, [events, selectedEventId]);

  const selectedEvent = events.find((ev) => String(ev.id) === String(selectedEventId)) || null;

  return (
    <div className="relative min-h-screen bg-black text-white">
      <Navbar />

      {/* Cognizance Split-Screen Registration Experience */}
      <div className="grid min-h-screen pt-20 lg:grid-cols-2">
        {/* Left Dramatic Portrait Panel */}
        <div className="relative hidden overflow-hidden bg-black lg:block">
          <img
            src="/images/fest/register-hero.webp"
            alt="VIBRANZE 27 Delegate Portal"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-black/25 to-black" />
          <div className="absolute right-8 bottom-10 left-10">
            <p className="font-tech text-xs tracking-[0.26em] text-[#b75ff6] uppercase">
              {FEST_CONFIG.datesNumeric}
            </p>
            <h2 className="mt-1 font-display text-3xl font-extrabold text-white uppercase">
              {FEST_CONFIG.tagline}
            </h2>
            <p className="mt-2 max-w-md text-sm text-white/70">
              Official instant slot pass generator for {FEST_CONFIG.collegeName}.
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
                  VIBRANZE <span className="text-[#b75ff6]">27</span>
                </span>
              </div>
              <h1 className="font-display text-2xl font-bold tracking-wide text-white uppercase">
                FILL THE REGISTRATION FORM
              </h1>
              <p className="mt-1 text-sm text-[#b75ff6]">
                Pick your event and mint your instant QR pass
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
            ) : error ? (
              <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-5 text-sm text-rose-200">
                {error}
              </div>
            ) : (
              <div className="space-y-5 rounded-2xl border border-white/15 bg-[#0b0710]/90 p-6 sm:p-7">
                <div>
                  <label
                    htmlFor="reg-select-event"
                    className="mb-1.5 block font-tech text-xs font-semibold text-white/80 uppercase"
                  >
                    Select Event / Track *
                  </label>
                  <select
                    id="reg-select-event"
                    value={selectedEventId}
                    onChange={(e) => setSelectedEventId(e.target.value)}
                    className="w-full rounded-lg border border-white/15 bg-black px-4 py-3 text-sm text-white focus:border-[#b75ff6] focus:outline-none"
                  >
                    {events.map((ev) => (
                      <option key={ev.id} value={ev.id}>
                        Day 0{ev.day} • [{ev.category}] {ev.event_name}
                      </option>
                    ))}
                  </select>
                </div>

                {selectedEvent && (
                  <RegistrationForm
                    event={selectedEvent}
                    onSuccess={(data) => setTicketResult(data)}
                  />
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
