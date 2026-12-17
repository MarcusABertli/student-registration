import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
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
import { useEventHeroMedia } from "../hooks/useEventHeroMedia";
import RegistrationForm from "./RegistrationForm";
import ParticipantAuthPanel from "./ParticipantAuthPanel";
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
import {
  pauseSmoothScroll,
  prefersReducedMotion,
  resumeSmoothScroll,
} from "../utils/animations";

gsap.registerPlugin(useGSAP);

export default function EventModal({ event, onClose }) {
  const { isParticipantAuthenticated, registeredEventIds } = useAuth();
  const { getEventHeroImage } = useEventHeroMedia();
  const [detailedEvent, setDetailedEvent] = useState(event);
  const [registrationResult, setRegistrationResult] = useState(null);
  const [storyTab, setStoryTab] = useState("rules");
  const reduced = prefersReducedMotion();

  const overlayRef = useRef(null);
  const sheetRef = useRef(null);
  const curlRef = useRef(null);
  const rollerRef = useRef(null);
  const scrollBodyRef = useRef(null);
  const closingRef = useRef(false);

  // Pause Lenis background scroll while comic sheet is open
  useEffect(() => {
    if (!event) return undefined;
    pauseSmoothScroll();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
      resumeSmoothScroll();
    };
  }, [event]);

  useEffect(() => {
    setDetailedEvent(event);
    setRegistrationResult(null);
    setStoryTab("rules");
    closingRef.current = false;

    if (!event || event.isOfflineFallback) return undefined;
    let active = true;
    const identifier = event.slug || event.id;
    if (identifier) {
      getEventById(identifier)
        .then((fresh) => {
          if (active && fresh) setDetailedEvent(fresh);
        })
        .catch(() => {
          // Keep initial payload if single-event lookup fails
        });
    }
    return () => {
      active = false;
    };
  }, [event]);

  useEffect(() => {
    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = 0;
    }
  }, [event?.id, registrationResult]);

  // GSAP Paper Unroll + Comic Panel Stagger Entrance
  useGSAP(
    () => {
      if (!event || !sheetRef.current) return;

      if (reduced) {
        gsap.set(overlayRef.current, { opacity: 1 });
        gsap.set(sheetRef.current, { clipPath: "inset(0% 0% 0% 0%)", opacity: 1, y: 0 });
        if (curlRef.current) gsap.set(curlRef.current, { opacity: 0 });
        return;
      }

      const tl = gsap.timeline();
      tl.fromTo(
        overlayRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.24, ease: "power2.out" }
      )
        .fromTo(
          rollerRef.current,
          { scaleX: 0.72, opacity: 0, y: -12 },
          { scaleX: 1, opacity: 1, y: 0, duration: 0.3, ease: "back.out(1.4)" },
          0.04
        )
        .fromTo(
          sheetRef.current,
          { clipPath: "inset(0% 0% 100% 0%)", y: -10 },
          { clipPath: "inset(0% 0% 0% 0%)", y: 0, duration: 0.72, ease: "power3.inOut" },
          0.12
        )
        .fromTo(
          curlRef.current,
          { top: "0%", opacity: 0.96 },
          { top: "98%", opacity: 0, duration: 0.74, ease: "power3.inOut" },
          0.12
        );

      const panels = sheetRef.current.querySelectorAll(".doom-comic-reveal");
      if (panels.length) {
        tl.fromTo(
          panels,
          { opacity: 0, y: 14, scale: 0.985 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.36,
            stagger: 0.045,
            ease: "power2.out",
          },
          0.42
        );
      }
    },
    { scope: overlayRef, dependencies: [event?.id, reduced] }
  );

  const handleAnimatedClose = useCallback(() => {
    if (closingRef.current) return;
    if (reduced || !sheetRef.current || !overlayRef.current) {
      onClose?.();
      return;
    }
    closingRef.current = true;
    const tl = gsap.timeline({
      onComplete: () => {
        closingRef.current = false;
        onClose?.();
      },
    });
    if (curlRef.current) {
      tl.fromTo(
        curlRef.current,
        { top: "98%", opacity: 0 },
        { top: "0%", opacity: 0.9, duration: 0.24, ease: "power2.in" },
        0
      );
    }
    tl.to(
      sheetRef.current,
      { clipPath: "inset(0% 0% 100% 0%)", duration: 0.25, ease: "power2.in" },
      0
    ).to(
      overlayRef.current,
      { opacity: 0, duration: 0.2, ease: "power2.in" },
      0.14
    );
  }, [onClose, reduced]);

  useEffect(() => {
    if (!event) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") handleAnimatedClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [event, handleAnimatedClose]);

  if (!event) return null;

  const liveEvent = detailedEvent || event;
  const eventTitle = liveEvent.title || liveEvent.event_name;
  const isSpotOnly = Boolean(liveEvent.is_spot_registration_only);
  const isNoDirectReg =
    !isSpotOnly && String(liveEvent.registration_mode || "").toUpperCase() === "NONE";
  const canRegister =
    !isSpotOnly && !isNoDirectReg && liveEvent.is_registration_open !== false;
  const isAlreadyRegistered =
    Boolean(liveEvent.id) && registeredEventIds.includes(Number(liveEvent.id));

  const meta = getEventVisualMeta(liveEvent);
  const dayLabel = formatEventDayLabel(liveEvent);
  const audienceLabel = formatEventAudienceLabel(liveEvent);
  const teamBadge = formatEventTeamBadge(liveEvent);
  const issueNo = String(liveEvent.display_order || liveEvent.id || 1).padStart(2, "0");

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

  return (
    <div
      ref={overlayRef}
      onClick={handleAnimatedClose}
      data-lenis-prevent
      className="fixed inset-0 z-[150] flex items-start justify-center overflow-y-auto bg-[#010604]/86 p-2.5 backdrop-blur-md sm:items-center sm:p-5"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={eventTitle}
        className="relative my-2 flex w-full max-w-[1120px] flex-col"
      >
        {/* Top Metallic Doomsday Scroll Roller Bar */}
        <div ref={rollerRef} className="doom-scroll-roller" aria-hidden="true">
          <span className="doom-scroll-cap" />
          <span className="font-mono text-[9px] font-bold tracking-[0.38em] text-[#9dffd6]/80 uppercase">
            DOOMSDAY ARCHIVE // ISSUE #{issueNo} · VIBRANZA 2027
          </span>
          <span className="doom-scroll-cap" />
        </div>

        {/* Unrolling Comic Broadsheet Paper */}
        <div
          ref={sheetRef}
          className="doom-comic-sheet relative -mt-1.5 overflow-hidden"
        >
          {/* Traveling curled paper lip during unroll */}
          <div ref={curlRef} className="doom-paper-curl" aria-hidden="true" />

          {/* Scrollable Comic Page Body */}
          <div
            ref={scrollBodyRef}
            data-lenis-prevent
            className="doom-comic-scroll max-h-[85vh] overflow-y-auto p-3.5 sm:p-5 lg:p-6"
          >
            {/* COMIC MASTHEAD BANNER */}
            <header className="doom-comic-reveal doom-comic-panel mb-4 overflow-hidden bg-[#f5eedb] p-3.5 sm:p-4">
              <div className="doom-comic-halftone pointer-events-none absolute inset-0 opacity-35" />
              <div className="relative z-10 flex flex-wrap items-start justify-between gap-3">
                {/* Corner Issue Stamp Box */}
                <div className="flex items-stretch gap-3">
                  <div className="flex flex-col items-center justify-center border-2 border-[#07120d] bg-[#07120d] px-3 py-1.5 text-center text-[#00ff9c] shadow-[3px_3px_0_#00b473]">
                    
                    <span className="font-['Anton',sans-serif] text-2xl leading-none">
                      #{issueNo}
                    </span>
                    <span className="mt-0.5 font-mono text-[8px] font-bold tracking-[0.18em] text-[#eafff6] uppercase">
                      {dayLabel}
                    </span>
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="border border-[#07120d] bg-[#00ff9c] px-2 py-0.5 font-mono text-[10px] font-extrabold tracking-[0.18em] text-[#04140f] uppercase">
                        {meta.categoryLabel}
                      </span>
                      {audienceLabel && (
                        <span className="border border-[#07120d] bg-white px-2 py-0.5 font-mono text-[10px] font-bold tracking-[0.16em] text-[#07120d] uppercase">
                          {audienceLabel} Level
                        </span>
                      )}
                      {teamBadge && (
                        <span className="border border-[#07120d] bg-[#d92b14] px-2 py-0.5 font-mono text-[10px] font-bold tracking-[0.16em] text-white uppercase">
                          {teamBadge}
                        </span>
                      )}
                      {isSpotOnly && (
                        <span className="border border-[#07120d] bg-[#fac738] px-2 py-0.5 font-mono text-[10px] font-extrabold tracking-[0.16em] text-[#07120d] uppercase">
                          Spot Reg Only
                        </span>
                      )}
                    </div>

                    <h2 className="mt-1.5 font-['Anton',sans-serif] text-2xl leading-[0.96] tracking-[0.03em] text-[#07120d] uppercase sm:text-4xl">
                      {eventTitle}
                    </h2>
                    {liveEvent.subtitle && (
                      <p className="mt-1 font-tech text-xs font-bold tracking-wider text-[#1e352c] italic">
                        {liveEvent.subtitle}
                      </p>
                    )}
                  </div>
                </div>

                {/* Prize Burst + Ink Close Button */}
                <div className="ml-auto flex items-start gap-2.5">
                  <div className="-rotate-1 border-2 border-[#07120d] bg-[#07120d] px-3 py-1.5 text-right text-[#eafff6] shadow-[3px_3px_0_#00ff9c]">
                    <span className="block font-mono text-[9px] tracking-[0.22em] text-[#9dffd6] uppercase">
                      PRIZE POOL
                    </span>
                    <span className="font-['Anton',sans-serif] text-xl leading-none text-[#00ff9c] sm:text-2xl">
                      {liveEvent.prize_pool || "Official Event"}
                    </span>
                    <span className="mt-0.5 block font-mono text-[9px] tracking-wider text-[#eafff6]/80 uppercase">
                      Fee: {feeText}
                    </span>
                  </div>

                  <button
                    type="button"
                    aria-label="Close modal"
                    onClick={handleAnimatedClose}
                    className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center border-2 border-[#07120d] bg-white text-[#07120d] shadow-[3px_3px_0_#07120d] transition hover:bg-[#d92b14] hover:text-white"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </header>

            {registrationResult ? (
              <div className="doom-comic-reveal doom-comic-panel-dark p-4 sm:p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#00ff9c]/25 pb-3">
                  <span className="doom-comic-caption border-[#00ff9c]">
                 OFFICIAL PASS MINTED
                  </span>
                  <button
                    type="button"
                    onClick={() => setRegistrationResult(null)}
                    className="font-mono text-[11px] font-bold tracking-widest text-[#9dffd6] uppercase underline hover:text-[#00ff9c]"
                  >
                    Back to Comic Issue
                  </button>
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
              /* MULTI-PANEL COMIC BOOK SPREAD */
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
                {/* LEFT 7 COLUMNS: COMIC STORY PANELS */}
                <div className="space-y-4 lg:col-span-7">
                  {/* ROW 1: PANEL 01 (SPLASH ART) + PANEL 02 (NARRATION HOOK) */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                    <div className="doom-comic-reveal doom-comic-panel relative overflow-hidden bg-[#04140f] sm:col-span-5">
                      <div className="relative h-52 w-full sm:h-full sm:min-h-[220px]">
                        <img
                          src={getEventHeroImage(liveEvent) || liveEvent.poster || meta.poster}
                          alt={eventTitle}
                          className="h-full w-full object-cover object-top contrast-110"
                        />
                        <div
                          className="pointer-events-none absolute inset-0"
                          style={{
                            background:
                              "linear-gradient(180deg, rgba(0,255,156,0.12) 0%, rgba(2,10,7,0.22) 55%, rgba(2,10,7,0.88) 100%)",
                          }}
                        />
                        <span className="doom-comic-caption absolute top-2.5 left-2.5">
                          ARTWORK
                        </span>
                        <div className="absolute right-2.5 bottom-2.5 left-2.5 border border-[#00ff9c]/60 bg-[#04140f]/90 px-2.5 py-1.5 text-[10px] font-bold tracking-[0.18em] text-[#00ff9c] uppercase">
                          {meta.categoryLabel} · {dayLabel}
                        </div>
                      </div>
                    </div>

                    <div className="doom-comic-reveal doom-comic-panel flex flex-col justify-between p-3.5 sm:col-span-7">
                      <div>
                        <span className="doom-comic-caption mb-2.5">
                         THE BRIEFING
                        </span>
                        <div className="border-l-4 border-[#07120d] bg-[#fdf9ec] p-3 text-[13.5px] leading-relaxed font-medium text-[#11241c]">
                          {liveEvent.description}
                        </div>

                        {gamesList.length > 0 && (
                          <div className="mt-3 border-2 border-[#07120d] bg-[#e6f7ef] p-2.5">
                            <span className="mb-1.5 inline-flex items-center gap-1.5 font-mono text-[10px] font-extrabold tracking-wider text-[#07120d] uppercase">
                              <Gamepad2 className="h-3.5 w-3.5 text-[#008c55]" />
                              Official E-Games Titles
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {gamesList.map((game) => (
                                <span
                                  key={game}
                                  className="border border-[#07120d] bg-white px-2 py-0.5 font-mono text-[11px] font-bold text-[#07120d]"
                                >
                                  {game}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {liveEvent.prize_breakdown && (
                        <div className="mt-3 border-2 border-[#07120d] bg-[#d8fceb] px-3 py-2 text-xs font-semibold text-[#062116]">
                          <span className="font-mono font-extrabold tracking-wider uppercase">
                            Prize Splits:{" "}
                          </span>
                          {liveEvent.prize_breakdown}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* ROW 2: PANEL 03 (FIELD INTEL STRIP) */}
                  <div className="doom-comic-reveal doom-comic-panel p-3.5">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="doom-comic-caption">
                        MISSION LOGISTICS
                      </span>
                      {liveEvent.spot_registration && (
                        <span className="border border-[#07120d] bg-[#fff4c2] px-2 py-0.5 font-mono text-[10px] font-bold text-[#07120d]">
                          SPOT REG: {liveEvent.spot_registration}
                        </span>
                      )}
                    </div>

                    <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                      <div className="border-2 border-[#07120d] bg-white p-2.5 text-xs">
                        <span className="flex items-center gap-1 font-mono text-[9.5px] font-bold text-[#3f594e] uppercase">
                          <Calendar className="h-3 w-3 text-[#008c55]" />
                          Schedule Date
                        </span>
                        <span className="mt-0.5 block font-bold text-[#07120d]">
                          {dayLabel} ({liveEvent.date_display || liveEvent.date || "15–16 Jan 2027"})
                        </span>
                      </div>

                      <div className="border-2 border-[#07120d] bg-white p-2.5 text-xs">
                        <span className="flex items-center gap-1 font-mono text-[9.5px] font-bold text-[#3f594e] uppercase">
                          <Clock className="h-3 w-3 text-[#008c55]" />
                          Reporting Time
                        </span>
                        <span className="mt-0.5 block font-bold text-[#07120d]">
                          {liveEvent.time || "TBA"}
                        </span>
                      </div>

                      <div className="border-2 border-[#07120d] bg-white p-2.5 text-xs">
                        <span className="flex items-center gap-1 font-mono text-[9.5px] font-bold text-[#3f594e] uppercase">
                          <MapPin className="h-3 w-3 text-[#d92b14]" />
                          Venue
                        </span>
                        <span className="mt-0.5 block font-bold text-[#07120d]">
                          {liveEvent.venue || "TBA"}
                        </span>
                      </div>

                      <div className="border-2 border-[#07120d] bg-white p-2.5 text-xs">
                        <span className="flex items-center gap-1 font-mono text-[9.5px] font-bold text-[#3f594e] uppercase">
                          <Users className="h-3 w-3 text-[#008c55]" />
                          Team Size
                        </span>
                        <span className="mt-0.5 block font-bold text-[#07120d]">
                          {liveEvent.team_size || "TBA"}
                        </span>
                      </div>

                      <div className="border-2 border-[#07120d] bg-white p-2.5 text-xs">
                        <span className="flex items-center gap-1 font-mono text-[9.5px] font-bold text-[#3f594e] uppercase">
                          {showRupeeSymbol ? (
                            <IndianRupee className="h-3 w-3 text-[#008c55]" />
                          ) : (
                            <Ticket className="h-3 w-3 text-[#008c55]" />
                          )}
                          Entry Fee
                        </span>
                        <span className="mt-0.5 block font-bold text-[#07120d]">
                          {showRupeeSymbol && liveEvent.fee_note
                            ? `${feeText} — ${liveEvent.fee_note}`
                            : feeText}
                        </span>
                      </div>

                      <div className="border-2 border-[#07120d] bg-white p-2.5 text-xs">
                        <span className="flex items-center gap-1 font-mono text-[9.5px] font-bold text-[#3f594e] uppercase">
                          <GraduationCap className="h-3 w-3 text-[#008c55]" />
                          Eligibility
                        </span>
                        <span className="mt-0.5 block font-bold text-[#07120d]">
                          {liveEvent.eligibility || `${audienceLabel || "Open"} Participants`}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* ROW 3: PANEL 04 (FORMAT, RULES & COORDINATORS COMIC STRIP) */}
                  <div className="doom-comic-reveal doom-comic-panel p-3.5">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#07120d] pb-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setStoryTab("rules")}
                          className={`cursor-pointer border-2 border-[#07120d] px-3 py-1 font-mono text-[11px] font-extrabold tracking-wider uppercase transition ${
                            storyTab === "rules"
                              ? "bg-[#07120d] text-[#00ff9c] shadow-[2px_2px_0_#00b473]"
                              : "bg-white text-[#07120d] hover:bg-[#e8dec5]"
                          }`}
                        >
                         Format &amp; Rules
                        </button>
                        <button
                          type="button"
                          onClick={() => setStoryTab("coordinators")}
                          className={`cursor-pointer border-2 border-[#07120d] px-3 py-1 font-mono text-[11px] font-extrabold tracking-wider uppercase transition ${
                            storyTab === "coordinators"
                              ? "bg-[#07120d] text-[#00ff9c] shadow-[2px_2px_0_#00b473]"
                              : "bg-white text-[#07120d] hover:bg-[#e8dec5]"
                          }`}
                        >
                        Coordinators
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={handleDownloadRuleSheet}
                        className="inline-flex cursor-pointer items-center gap-1.5 border-2 border-[#07120d] bg-[#00ff9c] px-3 py-1 font-mono text-[10px] font-extrabold tracking-[0.14em] text-[#04140f] uppercase shadow-[2px_2px_0_#07120d] transition hover:-translate-y-0.5"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Rules Sheet</span>
                      </button>
                    </div>

                    {storyTab === "rules" ? (
                      <div className="space-y-3">
                        {highlightsList.length > 0 && (
                          <div className="border-2 border-[#07120d] bg-white p-3">
                            <h4 className="mb-2 flex items-center gap-1.5 font-mono text-[11px] font-extrabold tracking-wider text-[#07120d] uppercase">
                              <Sparkles className="h-3.5 w-3.5 text-[#008c55]" />
                              Event Format &amp; Rounds
                            </h4>
                            <ul className="space-y-1.5 text-xs leading-relaxed text-[#142a21]">
                              {highlightsList.map((item, idx) => (
                                <li key={item} className="flex items-start gap-2">
                                  <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center border border-[#07120d] bg-[#00ff9c] font-mono text-[9px] font-black text-[#07120d]">
                                    {idx + 1}
                                  </span>
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {ruleSections.length > 0 ? (
                          <div className="grid gap-3 sm:grid-cols-2">
                            {ruleSections.map((section) => (
                              <div
                                key={section.heading}
                                className="border-2 border-[#07120d] bg-white p-3"
                              >
                                <h4 className="mb-2 border-b border-[#07120d]/25 pb-1 font-mono text-[11px] font-extrabold tracking-wider text-[#07120d] uppercase">
                                  {section.heading}
                                </h4>
                                <ul className="space-y-1.5 text-xs leading-relaxed text-[#162b22]">
                                  {(section.items || []).map((line) => (
                                    <li key={line} className="flex items-start gap-1.5">
                                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#008c55]" />
                                      <span>{line}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            ))}
                          </div>
                        ) : rulesList.length > 0 ? (
                          <div className="border-2 border-[#07120d] bg-white p-3">
                            <h4 className="mb-2 font-mono text-[11px] font-extrabold tracking-wider text-[#07120d] uppercase">
                              Official Rules &amp; Judging Guidelines
                            </h4>
                            <ul className="space-y-1.5 text-xs leading-relaxed text-[#162b22]">
                              {rulesList.map((rule) => (
                                <li key={rule} className="flex items-start gap-1.5">
                                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#008c55]" />
                                  <span>{rule}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ) : (
                          <div className="border-2 border-[#07120d] bg-[#fff4c2] p-3 text-xs font-semibold text-[#07120d]">
                            Additional round-specific rules will be announced at the venue by coordinators.
                          </div>
                        )}

                        {requirementsList.length > 0 && (
                          <div className="border-2 border-[#07120d] bg-[#eefaf4] p-3">
                            <h4 className="mb-1.5 flex items-center gap-1.5 font-mono text-[11px] font-extrabold tracking-wider text-[#07120d] uppercase">
                              <ClipboardList className="h-3.5 w-3.5 text-[#008c55]" />
                              Registration Requirements
                            </h4>
                            <ul className="space-y-1 text-xs text-[#162b22]">
                              {requirementsList.map((req) => (
                                <li key={req} className="flex items-start gap-2">
                                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#07120d]" />
                                  <span>{req}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="grid gap-3 sm:grid-cols-2">
                        {facultyCoordinators.length > 0 && (
                          <div className="border-2 border-[#07120d] bg-white p-3">
                            <span className="mb-2.5 flex items-center gap-1.5 font-mono text-[11px] font-extrabold tracking-wider text-[#07120d] uppercase">
                              <ShieldCheck className="h-3.5 w-3.5 text-[#008c55]" />
                              Faculty Coordinators
                            </span>
                            <ul className="space-y-2.5 text-xs text-[#142a21]">
                              {facultyCoordinators.map((c, idx) => (
                                <li key={`${c.name}-${idx}`} className="border-l-2 border-[#00b473] pl-2">
                                  <span className="block font-bold text-[#07120d]">{c.name}</span>
                                  {c.role && (
                                    <span className="block text-[11px] text-[#456055]">{c.role}</span>
                                  )}
                                  {c.phone && (
                                    <span className="mt-0.5 inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#065f3e]">
                                      <Phone className="h-3 w-3" />
                                      {c.phone}
                                    </span>
                                  )}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {studentCoordinators.length > 0 && (
                          <div className="border-2 border-[#07120d] bg-white p-3">
                            <span className="mb-2.5 flex items-center gap-1.5 font-mono text-[11px] font-extrabold tracking-wider text-[#07120d] uppercase">
                              <UserCheck className="h-3.5 w-3.5 text-[#d92b14]" />
                              Student Coordinators
                            </span>
                            <ul className="space-y-2.5 text-xs text-[#142a21]">
                              {studentCoordinators.map((c, idx) => (
                                <li key={`${c.name}-${idx}`} className="border-l-2 border-[#d92b14] pl-2">
                                  <span className="block font-bold text-[#07120d]">{c.name}</span>
                                  {c.role && (
                                    <span className="block text-[11px] text-[#456055]">{c.role}</span>
                                  )}
                                  {c.phone && (
                                    <span className="mt-0.5 inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#9a1b0c]">
                                      <Phone className="h-3 w-3" />
                                      {c.phone}
                                    </span>
                                  )}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {facultyCoordinators.length === 0 && studentCoordinators.length === 0 && (
                          <div className="border-2 border-[#07120d] bg-white p-3 text-xs text-[#162b22] sm:col-span-2">
                            Coordinator desk contacts will be updated soon. Download the Rules Sheet for campus helpdesk numbers.
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* RIGHT 5 COLUMNS: CLIMACTIC DOOMSDAY REGISTRATION TERMINAL PANEL */}
                <aside className="doom-comic-reveal doom-comic-panel-dark p-4 sm:p-5 lg:sticky lg:top-0 lg:col-span-5">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#00ff9c]/25 pb-3">
                    <span className="doom-comic-caption border-[#00ff9c]">
                      PANEL 05 // REGISTRATION
                    </span>
                    <span className="font-mono text-[10px] font-bold tracking-[0.2em] text-[#9dffd6] uppercase">
                      {isSpotOnly
                        ? "SPOT ONLY"
                        : isNoDirectReg
                        ? "SELECTED ONLY"
                        : isAlreadyRegistered
                        ? "ENLISTED ✓"
                        : canRegister
                        ? "OPEN NOW"
                        : "CLOSED"}
                    </span>
                  </div>

                  {isSpotOnly ? (
                    <div className="space-y-3 rounded-lg border border-amber-400/45 bg-amber-500/10 p-4 text-xs text-amber-100">
                      <div className="flex items-center gap-2 font-mono font-bold tracking-wider text-amber-300 uppercase">
                        <UserCheck className="h-4 w-4 shrink-0" />
                        <span>On-Spot Registration Only</span>
                      </div>
                      <p className="leading-relaxed text-amber-100/85">
                        {liveEvent.no_registration_message ||
                          "Online registration is not required for this event. Participants can register directly on the spot at the event venue desk."}
                      </p>
                      {liveEvent.spot_registration &&
                        !/^(tba|to be announced)$/i.test(liveEvent.spot_registration.trim()) && (
                          <p className="rounded border border-amber-400/30 bg-black/35 px-2.5 py-1.5 font-mono text-[11px] text-amber-200">
                            Spot Desk: {liveEvent.spot_registration}
                          </p>
                        )}
                      <button
                        type="button"
                        onClick={handleDownloadRuleSheet}
                        className="doom-sound-btn w-full justify-center py-2.5 text-[11px]"
                      >
                        Download Official Rules Sheet
                      </button>
                    </div>
                  ) : isNoDirectReg ? (
                    <div className="space-y-3 rounded-lg border border-amber-400/45 bg-amber-500/10 p-4 text-xs text-amber-100">
                      <div className="flex items-center gap-2 font-mono font-bold tracking-wider text-amber-300 uppercase">
                        <ShieldAlert className="h-4 w-4 shrink-0" />
                        <span>Preliminary Selection Only</span>
                      </div>
                      <p className="leading-relaxed text-amber-100/85">
                        {liveEvent.no_registration_message ||
                          "Direct online registration is not open for this competition. Only preliminary-round qualifiers participate."}
                      </p>
                      <button
                        type="button"
                        onClick={handleDownloadRuleSheet}
                        className="doom-sound-btn w-full justify-center py-2.5 text-[11px]"
                      >
                        Download Official Rules Sheet
                      </button>
                    </div>
                  ) : isAlreadyRegistered ? (
                    <div className="space-y-3 rounded-lg border border-[#00ff9c]/50 bg-[#00ff9c]/10 p-5 text-center">
                      <CheckCircle2 className="mx-auto h-9 w-9 text-[#00ff9c]" />
                      <h3 className="font-['Anton',sans-serif] text-xl tracking-wider text-[#eafff6] uppercase">
                        Already Registered ✓
                      </h3>
                      <p className="text-xs leading-relaxed text-[#9dffd6]/85">
                        Your verified participant pass is already active for{" "}
                        <strong>{eventTitle}</strong>. Use Ticket Verify in the header anytime to
                        download your PDF pass.
                      </p>
                    </div>
                  ) : !canRegister ? (
                    <div className="space-y-3 rounded-lg border border-amber-400/45 bg-amber-500/10 p-4 text-xs text-amber-100">
                      <div className="flex items-center gap-2 font-mono font-bold tracking-wider text-amber-300 uppercase">
                        <ShieldAlert className="h-4 w-4 shrink-0" />
                        <span>Online Registration Closed</span>
                      </div>
                      <p className="leading-relaxed text-amber-100/85">
                        {liveEvent.no_registration_message ||
                          "Online registration for this event is currently closed."}
                      </p>
                      <button
                        type="button"
                        onClick={handleDownloadRuleSheet}
                        className="doom-sound-btn w-full justify-center py-2.5 text-[11px]"
                      >
                        Download Official Rules Sheet
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {!isParticipantAuthenticated ? (
                        <div className="rounded-lg border border-[#00ff9c]/35 bg-[#03120c] p-5">
                          <ParticipantAuthPanel
                            showHeader
                            allowTeacherLogin={false}
                            event={liveEvent}
                          />
                        </div>
                      ) : (
                        <RegistrationForm
                          event={liveEvent}
                          onSuccess={(data) => setRegistrationResult(data)}
                        />
                      )}
                    </div>
                  )}
                </aside>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
