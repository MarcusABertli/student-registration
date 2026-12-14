import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { FEST_COMMITTEES, PATRONS_AND_OVERALL } from "../data/organizersData";
import { prefersReducedMotion, scrollToTarget, subscribeScroll } from "../utils/animations";
import CommitteesPolygonWheel from "../components/CommitteesPolygonWheel";

gsap.registerPlugin(useGSAP);

function AvatarImage({ photo, alt, initials, className = "text-xl" }) {
  const [failed, setFailed] = useState(false);

  if (!photo || failed) {
    return (
      <span className={`font-['Anton',sans-serif] tracking-wider text-[#eafff6] ${className}`}>
        {initials}
      </span>
    );
  }

  return (
    <img
      src={photo}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
    />
  );
}

export default function OrganisersSection() {
  const reduced = prefersReducedMotion();
  const sectionRef = useRef(null);
  const oppositeTitleRef = useRef(null);
  const oppositeMetaRef = useRef(null);

  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 768 : true
  );
  const [progress, setProgress] = useState(0);
  const [activeCommitteeIdx, setActiveCommitteeIdx] = useState(0);
  const [hoveredPatronIdx, setHoveredPatronIdx] = useState(null);

  const lastProgressRef = useRef(-1);

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 768);
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (reduced || !isDesktop) return undefined;

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const el = sectionRef.current;
      if (!el) return;
      const total = el.offsetHeight - window.innerHeight;
      if (total <= 0) return;
      const rect = el.getBoundingClientRect();
      const next = Math.min(1, Math.max(0, -rect.top / total));
      if (Math.abs(next - lastProgressRef.current) < 0.0005) return;
      lastProgressRef.current = next;
      setProgress(next);
    };

    const schedule = () => {
      if (!rafId && !document.hidden) {
        rafId = requestAnimationFrame(update);
      }
    };

    update();
    const unsubScroll = subscribeScroll(schedule);
    return () => {
      cancelAnimationFrame(rafId);
      unsubScroll();
    };
  }, [reduced, isDesktop]);

  const activeCommittee = FEST_COMMITTEES[activeCommitteeIdx] || FEST_COMMITTEES[0];

  // Smooth GSAP wipe-in for active center Committee details
  useGSAP(
    () => {
      if (reduced || !activeCommittee) return;
      const targets = [oppositeTitleRef.current, oppositeMetaRef.current].filter(Boolean);
      if (!targets.length) return;
      gsap.fromTo(
        targets,
        { yPercent: 28, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.42,
          stagger: 0.04,
          ease: "power3.out",
          overwrite: "auto",
        }
      );
    },
    { scope: sectionRef, dependencies: [activeCommitteeIdx, reduced] }
  );

  // Trigger wave refresh cleanly when switching between Patrons stage and Committees stage
  const stageMode = progress >= 0.48 ? "committees" : "patrons";
  useEffect(() => {
    window.dispatchEvent(new Event("vb27:wave-pulse"));
  }, [stageMode]);

  const scrollToStage = (targetProgress) => {
    const el = sectionRef.current;
    if (!el) return;
    const total = Math.max(1, el.offsetHeight - window.innerHeight);
    const sectionTop = window.scrollY + el.getBoundingClientRect().top;
    scrollToTarget(sectionTop + total * targetProgress, { duration: 1.05 });
  };

  const stepCommittee = (delta) => {
    const count = FEST_COMMITTEES.length;
    setActiveCommitteeIdx((prev) => (prev + delta + count) % count);
  };

  // Mobile or reduced-motion clean responsive layout
  if (reduced || !isDesktop) {
    const mobileMembers = activeCommittee?.members || [
      {
        name: activeCommittee?.faculty,
        initials: activeCommittee?.initials,
        photo: activeCommittee?.photo,
      },
    ];
    return (
      <section
        id="team"
        className="organisers-section relative z-[2] w-full scroll-mt-20 border-t border-[#00ff9c]/15 bg-black/55 py-16"
      >
        <div className="mb-8 px-[5vw] text-left">
          <span className="block font-mono text-[11px] tracking-[0.28em] text-[#00ff9c] uppercase">
            LEADERSHIP &amp; COMMITTEES
          </span>
          <h2
            data-wave-text
            className="mt-1 font-['Anton',sans-serif] text-4xl leading-[0.94] tracking-[0.03em] text-[#eafff6] uppercase"
          >
            ORGANIZERS <span className="text-[#789287]">&amp; TEAM</span>
          </h2>
          <p className="mt-2 font-mono text-[10px] tracking-[0.22em] text-[#9dffd6]/80 uppercase">
            PATRONS · LEADERSHIP &amp; OVERALL COORDINATOR
          </p>
        </div>

        <div className="mx-auto grid max-w-2xl gap-4 px-5 sm:grid-cols-2">
          {PATRONS_AND_OVERALL.map((person, idx) => (
            <div
              key={person.id}
              className="lenis-patron-card group flex flex-col justify-between p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="font-['Anton',sans-serif] text-5xl leading-none text-[#00ff9c]">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-[#00ff9c]/70 bg-[#04140f]">
                  <AvatarImage
                    photo={person.photo}
                    alt={person.name}
                    initials={person.initials}
                    className="text-lg"
                  />
                </div>
              </div>
              <div className="mt-8">
                <span className="block font-mono text-[10px] font-bold tracking-[0.22em] text-[#9dffd6] uppercase">
                  {person.role}
                </span>
                <h3 className="mt-1 font-['Anton',sans-serif] text-2xl leading-tight tracking-[0.03em] text-[#eafff6] uppercase">
                  {person.name}
                </h3>
                <p className="mt-1 text-xs text-[#aebbb5]">{person.subtitle}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Polygon Spinning Wheel for Event Committees & Faculty In-Charges */}
        <div className="mt-14 border-t border-[#00ff9c]/15 pt-10">
          <div className="mb-3 px-[6vw] text-center">
            <span className="block font-mono text-[11px] tracking-[0.34em] text-[#00ff9c] uppercase">
              EVENT COMMITTEES · FACULTY IN-CHARGES
            </span>
            <h3
              data-wave-text
              className="mt-1 font-['Anton',sans-serif] text-3xl text-[#eafff6] uppercase"
            >
              COMMITTEE ROSTER
            </h3>
          </div>

          <CommitteesPolygonWheel
            committees={FEST_COMMITTEES}
            activeIdx={activeCommitteeIdx}
            autoAdvance={!reduced}
            onActiveChange={setActiveCommitteeIdx}
          />

          {activeCommittee && (
            <div className="mx-5 mt-3 flex items-center gap-4 rounded border border-[#00ff9c]/45 bg-[#03130d]/95 p-4">
              <div className="flex shrink-0 -space-x-3">
                {mobileMembers.map((m) => (
                  <div
                    key={m.name}
                    className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border-2 border-[#00ff9c] bg-[#04140f]"
                  >
                    <AvatarImage photo={m.photo} alt={m.name} initials={m.initials} className="text-sm" />
                  </div>
                ))}
              </div>
              <div className="min-w-0">
                <span className="font-mono text-[10px] tracking-[0.22em] text-[#00ff9c] uppercase">
                  COMMITTEE {String(activeCommittee.no).padStart(2, "0")} // {String(activeCommitteeIdx + 1).padStart(2, "0")} OF {FEST_COMMITTEES.length}
                </span>
                <h4 className="mt-0.5 font-['Anton',sans-serif] text-xl text-[#eafff6] uppercase">
                  {activeCommittee.committee}
                </h4>
                <p className="text-xs font-medium text-[#9dffd6]">{activeCommittee.faculty}</p>
              </div>
            </div>
          )}

          <div className="mt-8 flex justify-center">
            <Link to="/team" className="doom-cta px-8 py-3 text-xs">
              Meet Full Organising Team
            </Link>
          </div>
        </div>
      </section>
    );
  }

  // Desktop Two-Stage Presentation:
  // 1) Patrons & Overall Coordinator diagonal card cascade BELOW a non-overlapping header band
  // 2) Patrons glide out on scroll -> Centered Polygon Spinning Wheel for 22 Event Committees
  const patronCount = PATRONS_AND_OVERALL.length;
  const visibleCount = Math.min(
    patronCount,
    1 + Math.floor(Math.max(0, progress - 0.03) / 0.09)
  );
  const exitT = Math.min(1, Math.max(0, (progress - 0.48) / 0.18));
  const stageRevealT = Math.min(1, Math.max(0, (progress - 0.5) / 0.18));
  const committeesActive = stageRevealT > 0.05;

  const activeMembers = activeCommittee?.members || [
    {
      name: activeCommittee?.faculty,
      initials: activeCommittee?.initials,
      photo: activeCommittee?.photo,
    },
  ];

  return (
    <section
      id="team"
      ref={sectionRef}
      className="organisers-section relative z-[2] w-full scroll-mt-20 border-t border-[#00ff9c]/15 bg-transparent"
      style={{ height: "380vh" }}
      aria-label="Organizers, Patrons and Event Committees"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        {/* LAYER 1 (BEHIND -> CENTERED STAGE): EVENT COMMITTEES POLYGON SPINNING WHEEL */}
        <div
          className="absolute inset-0 flex flex-col justify-between px-[5vw] pt-[80px] pb-6 transition-opacity duration-300"
          style={{
            zIndex: committeesActive ? 20 : 1,
            opacity: stageRevealT,
            pointerEvents: committeesActive ? "auto" : "none",
          }}
        >
          {/* Top Header */}
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="block font-mono text-[11px] font-bold tracking-[0.34em] text-[#00ff9c] uppercase">
                EVENT COMMITTEES · FACULTY IN-CHARGES
              </span>
              <h2
                data-wave-text
                className="mt-1 font-['Anton',sans-serif] text-[clamp(2rem,3.6vw,3.1rem)] leading-[0.95] tracking-[0.03em] text-[#eafff6] uppercase"
              >
                ORGANIZING <span className="text-[#718b80]">COMMITTEES</span>
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden font-mono text-[10px] tracking-[0.2em] text-[#9dffd6]/65 uppercase lg:inline">
                HOLD &amp; SPIN WHEEL · HOVER SIDE CARDS
              </span>
              <span className="font-mono text-xs font-bold tracking-[0.22em] text-[#00ff9c]">
                {String(activeCommitteeIdx + 1).padStart(2, "0")} / {String(FEST_COMMITTEES.length).padStart(2, "0")}
              </span>
              <button
                type="button"
                onClick={() => scrollToStage(0.42)}
                className="doom-sound-btn px-3.5 py-2 text-[10px]"
              >
                ↑ View Patrons
              </button>
            </div>
          </div>

          {/* Center Polygon Wheel: Huge Center Card + Shrinking Symmetrical Flanking Cards */}
          <div className="my-auto w-full py-1">
            <CommitteesPolygonWheel
              committees={FEST_COMMITTEES}
              activeIdx={activeCommitteeIdx}
              autoAdvance={committeesActive}
              dwellMs={2500}
              onActiveChange={setActiveCommitteeIdx}
            />
          </div>

          {/* Centered Active Committee Details Strip below the Wheel */}
          {activeCommittee && (
            <div className="mx-auto flex w-full max-w-[1120px] flex-wrap items-center justify-between gap-4 rounded-[3px] border border-[#00ff9c]/35 bg-[#020c08]/90 px-5 py-3.5 backdrop-blur-md">
              <div ref={oppositeMetaRef} className="flex min-w-0 items-center gap-4">
                <div className="flex shrink-0 -space-x-3">
                  {activeMembers.map((m) => (
                    <div
                      key={m.name}
                      className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border-2 border-[#00ff9c] bg-[#04140f] shadow-[0_0_18px_rgba(0,255,156,0.3)]"
                    >
                      <AvatarImage
                        photo={m.photo}
                        alt={m.name}
                        initials={m.initials}
                        className="text-base"
                      />
                    </div>
                  ))}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[10px] font-bold tracking-[0.24em] text-[#00ff9c] uppercase">
                      COMMITTEE {String(activeCommittee.no).padStart(2, "0")}
                    </span>
                    <span className="text-[10px] text-[#aebbb5]">•</span>
                    <span className="font-mono text-[10px] text-[#9dffd6]/80 uppercase">
                      {activeCommittee.roleNote}
                    </span>
                  </div>
                  <div className="overflow-hidden">
                    <h3
                      ref={oppositeTitleRef}
                      className="truncate font-['Anton',sans-serif] text-2xl tracking-[0.02em] text-[#eafff6] uppercase"
                    >
                      {activeCommittee.committee}
                    </h3>
                  </div>
                  <p className="truncate font-['Chakra_Petch',sans-serif] text-sm font-bold text-[#00ff9c]">
                    {activeCommittee.faculty}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => stepCommittee(-1)}
                  className="doom-sound-btn px-3.5 py-2 text-[11px]"
                >
                  ◄ Prev
                </button>
                <button
                  type="button"
                  onClick={() => stepCommittee(1)}
                  className="doom-sound-btn px-3.5 py-2 text-[11px]"
                >
                  Next ►
                </button>
                <Link to="/team" className="doom-cta px-5 py-2 text-xs">
                  Meet Full Organising Team
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* LAYER 2 (FOREGROUND): NON-OVERLAPPING HEADER + PATRONS CASCADE */}
        <div
          className="absolute inset-0 z-10 flex flex-col will-change-transform"
          style={{
            transform: `translate3d(0, ${(-exitT * 108).toFixed(2)}%, 0)`,
            opacity: Math.max(0, 1 - exitT * 1.15),
            pointerEvents: exitT > 0.35 ? "none" : "auto",
          }}
        >
          {/* Dedicated Top Header Band — sits strictly above Patron cards so text & cards never collide */}
          <aside className="flex shrink-0 flex-wrap items-end justify-between gap-4 px-[4vw] pt-[78px] pb-3">
            <div>
              <span className="block font-mono text-[11px] font-bold tracking-[0.34em] text-[#00ff9c] uppercase">
                LEADERSHIP &amp; COMMITTEES
              </span>
              <h2
                data-wave-text
                className="mt-0.5 font-['Anton',sans-serif] text-[clamp(2.3rem,4.2vw,3.75rem)] leading-[0.92] tracking-[0.03em] text-[#eafff6] uppercase"
              >
                ORGANIZERS <span className="text-[#718b80]">&amp; TEAM</span>
              </h2>
            </div>

            <div className="text-right">
              <p className="font-mono text-[11px] tracking-[0.24em] text-[#9dffd6]/85 uppercase">
                PATRONS · LEADERSHIP &amp; OVERALL COORDINATOR
              </p>
              <span className="mt-1 inline-block font-mono text-[10px] tracking-[0.22em] text-[#aebbb5] uppercase">
                {String(visibleCount).padStart(2, "0")} / {String(patronCount).padStart(2, "0")}
              </span>
            </div>
          </aside>

          {/* Cascading Patron Cards inside strictly bounded flex-1 tray below header */}
          <div
            className="relative flex-1 w-full overflow-hidden"
            style={{
              "--count": patronCount,
              "--card": "min(clamp(225px, 24vw, 355px), calc(100vh - 235px))",
            }}
          >
            {PATRONS_AND_OVERALL.map((person, idx) => {
              const isRevealed = idx < visibleCount;
              const isPrimary = person.accent === "gold";
              const isHovered = hoveredPatronIdx === idx;
              return (
                <div
                  key={person.id}
                  onMouseEnter={() => setHoveredPatronIdx(idx)}
                  onMouseLeave={() => setHoveredPatronIdx((p) => (p === idx ? null : p))}
                  style={{
                    "--i": idx,
                    zIndex: isHovered ? 40 : 10 + idx,
                    top: "calc(8px + ((100% - 20px - var(--card)) / (var(--count) - 1)) * var(--i))",
                    left: "calc(3vw + ((94vw - var(--card)) / (var(--count) - 1)) * var(--i))",
                    width: "var(--card)",
                    height: "var(--card)",
                    transform: isRevealed
                      ? isHovered
                        ? "translate3d(0, -8px, 0)"
                        : "translate3d(0, 0, 0)"
                      : "translate3d(85%, 85%, 0)",
                    opacity: isRevealed ? 1 : 0,
                    transition:
                      "opacity 900ms cubic-bezier(0.16, 1, 0.3, 1), transform 1100ms cubic-bezier(0.16, 1, 0.3, 1)",
                  }}
                  className="lenis-patron-card group absolute flex flex-col justify-between p-5 sm:p-6 will-change-transform"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-col items-start gap-2.5">
                      <span className="font-['Anton',sans-serif] text-[clamp(2.5rem,4.2vw,4rem)] leading-[0.85] text-[#00ff9c]">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <div
                        className={`relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 bg-[#04140f] shadow-xl sm:h-20 sm:w-20 ${
                          isPrimary ? "border-[#00ff9c]" : "border-[#9dffd6]/75"
                        }`}
                      >
                        <AvatarImage
                          photo={person.photo}
                          alt={person.name}
                          initials={person.initials}
                          className="text-lg"
                        />
                      </div>
                    </div>

                    <span className="rounded-[2px] border border-[#00ff9c]/35 bg-[#00ff9c]/10 px-2 py-1 font-mono text-[9px] font-bold tracking-[0.18em] text-[#00ff9c] uppercase">
                      {person.role}
                    </span>
                  </div>

                  <div>
                    <span className="block font-mono text-[10px] font-bold tracking-[0.2em] text-[#9dffd6]/85 uppercase">
                      {person.role}
                    </span>
                    <h3 className="mt-1 font-['Anton',sans-serif] text-[clamp(1.2rem,1.75vw,1.7rem)] leading-[1.02] tracking-[0.02em] text-[#eafff6] uppercase">
                      {person.name}
                    </h3>
                    <p className="mt-1 text-[11px] leading-snug text-[#aebbb5]">
                      {person.subtitle}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
