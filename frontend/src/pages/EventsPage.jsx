import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Hexagon, Loader2, Sparkles } from "lucide-react";
import gsap from "gsap";
import Footer from "../components/Footer";
import HudEventCard from "../components/HudEventCard";
import ShowcaseFlairButton from "../components/ShowcaseFlairButton";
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
import { prefersReducedMotion } from "../utils/animations";

const mod = (n, m) => ((n % m) + m) % m;

function shortestCircularDelta(fromPos, toIndex, length) {
  if (!length) return 0;
  let d = mod(toIndex - mod(fromPos, length), length);
  if (d > length / 2) d -= length;
  return d;
}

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

function MobileEventShowcase({ events, onSelect, onActiveIndexChange }) {
  const reduced = prefersReducedMotion();
  const { getEventHeroImage } = useEventHeroMedia();
  const viewportRef = useRef(null);
  const slotRefs = useRef([]);
  const wheelPosRef = useRef(0);
  const activeIdxRef = useRef(0);
  const tweenRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const dragRef = useRef({
    active: false,
    pointerId: null,
    lastX: 0,
    totalMove: 0,
    downIdx: null,
    isTouch: false,
  });

  const count = events.length;

  const renderMobileSlots = useCallback(
    (pos) => {
      const viewport = viewportRef.current;
      if (!viewport || !count) return;
      const vw = viewport.clientWidth || window.innerWidth;
      if (!vw) return;

      const cardW = 256;
      const stepPx = 155;
      const centerX = (vw - cardW) * 0.5;
      const nextIdx = mod(Math.round(pos), count);

      if (nextIdx !== activeIdxRef.current) {
        activeIdxRef.current = nextIdx;
        setActiveIdx(nextIdx);
        onActiveIndexChange?.(nextIdx);
      }

      for (let i = 0; i < count; i += 1) {
        const el = slotRefs.current[i];
        if (!el) continue;

        let delta = count === 1 ? 0 : mod(i - pos, count);
        if (count > 1 && delta > count / 2) delta -= count;

        const absD = Math.abs(delta);
        const x = centerX + delta * stepPx;
        const y = delta === 0 ? -4 : Math.min(20, absD * 5);
        const z = -absD * 34;
        const rotateY = Math.max(-28, Math.min(28, -delta * 6.5));
        const scale = Math.max(0.74, 1.06 - absD * 0.075);

        let opacity = 1;
        if (absD > 0.92) {
          opacity = 0;
        } else if (absD > 0.12) {
          opacity = Math.max(0, 1 - (absD - 0.12) / 0.8);
        }

        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${rotateY.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        el.style.zIndex = String(Math.max(1, 80 - Math.round(absD * 6)));
        el.style.opacity = opacity.toFixed(3);
        el.style.pointerEvents = opacity > 0.2 ? "auto" : "none";
      }
    },
    [count, onActiveIndexChange]
  );

  const spinToIndex = useCallback(
    (targetIdx) => {
      if (!count) return;
      tweenRef.current?.kill();
      const delta = shortestCircularDelta(wheelPosRef.current, targetIdx, count);
      const start = wheelPosRef.current;
      const proxy = { pos: start };

      if (reduced || count === 1) {
        wheelPosRef.current = mod(targetIdx, count);
        renderMobileSlots(wheelPosRef.current);
        return;
      }

      tweenRef.current = gsap.to(proxy, {
        pos: start + delta,
        duration: 0.42,
        ease: "power3.out",
        onUpdate: () => {
          wheelPosRef.current = mod(proxy.pos, count);
          renderMobileSlots(wheelPosRef.current);
        },
        onComplete: () => {
          wheelPosRef.current = mod(targetIdx, count);
          renderMobileSlots(wheelPosRef.current);
          dragRef.current.isTouch = false;
        },
      });
    },
    [count, reduced, renderMobileSlots]
  );

  useEffect(() => {
    tweenRef.current?.kill();
    wheelPosRef.current = 0;
    activeIdxRef.current = 0;
    setActiveIdx(0);
    onActiveIndexChange?.(0);
    renderMobileSlots(0);
  }, [events, renderMobileSlots, onActiveIndexChange]);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return undefined;
    const sync = () => renderMobileSlots(wheelPosRef.current);
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(sync) : null;
    ro?.observe(el);
    window.addEventListener("resize", sync, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", sync);
      tweenRef.current?.kill();
    };
  }, [renderMobileSlots]);

  if (!count) return null;

  const stepCard = (delta) => {
    if (count <= 1) return;
    spinToIndex(mod(Math.round(wheelPosRef.current) + delta, count));
  };

  const onPointerDown = (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (e.target.closest(".gsap-stroke-btn")) return;

    const slotEl = e.target.closest("[data-mobile-slot]");
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      lastX: e.clientX,
      totalMove: 0,
      downIdx: slotEl ? Number(slotEl.dataset.mobileSlot) : null,
      isTouch: e.pointerType !== "mouse",
    };
    tweenRef.current?.kill();
    setIsDragging(true);
    try {
      viewportRef.current?.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events
    }
  };

  const onPointerMove = (e) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId || count <= 1) return;
    const dx = e.clientX - drag.lastX;
    drag.lastX = e.clientX;
    drag.totalMove += Math.abs(dx);
    wheelPosRef.current = mod(wheelPosRef.current + -dx / 155, count);
    renderMobileSlots(wheelPosRef.current);
  };

  const finishDrag = (e, cancelled = false) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;
    drag.active = false;
    setIsDragging(false);
    try {
      if (viewportRef.current?.hasPointerCapture(e.pointerId)) {
        viewportRef.current.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors
    }
    if (cancelled) {
      spinToIndex(mod(Math.round(wheelPosRef.current), count));
      return;
    }
    if (drag.totalMove < 8) {
      const target = drag.downIdx !== null ? drag.downIdx : mod(Math.round(wheelPosRef.current), count);
      if (target === mod(activeIdx, count)) {
        onSelect?.(events[target]);
      } else {
        spinToIndex(target);
      }
      return;
    }
    spinToIndex(mod(Math.round(wheelPosRef.current), count));
  };

  const safeActiveIdx = mod(activeIdx, count);

  return (
    <div className="md:hidden">
      <div
        ref={viewportRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={(e) => finishDrag(e, false)}
        onPointerCancel={(e) => finishDrag(e, true)}
        className={`event-wheel-viewport w-full ${isDragging ? "is-dragging" : ""}`}
        aria-roledescription="carousel"
        aria-label="Events mobile showcase"
      >
        {events.map((ev, idx) => {
          const isCurrent = idx === safeActiveIdx;
          const cardTitle = ev.title || ev.event_name || "VIBRANZA EVENT";
          const imgSrc = ev.posterSrc || getEventHeroImage(ev, idx);
          return (
            <div
              key={`${ev.day}-${ev.event_name}-${ev.id}-m`}
              ref={(el) => {
                slotRefs.current[idx] = el;
              }}
              data-mobile-slot={idx}
              className="event-wheel-slot"
            >
              <div
                role="button"
                tabIndex={isCurrent ? 0 : -1}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    if (isCurrent) onSelect?.(ev);
                    else spinToIndex(idx);
                  } else if (e.key === "ArrowRight") {
                    e.preventDefault();
                    stepCard(1);
                  } else if (e.key === "ArrowLeft") {
                    e.preventDefault();
                    stepCard(-1);
                  }
                }}
                aria-label={`${cardTitle} — Tap card to know more`}
                className={`event-polygon-card ${isCurrent ? "active" : ""}`}
              >
                <div className="card-image-wrapper">
                  {imgSrc ? (
                    <img src={imgSrc} alt={cardTitle} loading="lazy" decoding="async" draggable={false} />
                  ) : (
                    <div className="h-full w-full bg-[#04140e]" />
                  )}
                  <div
                    className={`absolute inset-0 transition-opacity duration-300 ${
                      isCurrent
                        ? "bg-gradient-to-t from-[#020a07]/85 via-black/15 to-[#00ff9c]/15"
                        : "bg-gradient-to-t from-[#020a07] via-black/45 to-[#00ff9c]/10"
                    }`}
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#020a07]/95 via-[#020a07]/45 to-transparent p-4 pt-10 text-center">
                    <span className="block font-['Orbitron',sans-serif] text-base font-extrabold tracking-[0.06em] text-white uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
                      {cardTitle}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {count > 1 && (
          <>
            <div className="pointer-events-none absolute inset-y-0 left-2 z-[90] flex items-center">
              <div className="pointer-events-auto">
                <ShowcaseFlairButton
                  direction="prev"
                  label="Previous event"
                  onClick={() => stepCard(-1)}
                />
              </div>
            </div>
            <div className="pointer-events-none absolute inset-y-0 right-2 z-[90] flex items-center">
              <div className="pointer-events-auto">
                <ShowcaseFlairButton
                  direction="next"
                  label="Next event"
                  onClick={() => stepCard(1)}
                />
              </div>
            </div>
          </>
        )}
      </div>

      <p className="mt-1 text-center font-sans text-xs tracking-wide text-[#aebbb5]">
        Tap card to know more
      </p>
    </div>
  );
}

function CategoryCarouselRow({ title, subtitle, events, onSelect }) {
  const rowRef = useRef(null);
  const cardRefs = useRef([]);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [mobileIdx, setMobileIdx] = useState(0);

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

  // Subtle 3D wheel taper as cards spin through frame
  const updateWheelCardTransforms = () => {
    const el = rowRef.current;
    if (!el) return;
    const vw = el.clientWidth;
    const overflowing = el.scrollWidth > vw + 8;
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
      {/* Section Header Row */}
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
          <span className="font-mono text-xs tracking-[0.22em] text-[#9dffd6]/80 md:hidden">
            {String(mobileIdx + 1).padStart(2, "0")} / {String(events.length).padStart(2, "0")}
          </span>
          <span className="mr-2 hidden font-mono text-[10px] tracking-[0.22em] text-[#9dffd6]/70 uppercase md:inline">
            {events.length} {events.length === 1 ? "EVENT" : "EVENTS"}
          </span>
          <button
            type="button"
            aria-label={`Scroll ${title} left`}
            onClick={() => scrollRow(-1)}
            className="hidden h-9 w-9 items-center justify-center rounded-full border border-[#00ff9c]/45 bg-[#03120c]/90 text-[#00ff9c] transition hover:border-[#fac738] hover:bg-[#fac738] hover:text-[#02120b] md:flex"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label={`Scroll ${title} right`}
            onClick={() => scrollRow(1)}
            className="hidden h-9 w-9 items-center justify-center rounded-full border border-[#00ff9c]/45 bg-[#03120c]/90 text-[#00ff9c] transition hover:border-[#fac738] hover:bg-[#fac738] hover:text-[#02120b] md:flex"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Mobile View: Single Centered Polygon Card Showcase (matches Home EventsShowcase) */}
      <MobileEventShowcase
        events={events}
        onSelect={onSelect}
        onActiveIndexChange={setMobileIdx}
      />

      {/* Desktop View: Horizontal Spinning Wheel Track (unchanged) */}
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
        className={`no-scrollbar hidden gap-5 overflow-x-auto pb-4 select-none md:flex ${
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

  const rawParam = track || searchParams.get("group") || searchParams.get("day") || "all";
  const initialTab = TRACK_TO_TAB[rawParam.toLowerCase()] || "all";
  const [selectedTab, setSelectedTab] = useState(initialTab);

  useEffect(() => {
    const param = track || searchParams.get("group") || searchParams.get("day") || "all";
    setSelectedTab(TRACK_TO_TAB[param.toLowerCase()] || "all");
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
    if (key === "all") {
      setSearchParams({});
    } else {
      setSearchParams({ group: key });
    }
  };

  const grouped = useMemo(() => groupOfficialEvents(events), [events]);

  const activeSections = useMemo(() => {
    const sections = [
      {
        key: "inter_school",
        title: PROGRAM_SECTIONS.inter_school.heading,
        subtitle: PROGRAM_SECTIONS.inter_school.badge,
        items: grouped.interSchool,
      },
      {
        key: "inter_collegiate",
        title: PROGRAM_SECTIONS.inter_collegiate.heading,
        subtitle: PROGRAM_SECTIONS.inter_collegiate.badge,
        items: grouped.interCollegiate,
      },
      {
        key: "other_competitions",
        title: PROGRAM_SECTIONS.other_competitions.heading,
        subtitle: PROGRAM_SECTIONS.other_competitions.badge,
        items: grouped.otherCompetitions,
      },
      {
        key: "creative_competitions",
        title: PROGRAM_SECTIONS.creative_competitions.heading,
        subtitle: PROGRAM_SECTIONS.creative_competitions.badge,
        items: grouped.creativeCompetitions,
      },
    ];

    if (selectedTab === "day1") {
      return [
        sections[0],
        {
          key: "day1_common",
          title: "COMMON ARENA · BOTH DAYS",
          subtitle: "OPEN TO ALL PARTICIPANTS • 15–16 JAN 2027",
          items: [...grouped.otherCompetitions, ...grouped.creativeCompetitions],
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
          items: [...grouped.otherCompetitions, ...grouped.creativeCompetitions],
        },
      ].filter((s) => s.items.length > 0);
    }
    if (selectedTab === "other_competitions") return [sections[2]].filter((s) => s.items.length > 0);
    if (selectedTab === "creative_competitions") return [sections[3]].filter((s) => s.items.length > 0);
    return sections.filter((s) => s.items.length > 0);
  }, [grouped, selectedTab]);

  return (
    <div className="relative min-h-screen bg-transparent text-[#eafff6]">
      <main className="relative z-[2] pt-24 pb-14 md:pt-28 md:pb-16">
        <div className="mb-5 px-4 text-center md:mb-8">
          <p className="font-mono text-xs font-bold tracking-[0.28em] text-[#00ff9c] uppercase">
            {FEST_CONFIG.collegeShort} • {FEST_CONFIG.tagline}
          </p>
          <h1 data-wave-text className="page-metallic-title mt-2">
            EVENTS
          </h1>      
        </div>

        {/* Centered Cognizance Underline Category Tabs */}
        <div className="mb-6 flex flex-wrap justify-center gap-3 border-b border-[#00ff9c]/15 px-4 pb-3 sm:gap-5 md:mb-10">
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

            <MobileEventShowcase
              events={FUN_ZONE_ACTIVITIES.map((item, idx) => ({
                id: item.id,
                event_name: item.name,
                title: item.name,
                category: "FUN ZONE",
                subtitle: "Open Campus Arena · Walk-In Play · Both Days (15–16 Jan 2027)",
                description:
                  "Open Campus Arena · Walk-In Play on Both Days (15–16 Jan 2027). No pre-registration required!",
                prize_pool: "Campus Rewards",
                venue: "Christ College Open Arena",
                day: 0,
                is_spot_registration_only: true,
                registration_mode: "NONE",
                no_registration_message:
                  "Walk-In Fun Zone activity — open for on-spot play on both fest days (15–16 Jan 2027).",
                isOfflineFallback: true,
                posterSrc: item.poster || (photos.length ? photos[idx % photos.length] : ""),
              }))}
              onSelect={setActiveEvent}
            />

            <div className="hidden gap-6 md:grid md:grid-cols-2 lg:grid-cols-4">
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
                No Events Available
              </h2>
              <p className="mt-2 font-mono text-xs text-[#b8ccc3]">
                Switch tracks above to browse other VIBRANZA 2027 events.
              </p>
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
