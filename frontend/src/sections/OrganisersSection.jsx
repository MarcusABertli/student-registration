import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { FEST_COMMITTEES, PATRONS_AND_OVERALL } from "../data/organizersData";
import { getLenisInstance, prefersReducedMotion } from "../utils/animations";
import DoomsdayCommitteesSphere from "../components/DoomsdayCommitteesSphere";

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
  const tickingRef = useRef(false);

  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 768 : true
  );
  const [progress, setProgress] = useState(0);
  const [selectedCommitteeIdx, setSelectedCommitteeIdx] = useState(null);
  const [facingCommitteeIdx, setFacingCommitteeIdx] = useState(0);
  const [hoveredPatronIdx, setHoveredPatronIdx] = useState(null);

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 768);
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (reduced || !isDesktop) return undefined;

    const update = () => {
      tickingRef.current = false;
      const el = sectionRef.current;
      if (!el) return;
      const total = el.offsetHeight - window.innerHeight;
      if (total <= 0) return;
      const rect = el.getBoundingClientRect();
      const next = Math.min(1, Math.max(0, -rect.top / total));
      setProgress(next);
    };

    const onScroll = () => {
      if (!tickingRef.current) {
        tickingRef.current = true;
        requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reduced, isDesktop]);

  const activeCommitteeIdx =
    selectedCommitteeIdx !== null ? selectedCommitteeIdx : facingCommitteeIdx;
  const activeCommittee = FEST_COMMITTEES[activeCommitteeIdx] || FEST_COMMITTEES[0];

  // Smooth GSAP wipe-in for opposite-side Faculty In-Charge dossier (matches EventsShowcaseSection)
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

  const scrollToStage = (targetProgress) => {
    const el = sectionRef.current;
    if (!el) return;
    const total = Math.max(1, el.offsetHeight - window.innerHeight);
    const sectionTop = window.scrollY + el.getBoundingClientRect().top;
    const y = sectionTop + total * targetProgress;
    const lenis = getLenisInstance();
    if (lenis) {
      lenis.scrollTo(y, { duration: 1.1 });
    } else {
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  const stepCommittee = (delta) => {
    const count = FEST_COMMITTEES.length;
    const next = (activeCommitteeIdx + delta + count) % count;
    setSelectedCommitteeIdx(next);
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
        <div className="mb-10 px-[6vw] text-right">
          <span className="block font-mono text-[11px] tracking-[0.34em] text-[#00ff9c] uppercase">
            LEADERSHIP &amp; COMMITTEES
          </span>
          <h2 className="mt-1 font-['Anton',sans-serif] text-4xl leading-[0.94] tracking-[0.03em] text-[#eafff6] uppercase">
            ORGANIZERS <span className="text-[#789287]">&amp; TEAM</span>
          </h2>
          <p className="mt-2 font-mono text-[11px] tracking-[0.26em] text-[#9dffd6]/80 uppercase">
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

        {/* 3D Event Committees Sphere + Active Facing Details */}
        <div className="mt-14 border-t border-[#00ff9c]/15 pt-10">
          <div className="mb-4 px-[6vw]">
            <span className="block font-mono text-[11px] tracking-[0.34em] text-[#00ff9c] uppercase">
              EVENT COMMITTEES · FACULTY IN-CHARGES
            </span>
            <h3 className="mt-1 font-['Anton',sans-serif] text-3xl text-[#eafff6] uppercase">
              {activeCommittee?.committee}
            </h3>
          </div>

          <div className="relative h-[52vh] min-h-[340px] w-full">
            <DoomsdayCommitteesSphere
              committees={FEST_COMMITTEES}
              interactive
              selectedIdx={selectedCommitteeIdx}
              onSelectCommittee={setSelectedCommitteeIdx}
              onFacingChange={(idx) => {
                setFacingCommitteeIdx(idx);
              }}
              onDragStart={() => {
                if (selectedCommitteeIdx !== null) setSelectedCommitteeIdx(null);
              }}
            />
          </div>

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
                  COMMITTEE {String(activeCommittee.no).padStart(2, "0")} // IN-CHARGE
                </span>
                <h4 className="mt-0.5 font-['Anton',sans-serif] text-xl text-[#eafff6] uppercase">
                  {activeCommittee.committee}
                </h4>
                <p className="text-xs font-medium text-[#9dffd6]">{activeCommittee.faculty}</p>
              </div>
            </div>
          )}

          <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto px-5 pb-2">
            {FEST_COMMITTEES.map((c, idx) => (
              <button
                key={c.no}
                type="button"
                onClick={() => setSelectedCommitteeIdx(idx)}
                className={`shrink-0 rounded-[2px] border px-3 py-1.5 font-mono text-[10px] font-bold tracking-wider uppercase transition ${
                  activeCommitteeIdx === idx
                    ? "border-[#00ff9c] bg-[#00ff9c] text-[#04140f]"
                    : "border-[#00ff9c]/30 bg-[#03100a] text-[#9dffd6]"
                }`}
              >
                {String(c.no).padStart(2, "0")} · {c.committee}
              </button>
            ))}
          </div>

          <div className="mt-8 flex justify-center">
            <Link to="/team" className="doom-cta px-8 py-3 text-xs">
              Meet Full Organising Team
            </Link>
          </div>
        </div>
      </section>
    );
  }

  // Desktop:
  // 1) Lenis-sized large square overlapping cards (01..05) for Patrons & Overall Coordinator
  // 2) Patrons layer glides away on scroll -> 3D Doomsday Globe moves cleanly to the RIGHT side
  // 3) Opposite (LEFT) live Faculty In-Charge dossier pops up for whichever domain currently faces the viewer!
  const patronCount = PATRONS_AND_OVERALL.length;
  const visibleCount = Math.min(
    patronCount,
    1 + Math.floor(Math.max(0, progress - 0.03) / 0.1)
  );
  // Staged Doomsday globe awakening behind Patrons:
  // 1) Cracks branch across dark sphere first (no faces yet)
  // 2) Full crack network glows -> Faculty faces materialize across shards before entering Committees stage
  const crackProgress = reduced ? 1 : Math.min(1, Math.max(0, (progress - 0.01) / 0.25));
  const faceProgress = reduced ? 1 : Math.min(1, Math.max(0, (progress - 0.27) / 0.22));
  const exitT = Math.min(1, Math.max(0, (progress - 0.5) / 0.18));
  const globeShiftT = Math.min(1, Math.max(0, (progress - 0.5) / 0.2));
  const oppositePanelT = Math.min(1, Math.max(0, (progress - 0.58) / 0.16));
  const sphereInteractive = exitT > 0.45;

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
      style={{ height: "410vh" }}
      aria-label="Organizers, Patrons and Event Committees"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        {/* LAYER 1 (BEHIND -> RIGHT STAGE): 3D DOOMSDAY SPHERE */}
        <div
          className="absolute inset-0 will-change-transform"
          style={{
            zIndex: sphereInteractive ? 20 : 1,
            pointerEvents: sphereInteractive ? "auto" : "none",
            transform: `scale(${(0.94 + globeShiftT * 0.06).toFixed(4)})`,
          }}
        >
          <DoomsdayCommitteesSphere
            committees={FEST_COMMITTEES}
            interactive={sphereInteractive}
            selectedIdx={selectedCommitteeIdx}
            shiftProgress={globeShiftT}
            crackProgress={crackProgress}
            faceProgress={faceProgress}
            onSelectCommittee={(idx) => setSelectedCommitteeIdx(idx)}
            onFacingChange={(idx) => {
              setFacingCommitteeIdx(idx);
            }}
            onDragStart={() => {
              if (selectedCommitteeIdx !== null) {
                setSelectedCommitteeIdx(null);
              }
            }}
          />

          {/* Light atmosphere veil while Patrons cards cascade in front so cracks remain visible */}
          <div
            className="pointer-events-none absolute inset-0 bg-[#010504] transition-opacity duration-300"
            style={{ opacity: (0.18 * (1 - exitT)).toFixed(3) }}
            aria-hidden="true"
          />

          {/* OPPOSITE SIDE (LEFT) LIVE FACING COMMITTEE & FACULTY IN-CHARGE DOSSIER (EventsShowcaseSection style) */}
          <div
            className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between px-[6vw] pt-24 pb-6"
            style={{
              opacity: oppositePanelT,
              pointerEvents: "none",
            }}
          >
            {/* Top Bar */}
            <div className="pointer-events-none flex items-center justify-between gap-4">
              <div>
                <span className="block font-mono text-[11px] font-bold tracking-[0.34em] text-[#00ff9c] uppercase">
                  EVENT COMMITTEES · FACULTY IN-CHARGES
                </span>
                <p className="mt-1 font-mono text-[10px] tracking-[0.22em] text-[#9dffd6]/70 uppercase">
                  DRAG GLOBE ON RIGHT · OPPOSITE DOSSIER UPDATES WITH FACING SIDE
                </p>
              </div>

              <button
                type="button"
                onClick={() => scrollToStage(0.45)}
                className="doom-sound-btn px-3.5 py-2 text-[10px]"
                style={{ pointerEvents: sphereInteractive ? "auto" : "none" }}
              >
                ↑ View Patrons
              </button>
            </div>

            {/* Left Opposite Details Column (matching EventsShowcaseSection's event-details-side) */}
            <div
              className="my-auto flex max-w-[44%] flex-col items-start pr-4 transition-transform duration-500"
              style={{
                pointerEvents: sphereInteractive ? "auto" : "none",
                transform: `translate3d(${((1 - oppositePanelT) * -48).toFixed(1)}px, 0, 0)`,
              }}
            >
              <div className="mb-3 flex items-center gap-3">
                <span className="font-mono text-xs font-bold tracking-[0.28em] text-[#00ff9c] uppercase">
                  COMMITTEE {String(activeCommittee.no).padStart(2, "0")} // {String(activeCommitteeIdx + 1).padStart(2, "0")} OF {String(FEST_COMMITTEES.length).padStart(2, "0")}
                </span>
                <span className="rounded-[2px] border border-[#00ff9c]/45 bg-[#00ff9c]/10 px-2 py-0.5 font-mono text-[9px] font-bold tracking-[0.2em] text-[#9dffd6] uppercase">
                  FACING DOMAIN
                </span>
              </div>

              {/* Faculty In-Charge Portrait(s) */}
              <div ref={oppositeMetaRef} className="mb-4 flex items-center gap-4">
                <div className="flex shrink-0 -space-x-4">
                  {activeMembers.map((m) => (
                    <div
                      key={m.name}
                      className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-2 border-[#00ff9c] bg-[#04140f] shadow-[0_0_26px_rgba(0,255,156,0.35)]"
                    >
                      <AvatarImage
                        photo={m.photo}
                        alt={m.name}
                        initials={m.initials}
                        className="text-lg"
                      />
                    </div>
                  ))}
                </div>
                <div>
                  <span className="block font-mono text-[10px] tracking-[0.24em] text-[#9dffd6]/80 uppercase">
                    FACULTY IN-CHARGE
                  </span>
                  <p className="mt-0.5 font-['Chakra_Petch',sans-serif] text-xl font-bold tracking-wide text-[#00ff9c]">
                    {activeCommittee.faculty}
                  </p>
                  <p className="font-mono text-[11px] text-[#aebbb5]">
                    {activeCommittee.roleNote}
                  </p>
                </div>
              </div>

              <div className="overflow-hidden">
                <h3 ref={oppositeTitleRef} className="event-detail-title">
                  {activeCommittee.committee}
                </h3>
              </div>

              <div className="event-detail-line" />

              <div className="event-prize-tag">
                IN-CHARGE : {activeCommittee.faculty}
              </div>

              <div className="mt-1 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => stepCommittee(-1)}
                  className="doom-sound-btn px-4 py-2.5 text-xs"
                >
                  ◄ Prev
                </button>
                <button
                  type="button"
                  onClick={() => stepCommittee(1)}
                  className="doom-sound-btn px-4 py-2.5 text-xs"
                >
                  Next ►
                </button>
                <Link to="/team" className="doom-cta px-6 py-2.5 text-xs">
                  Meet Full Organising Team
                </Link>
              </div>
            </div>

            {/* Bottom Committee Quick-Select Strip 
            <div
              className="no-scrollbar mx-auto flex w-full max-w-[1320px] items-center gap-2 overflow-x-auto pb-1"
              style={{ pointerEvents: sphereInteractive ? "auto" : "none" }}
            >
              {FEST_COMMITTEES.map((c, idx) => {
                const isSelected = activeCommitteeIdx === idx;
                return (
                  <button
                    key={c.no}
                    type="button"
                    onClick={() => setSelectedCommitteeIdx(idx)}
                    className={`shrink-0 cursor-pointer rounded-[2px] border px-2.5 py-1.5 font-mono text-[10px] font-bold tracking-[0.14em] uppercase transition ${
                      isSelected
                        ? "border-[#00ff9c] bg-[#00ff9c] text-[#04140f] shadow-[0_0_16px_rgba(0,255,156,0.45)]"
                        : "border-[#00ff9c]/25 bg-[#020d08]/85 text-[#9dffd6]/85 backdrop-blur-sm hover:border-[#00ff9c]/70 hover:text-white"
                    }`}
                  >
                    {String(c.no).padStart(2, "0")} · {c.committee}
                  </button>
                );
              })}
            </div>*/}
          </div>
        </div>

        {/* LAYER 2 (FOREGROUND): LENIS-SIZED MONUMENTAL OVERLAPPING CARDS FOR PATRONS */}
        <div
          className="absolute inset-0 z-10 will-change-transform"
          style={{
            transform: `translate3d(0, ${(-exitT * 108).toFixed(2)}%, 0)`,
            opacity: Math.max(0, 1 - exitT * 1.15),
            pointerEvents: exitT > 0.35 ? "none" : "auto",
          }}
        >
          {/* Top-Right Lenis-Style Stacked Title */}
          <aside className="pointer-events-none absolute top-[84px] right-[4vw] z-30 max-w-xl text-right">
            <span className="block font-mono text-[11px] font-bold tracking-[0.34em] text-[#00ff9c] uppercase">
              LEADERSHIP &amp; COMMITTEES
            </span>
            <h2 className="mt-1 font-['Anton',sans-serif] text-[clamp(2.5rem,4.8vw,4.3rem)] leading-[0.9] tracking-[0.03em] text-[#eafff6] uppercase">
              ORGANIZERS
              <span className="block text-[#718b80]">&amp; TEAM</span>
            </h2>
            <p className="mt-2 font-mono text-[11px] tracking-[0.24em] text-[#9dffd6]/85 uppercase">
              PATRONS · LEADERSHIP &amp; OVERALL COORDINATOR
            </p>
            <div className="pointer-events-auto mt-3 flex items-center justify-end gap-3">
              <span className="font-mono text-[10px] tracking-[0.22em] text-[#aebbb5] uppercase">
                {String(visibleCount).padStart(2, "0")} / {String(patronCount).padStart(2, "0")}
              </span>
              {/*<button
                type="button"
                onClick={() => scrollToStage(0.84)}
                className="doom-sound-btn px-3 py-1.5 text-[10px]"
              >
                Skip to Committees ↓
              </button>*/}
            </div>
          </aside>

          {/* Lenis Exact Square Card Scale (~440px/1440vw) & Overlapping Diagonal Cascade */}
          <div
            className="relative h-full w-full"
            style={{
              "--count": patronCount,
              "--card": "min(clamp(300px, 30.5vw, 455px), calc(100vh - 135px))",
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
                    top: "calc(90px + ((100vh - 118px - var(--card)) / (var(--count) - 1)) * var(--i))",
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
                  className="lenis-patron-card group absolute flex flex-col justify-between p-6 sm:p-7 will-change-transform"
                >
                  {/* Top Left Number & Portrait kept towards left/upper-left so overlapping cards stay readable */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex flex-col items-start gap-3">
                      <span className="font-['Anton',sans-serif] text-[clamp(3.2rem,5.4vw,5.2rem)] leading-[0.85] text-[#00ff9c]">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <div
                        className={`relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 bg-[#04140f] shadow-xl sm:h-24 sm:w-24 ${
                          isPrimary ? "border-[#00ff9c]" : "border-[#9dffd6]/75"
                        }`}
                      >
                        <AvatarImage
                          photo={person.photo}
                          alt={person.name}
                          initials={person.initials}
                          className="text-xl"
                        />
                      </div>
                    </div>

                    <span className="rounded-[2px] border border-[#00ff9c]/35 bg-[#00ff9c]/10 px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.2em] text-[#00ff9c] uppercase">
                      {person.role}
                    </span>
                  </div>

                  {/* Bottom Left Bold Editorial Typography (matching Lenis card footer) */}
                  <div>
                   <span className="block font-mono text-[11px] font-bold tracking-[0.22em] text-[#9dffd6]/85 uppercase">
                      {person.role}
                    </span>
                    <h3 className="mt-1 font-['Anton',sans-serif] text-[clamp(1.35rem,2vw,1.95rem)] leading-[1.02] tracking-[0.02em] text-[#eafff6] uppercase">
                      {person.name}
                    </h3>
                    <p className="mt-1.5 text-xs leading-snug text-[#aebbb5]">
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
