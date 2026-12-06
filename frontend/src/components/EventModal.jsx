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
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import RegistrationForm from "./RegistrationForm";
import DigitalTicket from "./DigitalTicket";
import {
  buildEventRuleSheetText,
  formatEventDayLabel,
  formatEventFee,
  getEventVisualMeta,
  hasAvailablePhone,
} from "../data/eventsData";

export default function EventModal({ event, onClose }) {
  const [registrationResult, setRegistrationResult] = useState(null);
  const [activeTab, setActiveTab] = useState("description");
  const leftPanelRef = useRef(null);
  const scrollContentRef = useRef(null);

  useEffect(() => {
    setRegistrationResult(null);
    setActiveTab("description");
  }, [event?.id]);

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

  const meta = getEventVisualMeta(event);
  const dayLabel = formatEventDayLabel(event);
  const gamesList = (event.games || "")
    .split(",")
    .map((g) => g.trim())
    .filter(Boolean);
  const feeText = formatEventFee(event);
  const highlightsList =
    event.highlights_list?.length > 0
      ? event.highlights_list
      : (event.highlights || "").split("\n").filter(Boolean);
  const ruleSections = Array.isArray(event.rule_sections) ? event.rule_sections : [];
  const rulesList =
    event.rules_list?.length > 0
      ? event.rules_list
      : (event.rules || "").split("\n").filter(Boolean);
  const requirementsList =
    event.requirements_list?.length > 0
      ? event.requirements_list
      : (event.registration_requirements || "").split("\n").filter(Boolean);
  const facultyCoordinators = Array.isArray(event.faculty_coordinators)
    ? event.faculty_coordinators.filter(hasAvailablePhone)
    : [];
  const studentCoordinators = Array.isArray(event.student_coordinators)
    ? event.student_coordinators.filter(hasAvailablePhone)
    : [];

  const handleDownloadRuleSheet = () => {
    const content = buildEventRuleSheetText(event);
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const slug = (event.event_name || "event").toLowerCase().replace(/[^a-z0-9]+/g, "-");
    a.href = url;
    a.download = `vibranza-2027-${slug}-details.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleOpenRegister = () => {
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
          aria-label={event.event_name}
          className="cogni-popup-scroll relative my-3 flex w-full max-w-[1004px] flex-col overflow-y-auto max-h-[90vh] rounded-[12px] border border-white/10 bg-[#111111] shadow-[0_0_60px_rgba(183,95,246,0.22)] lg:my-4 lg:h-[min(86vh,700px)] lg:max-h-[86vh] lg:flex-row lg:items-stretch lg:overflow-hidden lg:gap-6"
        >
          {/* Close button matching Cognizance popup-close */}
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="absolute top-3.5 right-4 z-30 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-white/90 transition hover:text-[#b75ff6] sm:top-4 sm:right-5"
          >
            <X className="h-6 w-6" />
          </button>

          {registrationResult ? (
            <div className="p-6 sm:p-8">
              <div className="mb-4 text-center">
                <h3
                  className="font-display text-2xl font-black tracking-[3px] text-white uppercase sm:text-4xl"
                  style={{
                    textShadow:
                      "0 0 15px rgba(183,95,246,0.5), 0 0 30px rgba(183,95,246,0.3)",
                  }}
                >
                  {event.event_name}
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
              {/* LEFT PANEL: Glowing Title + Two-Side Tabs + Scrollable Content */}
              <div
                ref={leftPanelRef}
                className="flex w-full min-h-0 flex-col p-5 pt-11 sm:p-7 sm:pb-6 lg:w-[58%] lg:p-8 lg:pb-8"
              >
                {/* Title & Separator */}
                <div className="w-full text-center">
                  <span className="inline-block rounded border border-[#b75ff6]/45 bg-[#b75ff6]/15 px-2.5 py-0.5 font-tech text-[10px] font-bold tracking-[0.2em] text-[#ebddf7] uppercase">
                    {dayLabel} • {meta.categoryLabel}
                  </span>
                  <h3
                    className="mt-2 font-display text-2xl font-black tracking-[3px] text-white uppercase sm:text-4xl lg:text-[2.75rem]"
                    style={{
                      textShadow:
                        "0 0 15px rgba(183,95,246,0.5), 0 0 30px rgba(183,95,246,0.3)",
                    }}
                  >
                    {event.event_name}
                  </h3>
                  {event.subtitle && (
                    <p className="mt-1.5 font-tech text-xs font-medium tracking-wider text-white/70">
                      {event.subtitle}
                    </p>
                  )}
                  <div className="cogni-title-separator mt-3" />
                </div>

                {/* Cognizance-style Left/Right Tab Header */}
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
                      style={
                        activeTab === "description"
                          ? { textShadow: "0 0 8px rgba(183,95,246,0.8)" }
                          : undefined
                      }
                    >
                      DESCRIPTION
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("stages")}
                      className={`cursor-pointer font-tech text-sm tracking-[1px] uppercase transition sm:text-base ${
                        activeTab === "stages"
                          ? "font-bold text-[#b75ff6]"
                          : "font-medium text-[#b0b0b0] hover:text-white"
                      }`}
                      style={
                        activeTab === "stages"
                          ? { textShadow: "0 0 8px rgba(183,95,246,0.8)" }
                          : undefined
                      }
                    >
                      STAGES &amp; TIMELINE
                    </button>
                  </div>

                  <div className="flex flex-col items-center gap-2.5 sm:items-end sm:text-right">
                    <button
                      type="button"
                      onClick={() => setActiveTab("contact")}
                      className={`cursor-pointer font-tech text-sm tracking-[1px] uppercase transition sm:text-base ${
                        activeTab === "contact"
                          ? "font-bold text-[#b75ff6]"
                          : "font-medium text-[#b0b0b0] hover:text-white"
                      }`}
                      style={
                        activeTab === "contact"
                          ? { textShadow: "0 0 8px rgba(183,95,246,0.8)" }
                          : undefined
                      }
                    >
                      CONTACT US
                    </button>
                    {activeTab === "register" && (
                      <button
                        type="button"
                        onClick={() => setActiveTab("description")}
                        className="inline-flex cursor-pointer items-center gap-1 font-tech text-xs font-semibold tracking-wider text-[#fbb144] uppercase hover:text-white"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Back to Details
                      </button>
                    )}
                  </div>
                </div>

                <div className="cogni-title-separator my-4" />

                {/* Scrollable Body Matching Cognizance .popup-content */}
                <div
                  ref={scrollContentRef}
                  className="cogni-popup-scroll pb-4 text-[#e0e0e0] lg:flex-1 lg:min-h-0 lg:overflow-y-auto lg:pr-3 lg:pb-6"
                >
                  {activeTab === "description" && (
                    <div className="space-y-5">
                      <p className="text-[15px] leading-relaxed text-[#e0e0e0]">
                        {event.description}
                      </p>

                      {event.eligibility && (
                        <div className="rounded-lg border border-[#b75ff6]/30 bg-[#b75ff6]/10 p-3.5 text-xs">
                          <div className="flex items-center gap-1.5 font-tech text-[10px] font-bold tracking-wider text-[#ebddf7] uppercase">
                            <GraduationCap className="h-3.5 w-3.5 text-[#b75ff6]" />
                            Eligibility
                          </div>
                          <p className="mt-1 leading-relaxed text-white/90">
                            {event.eligibility}
                          </p>
                        </div>
                      )}

                      {gamesList.length > 0 && (
                        <div className="rounded-lg border border-cyan-400/25 bg-cyan-500/10 p-3.5">
                          <div className="flex items-center gap-2 font-tech text-[11px] font-bold tracking-wider text-cyan-300 uppercase">
                            <Gamepad2 className="h-4 w-4" />
                            Featured E-Games
                          </div>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {gamesList.map((game) => (
                              <span
                                key={game}
                                className="rounded border border-cyan-400/40 bg-black/60 px-2.5 py-1 font-tech text-xs font-semibold text-cyan-100"
                              >
                                {game}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {highlightsList.length > 0 && (
                        <div>
                          <h4 className="flex items-center gap-1.5 font-tech text-xs font-bold tracking-widest text-[#b75ff6] uppercase">
                            <Sparkles className="h-3.5 w-3.5" />
                            Event Highlights
                          </h4>
                          <ul className="mt-2.5 space-y-1.5">
                            {highlightsList.map((hl, idx) => (
                              <li
                                key={idx}
                                className="flex items-start gap-2 text-xs leading-relaxed text-white/85"
                              >
                                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#b75ff6]" />
                                <span>{hl}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === "stages" && (
                    <div className="space-y-5">
                      {/* Schedule / Venue / Fee Grid */}
                      <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                        <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3">
                          <div className="flex items-center gap-1.5 font-tech text-[10px] text-white/55 uppercase">
                            <Calendar className="h-3.5 w-3.5 text-[#b75ff6]" />
                            Date &amp; Level
                          </div>
                          <p className="mt-1 font-semibold text-white">
                            {event.date_display || event.date || dayLabel}
                          </p>
                          <p className="mt-0.5 text-[11px] text-white/65">
                            {event.audience || dayLabel}
                          </p>
                        </div>

                        <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3">
                          <div className="flex items-center gap-1.5 font-tech text-[10px] text-white/55 uppercase">
                            <Clock className="h-3.5 w-3.5 text-[#fbb144]" />
                            Timing
                          </div>
                          <p className="mt-1 font-semibold text-white">
                            {event.time || "TBA"}
                          </p>
                        </div>

                        <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3">
                          <div className="flex items-center gap-1.5 font-tech text-[10px] text-white/55 uppercase">
                            <MapPin className="h-3.5 w-3.5 text-[#b75ff6]" />
                            Venue
                          </div>
                          <p className="mt-1 font-semibold text-white">
                            {event.venue || "TBA"}
                          </p>
                        </div>

                        <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3">
                          <div className="flex items-center gap-1.5 font-tech text-[10px] text-white/55 uppercase">
                            <Users className="h-3.5 w-3.5 text-[#fbb144]" />
                            Team Format
                          </div>
                          <p className="mt-1 font-semibold text-white">
                            {event.team_size || "TBA"}
                          </p>
                          {event.spot_registration && (
                            <p className="mt-0.5 text-[11px] text-white/65">
                              Spot Reg: {event.spot_registration}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 font-tech text-[10px] text-white/55 uppercase">
                            <IndianRupee className="h-3.5 w-3.5 text-[#fbb144]" />
                            Registration Fee
                          </span>
                          <span className="font-semibold text-[#fbb144]">{feeText}</span>
                        </div>
                        {event.fee_note && (
                          <p className="mt-1 text-[11px] text-white/65">{event.fee_note}</p>
                        )}
                        {event.prize_breakdown && (
                          <p className="mt-1.5 border-t border-white/10 pt-1.5 text-[11px] text-[#ffe39b]">
                            Prize Details: {event.prize_breakdown}
                          </p>
                        )}
                      </div>

                      {/* Structured Rules & Timeline */}
                      {ruleSections.length > 0 ? (
                        <div className="space-y-4">
                          {ruleSections.map((sec, sIdx) => (
                            <div key={sIdx}>
                              <h4 className="flex items-center gap-2 font-tech text-xs font-bold tracking-widest text-[#fbb144] uppercase">
                                <ShieldCheck className="h-4 w-4" />
                                {sec.heading}
                              </h4>
                              <ul className="mt-2 space-y-1.5">
                                {(sec.items || []).map((rule, idx) => (
                                  <li
                                    key={idx}
                                    className="flex items-start gap-2.5 text-xs leading-relaxed text-white/80"
                                  >
                                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#b75ff6]" />
                                    <span>{rule}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      ) : (
                        rulesList.length > 0 && (
                          <div>
                            <h4 className="flex items-center gap-2 font-tech text-xs font-bold tracking-widest text-[#fbb144] uppercase">
                              <ShieldCheck className="h-4 w-4" />
                              Rules &amp; Guidelines
                            </h4>
                            <ul className="mt-2 space-y-1.5">
                              {rulesList.map((rule, idx) => (
                                <li
                                  key={idx}
                                  className="flex items-start gap-2.5 text-xs leading-relaxed text-white/80"
                                >
                                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#b75ff6]" />
                                  <span>{rule}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )
                      )}

                      {requirementsList.length > 0 && (
                        <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3.5">
                          <h4 className="flex items-center gap-2 font-tech text-xs font-bold tracking-widest text-[#ebddf7] uppercase">
                            <ClipboardList className="h-4 w-4 text-[#b75ff6]" />
                            Registration &amp; Submission Notes
                          </h4>
                          <ul className="mt-2 space-y-1.5">
                            {requirementsList.map((req, idx) => (
                              <li
                                key={idx}
                                className="flex items-start gap-2 text-xs leading-relaxed text-white/80"
                              >
                                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#fbb144]" />
                                <span>{req}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === "contact" && (
                    <div className="space-y-4">
                      {facultyCoordinators.length === 0 && studentCoordinators.length === 0 ? (
                        <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4 text-xs text-white/75">
                          Coordinator contacts for this event will be announced by the organisers.
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          {facultyCoordinators.length > 0 && (
                            <div className="rounded-lg border border-[#b75ff6]/35 bg-[#b75ff6]/10 p-4 text-xs">
                              <h4 className="flex items-center gap-1.5 font-tech text-[11px] font-bold tracking-widest text-[#b75ff6] uppercase">
                                <UserCheck className="h-4 w-4" />
                                Faculty Coordinators
                              </h4>
                              <ul className="mt-3 space-y-2.5">
                                {facultyCoordinators.map((c, idx) => (
                                  <li key={idx} className="text-white/90">
                                    <span className="block font-display text-sm font-bold text-white uppercase">
                                      {c.name}
                                    </span>
                                    {c.role && (
                                      <span className="block text-[11px] text-white/60">
                                        {c.role}
                                      </span>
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
                            <div className="rounded-lg border border-[#fbb144]/35 bg-[#fbb144]/10 p-4 text-xs">
                              <h4 className="flex items-center gap-1.5 font-tech text-[11px] font-bold tracking-widest text-[#fbb144] uppercase">
                                <Users className="h-4 w-4" />
                                Student Coordinators
                              </h4>
                              <ul className="mt-3 space-y-2.5">
                                {studentCoordinators.map((c, idx) => (
                                  <li key={idx} className="text-white/90">
                                    <span className="block font-display text-sm font-bold text-white uppercase">
                                      {c.name}
                                    </span>
                                    {c.role && (
                                      <span className="block text-[11px] text-white/60">
                                        {c.role}
                                      </span>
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
                    <div className="rounded-lg border border-[#b75ff6]/30 bg-black/50 p-4 sm:p-5">
                      <RegistrationForm
                        event={event}
                        onSuccess={(data) => setRegistrationResult(data)}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* RIGHT PANEL: Edge-Masked Poster + Cognizance Prize Card */}
              <div className="flex w-full min-h-0 flex-col justify-between p-5 pt-0 pb-6 sm:p-7 sm:pt-0 sm:pb-7 lg:w-[42%] lg:pt-10 lg:pr-8 lg:pb-8 lg:pl-0">
                {/* Mobile Poster (Clean Rounded Banner) */}
                <img
                  src={event.poster || meta.poster}
                  alt={event.event_name}
                  className="mb-4 block h-[160px] w-full rounded-[8px] border border-white/10 object-cover lg:hidden"
                />

                {/* Desktop Masked Poster (Fades into dark card background like Cognizance) */}
                <div className="hidden min-h-0 flex-1 items-center overflow-hidden lg:flex">
                  <img
                    src={event.poster || meta.poster}
                    alt={event.event_name}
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

                {/* Cognizance-style Prize Worth Box & Stacked Action Buttons */}
                <div className="mt-2 shrink-0 rounded-[5px] border border-[#b75ff6] bg-[rgba(171,171,171,0.09)] px-6 py-5 sm:px-7 lg:mt-5">
                  <div className="mb-4 flex flex-col items-end text-right">
                    <p className="font-tech text-[13px] tracking-[1px] text-[#cccccc] uppercase">
                      PRIZE WORTH
                    </p>
                    <p className="mt-1 font-display text-[32px] font-black leading-none text-[#b75ff6]">
                      {event.prize_pool || "Official Event"}
                    </p>
                    <p className="mt-2 font-tech text-[11px] tracking-wider text-[#cccccc]/80 uppercase">
                      Fee: {feeText}
                      {event.fee_note ? " • Provisional" : ""}
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={handleOpenRegister}
                      className="flex h-11 w-full cursor-pointer items-center justify-center rounded-[3px] border border-[#540c88] bg-[rgba(97,97,97,0.15)] font-display text-sm leading-none font-bold tracking-[0.16em] text-white uppercase transition hover:border-[#b75ff6] hover:bg-[#540c88]/35 sm:text-[15px]"
                    >
                      <span>REGISTER</span>
                    </button>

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
