import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  Calendar,
  Clock,
  Loader2,
  MapPin,
  ShieldAlert,
  Trophy,
  Users,
} from "lucide-react";
import ParticipantAuthPanel from "../components/ParticipantAuthPanel";
import RegisterCubeMosaicBackground from "../components/RegisterCubeMosaicBackground";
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
import {
  getEventAudienceMode,
  isParticipantEligibleForEvent,
} from "../utils/registrationOptions";

export default function RegisterPage() {
  const [searchParams] = useSearchParams();
  const { participant, isParticipantAuthenticated } = useAuth();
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
    if (events.length > 0) {
      const current = events.find((ev) => String(ev.id) === String(selectedEventId));
      const needsSwitch =
        !current || (participant && !isParticipantEligibleForEvent(participant, current));
      if (needsSwitch) {
        const firstEligible =
          events.find(
            (ev) =>
              !ev.is_spot_registration_only &&
              ev.is_registration_open !== false &&
              String(ev.registration_mode || "").toUpperCase() !== "NONE" &&
              isParticipantEligibleForEvent(participant, ev)
          ) ||
          events.find((ev) => isParticipantEligibleForEvent(participant, ev)) ||
          events[0];
        setSelectedEventId(String(firstEligible.id));
      }
    }
  }, [events, selectedEventId, searchParams, participant]);

  const grouped = useMemo(() => groupOfficialEvents(events), [events]);
  const selectedEvent = events.find((ev) => String(ev.id) === String(selectedEventId)) || null;
  const eventQueryParam = searchParams.get("event");
  const authEvent =
    eventQueryParam && selectedEvent
      ? selectedEvent
      : eventQueryParam === "day-02-mega-musical"
      ? { slug: "day-02-mega-musical", day: 2, audience: "COLLEGE" }
      : null;
  const isDayOne = selectedEvent && Number(selectedEvent.day) === 1;

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#020504] text-[#eafff6]">
      <RegisterCubeMosaicBackground />

      <main className="relative z-[2] mx-auto flex min-h-screen w-full max-w-[1440px] items-center justify-center px-4 pt-20 pb-10 sm:px-8 lg:justify-end lg:pr-12">
        <div className="w-full max-w-lg lg:max-w-[520px]">
          <div className="mb-3.5 flex flex-col items-center text-center lg:items-start lg:text-left">
            <div className="mb-1.5 inline-flex items-center gap-2 rounded-full border border-[#00ff9c]/30 bg-black/75 px-3 py-1 backdrop-blur-md">
              <img
                src={FEST_CONFIG.logoBadge}
                alt={FEST_CONFIG.collegeShort}
                className="h-5 w-5 rounded object-contain"
              />
              <span className="font-display text-xs font-bold tracking-widest text-[#eafff6]">
                VIBRANZA <span className="text-[#00ff9c]">2027</span>
              </span>
            </div>
            <h1 className="font-display text-xl font-bold tracking-wide text-[#eafff6] uppercase drop-shadow-[0_2px_16px_rgba(0,0,0,0.9)] sm:text-2xl">
              Event Registration
            </h1>
          </div>

          {ticketResult ? (
            <div className="hud-registration-shell">
              <div className="hud-registration-card space-y-4 p-6 backdrop-blur-md sm:p-8">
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
                  className="w-full rounded-[3px] border border-[#00ff9c]/45 bg-[#03120c] py-2.5 font-mono text-xs font-bold tracking-wider text-[#9dffd6] uppercase transition hover:border-[#00ff9c] hover:text-white"
                >
                  Register For Another Event
                </button>
              </div>
            </div>
          ) : isParticipantAuthenticated && loading ? (
            <div className="flex h-64 flex-col items-center justify-center gap-3 rounded-[4px] border border-[#00ff9c]/25 bg-[#030f0a]/85 backdrop-blur-md">
              <Loader2 className="h-7 w-7 animate-spin text-[#00ff9c]" />
              <span className="font-mono text-xs text-[#9dffd6]/70 uppercase">
                Loading Competitions...
              </span>
            </div>
          ) : (
            <div className="hud-registration-shell">
              <div
                className="hud-registration-card space-y-5 p-6 backdrop-blur-md sm:p-8"
                style={{ background: "linear-gradient(165deg, rgba(4, 16, 12, 0.88), rgba(2, 7, 5, 0.92))" }}
              >
                <div className="hud-registration-frame-accent" aria-hidden="true" />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-6 left-0 flex flex-col gap-1.5 bg-black/75 px-1 py-1.5"
                >
                  {[0, 1, 2, 3].map((dot) => (
                    <span key={dot} className="block h-1 w-1 bg-[#00ff9c]" />
                  ))}
                </div>

                <div className="relative z-10 space-y-5">
                  {!isParticipantAuthenticated ? (
                    <div className="space-y-4">
                      <ParticipantAuthPanel showHeader allowTeacherLogin={false} event={authEvent} />
                      <div className="border-t border-white/10 pt-3 text-center">
                        <Link
                          to="/login"
                          className="font-mono text-[11px] text-white/60 transition hover:text-[#00ff9c]"
                        >
                          Coordinator / Faculty sign in →
                        </Link>
                      </div>
                    </div>
                  ) : (
                    <>
                      {error && (
                        <div className="rounded border border-amber-400/40 bg-amber-500/10 p-3 text-xs text-amber-200">
                          {error}
                        </div>
                      )}

                      {/* Event Selection FIRST — drives School vs College fields & Free Day 1 pricing */}
                      <div>
                        <div className="mb-1.5 flex items-center justify-between gap-2">
                          <label
                            htmlFor="register-event-select"
                            className="block font-mono text-xs font-bold tracking-wider text-[#9dffd6] uppercase"
                          >
                            Select Competition *
                          </label>
                          <Link
                            to="/events"
                            className="inline-flex items-center gap-1 font-mono text-[11px] font-bold tracking-wider text-[#00ff9c] uppercase hover:underline"
                          >
                            <span>Browse Details</span>
                            <ArrowRight className="h-3 w-3" />
                          </Link>
                        </div>
                        <select
                          id="register-event-select"
                          value={selectedEventId}
                          onChange={(e) => setSelectedEventId(e.target.value)}
                          className="w-full rounded-[3px] border border-[#00ff9c]/35 bg-black/80 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00ff9c]"
                        >
                          {grouped.interSchool.length > 0 && (
                            <optgroup label="Day 01 – School Level (Free Entry · 15 Jan 2027)">
                              {grouped.interSchool.map((ev) => {
                                const ineligible = Boolean(
                                  participant && !isParticipantEligibleForEvent(participant, ev)
                                );
                                return (
                                  <option key={ev.id} value={ev.id} disabled={ineligible}>
                                    {ev.title || ev.event_name} ({formatEventTeamBadge(ev)} • Free
                                    {ev.is_spot_registration_only ? " • Spot Reg Only" : ""})
                                    {ineligible ? " — School Students Only" : ""}
                                  </option>
                                );
                              })}
                            </optgroup>
                          )}
                          {grouped.interCollegiate.length > 0 && (
                            <optgroup label="Day 02 – College Level (16 Jan 2027)">
                              {grouped.interCollegiate.map((ev) => {
                                const ineligible = Boolean(
                                  participant && !isParticipantEligibleForEvent(participant, ev)
                                );
                                return (
                                  <option key={ev.id} value={ev.id} disabled={ineligible}>
                                    {ev.title || ev.event_name} ({formatEventTeamBadge(ev)}
                                    {ev.is_spot_registration_only ? " • Spot Reg Only" : ""})
                                    {ineligible ? " — College Students Only" : ""}
                                  </option>
                                );
                              })}
                            </optgroup>
                          )}
                          {grouped.otherCompetitions.length > 0 && (
                            <optgroup label="Other Competitions (Sports & E-Gaming)">
                              {grouped.otherCompetitions.map((ev) => {
                                const ineligible = Boolean(
                                  participant && !isParticipantEligibleForEvent(participant, ev)
                                );
                                const reqLabel =
                                  getEventAudienceMode(ev) === "COLLEGE"
                                    ? " — College Students Only"
                                    : getEventAudienceMode(ev) === "SCHOOL"
                                    ? " — School Students Only"
                                    : "";
                                return (
                                  <option key={ev.id} value={ev.id} disabled={ineligible}>
                                    {ev.title || ev.event_name} ({formatEventTeamBadge(ev)}
                                    {ev.is_spot_registration_only ? " • Spot Reg Only" : ""})
                                    {ineligible ? reqLabel : ""}
                                  </option>
                                );
                              })}
                            </optgroup>
                          )}
                          {grouped.creativeCompetitions.length > 0 && (
                            <optgroup label="Creative Competitions (Arts & Media)">
                              {grouped.creativeCompetitions.map((ev) => {
                                const ineligible = Boolean(
                                  participant && !isParticipantEligibleForEvent(participant, ev)
                                );
                                const reqLabel =
                                  getEventAudienceMode(ev) === "COLLEGE"
                                    ? " — College Students Only"
                                    : getEventAudienceMode(ev) === "SCHOOL"
                                    ? " — School Students Only"
                                    : "";
                                return (
                                  <option key={ev.id} value={ev.id} disabled={ineligible}>
                                    {ev.title || ev.event_name} ({formatEventTeamBadge(ev)}
                                    {ev.is_spot_registration_only ? " • Spot Reg Only" : ""})
                                    {ineligible ? reqLabel : ""}
                                  </option>
                                );
                              })}
                            </optgroup>
                          )}
                          {grouped.proShows.length > 0 && (
                            <optgroup label="Day 02 – Pro Show (College Students Only · ₹200)">
                              {grouped.proShows.map((ev) => {
                                const ineligible = Boolean(
                                  participant && !isParticipantEligibleForEvent(participant, ev)
                                );
                                return (
                                  <option key={ev.id} value={ev.id} disabled={ineligible}>
                                    {ev.title || ev.event_name} ({formatEventFee(ev)})
                                    {ineligible ? " — College Students Only" : ""}
                                  </option>
                                );
                              })}
                            </optgroup>
                          )}
                        </select>
                        {participant && (
                          <p className="mt-1.5 font-mono text-[11px] text-[#9dffd6]/75">
                            Profile: {participant.category === "SCHOOL" ? "School Student" : "College Student"} ({participant.full_name}) •{" "}
                            {participant.category === "SCHOOL"
                              ? "College-only competitions are locked."
                              : "School-only competitions are locked."}
                          </p>
                        )}
                      </div>

                      {selectedEvent && (
                        <div className="space-y-1.5 rounded-[3px] border border-[#00ff9c]/25 bg-black/60 px-3.5 py-2.5 text-xs text-[#c7ddd4]">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono text-[11px] font-bold text-[#00ff9c] uppercase">
                              {formatEventDayLabel(selectedEvent)} • {selectedEvent.category}
                            </span>
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`rounded px-2 py-0.5 font-mono text-[11px] font-bold uppercase ${
                                  isDayOne
                                    ? "border border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
                                    : "border border-[#00ff9c]/30 bg-[#00ff9c]/10 text-[#9dffd6]"
                                }`}
                              >
                                Fee: {formatEventFee(selectedEvent)}
                              </span>
                              <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#9dffd6]">
                                <Trophy className="h-3.5 w-3.5 text-[#00ff9c]" />
                                Prize: {selectedEvent.prize_pool}
                              </span>
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-3 text-[11px] text-white/65">
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {selectedEvent.date_display || "15–16 Jan 2027"}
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
                              {formatEventTeamBadge(selectedEvent)}
                            </span>
                          </div>
                        </div>
                      )}

                      {selectedEvent && selectedEvent.is_spot_registration_only ? (
                        <div className="rounded-lg border border-amber-400/40 bg-amber-500/10 p-4 text-xs text-amber-200">
                          <div className="flex items-start gap-2">
                            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                            <div>
                              <p className="font-display text-xs font-bold text-amber-100 uppercase">
                                Spot Registration Only — No Online Registration Needed
                              </p>
                              <p className="mt-1">
                                {selectedEvent.no_registration_message ||
                                  "Online registration is not required for this event. Participants can register directly on the spot at the event venue desk."}
                              </p>
                            </div>
                          </div>
                        </div>
                      ) : selectedEvent &&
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
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
