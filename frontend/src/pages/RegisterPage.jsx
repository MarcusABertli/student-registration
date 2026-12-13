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

const TILE_COLS = 4;
const TILE_ROWS = 4;
const TILES = Array.from({ length: TILE_COLS * TILE_ROWS }, (_, index) => {
  const row = Math.floor(index / TILE_COLS);
  const col = index % TILE_COLS;
  return { id: index, row, col, delayMs: (row + col) * 45 };
});

function RegisterHeroFlipTiles() {
  const [hovered, setHovered] = useState(false);
  const [hoveredTile, setHoveredTile] = useState(null);

  return (
    <div
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => {
        setHovered(false);
        setHoveredTile(null);
      }}
      onClick={() => setHovered((prev) => !prev)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setHovered((prev) => !prev);
        }
      }}
      aria-label="Interactive Doctor Doom and Iron Man tiled portrait — hover to flip tiles"
      className="relative hidden overflow-hidden bg-[#020705] select-none lg:block lg:min-h-[calc(100vh-5rem)]"
    >
      {/* 4x4 Interactive 3D Perspective Tile Mosaic */}
      <div
        className="grid h-full w-full grid-cols-4 grid-rows-4"
        style={{ perspective: "1400px" }}
      >
        {TILES.map((tile) => {
          const posX = `${(tile.col / (TILE_COLS - 1)) * 100}%`;
          const posY = `${(tile.row / (TILE_ROWS - 1)) * 100}%`;
          const isTileActive = hoveredTile === tile.id;

          return (
            <div
              key={tile.id}
              onPointerEnter={() => setHoveredTile(tile.id)}
              onPointerLeave={() => setHoveredTile(null)}
              className="relative h-full w-full overflow-hidden"
              style={{ perspective: "1000px" }}
            >
              <div
                className="relative h-full w-full transition-transform duration-700"
                style={{
                  transformStyle: "preserve-3d",
                  transform: hovered ? "rotateY(180deg)" : "rotateY(0deg)",
                  transitionDelay: `${tile.delayMs}ms`,
                  transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
                }}
              >
                {/* Front Face: Doctor Doom */}
                <div
                  className={`absolute inset-0 border transition-colors duration-300 ${
                    isTileActive ? "border-[#00ff9c]/65" : "border-[#00ff9c]/15"
                  }`}
                  style={{
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    backgroundImage: "url('/images/fest/register-doom.jpg')",
                    backgroundSize: `${TILE_COLS * 100}% ${TILE_ROWS * 100}%`,
                    backgroundPosition: `${posX} ${posY}`,
                    backgroundRepeat: "no-repeat",
                  }}
                />

                {/* Back Face: Iron Man */}
                <div
                  className={`absolute inset-0 border transition-colors duration-300 ${
                    isTileActive ? "border-[#fac738]/75" : "border-[#fac738]/20"
                  }`}
                  style={{
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    transform: "rotateY(180deg)",
                    backgroundImage: "url('/images/fest/register-ironman.jpg')",
                    backgroundSize: `${TILE_COLS * 100}% ${TILE_ROWS * 100}%`,
                    backgroundPosition: `${posX} ${posY}`,
                    backgroundRepeat: "no-repeat",
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Edge Blending Gradients */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/15 via-transparent to-[#020604]" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#020805] via-transparent to-black/35" />

      {/* Foreground Captions */}
      <div className="pointer-events-none absolute right-8 bottom-10 left-10 z-10">
        <span className="mb-3 inline-flex items-center gap-2 rounded-[2px] border border-[#00ff9c]/45 bg-black/75 px-3 py-1 font-mono text-[10px] font-bold tracking-[0.24em] text-[#00ff9c] uppercase backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full bg-[#00ff9c]" />
          {hovered ? "MARK LXXXV // IRON MAN ACTIVE" : "VICTOR VON DOOM // HOVER TILES TO FLIP"}
        </span>
        <p className="font-mono text-xs font-bold tracking-[0.26em] text-[#00ff9c] uppercase">
          {FEST_CONFIG.locationFull}
        </p>
        <h2 className="mt-1 font-display text-2xl font-bold tracking-wider text-[#eafff6] uppercase sm:text-3xl">
          {FEST_CONFIG.tagline}
        </h2>
        <p className="mt-2 max-w-md text-sm text-[#c7ddd4]">
          Official competition registration and instant QR pass portal for{" "}
          {FEST_CONFIG.collegeName}.
        </p>
      </div>
    </div>
  );
}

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
    <div className="relative min-h-screen bg-transparent text-[#eafff6]">
      <Navbar />

      {/* Split-Screen Doomsday Registration Layout */}
      <div className="grid min-h-screen pt-20 lg:grid-cols-2">
        <RegisterHeroFlipTiles />

        <div className="relative z-[2] flex items-center justify-center px-5 py-12 sm:px-10">
          <div className="w-full max-w-lg">
            <div className="mb-8 flex flex-col items-center text-center">
              <div className="mb-3 flex items-center gap-3">
                <img
                  src={FEST_CONFIG.logoBadge}
                  alt={FEST_CONFIG.collegeShort}
                  className="h-10 w-10 rounded-lg object-contain"
                />
                <span className="font-display text-lg font-bold tracking-widest text-[#eafff6]">
                  VIBRANZA <span className="text-[#00ff9c]">2027</span>
                </span>
              </div>
              <h1 data-wave-text className="font-display text-2xl font-bold tracking-wide text-[#eafff6] uppercase">
                FILL THE REGISTRATION FORM
              </h1>
              <p className="mt-1.5 font-mono text-xs tracking-wider text-[#00ff9c] uppercase">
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
                  className="w-full rounded-[3px] border border-[#00ff9c]/45 bg-[#03120c] py-2.5 font-mono text-xs font-bold tracking-wider text-[#9dffd6] uppercase transition hover:border-[#00ff9c] hover:text-white"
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
                      <span key={dot} className="block h-1 w-1 bg-[#00ff9c]" />
                    ))}
                  </div>
                  <div className="relative z-10">
                    <ParticipantAuthPanel showHeader={false} allowTeacherLogin />
                  </div>
                </div>
              </div>
            ) : loading ? (
              <div className="flex h-60 flex-col items-center justify-center gap-3 rounded-[4px] border border-[#00ff9c]/25 bg-[#030f0a]/85 backdrop-blur-md">
                <Loader2 className="h-7 w-7 animate-spin text-[#00ff9c]" />
                <span className="font-mono text-xs text-[#9dffd6]/70 uppercase">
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
                      <span key={dot} className="block h-1 w-1 bg-[#00ff9c]" />
                    ))}
                  </div>
                  {/* Verified Account Quick Strip + Explore Events */}
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-[3px] border border-[#00ff9c]/35 bg-[#00ff9c]/10 px-3.5 py-2.5">
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#9dffd6]">
                      <CheckCircle2 className="h-4 w-4 text-[#00ff9c]" />
                      <span>{participant?.full_name}</span>
                    </span>
                    <div className="flex items-center gap-3">
                      <Link
                        to="/events"
                        className="inline-flex items-center gap-1 font-mono text-[11px] font-bold tracking-wider text-[#00ff9c] uppercase hover:underline"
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
                    <label className="mb-1.5 block font-mono text-xs font-bold tracking-wider text-[#9dffd6] uppercase">
                      Select Competition *
                    </label>
                    <select
                      value={selectedEventId}
                      onChange={(e) => setSelectedEventId(e.target.value)}
                      className="w-full rounded-[3px] border border-[#00ff9c]/25 bg-black/75 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00ff9c]"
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
                    <div className="space-y-1.5 rounded-[3px] border border-[#00ff9c]/25 bg-black/60 px-3.5 py-2.5 text-xs text-[#c7ddd4]">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-bold text-[#00ff9c] uppercase">
                          {formatEventDayLabel(selectedEvent)} • {selectedEvent.category}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#9dffd6]">
                          <Trophy className="h-3.5 w-3.5 text-[#00ff9c]" />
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
