import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { prefersReducedMotion } from "../utils/animations";

const mod = (n, m) => ((n % m) + m) % m;

function shortestCircularDelta(fromPos, toIndex, length) {
  if (!length) return 0;
  let d = mod(toIndex - mod(fromPos, length), length);
  if (d > length / 2) d -= length;
  return d;
}

function CommitteePortraitStrip({ members, alt, initials }) {
  const [failedMap, setFailedMap] = useState({});
  const list = members?.length
    ? members
    : [{ name: alt, photo: null, initials }];

  return (
    <div className="relative flex h-full w-full overflow-hidden bg-[#020805]">
      {list.map((m, idx) => {
        const key = m.photo || `${m.name}-${idx}`;
        const hasPhoto = Boolean(m.photo) && !failedMap[key];
        return (
          <div
            key={key}
            className="relative flex h-full flex-1 items-center justify-center overflow-hidden border-r border-[#00ff9c]/15 last:border-r-0"
          >
            {hasPhoto ? (
              <img
                src={m.photo}
                alt={m.name || alt}
                loading="lazy"
                draggable={false}
                onError={() =>
                  setFailedMap((prev) => ({ ...prev, [key]: true }))
                }
                className="h-full w-full object-cover object-top transition-transform duration-500"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_50%_30%,rgba(0,255,156,0.22),rgba(2,8,5,0.98))]">
                <span className="font-['Anton',sans-serif] text-4xl tracking-wider text-[#9dffd6]">
                  {m.initials || initials}
                </span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function FlairNavButton({ direction, onClick, label }) {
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

export default function CommitteesPolygonWheel({
  committees = [],
  activeIdx = 0,
  autoAdvance = true,
  dwellMs = 3400,
  onActiveChange,
}) {
  const reduced = prefersReducedMotion();
  const viewportRef = useRef(null);
  const slotRefs = useRef([]);

  const [hoveredSlot, setHoveredSlot] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const count = committees.length;

  // Duplicate short arrays so there are always cards filling left and right flanks cleanly
  const loopSlots = useMemo(() => {
    if (!count) return [];
    const minSlots = 9;
    const copies = count < minSlots ? Math.ceil(minSlots / count) : 1;
    const out = [];
    for (let c = 0; c < copies; c += 1) {
      committees.forEach((item, itemIdx) => {
        out.push({
          item,
          itemIdx,
          slotKey: `${item.no || itemIdx}-c${c}`,
        });
      });
    }
    return out;
  }, [committees, count]);

  const slotCount = loopSlots.length;

  const wheelPosRef = useRef(activeIdx);
  const velocityRef = useRef(0);
  const spinningCoastRef = useRef(false);
  const snapTweenRef = useRef(null);
  const currentSlotRef = useRef(activeIdx);
  const onActiveChangeRef = useRef(onActiveChange);
  const spinToSlotRef = useRef(null);
  const [safeSlotState, setSafeSlotState] = useState(0);

  useEffect(() => {
    onActiveChangeRef.current = onActiveChange;
  }, [onActiveChange]);
  const dragRef = useRef({
    active: false,
    pointerId: null,
    startX: 0,
    lastX: 0,
    lastTime: 0,
    totalMove: 0,
    downSlot: null,
    isTouch: false,
  });

  const getStepPx = useCallback(() => {
    const vw = viewportRef.current?.clientWidth || window.innerWidth;
    if (vw < 640) return 132;
    if (vw < 1024) return 158;
    return 174;
  }, []);

  // Centered 3D Polygon Wheel: huge center card flanked symmetrically by shrinking cards on both sides
  const renderWheelSlots = useCallback(
    (pos) => {
      const viewport = viewportRef.current;
      if (!viewport || !slotCount) return;

      const vw = viewport.clientWidth;
      const isNarrow = vw < 640;
      const cardW = isNarrow ? 176 : vw < 1024 ? 196 : 214;
      const stepPx = getStepPx();
      const centerX = (vw - cardW) * 0.5;
      const maxVisibleHalf = Math.max(2.4, Math.min(slotCount / 2 - 0.15, (vw * 0.54) / stepPx + 0.6));

      const nearestSlot = mod(Math.round(pos), slotCount);
      if (nearestSlot !== currentSlotRef.current) {
        currentSlotRef.current = nearestSlot;
        setSafeSlotState(nearestSlot);
        const itemIdx = loopSlots[nearestSlot]?.itemIdx ?? 0;
        onActiveChangeRef.current?.(itemIdx);
      }

      for (let i = 0; i < slotCount; i += 1) {
        const el = slotRefs.current[i];
        if (!el) continue;

        let delta = mod(i - pos, slotCount);
        if (delta > slotCount / 2) delta -= slotCount;

        const absD = Math.abs(delta);
        const sign = Math.sign(delta);

        // Give the huge center card extra breathing room so immediate neighbors flank cleanly
        const centerClearance = sign * Math.min(1, absD) * (isNarrow ? 16 : 34);
        const x = centerX + delta * stepPx + centerClearance;

        // Taper smoothly on both sides: huge in center (~1.16x), progressively smaller in wings
        const centerScale = isNarrow ? 1.1 : 1.16;
        const tCenter = Math.max(0, 1 - absD);
        const outerScale = Math.max(0.48, (isNarrow ? 0.84 : 0.88) - Math.max(0, absD - 0.5) * 0.15);
        const scale = outerScale + (centerScale - outerScale) * (tCenter * tCenter);

        const y = Math.min(24, absD * 8) - tCenter * 4;
        const z = tCenter * 48 - absD * 50;
        const rotateY = Math.max(-34, Math.min(34, -delta * 9.5));

        let opacity = 1;
        if (absD > maxVisibleHalf - 1.0) {
          opacity = Math.max(0, 1 - (absD - (maxVisibleHalf - 1.0)) / 1.0);
        }

        const zIdx = Math.max(1, 90 - Math.round(absD * 8));
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${rotateY.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        el.style.zIndex = String(zIdx);
        el.style.opacity = opacity.toFixed(3);
        el.style.visibility = opacity > 0.01 ? "visible" : "hidden";
        el.style.pointerEvents = opacity > 0.2 ? "auto" : "none";
      }
    },
    [slotCount, loopSlots, getStepPx]
  );

  const spinToSlot = useCallback(
    (targetSlot, { duration } = {}) => {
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
        duration:
          duration || Math.min(0.95, Math.max(0.58, Math.abs(delta) * 0.18 + 0.45)),
        ease: "power3.out",
        onUpdate: () => {
          wheelPosRef.current = mod(proxy.pos, slotCount);
          renderWheelSlots(wheelPosRef.current);
        },
        onComplete: () => {
          wheelPosRef.current = mod(targetSlot, slotCount);
          renderWheelSlots(wheelPosRef.current);
          dragRef.current.isTouch = false;
        },
      });
    },
    [slotCount, reduced, renderWheelSlots]
  );

  spinToSlotRef.current = spinToSlot;

  // Sync external prev/next/chip selection into wheel position without fighting active spins
  useEffect(() => {
    if (!slotCount || dragRef.current.active || spinningCoastRef.current) return;
    const currentItemIdx = loopSlots[currentSlotRef.current]?.itemIdx ?? 0;
    if (activeIdx !== currentItemIdx) {
      const targetSlot = loopSlots.findIndex((s) => s.itemIdx === activeIdx);
      if (targetSlot >= 0) {
        spinToSlot(targetSlot);
      }
    }
  }, [activeIdx, slotCount, loopSlots, spinToSlot]);

  useEffect(() => {
    const onResize = () => renderWheelSlots(wheelPosRef.current);
    onResize();
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, [renderWheelSlots]);

  // Inertial spinning-wheel physics ticker
  useEffect(() => {
    if (!slotCount) return undefined;
    let lastTime = performance.now();

    const tick = () => {
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
      lastTime = now;

      if (!spinningCoastRef.current || dragRef.current.active) return;

      const v = velocityRef.current;
      if (Math.abs(v) > 0.3) {
        wheelPosRef.current = mod(wheelPosRef.current + v * dt, slotCount);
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

  const hoveringSideCard = hoveredSlot !== null && hoveredSlot !== safeSlotState;

  // Advance one card at a time cleanly while visible in viewport, spending dwellMs in center
  useEffect(() => {
    if (!autoAdvance || reduced || slotCount <= 1) return undefined;
    if (hoveringSideCard || isDragging || spinningCoastRef.current) return undefined;

    let intervalId = 0;
    let initialId = 0;
    let isInView = typeof IntersectionObserver === "undefined";

    const stepNext = () => {
      if (!isInView || document.hidden || dragRef.current.active || spinningCoastRef.current) return;
      const base = Math.round(wheelPosRef.current);
      spinToSlotRef.current?.(mod(base + 1, slotCount), { duration: 0.84 });
    };

    const startTimers = () => {
      if (initialId || intervalId) return;
      initialId = window.setTimeout(() => {
        initialId = 0;
        stepNext();
        intervalId = window.setInterval(stepNext, dwellMs);
      }, Math.min(1200, dwellMs));
    };

    const stopTimers = () => {
      if (initialId) {
        window.clearTimeout(initialId);
        initialId = 0;
      }
      if (intervalId) {
        window.clearInterval(intervalId);
        intervalId = 0;
      }
    };

    let io = null;
    if (typeof IntersectionObserver !== "undefined" && viewportRef.current) {
      io = new IntersectionObserver(
        ([entry]) => {
          isInView = Boolean(entry?.isIntersecting);
          if (isInView) startTimers();
          else stopTimers();
        },
        { rootMargin: "150px 0px" }
      );
      io.observe(viewportRef.current);
    } else {
      startTimers();
    }

    return () => {
      io?.disconnect();
      stopTimers();
    };
  }, [autoAdvance, reduced, slotCount, hoveringSideCard, isDragging, dwellMs]);

  const stepSideways = (delta) => {
    if (!slotCount) return;
    const base = Math.round(wheelPosRef.current);
    spinToSlot(mod(base + delta, slotCount));
  };

  const handlePointerDown = (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (e.target.closest(".gsap-stroke-btn")) return;

    const slotEl = e.target.closest("[data-committee-slot]");
    const downSlot = slotEl ? Number(slotEl.dataset.committeeSlot) : null;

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
    const deltaCards = -dx / getStepPx();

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
      // Ignore capture errors
    }

    if (cancelled) {
      spinToSlot(mod(Math.round(wheelPosRef.current), slotCount));
      return;
    }

    if (drag.totalMove < 7 && drag.downSlot !== null) {
      spinToSlot(drag.downSlot);
      return;
    }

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

  const safeCurrentSlot = slotCount ? mod(currentSlotRef.current, slotCount) : 0;

  return (
    <div
      ref={viewportRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(e) => finishDrag(e, false)}
      onPointerCancel={(e) => finishDrag(e, true)}
      onPointerLeave={() => setHoveredSlot(null)}
      className={`committee-wheel-viewport ${isDragging ? "is-dragging" : ""}`}
      aria-roledescription="carousel"
      aria-label="Event committees polygon spinning wheel — drag sideways to spin or hover a card"
    >
      {loopSlots.map(({ item, slotKey }, idx) => {
        const isActive = idx === safeCurrentSlot;
        const isHovered = hoveredSlot === idx;
        const members = item.members || [
          { name: item.faculty, photo: item.photo, initials: item.initials },
        ];

        return (
          <div
            key={slotKey}
            ref={(el) => {
              slotRefs.current[idx] = el;
            }}
            data-committee-slot={idx}
            className="committee-wheel-slot"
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
                  spinToSlot(idx);
                } else if (e.key === "ArrowRight") {
                  e.preventDefault();
                  stepSideways(1);
                } else if (e.key === "ArrowLeft") {
                  e.preventDefault();
                  stepSideways(-1);
                }
              }}
              className={`committee-polygon-card ${isActive ? "active" : ""} ${
                isHovered ? "is-hovered" : ""
              }`}
              aria-label={`${item.committee} — ${item.faculty}`}
            >
              <div className="committee-polygon-inner">
                <CommitteePortraitStrip
                  members={members}
                  alt={item.faculty}
                  initials={item.initials}
                />

                <div
                  className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
                    isActive || isHovered
                      ? "bg-gradient-to-t from-[#020a07]/95 via-[#020a07]/25 to-[#00ff9c]/10"
                      : "bg-gradient-to-t from-[#020a07]/95 via-black/45 to-[#00ff9c]/5"
                  }`}
                />

                <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3.5 sm:p-4">
                  <span className="block font-mono text-[9px] font-bold tracking-[0.22em] text-[#9dffd6]/85 uppercase">
                    {isActive ? "IN CENTER FOCUS" : isHovered ? "CLICK TO FOCUS" : "COMMITTEE"}
                  </span>
                  <h4 className="mt-0.5 line-clamp-2 font-['Anton',sans-serif] text-base leading-tight tracking-[0.02em] text-[#eafff6] uppercase sm:text-lg">
                    {item.committee}
                  </h4>
                  <p className="mt-1 truncate font-['Chakra_Petch',sans-serif] text-xs font-semibold text-[#00ff9c]">
                    {item.faculty}
                  </p>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Left / Right Spin Buttons */}
      <div className="pointer-events-none absolute inset-y-0 left-3 z-[95] hidden items-center md:flex">
        <div className="pointer-events-auto">
          <FlairNavButton
            direction="prev"
            label="Spin committees wheel left"
            onClick={() => stepSideways(-1)}
          />
        </div>
      </div>

      <div className="pointer-events-none absolute inset-y-0 right-3 z-[95] hidden items-center md:flex">
        <div className="pointer-events-auto">
          <FlairNavButton
            direction="next"
            label="Spin committees wheel right"
            onClick={() => stepSideways(1)}
          />
        </div>
      </div>
    </div>
  );
}
