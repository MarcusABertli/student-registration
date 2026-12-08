import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  Download,
  Gamepad2,
  GraduationCap,
  IndianRupee,
  MapPin,
  Phone,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Ticket,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { getEventById } from "../api/client";
import { useAuth } from "../context/AuthContext";
import RegistrationForm from "./RegistrationForm";
import DigitalTicket from "./DigitalTicket";
import {
  buildEventRuleSheetText,
  formatEventAudienceLabel,
  formatEventDayLabel,
  formatEventFee,
  formatEventTeamBadge,
  getEventVisualMeta,
  hasAvailablePhone,
  hasEventFee,
} from "../data/eventsData";

export default function EventModal({ event, onClose }) {
  const { isParticipantAuthenticated, registeredEventIds, openHeroAuthModal } = useAuth();
  const [detailedEvent, setDetailedEvent] = useState(event);
  const [registrationResult, setRegistrationResult] = useState(null);
  const [activeTab, setActiveTab] = useState("description");
  const leftPanelRef = useRef(null);
  const scrollContentRef = useRef(null);

  useEffect(() => {
    setDetailedEvent(event);
    setRegistrationResult(null);
    setActiveTab("description");
    if (!event || event.isOfflineFallback) return undefined;
    let active = true;
    const identifier = event.slug || event.id;
    if (identifier) {
      getEventById(identifier)
        .then((fresh) => {
          if (active && fresh) setDetailedEvent(fresh);
        })
        .catch(() => {
          // Keep initial event payload if single-event lookup fails
        });
    }
    return () => {
      active = false;
    };
  }, [event]);

  useEffect(() => {
    if (scrollContentRef.current) {
      scrollContentRef.current.scrollTop = 0;
    }
  }, [activeTab, event?.id]);

  useEffect(() => {
    if (!event) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [event, onClose]);

  if (!event) return null;

  const liveEvent = detailedEvent || event;
  const eventTitle = liveEvent.title || liveEvent.event_name;
  const isNoDirectReg = String(liveEvent.registration_mode || "").toUpperCase() === "NONE";
  const canRegister = !isNoDirectReg && liveEvent.is_registration_open !== false;
  const isAlreadyRegistered =
    Boolean(liveEvent.id) && registeredEventIds.includes(Number(liveEvent.id));

  const meta = getEventVisualMeta(liveEvent);
  const dayLabel = formatEventDayLabel(liveEvent);
  const audienceLabel = formatEventAudienceLabel(liveEvent);
  const teamBadge = formatEventTeamBadge(liveEvent);

  const gamesList = (liveEvent.games || "")
    .split(",")
    .map((g) => g.trim())
    .filter(Boolean);
  const feeText = formatEventFee(liveEvent);
  const showRupeeSymbol = hasEventFee(liveEvent) && Number(liveEvent.registration_fee) > 0;
  const highlightsList =
    liveEvent.highlights_list?.length > 0
      ? liveEvent.highlights_list
      : (liveEvent.highlights || "").split("\n").filter(Boolean);
  const ruleSections = Array.isArray(liveEvent.rule_sections) ? liveEvent.rule_sections : [];
  const rulesList =
    liveEvent.rules_list?.length > 0
      ? liveEvent.rules_list
      : (liveEvent.rules || "").split("\n").filter(Boolean);
  const requirementsList =
    liveEvent.requirements_list?.length > 0
      ? liveEvent.requirements_list
      : (liveEvent.registration_requirements || "").split("\n").filter(Boolean);
  const facultyCoordinators = Array.isArray(liveEvent.faculty_coordinators)
    ? liveEvent.faculty_coordinators.filter(hasAvailablePhone)
    : [];
  const studentCoordinators = Array.isArray(liveEvent.student_coordinators)
    ? liveEvent.student_coordinators.filter(hasAvailablePhone)
    : [];

  const handleDownloadRuleSheet = () => {
    const content = buildEventRuleSheetText(liveEvent);
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const slug = (liveEvent.slug || eventTitle || "event")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");
    a.href = url;
    a.download = `vibranza-2027-${slug}-details.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleOpenRegister = () => {
    if (!canRegister) return;
    if (!isParticipantAuthenticated) {
      openHeroAuthModal({
        mode: "register",
        onAuthenticated: () => setActiveTab("register"),
      });
      return;
    }
    setActiveTab("register");
    if (leftPanelRef.current) {
      leftPanelRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-[150] flex items-start justify-center overflow-y-auto bg-[#141414]/80 p-3 backdrop-blur-[6px] sm:items-center sm:p-6"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.22 }}
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
          aria-label={eventTitle}
          className="cogni-popup-scroll relative my-3 flex w-full max-w-[1004px] flex-col overflow-y-auto max-h-[90vh] rounded-[12px] border border-white/10 bg-[#111111] shadow-[0_0_60px_rgba(183,95,246,0.22)] lg:my-4 lg:h-[min(86vh,700px)] lg:max-h-[86vh] lg:flex-row lg:items-stretch lg:overflow-hidden lg:gap-6"
        >
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="absolute top-3.5 right-4 z-30 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-white/90 transition hover:text-[#b75ff6] sm:top-4 sm:right-5"
          >
            <X className="h-6 w-6" />
          </button>

          {registrationResult ? (
            <div className="w-full overflow-y-auto p-6 sm:p-8">
              <div className="mb-4 text-center">
                <h3
                  className="font-display text-2xl font-black tracking-[3px] text-white uppercase sm:text-4xl"
                  style={{
                    textShadow:
                      "0 0 15px rgba(183,95,246,0.5), 0 0 30px rgba(183,95,246,0.3)",
                  }}
                >
                  {eventTitle}
                </h3>
                <div className="cogni-title-separator mt-3" />
              </div>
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
            </div>
          ) : (
            <div className="flex w-full flex-col lg:h-full lg:flex-row lg:items-stretch lg:gap-6">
              {/* LEFT PANEL */}
              <div
                ref={leftPanelRef}
                className="flex w-full min-h-0 flex-col p-5 pt-11 sm:p-7 sm:pb-6 lg:w-[58%] lg:p-8 lg:pb-8"
              >
                <div className="w-full text-center">
                  <div className="flex flex-wrap items-center justify-center gap-1.5">
                    <span className="inline-block rounded border border-[#b75ff6]/45 bg-[#b75ff6]/15 px-2.5 py-0.5 font-tech text-[10px] font-bold tracking-[0.2em] text-[#ebddf7] uppercase">
                      {dayLabel} • {meta.categoryLabel}
                    </span>
                    {audienceLabel && (
                      <span className="inline-block rounded border border-[#fbb144]/40 bg-[#fbb144]/15 px-2.5 py-0.5 font-tech text-[10px] font-bold tracking-[0.16em] text-[#ffe39b] uppercase">
                        {audienceLabel} Level
                      </span>
                    )}
                    {teamBadge && (
                      <span className="inline-block rounded border border-cyan-400/35 bg-cyan-500/10 px-2.5 py-0.5 font-tech text-[10px] font-bold tracking-[0.16em] text-cyan-200 uppercase">
                        {teamBadge}
                      </span>
                    )}
                  </div>
                  <h3
                    className="mt-2 font-display text-2xl font-black tracking-[3px] text-white uppercase sm:text-4xl lg:text-[2.5rem]"
                    style={{
                      textShadow:
                        "0 0 15px rgba(183,95,246,0.5), 0 0 30px rgba(183,95,246,0.3)",
                    }}
                  >
                    {eventTitle}
                  </h3>
                  {liveEvent.subtitle && (
                    <p className="mt-1.5 font-tech text-xs font-medium tracking-wider text-white/70">
                      {liveEvent.subtitle}
                    </p>
                  )}
                  <div className="cogni-title-separator mt-3" />
                </div>

                {/* Two-Side Tabs */}
                <div className="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="flex flex-col items-center gap-2.5 sm:items-start">
                    <button
                      type="button"
                      onClick={() => setActiveTab("description")}
                      className={`cursor-pointer font-tech text-sm tracking-[1px] uppercase transition sm:text-base ${
                        activeTab === "description"
                          ? "font-bold text-[#b75ff6]"
                          : "font-medium text-[#b0b0b0] hover:text-white"
                      }`}
                    >
                      Description
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("coordinators")}
                      className={`cursor-pointer font-tech text-sm tracking-[1px] uppercase transition sm:text-base ${
                        activeTab === "coordinators"
                          ? "font-bold text-[#b75ff6]"
                          : "font-medium text-[#b0b0b0] hover:text-white"
                      }`}
                    >
                      Coordinators &amp; Rules
                    </button>
                  </div>

                  {activeTab === "register" && (
                    <button
                      type="button"
                      onClick={() => setActiveTab("description")}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-[#b75ff6]/50 bg-[#b75ff6]/10 px-3 py-1 font-tech text-xs font-bold tracking-wider text-[#ebddf7] uppercase transition hover:bg-[#b75ff6]/25"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      <span>Back to Details</span>
                    </button>
                  )}
                </div>

                {/* Scrollable Body Content */}
                <div
                  ref={scrollContentRef}
                  className="cogni-popup-scroll mt-4 flex-1 space-y-5 lg:min-h-0 lg:overflow-y-auto lg:pr-2.5 lg:pb-8"
                >
                  {activeTab === "description" && (
                    <div className="space-y-4">
                      <p className="text-[15px] leading-relaxed text-[#ececec]">
                        {liveEvent.description}
                      </p>

                      {isNoDirectReg && (
                        <div className="rounded-lg border border-amber-400/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
                          <span className="inline-flex items-center gap-1.5 font-display font-bold uppercase">
                            <ShieldAlert className="h-4 w-4 text-amber-300" />
                            Participation Notice
                          </span>
                          <p className="mt-1 text-white/85">
                            {liveEvent.no_registration_message ||
                              "Direct registration is not open for this competition."}
                          </p>
                        </div>
                      )}

                      {gamesList.length > 0 && (
                        <div className="rounded-lg border border-cyan-400/35 bg-cyan-500/10 p-3.5">
                          <span className="mb-2 inline-flex items-center gap-1.5 font-tech text-[11px] font-bold tracking-wider text-cyan-300 uppercase">
                            <Gamepad2 className="h-3.5 w-3.5" />
                            Official E-Games Titles
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {gamesList.map((game) => (
                              <span
                                key={game}
                                className="rounded border border-cyan-400/45 bg-black/50 px-2.5 py-1 font-tech text-xs font-semibold text-cyan-100"
                              >
                                {game}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Key Logistics Summary Grid */}
                      <div className="grid gap-2.5 rounded-lg border border-white/10 bg-[#181818] p-4 text-xs sm:grid-cols-2">
                        <div className="flex items-start gap-2 text-white/85">
                          <Calendar className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#b75ff6]" />
                          <div>
                            <span className="block font-tech text-[10px] text-white/50 uppercase">
                              Schedule Date
                            </span>
                            <span className="font-semibold">
                              {dayLabel} ({liveEvent.date_display || liveEvent.date || "15–16 Jan 2027"})
                            </span>
                          </div>
                        </div>

                        <div className="flex items-start gap-2 text-white/85">
                          <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#b75ff6]" />
                          <div>
                            <span className="block font-tech text-[10px] text-white/50 uppercase">
                              Reporting Time
                            </span>
                            <span className="font-semibold">{liveEvent.time || "TBA"}</span>
                          </div>
                        </div>

                        <div className="flex items-start gap-2 text-white/85">
                          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#fbb144]" />
                          <div>
                            <span className="block font-tech text-[10px] text-white/50 uppercase">
                              Venue
                            </span>
                            <span className="font-semibold">{liveEvent.venue || "TBA"}</span>
                          </div>
                        </div>

                        <div className="flex items-start gap-2 text-white/85">
                          <Users className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-300" />
                          <div>
                            <span className="block font-tech text-[10px] text-white/50 uppercase">
                              Team Size
                            </span>
                            <span className="font-semibold">{liveEvent.team_size || "TBA"}</span>
                          </div>
                        </div>

                        <div className="flex items-start gap-2 text-white/85">
                          {showRupeeSymbol ? (
                            <IndianRupee className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-300" />
                          ) : (
                            <Ticket className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#b75ff6]" />
                          )}
                          <div>
                            <span className="block font-tech text-[10px] text-white/50 uppercase">
                              Registration Fee
                            </span>
                            <span className="font-semibold">
                              {showRupeeSymbol && liveEvent.fee_note
                                ? `${feeText} — ${liveEvent.fee_note}`
                                : feeText}
                            </span>
                          </div>
                        </div>

                        {liveEvent.eligibility && (
                          <div className="flex items-start gap-2 text-white/85">
                            <GraduationCap className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#fbb144]" />
                            <div>
                              <span className="block font-tech text-[10px] text-white/50 uppercase">
                                Eligibility
                              </span>
                              <span className="font-semibold">{liveEvent.eligibility}</span>
                            </div>
                          </div>
                        )}
                      </div>

                      {liveEvent.prize_breakdown && (
                        <div className="rounded-lg border border-[#fbb144]/35 bg-[#fbb144]/10 px-4 py-3 text-xs text-[#ffe39b]">
                          <span className="font-tech font-bold tracking-wider text-[#fbb144] uppercase">
                            Prize Breakdown:{" "}
                          </span>
                          {liveEvent.prize_breakdown}
                        </div>
                      )}

                      {liveEvent.spot_registration && (
                        <div className="rounded-lg border border-white/10 bg-[#181818] px-4 py-3 text-xs text-white/80">
                          <span className="font-tech font-bold tracking-wider text-[#b75ff6] uppercase">
                            Spot Registration:{" "}
                          </span>
                          {liveEvent.spot_registration}
                        </div>
                      )}

                      {highlightsList.length > 0 && (
                        <div className="space-y-2">
                          <h4 className="flex items-center gap-2 font-display text-xs font-bold tracking-widest text-[#b75ff6] uppercase">
                            <Sparkles className="h-3.5 w-3.5 text-[#fbb144]" />
                            Event Format &amp; Rounds
                          </h4>
                          <ul className="space-y-1.5 text-[13px] leading-relaxed text-[#ececec]">
                            {highlightsList.map((item) => (
                              <li key={item} className="flex items-start gap-2">
                                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#b75ff6]" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === "coordinators" && (
                    <div className="space-y-5">
                      {ruleSections.length > 0 ? (
                        ruleSections.map((section) => (
                          <div
                            key={section.heading}
                            className="space-y-2 rounded-lg border border-white/10 bg-[#181818] p-4"
                          >
                            <h4 className="font-display text-xs font-bold tracking-wider text-[#b75ff6] uppercase">
                              {section.heading}
                            </h4>
                            <ul className="space-y-1.5 text-[13px] leading-relaxed text-[#ececec]">
                              {(section.items || []).map((line) => (
                                <li key={line} className="flex items-start gap-2">
                                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#b75ff6]" />
                                  <span>{line}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))
                      ) : rulesList.length > 0 ? (
                        <div className="space-y-2 rounded-lg border border-white/10 bg-[#181818] p-4">
                          <h4 className="font-display text-xs font-bold tracking-wider text-[#b75ff6] uppercase">
                            Official Rules &amp; Judging Guidelines
                          </h4>
                          <ul className="space-y-1.5 text-[13px] leading-relaxed text-[#ececec]">
                            {rulesList.map((rule) => (
                              <li key={rule} className="flex items-start gap-2">
                                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#b75ff6]" />
                                <span>{rule}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : (
                        <div className="rounded-lg border border-amber-400/35 bg-amber-500/10 p-4 text-xs text-amber-200">
                          Additional rules will be announced at the venue by coordinators.
                        </div>
                      )}

                      {requirementsList.length > 0 && (
                        <div className="space-y-2 rounded-lg border border-white/10 bg-[#181818] p-4">
                          <h4 className="flex items-center gap-1.5 font-display text-xs font-bold tracking-wider text-[#fbb144] uppercase">
                            <ClipboardList className="h-3.5 w-3.5" />
                            Registration Requirements
                          </h4>
                          <ul className="space-y-1.5 text-xs text-[#ececec]">
                            {requirementsList.map((req) => (
                              <li key={req} className="flex items-start gap-2">
                                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#fbb144]" />
                                <span>{req}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {(facultyCoordinators.length > 0 || studentCoordinators.length > 0) && (
                        <div className="grid gap-4 sm:grid-cols-2">
                          {facultyCoordinators.length > 0 && (
                            <div className="rounded-lg border border-white/10 bg-[#181818] p-4">
                              <span className="mb-2.5 flex items-center gap-1.5 font-tech text-[11px] font-bold tracking-wider text-[#b75ff6] uppercase">
                                <ShieldCheck className="h-3.5 w-3.5" />
                                Faculty Coordinators
                              </span>
                              <ul className="space-y-2.5 text-xs text-white/85">
                                {facultyCoordinators.map((c, idx) => (
                                  <li key={`${c.name}-${idx}`} className="flex flex-col">
                                    <span className="font-semibold text-white">{c.name}</span>
                                    {c.role && (
                                      <span className="text-[11px] text-white/55">{c.role}</span>
                                    )}
                                    {c.phone && (
                                      <span className="mt-0.5 inline-flex items-center gap-1.5 font-tech text-xs text-[#ebddf7]">
                                        <Phone className="h-3 w-3 text-[#b75ff6]" />
                                        {c.phone}
                                      </span>
                                    )}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {studentCoordinators.length > 0 && (
                            <div className="rounded-lg border border-white/10 bg-[#181818] p-4">
                              <span className="mb-2.5 flex items-center gap-1.5 font-tech text-[11px] font-bold tracking-wider text-[#fbb144] uppercase">
                                <UserCheck className="h-3.5 w-3.5" />
                                Student Coordinators
                              </span>
                              <ul className="space-y-2.5 text-xs text-white/85">
                                {studentCoordinators.map((c, idx) => (
                                  <li key={`${c.name}-${idx}`} className="flex flex-col">
                                    <span className="font-semibold text-white">{c.name}</span>
                                    {c.role && (
                                      <span className="text-[11px] text-white/55">{c.role}</span>
                                    )}
                                    {c.phone && (
                                      <span className="mt-0.5 inline-flex items-center gap-1.5 font-tech text-xs text-[#ffe39b]">
                                        <Phone className="h-3 w-3 text-[#fbb144]" />
                                        {c.phone}
                                      </span>
                                    )}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === "register" && (
                    <div className="hud-registration-shell">
                      <div className="hud-registration-card p-4 sm:p-5">
                        <div className="hud-registration-frame-accent" aria-hidden="true" />
                        <div className="relative z-10">
                          <RegistrationForm
                            event={liveEvent}
                            onSuccess={(data) => setRegistrationResult(data)}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* RIGHT PANEL */}
              <div className="flex w-full min-h-0 flex-col justify-between p-5 pt-0 pb-6 sm:p-7 sm:pt-0 sm:pb-7 lg:w-[42%] lg:pt-10 lg:pr-8 lg:pb-8 lg:pl-0">
                <img
                  src={liveEvent.poster || meta.poster}
                  alt={eventTitle}
                  className="mb-4 block h-[160px] w-full rounded-[8px] border border-white/10 object-cover lg:hidden"
                />

                <div className="hidden min-h-0 flex-1 items-center overflow-hidden lg:flex">
                  <img
                    src={liveEvent.poster || meta.poster}
                    alt={eventTitle}
                    style={{
                      WebkitMaskImage:
                        "linear-gradient(to right, transparent 0%, black 22%, black 100%), linear-gradient(to top, transparent 0%, black 22%, black 100%)",
                      WebkitMaskComposite: "source-in",
                      maskImage:
                        "linear-gradient(to right, transparent 0%, black 22%, black 100%), linear-gradient(to top, transparent 0%, black 22%, black 100%)",
                      maskComposite: "intersect",
                    }}
                    className="h-full max-h-[255px] w-full object-cover object-center"
                  />
                </div>

                <div className="mt-2 shrink-0 rounded-[5px] border border-[#b75ff6] bg-[rgba(171,171,171,0.09)] px-6 py-5 sm:px-7 lg:mt-5">
                  <div className="mb-4 flex flex-col items-end text-right">
                    <p className="font-tech text-[13px] tracking-[1px] text-[#cccccc] uppercase">
                      PRIZE WORTH
                    </p>
                    <p className="mt-1 font-display text-[30px] font-black leading-none text-[#b75ff6]">
                      {liveEvent.prize_pool || "Official Event"}
                    </p>
                    <p className="mt-2 font-tech text-[11px] tracking-wider text-[#cccccc]/80 uppercase">
                      Fee: {feeText}
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    {isNoDirectReg ? (
                      <button
                        type="button"
                        disabled
                        className="flex h-11 w-full cursor-not-allowed items-center justify-center rounded-[3px] border border-amber-400/40 bg-amber-500/10 font-display text-xs leading-none font-bold tracking-[0.14em] text-amber-200 uppercase"
                      >
                        <span>NO DIRECT REGISTRATION</span>
                      </button>
                    ) : isAlreadyRegistered ? (
                      <button
                        type="button"
                        onClick={handleOpenRegister}
                        className="flex h-11 w-full items-center justify-center rounded-[3px] border border-emerald-400/60 bg-emerald-500/20 font-display text-xs leading-none font-bold tracking-[0.14em] text-emerald-200 uppercase"
                      >
                        <span>ALREADY REGISTERED ✓</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleOpenRegister}
                        className="flex h-11 w-full cursor-pointer items-center justify-center rounded-[3px] border border-[#540c88] bg-[rgba(97,97,97,0.15)] font-display text-sm leading-none font-bold tracking-[0.16em] text-white uppercase transition hover:border-[#b75ff6] hover:bg-[#540c88]/35 sm:text-[15px]"
                      >
                        <span>{isParticipantAuthenticated ? "REGISTER" : "VERIFY & REGISTER"}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleDownloadRuleSheet}
                      className="flex h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-[3px] bg-[#540c88] font-display text-sm leading-none font-bold tracking-[0.16em] text-white uppercase transition hover:bg-[#6e15b0] sm:text-[15px]"
                    >
                      <Download className="h-4 w-4 shrink-0 -translate-y-px" />
                      <span>RULES SHEET</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
