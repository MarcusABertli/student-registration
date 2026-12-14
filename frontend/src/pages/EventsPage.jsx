import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Hexagon, Loader2, Search, Sparkles, X } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import HudEventCard from "../components/HudEventCard";
import EventModal from "../components/EventModal";
import LiveMusicalSection from "../sections/LiveMusicalSection";
import { useEventsData } from "../hooks/useEventsData";
import { useEventHeroMedia } from "../hooks/useEventHeroMedia";
import {
  FUN_ZONE_ACTIVITIES,
  PROGRAM_SECTIONS,
  groupOfficialEvents,
} from "../data/eventsData";
import { FEST_CONFIG } from "../utils/festConfig";
import { triggerWheelHaptic } from "../utils/haptics";

const TABS = [
  { key: "all", label: "All Tracks" },
  { key: "day1", label: "Day 1 · School" },
  { key: "day2", label: "Day 2 · College" },
  { key: "other_competitions", label: "Sports & E-Gaming" },
  { key: "creative_competitions", label: "Creative" },
  { key: "fun_zone", label: "Fun Zone" },
  { key: "live_musical", label: "Pro Shows" },
];

const TRACK_TO_TAB = {
  "day-1": "day1",
  "day-01": "day1",
  "inter-school": "day1",
  inter_school: "day1",
  day1: "day1",
  "day-2": "day2",
  "day-02": "day2",
  "inter-collegiate": "day2",
  inter_collegiate: "day2",
  day2: "day2",
  other: "other_competitions",
  other_competitions: "other_competitions",
  sports: "other_competitions",
  gaming: "other_competitions",
  creative: "creative_competitions",
  creative_competitions: "creative_competitions",
  arts: "creative_competitions",
  "fun-zone": "fun_zone",
  fun_zone: "fun_zone",
  "pro-shows": "live_musical",
  live_musical: "live_musical",
};

function CategoryCarouselRow({ title, subtitle, events, onSelect }) {
  const rowRef = useRef(null);
  const cardRefs = useRef([]);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const dragRef = useRef({
    active: false,
    pointerId: null,
    startX: 0,
    lastX: 0,
    lastTime: 0,
    totalMove: 0,
    velocityPx: 0,
    suppressClick: false,
  });
  const spinRafRef = useRef(0);
  const lastHapticCardIdxRef = useRef(-1);

  // Subtle 3D wheel taper & mobile haptic slot tick as cards spin through frame
  const updateWheelCardTransforms = () => {
    const el = rowRef.current;
    if (!el) return;
    const vw = el.clientWidth;
    const overflowing = el.scrollWidth > vw + 8;
    if (overflowing) {
      const approxStep = el.clientWidth < 640 ? 298 : 318;
      const slotIdx = Math.round(el.scrollLeft / approxStep);
      if (
        lastHapticCardIdxRef.current !== -1 &&
        slotIdx !== lastHapticCardIdxRef.current &&
        (dragRef.current.active || spinRafRef.current || dragRef.current.isTouch)
      ) {
        triggerWheelHaptic("tick");
      }
      lastHapticCardIdxRef.current = slotIdx;
    }
    if (!overflowing) {
      cardRefs.current.forEach((card) => {
        if (card) card.style.transform = "";
      });
      return;
    }

    const rowRect = el.getBoundingClientRect();
    const frameCenter = rowRect.left + rowRect.width * 0.5;
    const halfSpan = Math.max(1, rowRect.width * 0.5);

    cardRefs.current.forEach((card) => {
      if (!card) return;
      const r = card.getBoundingClientRect();
      const cardCenter = r.left + r.width * 0.5;
      const norm = (cardCenter - frameCenter) / halfSpan; // -1 at left edge, +1 at right edge
      const beyond = Math.max(0, Math.abs(norm) - 0.9);
      if (beyond <= 0.01) {
        card.style.transform = "";
        return;
      }
      const capped = Math.min(1.1, beyond);
      const rotY = -Math.sign(norm) * Math.min(18, capped * 18);
      const scale = Math.max(0.9, 1 - capped * 0.08);
      const z = -capped * 26;
      card.style.transform = `perspective(1100px) translateZ(${z.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
    });
  };

  useEffect(() => {
    const el = rowRef.current;
    if (!el) return undefined;

    const measure = () => {
      setIsOverflowing(el.scrollWidth > el.clientWidth + 8);
      updateWheelCardTransforms();
    };

    el.scrollLeft = 0;
    measure();

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    ro?.observe(el);
    window.addEventListener("resize", measure, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", measure);
      cancelAnimationFrame(spinRafRef.current);
    };
  }, [events]);

  if (!events?.length) return null;

  const stopCoast = () => {
    if (spinRafRef.current) {
      cancelAnimationFrame(spinRafRef.current);
      spinRafRef.current = 0;
    }
  };

  const startCoast = (initialVelocityPx) => {
    stopCoast();
    const el = rowRef.current;
    if (!el || Math.abs(initialVelocityPx) < 40) return;

    let vel = initialVelocityPx;
    let lastTime = performance.now();

    const step = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
      lastTime = now;
      const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
      if (maxScroll <= 0) return;

      const next = el.scrollLeft + vel * dt;
      if (next <= 0 || next >= maxScroll) {
        el.scrollLeft = Math.max(0, Math.min(maxScroll, next));
        updateWheelCardTransforms();
        spinRafRef.current = 0;
        return;
      }

      el.scrollLeft = next;
      vel *= Math.exp(-3.4 * dt);
      updateWheelCardTransforms();

      if (Math.abs(vel) > 35) {
        spinRafRef.current = requestAnimationFrame(step);
      } else {
        spinRafRef.current = 0;
      }
    };

    spinRafRef.current = requestAnimationFrame(step);
  };

  const scrollRow = (dir) => {
    stopCoast();
    triggerWheelHaptic("tick");
    const el = rowRef.current;
    if (!el) return;
    const step = Math.max(300, Math.min(640, el.clientWidth * 0.72));
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  const handleTouchStart = () => {
    if (isOverflowing) {
      dragRef.current.isTouch = true;
    }
  };

  const handleTouchEnd = () => {
    window.setTimeout(() => {
      if (!dragRef.current.active) {
        dragRef.current.isTouch = false;
      }
    }, 350);
  };

  const handlePointerDown = (e) => {
    if (!isOverflowing || e.pointerType === "touch") return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (e.target.closest("button, a")) return;

    stopCoast();
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      lastX: e.clientX,
      lastTime: performance.now(),
      totalMove: 0,
      velocityPx: 0,
      suppressClick: false,
    };
    setIsDragging(true);
    try {
      rowRef.current?.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events
    }
  };

  const handlePointerMove = (e) => {
    const drag = dragRef.current;
    const el = rowRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId || !el) return;

    const now = performance.now();
    const dx = e.clientX - drag.lastX;
    const dt = Math.max(0.004, (now - drag.lastTime) * 0.001);

    el.scrollLeft -= dx;
    const instVel = Math.max(-3600, Math.min(3600, -dx / dt));
    drag.velocityPx = drag.velocityPx * 0.45 + instVel * 0.55;
    drag.lastX = e.clientX;
    drag.lastTime = now;
    drag.totalMove += Math.abs(dx);
    if (drag.totalMove >= 7) {
      drag.suppressClick = true;
    }
    updateWheelCardTransforms();
  };

  const finishPointerDrag = (e, cancelled = false) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;
    drag.active = false;
    setIsDragging(false);

    try {
      if (rowRef.current?.hasPointerCapture(e.pointerId)) {
        rowRef.current.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors
    }

    if (cancelled || drag.totalMove < 7) {
      drag.suppressClick = false;
      return;
    }

    const idleMs = performance.now() - drag.lastTime;
    if (idleMs > 90) {
      drag.velocityPx *= Math.max(0, 1 - (idleMs - 90) / 140);
    }
    startCoast(drag.velocityPx);
    window.setTimeout(() => {
      dragRef.current.suppressClick = false;
    }, 60);
  };

  return (
    <section className="mx-auto mb-14 max-w-[1440px] px-4 sm:px-[5vw]">
      {/* Cognizance 2027 Section Header Row */}
      <div className="mb-6 flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#00ff9c]/60 bg-[#041810] text-[#00ff9c] shadow-[0_0_16px_rgba(0,255,156,0.2)]">
            <Hexagon className="h-4 w-4" />
          </span>
          <div>
            {subtitle && (
              <span className="block font-mono text-[10px] font-bold tracking-[0.26em] text-[#00ff9c] uppercase">
                {subtitle}
              </span>
            )}
            <h2 className="font-display text-xl font-bold leading-tight tracking-wider text-[#eafff6] uppercase sm:text-2xl">
              {title}
            </h2>
          </div>
        </div>

        <div className="hidden h-[1px] flex-1 bg-gradient-to-r from-[#00ff9c]/45 via-[#00ff9c]/15 to-transparent sm:block" />

        <div className="ml-auto flex items-center gap-2">
          {isOverflowing && (
            <span className="mr-2 hidden rounded-[2px] border border-[#00ff9c]/30 bg-[#00ff9c]/10 px-2 py-0.5 font-mono text-[10px] font-bold tracking-[0.18em] text-[#9dffd6] uppercase sm:inline">
              HOLD &amp; SPIN WHEEL
            </span>
          )}
          <span className="mr-2 hidden font-mono text-[10px] tracking-[0.22em] text-[#9dffd6]/70 uppercase md:inline">
            {events.length} {events.length === 1 ? "EVENT" : "EVENTS"}
          </span>
          <button
            type="button"
            aria-label={`Scroll ${title} left`}
            onClick={() => scrollRow(-1)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#00ff9c]/45 bg-[#03120c]/90 text-[#00ff9c] transition hover:border-[#fac738] hover:bg-[#fac738] hover:text-[#02120b]"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label={`Scroll ${title} right`}
            onClick={() => scrollRow(1)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#00ff9c]/45 bg-[#03120c]/90 text-[#00ff9c] transition hover:border-[#fac738] hover:bg-[#fac738] hover:text-[#02120b]"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Horizontal Spinning Wheel Track (activates inertial sideways drag-spin when cards extend beyond frame) */}
      <div
        ref={rowRef}
        onScroll={updateWheelCardTransforms}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(e) => finishPointerDrag(e, false)}
        onPointerCancel={(e) => finishPointerDrag(e, true)}
        onClickCapture={(e) => {
          if (dragRef.current.suppressClick) {
            e.stopPropagation();
            e.preventDefault();
          }
        }}
        className={`no-scrollbar flex gap-5 overflow-x-auto pb-4 select-none ${
          isOverflowing
            ? isDragging
              ? "cursor-grabbing"
              : "cursor-grab"
            : "snap-x snap-mandatory"
        }`}
      >
        {events.map((ev, idx) => (
          <div
            key={`${ev.day}-${ev.event_name}-${ev.id}`}
            ref={(el) => {
              cardRefs.current[idx] = el;
            }}
            className="events-spin-card-slot w-[278px] shrink-0 snap-start sm:w-[298px]"
          >
            <HudEventCard event={ev} index={idx} onSelect={onSelect} />
          </div>
        ))}
      </div>
    </section>
  );
}

export default function EventsPage() {
  const { track } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { events, loading, error } = useEventsData();
  const { photos } = useEventHeroMedia();
  const [activeEvent, setActiveEvent] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");

  const rawParam = track || searchParams.get("group") || searchParams.get("day") || "all";
  const initialTab = TRACK_TO_TAB[rawParam.toLowerCase()] || "all";
  const [selectedTab, setSelectedTab] = useState(initialTab);

  useEffect(() => {
    const param = track || searchParams.get("group") || searchParams.get("day") || "all";
    setSelectedTab(TRACK_TO_TAB[param.toLowerCase()] || "all");
    setCategoryFilter("ALL");
  }, [track, searchParams]);

  useEffect(() => {
    const targetParam = searchParams.get("event");
    if (!targetParam || !events.length) return;
    const match = events.find(
      (ev) =>
        String(ev.slug || "").toLowerCase() === targetParam.toLowerCase() ||
        String(ev.id || "") === targetParam ||
        String(ev.event_name || "").toLowerCase() === targetParam.toLowerCase()
    );
    if (match) {
      setActiveEvent(match);
    }
  }, [searchParams, events]);

  const handleTabChange = (key) => {
    setSelectedTab(key);
    setCategoryFilter("ALL");
    if (key === "all") {
      setSearchParams({});
    } else {
      setSearchParams({ group: key });
    }
  };

  const normalizedCategory = (ev) =>
    String(ev?.category || "COMPETITION")
      .toUpperCase()
      .trim();

  const applySubFilters = (list) => {
    const q = searchQuery.trim().toLowerCase();
    return list.filter((ev) => {
      if (categoryFilter !== "ALL" && normalizedCategory(ev) !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        ev.title,
        ev.event_name,
        ev.subtitle,
        ev.description,
        ev.category,
        ev.venue,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  };

  const grouped = useMemo(() => groupOfficialEvents(events), [events]);

  const availableCategories = useMemo(() => {
    const basePool =
      selectedTab === "day1"
        ? [...grouped.interSchool, ...grouped.otherCompetitions, ...grouped.creativeCompetitions]
        : selectedTab === "day2"
          ? [...grouped.interCollegiate, ...grouped.otherCompetitions, ...grouped.creativeCompetitions]
          : selectedTab === "other_competitions"
            ? grouped.otherCompetitions
            : selectedTab === "creative_competitions"
              ? grouped.creativeCompetitions
              : events;

    const set = new Set(basePool.map(normalizedCategory).filter(Boolean));
    return ["ALL", ...Array.from(set)];
  }, [events, grouped, selectedTab]);

  const activeSections = useMemo(() => {
    const sections = [
      {
        key: "inter_school",
        title: PROGRAM_SECTIONS.inter_school.heading,
        subtitle: PROGRAM_SECTIONS.inter_school.badge,
        items: applySubFilters(grouped.interSchool),
      },
      {
        key: "inter_collegiate",
        title: PROGRAM_SECTIONS.inter_collegiate.heading,
        subtitle: PROGRAM_SECTIONS.inter_collegiate.badge,
        items: applySubFilters(grouped.interCollegiate),
      },
      {
        key: "other_competitions",
        title: PROGRAM_SECTIONS.other_competitions.heading,
        subtitle: PROGRAM_SECTIONS.other_competitions.badge,
        items: applySubFilters(grouped.otherCompetitions),
      },
      {
        key: "creative_competitions",
        title: PROGRAM_SECTIONS.creative_competitions.heading,
        subtitle: PROGRAM_SECTIONS.creative_competitions.badge,
        items: applySubFilters(grouped.creativeCompetitions),
      },
    ];

    if (selectedTab === "day1") {
      return [
        sections[0],
        {
          key: "day1_common",
          title: "COMMON ARENA · BOTH DAYS",
          subtitle: "OPEN TO ALL PARTICIPANTS • 15–16 JAN 2027",
          items: applySubFilters([...grouped.otherCompetitions, ...grouped.creativeCompetitions]),
        },
      ].filter((s) => s.items.length > 0);
    }
    if (selectedTab === "day2") {
      return [
        sections[1],
        {
          key: "day2_common",
          title: "COMMON ARENA · BOTH DAYS",
          subtitle: "OPEN TO ALL PARTICIPANTS • 15–16 JAN 2027",
          items: applySubFilters([...grouped.otherCompetitions, ...grouped.creativeCompetitions]),
        },
      ].filter((s) => s.items.length > 0);
    }
    if (selectedTab === "other_competitions") return [sections[2]].filter((s) => s.items.length > 0);
    if (selectedTab === "creative_competitions") return [sections[3]].filter((s) => s.items.length > 0);
    return sections.filter((s) => s.items.length > 0);
  }, [grouped, selectedTab, searchQuery, categoryFilter]);

  const showCompetitionFilters =
    selectedTab !== "fun_zone" && selectedTab !== "live_musical";

  return (
    <div className="relative min-h-screen bg-transparent text-[#eafff6]">
      <Navbar />

      <main className="relative z-[2] pt-28 pb-16">
        <div className="mb-8 px-4 text-center">
          <p className="font-mono text-xs font-bold tracking-[0.28em] text-[#00ff9c] uppercase">
            {FEST_CONFIG.collegeShort} • {FEST_CONFIG.tagline}
          </p>
          <h1 data-wave-text className="page-metallic-title mt-2">
            EVENTS
          </h1>      
        </div>

        {/* Centered Cognizance Underline Category Tabs */}
        <div className="mb-8 flex flex-wrap justify-center gap-3 border-b border-[#00ff9c]/15 px-4 pb-3 sm:gap-5">
          {TABS.map((tab) => {
            const active = selectedTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => handleTabChange(tab.key)}
                className={`border-b-2 px-3 py-1.5 font-['Chakra_Petch',sans-serif] text-xs font-bold tracking-[0.18em] uppercase transition sm:text-sm ${
                  active
                    ? "border-[#fac738] text-[#fac738] drop-shadow-[0_0_12px_rgba(250,199,56,0.45)]"
                    : "border-transparent text-[#9dffd6]/65 hover:text-[#eafff6]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Search + Discipline Filter Bar */}
        {showCompetitionFilters && !loading && (
          <div className="mx-auto mb-10 flex max-w-[1440px] flex-col gap-4 px-4 sm:px-[5vw] md:flex-row md:items-center md:justify-between">
            <div className="no-scrollbar flex flex-wrap items-center gap-2">
              {availableCategories.map((cat) => {
                const isSelected = categoryFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`rounded-[2px] border px-3 py-1 font-mono text-[10px] font-bold tracking-[0.18em] uppercase transition ${
                      isSelected
                        ? "border-[#fac738] bg-[#fac738]/15 text-[#fac738]"
                        : "border-[#00ff9c]/25 bg-[#03100b]/80 text-[#9dffd6]/75 hover:border-[#00ff9c]/65 hover:text-white"
                    }`}
                  >
                    {cat === "ALL" ? "All Categories" : cat}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-72">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#00ff9c]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search event, game or venue..."
                aria-label="Search competitions"
                className="w-full rounded-[3px] border border-[#00ff9c]/30 bg-[#030f0a]/85 py-2 pr-8 pl-9 font-mono text-xs text-white placeholder:text-[#9dffd6]/45 focus:border-[#fac738] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearchQuery("")}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[#9dffd6]/60 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        )}

        {error && (
          <div className="mx-auto mb-8 max-w-4xl px-4">
            <div className="rounded border border-amber-400/35 bg-amber-500/10 px-4 py-2.5 text-center font-mono text-xs text-amber-200">
              {error}
            </div>
          </div>
        )}

        {loading ? (
          <div className="mx-auto flex h-64 max-w-4xl flex-col items-center justify-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-[#00ff9c]" />
            <p className="font-mono text-xs tracking-widest text-[#9dffd6]/70 uppercase">
              Loading Official VIBRANZA 2027 Missions...
            </p>
          </div>
        ) : selectedTab === "fun_zone" ? (
          <section className="mx-auto mb-16 max-w-[1440px] px-4 sm:px-[5vw]">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#00ff9c]/25 pb-4">
              <div>
                <span className="font-mono text-xs font-bold tracking-[0.24em] text-[#00ff9c] uppercase">
                  {PROGRAM_SECTIONS.fun_zone.badge}
                </span>
                <h2 className="mt-1 font-display text-2xl font-bold tracking-wider text-[#eafff6] uppercase sm:text-3xl">
                  {PROGRAM_SECTIONS.fun_zone.heading}
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#fac738]/45 bg-[#fac738]/10 px-3.5 py-1.5 font-mono text-xs font-bold text-[#fac738] uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                {FUN_ZONE_ACTIVITIES.length} Fun Activities · Both Days
              </span>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {FUN_ZONE_ACTIVITIES.map((item, idx) => (
                <HudEventCard
                  key={item.id}
                  event={{
                    id: item.id,
                    event_name: item.name,
                    title: item.name,
                    category: "FUN ZONE",
                    subtitle: "Open Campus Arena · Walk-In Play · Both Days (15–16 Jan 2027)",
                    prize_pool: "Campus Rewards",
                    day: 0,
                  }}
                  index={idx}
                  posterSrc={item.poster || (photos.length ? photos[idx % photos.length] : "")}
                  topLabelOverride="FUN ZONE"
                  prizeLabel="ARENA ACCESS"
                  prizeValueOverride="OPEN WALK-IN"
                  actionLabel="ON-SPOT PLAY"
                />
              ))}
            </div>
          </section>
        ) : selectedTab === "live_musical" ? (
          <LiveMusicalSection />
        ) : activeSections.length === 0 ? (
          <div className="mx-auto max-w-xl px-4 text-center">
            <div className="cogni-card-wrapper is-yellow-pop-frame !h-auto p-10">
              <h2 className="font-display text-xl font-bold tracking-wider text-[#fac738] uppercase">
                No Matching Competitions
              </h2>
              <p className="mt-2 font-mono text-xs text-[#b8ccc3]">
                Try clearing your category filter or search term to see all VIBRANZA 2027 events.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategoryFilter("ALL");
                  setSearchQuery("");
                }}
                className="mt-5 doom-cta px-6 py-2.5 text-xs"
              >
                Reset Filters
              </button>
            </div>
          </div>
        ) : (
          activeSections.map((sec) => (
            <CategoryCarouselRow
              key={sec.key}
              title={sec.title}
              subtitle={sec.subtitle}
              events={sec.items}
              onSelect={setActiveEvent}
            />
          ))
        )}
      </main>

      <Footer />

      {activeEvent && (
        <EventModal event={activeEvent} onClose={() => setActiveEvent(null)} />
      )}
    </div>
  );
}
