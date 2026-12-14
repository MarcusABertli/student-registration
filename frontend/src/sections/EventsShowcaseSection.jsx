import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { FEST_CONFIG } from "../utils/festConfig";
import { getEventVisualMeta } from "../data/eventsData";
import { useSiteAssets } from "../hooks/useSiteAssets";
import { prefersReducedMotion } from "../utils/animations";
import { triggerWheelHaptic } from "../utils/haptics";

gsap.registerPlugin(useGSAP);

const DAY_FILTERS = [
  { id: "featured", label: "All Missions" },
  { id: 1, label: "Day 01 · School" },
  { id: 2, label: "Day 02 · College" },
  { id: 0, label: "Both Days" },
];

const mod = (n, m) => ((n % m) + m) % m;

function shortestCircularDelta(fromPos, toIndex, length) {
  if (!length) return 0;
  let d = mod(toIndex - mod(fromPos, length), length);
  if (d > length / 2) d -= length;
  return d;
}

function GsapFlairButton({ direction, onClick, label }) {
  const flairRef = useRef(null);

  const updateOrigin = (e) => {
    const flair = flairRef.current;
    if (!flair) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    flair.style.transformOrigin = `${x.toFixed(1)}% ${y.toFixed(1)}%`;
  };

  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={updateOrigin}
      onMouseMove={updateOrigin}
      aria-label={label}
      className="gsap-stroke-btn"
    >
      <span ref={flairRef} className="gsap-btn-flair" aria-hidden="true" />
      {direction === "prev" ? (
        <svg viewBox="0 0 26 12" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
          <path d="M25 6H2M2 6L7 1M2 6L7 11" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : (
        <svg viewBox="0 0 26 12" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
          <path d="M1 6H24M24 6L19 1M24 6L19 11" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </button>
  );
}

export default function EventsShowcaseSection({ events = [], onSelectEvent }) {
  const navigate = useNavigate();
  const reduced = prefersReducedMotion();
  const [filter, setFilter] = useState("featured");
  const [activeSlot, setActiveSlot] = useState(0);
  const [hoveredSlot, setHoveredSlot] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const sectionRef = useRef(null);
  const viewportRef = useRef(null);
  const slotRefs = useRef([]);
  const titleRef = useRef(null);
  const descRef = useRef(null);

  // Continuous circular wheel state
  const wheelPosRef = useRef(0);
  const velocityRef = useRef(0);
  const spinningCoastRef = useRef(false);
  const snapTweenRef = useRef(null);
  const activeSlotRef = useRef(0);

  const dragRef = useRef({
    active: false,
    pointerId: null,
    startX: 0,
    lastX: 0,
    lastTime: 0,
    totalMove: 0,
    downSlot: null,
  });

  const assets = useSiteAssets();
  const [embeddedPhotos, setEmbeddedPhotos] = useState([]);

  // Load the exact same superhero photo pack used by EventScrollSection
  useEffect(() => {
    let mounted = true;
    import("../assets/heroPhotos").then((m) => {
      if (mounted) setEmbeddedPhotos(m.HERO_PHOTOS || []);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const photos = useMemo(
    () =>
      embeddedPhotos.map(
        (fallback, i) => assets?.[`hero-photo-${String(i + 1).padStart(2, "0")}`] || fallback
      ),
    [embeddedPhotos, assets]
  );

  // Preserve each event's exact global index so card image & EventScrollSection match 1:1
  const items = useMemo(() => {
    if (!events.length) return [];
    const indexed = events.map((ev, globalIdx) => ({ ev, globalIdx }));
    if (filter === "featured") return indexed;
    const filtered = indexed.filter(({ ev }) => Number(ev.day) === filter);
    return filtered.length ? filtered : indexed;
  }, [events, filter]);

  // Repeat short filtered lists into a rich loop so there are never empty gaps on either side
  const loopSlots = useMemo(() => {
    if (!items.length) return [];
    const minLoopCount = 8;
    const copies = items.length < minLoopCount ? Math.ceil(minLoopCount / items.length) : 1;
    const out = [];
    for (let c = 0; c < copies; c += 1) {
      items.forEach((entry, itemIdx) => {
        out.push({
          ...entry,
          itemIdx,
          slotKey: `${entry.ev.id || entry.ev.slug || entry.globalIdx}-c${c}`,
        });
      });
    }
    return out;
  }, [items]);

  const slotCount = loopSlots.length;

  const getStepPx = useCallback(() => {
    const vw = viewportRef.current?.clientWidth || window.innerWidth;
    if (vw < 640) return 155;
    if (vw < 1024) return 165;
    return 174;
  }, []);

  // Position all polygon cards around a smooth circular sideways wheel
  const renderWheelSlots = useCallback(
    (pos) => {
      const viewport = viewportRef.current;
      if (!viewport || !slotCount) return;

      const vw = viewport.clientWidth;
      const isMobileViewport = window.innerWidth < 768;
      const isNarrow = vw < 640;
      const cardW = isMobileViewport ? 256 : vw <= 1024 ? 240 : 268;
      const stepPx = getStepPx();
      const centerX = isMobileViewport
        ? (vw - cardW) * 0.5
        : isNarrow
          ? Math.max(12, (vw - cardW) * 0.5)
          : Math.min(vw * 0.24, 175);
      const maxVisibleHalf = Math.max(
        2.6,
        Math.min(slotCount / 2 - 0.15, vw / stepPx)
      );

      const nextSlotIdx = mod(Math.round(pos), slotCount);
      if (nextSlotIdx !== activeSlotRef.current) {
        activeSlotRef.current = nextSlotIdx;
        setActiveSlot(nextSlotIdx);
        if (dragRef.current.isTouch && (dragRef.current.active || spinningCoastRef.current)) {
          triggerWheelHaptic("tick");
        }
      }

      for (let i = 0; i < slotCount; i += 1) {
        const el = slotRefs.current[i];
        if (!el) continue;

        let delta = mod(i - pos, slotCount);
        if (delta > slotCount / 2) delta -= slotCount;

        const absD = Math.abs(delta);
        const x = centerX + delta * stepPx;
        const y = delta === 0 ? -4 : Math.min(20, absD * 5);
        const z = -absD * 34;
        const rotateY = Math.max(-28, Math.min(28, -delta * 6.5));
        const scale = Math.max(0.74, 1.06 - absD * 0.075);

        let opacity = 1;
        if (isMobileViewport) {
          // On mobile (< 768px), keep only the centered active card visible at rest
          // and fade adjacent cards cleanly in/out during drag or button spin.
          if (absD > 0.92) {
            opacity = 0;
          } else if (absD > 0.12) {
            opacity = Math.max(0, 1 - (absD - 0.12) / 0.8);
          }
        } else if (absD > maxVisibleHalf - 1.15) {
          opacity = Math.max(0, 1 - (absD - (maxVisibleHalf - 1.15)) / 1.15);
        }

        const zIdx = Math.max(1, 80 - Math.round(absD * 6));
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${rotateY.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        el.style.zIndex = String(zIdx);
        el.style.opacity = opacity.toFixed(3);
        el.style.pointerEvents = opacity > 0.2 ? "auto" : "none";
      }
    },
    [slotCount, getStepPx]
  );

  // Smoothly settle wheel to a target slot using GSAP along the shortest circular path
  const spinToSlot = useCallback(
    (targetSlot) => {
      if (!slotCount) return;
      snapTweenRef.current?.kill();
      spinningCoastRef.current = false;
      velocityRef.current = 0;

      const delta = shortestCircularDelta(wheelPosRef.current, targetSlot, slotCount);
      const start = wheelPosRef.current;
      const target = start + delta;
      const proxy = { pos: start };

      if (reduced) {
        wheelPosRef.current = mod(target, slotCount);
        renderWheelSlots(wheelPosRef.current);
        return;
      }

      snapTweenRef.current = gsap.to(proxy, {
        pos: target,
        duration: Math.min(0.95, Math.max(0.55, Math.abs(delta) * 0.16 + 0.45)),
        ease: "power3.out",
        onUpdate: () => {
          wheelPosRef.current = mod(proxy.pos, slotCount);
          renderWheelSlots(wheelPosRef.current);
        },
        onComplete: () => {
          wheelPosRef.current = mod(targetSlot, slotCount);
          renderWheelSlots(wheelPosRef.current);
          if (dragRef.current.isTouch) {
            triggerWheelHaptic("settle");
            dragRef.current.isTouch = false;
          }
        },
      });
    },
    [slotCount, reduced, renderWheelSlots]
  );

  // Reset wheel when filter or items list changes
  useEffect(() => {
    snapTweenRef.current?.kill();
    spinningCoastRef.current = false;
    velocityRef.current = 0;
    wheelPosRef.current = 0;
    activeSlotRef.current = 0;
    setActiveSlot(0);
    setHoveredSlot(null);
    renderWheelSlots(0);
  }, [filter, slotCount, renderWheelSlots]);

  // Keep layout synced on resize
  useEffect(() => {
    const onResize = () => renderWheelSlots(wheelPosRef.current);
    onResize();
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, [renderWheelSlots]);

  // Inertial spinning wheel ticker: coasts around the loop and slows gently to a stop
  useEffect(() => {
    if (!slotCount) return undefined;
    let lastTime = performance.now();

    const tick = () => {
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
      lastTime = now;

      if (!spinningCoastRef.current || dragRef.current.active) return;

      const v = velocityRef.current;
      if (Math.abs(v) > 0.32) {
        wheelPosRef.current = mod(wheelPosRef.current + v * dt, slotCount);
        // Viscous wheel friction so a brisk fling spins across cards and glides to a slow stop
        velocityRef.current = v * Math.exp(-2.85 * dt);
        renderWheelSlots(wheelPosRef.current);
      } else {
        spinningCoastRef.current = false;
        velocityRef.current = 0;
        const settleIdx = mod(Math.round(wheelPosRef.current), slotCount);
        spinToSlot(settleIdx);
      }
    };

    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      snapTweenRef.current?.kill();
    };
  }, [slotCount, renderWheelSlots, spinToSlot]);

  const safeActiveSlot = slotCount ? mod(activeSlot, slotCount) : 0;
  const activeEntry = loopSlots[safeActiveSlot] || loopSlots[0];
  const active = activeEntry?.ev;
  const activeItemIdx = activeEntry?.itemIdx ?? 0;

  // GSAP vertical wipe-in animation for active event details via @gsap/react
  useGSAP(
    () => {
      if (reduced || !active) return;
      const targets = [titleRef.current, descRef.current].filter(Boolean);
      if (!targets.length) return;
      gsap.fromTo(
        targets,
        { yPercent: 32, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.45,
          stagger: 0.04,
          ease: "power3.out",
          overwrite: "auto",
        }
      );
    },
    { scope: sectionRef, dependencies: [activeItemIdx, filter, reduced] }
  );

  if (!items.length || !active) return null;

  const handleFilterChange = (nextFilter) => {
    setFilter(nextFilter);
  };

  const stepSideways = (delta) => {
    if (!slotCount) return;
    triggerWheelHaptic("tick");
    const base = Math.round(wheelPosRef.current);
    spinToSlot(mod(base + delta, slotCount));
  };

  const handlePointerDown = (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (e.target.closest(".gsap-stroke-btn")) return;

    const slotEl = e.target.closest("[data-wheel-slot]");
    const downSlot = slotEl ? Number(slotEl.dataset.wheelSlot) : null;

    snapTweenRef.current?.kill();
    spinningCoastRef.current = false;
    velocityRef.current = 0;

    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      lastX: e.clientX,
      lastTime: performance.now(),
      totalMove: 0,
      downSlot,
      isTouch: e.pointerType !== "mouse",
    };

    setIsDragging(true);
    try {
      viewportRef.current?.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events
    }
  };

  const handlePointerMove = (e) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;

    const now = performance.now();
    const dx = e.clientX - drag.lastX;
    const dt = Math.max(0.004, (now - drag.lastTime) * 0.001);
    const stepPx = getStepPx();
    const deltaCards = -dx / stepPx;

    wheelPosRef.current = mod(wheelPosRef.current + deltaCards, slotCount);

    const instVel = Math.max(-28, Math.min(28, deltaCards / dt));
    velocityRef.current = velocityRef.current * 0.42 + instVel * 0.58;

    drag.lastX = e.clientX;
    drag.lastTime = now;
    drag.totalMove += Math.abs(dx);

    renderWheelSlots(wheelPosRef.current);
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
      spinToSlot(mod(Math.round(wheelPosRef.current), slotCount));
      return;
    }

    // Short click/tap without dragging
    if (drag.totalMove < 7) {
      if (drag.downSlot !== null) {
        if (drag.downSlot === safeActiveSlot) {
          onSelectEvent?.(loopSlots[drag.downSlot]?.ev);
        } else {
          spinToSlot(drag.downSlot);
        }
      } else {
        spinToSlot(mod(Math.round(wheelPosRef.current), slotCount));
      }
      return;
    }

    // If the user paused briefly right before letting go, damp residual velocity
    const idleMs = performance.now() - drag.lastTime;
    if (idleMs > 90) {
      velocityRef.current *= Math.max(0, 1 - (idleMs - 90) / 140);
    }

    if (Math.abs(velocityRef.current) > 0.35 && !reduced) {
      spinningCoastRef.current = true;
    } else {
      spinToSlot(mod(Math.round(wheelPosRef.current), slotCount));
    }
  };

  const handleKnowMore = (ev) => {
    const showcase = document.getElementById("event-showcase");
    if (showcase) {
      window.dispatchEvent(
        new CustomEvent("vibranze:showcase-goto", { detail: { event: ev } })
      );
      return;
    }
    const group =
      Number(ev.day) === 1
        ? "day1"
        : Number(ev.day) === 2
          ? "day2"
          : "all";
    const identifier = ev.slug || ev.id || ev.event_name || "";
    navigate(`/events?group=${group}&event=${encodeURIComponent(identifier)}`);
  };

  return (
    <section
      id="events"
      ref={sectionRef}
      className="events-landing-landingpage-wrapper relative overflow-x-clip border-t border-[#00ff9c]/10 bg-transparent"
    >
      <div className="section-heading-wrapper">
        <div className="section-heading-text-group">
          <span className="section-heading-subtext hidden text-[#00ff9c] md:block">
            DOOMSDAY ARCHIVE · SELECT MISSION
          </span>
          <h2 data-wave-text className="section-heading-text">
            EVENTS
          </h2>
        </div>
        <div className="section-heading-line" />
        <span className="section-heading-year">{FEST_CONFIG.festName}</span>
      </div>

      {/* Filter Bar + Wheel Counter */}
      <div className="mb-3 flex w-full max-w-[1380px] flex-wrap items-center justify-between gap-3 px-[5vw] md:mb-6 md:gap-4 md:px-[6vw]">
        <div className="no-scrollbar flex max-w-full flex-nowrap gap-2 overflow-x-auto md:flex-wrap">
          {DAY_FILTERS.map((tab) => {
            const isSelected = filter === tab.id;
            return (
              <button
                key={String(tab.id)}
                type="button"
                onClick={() => handleFilterChange(tab.id)}
                className={`shrink-0 rounded-[2px] border px-3.5 py-1.5 font-mono text-[11px] font-bold tracking-[0.2em] uppercase transition ${
                  isSelected
                    ? "border-[#00ff9c] bg-[#00ff9c]/15 text-[#00ff9c] shadow-[0_0_16px_rgba(0,255,156,0.28)]"
                    : "border-[#9dffd6]/20 bg-[#02100b] text-[#aebbb5] hover:border-[#00ff9c]/50 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-4">
          <span className="hidden font-mono text-[10px] tracking-[0.22em] text-[#9dffd6]/55 uppercase sm:inline">
            HOLD &amp; SPIN WHEEL · CLICK CARD TO OPEN
          </span>
          <span className="font-mono text-xs tracking-[0.25em] text-[#9dffd6]/80">
            {String(activeItemIdx + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
          </span>
        </div>
      </div>

      <div className="events-content-container relative items-center">
        {/* Left Details Column */}
        <div className="event-details-side">
          <div className="overflow-hidden">
            <h3 ref={titleRef} className="event-detail-title">
              {active.event_name || active.title}
            </h3>
          </div>
          <div className="event-detail-line" />
          <p ref={descRef} className="event-detail-desc">
            {(active.description || active.subtitle || "Official VIBRANZA 2027 competition.").slice(0, 230)}
            {(active.description || "").length > 230 ? "…" : ""}
          </p>
          <div className="event-prize-tag">
            {active.prize_pool && active.prize_pool !== "TBA"
              ? `PRIZES WORTH : ${active.prize_pool}`
              : `VENUE : ${active.venue || "CHRIST COLLEGE CAMPUS"}`}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onSelectEvent?.(active)}
              className="doom-cta"
            >
              Register / Details
            </button>
            <button
              type="button"
              onClick={() => handleKnowMore(active)}
              className="doom-sound-btn"
            >
              Know more
            </button>
          </div>
        </div>

        {/* Right Sideways Spinning Loop Wheel */}
        <div
          ref={viewportRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={(e) => finishDrag(e, false)}
          onPointerCancel={(e) => finishDrag(e, true)}
          onPointerLeave={() => setHoveredSlot(null)}
          className={`event-wheel-viewport w-full lg:flex-1 ${isDragging ? "is-dragging" : ""}`}
          aria-roledescription="carousel"
          aria-label="Event spinning wheel — drag sideways to spin or click a card"
        >
          {loopSlots.map(({ ev: item, globalIdx, slotKey }, idx) => {
            const isActive = idx === safeActiveSlot;
            const isHovered = hoveredSlot === idx;
            const meta = getEventVisualMeta(item);
            const heroPhoto = photos.length
              ? photos[globalIdx % photos.length]
              : null;
            const imgSrc = heroPhoto || item.poster_url || item.poster || meta.poster;
            const title = item.event_name || item.title;

            return (
              <div
                key={slotKey}
                ref={(el) => {
                  slotRefs.current[idx] = el;
                }}
                data-wheel-slot={idx}
                className="event-wheel-slot"
                onPointerEnter={() => setHoveredSlot(idx)}
                onPointerLeave={() =>
                  setHoveredSlot((prev) => (prev === idx ? null : prev))
                }
              >
                <div
                  role="button"
                  tabIndex={isActive ? 0 : -1}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      if (isActive) {
                        onSelectEvent?.(item);
                      } else {
                        spinToSlot(idx);
                      }
                    } else if (e.key === "ArrowRight") {
                      e.preventDefault();
                      stepSideways(1);
                    } else if (e.key === "ArrowLeft") {
                      e.preventDefault();
                      stepSideways(-1);
                    }
                  }}
                  className={`event-polygon-card ${isActive ? "active" : ""} ${
                    isHovered ? "is-hovered" : ""
                  }`}
                  aria-label={`${title} — ${
                    isActive
                      ? "Click to open registration"
                      : "Click to spin into focus, or drag sideways to spin wheel"
                  }`}
                >
                  <div className="card-image-wrapper">
                    <img src={imgSrc} alt={title} loading="lazy" draggable={false} />
                    <div
                      className={`absolute inset-0 transition-opacity duration-300 ${
                        isActive || isHovered
                          ? "bg-gradient-to-t from-[#020a07]/85 via-black/15 to-[#00ff9c]/15"
                          : "bg-gradient-to-t from-[#020a07] via-black/45 to-[#00ff9c]/10"
                      }`}
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#020a07]/95 via-[#020a07]/45 to-transparent p-4 pt-10 text-center md:hidden">
                      <span className="block font-['Orbitron',sans-serif] text-base font-extrabold tracking-[0.06em] text-white uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
                        {title}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Left / Right Wheel Controls (mobile flanking arrows + desktop showcase arrows) */}
          <div className="pointer-events-none absolute inset-y-0 left-2 z-[90] flex items-center">
            <div className="pointer-events-auto">
              <GsapFlairButton
                direction="prev"
                label="Spin wheel backward"
                onClick={() => stepSideways(-1)}
              />
            </div>
          </div>

          <div className="pointer-events-none absolute inset-y-0 right-2 z-[90] flex items-center">
            <div className="pointer-events-auto">
              <GsapFlairButton
                direction="next"
                label="Spin wheel forward"
                onClick={() => stepSideways(1)}
              />
            </div>
          </div>
        </div>
      </div>

      <p className="mt-1 text-center font-sans text-xs tracking-wide text-[#aebbb5] md:hidden">
        Tap card to know more
      </p>

      <div className="mt-2 flex justify-center md:mt-10">
        <Link to="/events" className="explore-events-btn">
          EXPLORE ALL EVENTS
        </Link>
      </div>
    </section>
  );
}
