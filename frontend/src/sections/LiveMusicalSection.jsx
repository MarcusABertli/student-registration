import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { AnimatePresence, motion } from "framer-motion";
import { Calendar, Radio, Sparkles, X } from "lucide-react";
import HudEventCard from "../components/HudEventCard";
import { LIVE_MUSICAL_SHOWCASES } from "../data/eventsData";
import { FEST_CONFIG } from "../utils/festConfig";
import { prefersReducedMotion } from "../utils/animations";
import { triggerWheelHaptic } from "../utils/haptics";

const mod = (n, m) => ((n % m) + m) % m;

function shortestCircularDelta(fromPos, toIndex, length) {
  if (!length) return 0;
  let d = mod(toIndex - mod(fromPos, length), length);
  if (d > length / 2) d -= length;
  return d;
}

export default function LiveMusicalSection() {
  const [activeShow, setActiveShow] = useState(null);
  const [activeSlot, setActiveSlot] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const reduced = prefersReducedMotion();
  const viewportRef = useRef(null);
  const slotRefs = useRef([]);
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
    isTouch: false,
  });

  // Build individual performer + night cards for a rich 8-card sideways spinning wheel loop
  const proShowCards = useMemo(() => {
    const base = LIVE_MUSICAL_SHOWCASES.map((show) => ({
      ...show,
      cardId: show.id,
      cardTitle: show.day === 1 ? "DJ SIBIN LIVE NIGHT" : "MEGA MUSICAL FINALE",
      cardSubtitle: show.artists.join(" • "),
      topTag: show.dayCode,
      prizeText: show.day === 1 ? "15 JAN · NIGHT" : "16 JAN · FINALE",
    }));

    const featured = [
      {
        ...LIVE_MUSICAL_SHOWCASES[0],
        cardId: "artist-dj-sibin",
        cardTitle: "DJ SIBIN",
        cardSubtitle: "Day 01 Electronic Arena Takeover • 15 January 2027",
        topTag: "PRO SHOW // 01",
        prizeText: "DAY 01 HEADLINER",
      },
      {
        ...LIVE_MUSICAL_SHOWCASES[1],
        cardId: "artist-thekkinkadu",
        cardTitle: "THEKKINKADU BAND",
        cardSubtitle: "Live Folk-Fusion Band • Day 02 Mega Musical Finale",
        topTag: "PRO SHOW // 02",
        prizeText: "DAY 02 LIVE BAND",
      },
      {
        ...LIVE_MUSICAL_SHOWCASES[1],
        cardId: "artist-attam",
        cardTitle: "ATTAM KALASAMITHY",
        cardSubtitle: "High-Energy Percussion & Ensemble • 16 January 2027",
        topTag: "PRO SHOW // 03",
        prizeText: "PERCUSSION",
      },
      {
        ...LIVE_MUSICAL_SHOWCASES[1],
        cardId: "artist-jassi",
        cardTitle: "JASSI GIFT",
        cardSubtitle: "Celebrity Playback Star Night • Day 02 Grand Finale",
        topTag: "PRO SHOW // 04",
        prizeText: "STAR FINALE",
      },
    ];

    // Repeat cleanly to form an 8-card continuous loop
    const combined = [...base, ...featured];
    return combined;
  }, []);

  const slotCount = proShowCards.length;

  useEffect(() => {
    if (!activeShow) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setActiveShow(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeShow]);

  const getStepPx = useCallback(() => {
    const vw = viewportRef.current?.clientWidth || window.innerWidth;
    if (vw < 640) return 190;
    if (vw < 1024) return 245;
    return 275;
  }, []);

  const renderWheel = useCallback(
    (pos, hapticOnChange = false) => {
      const viewport = viewportRef.current;
      if (!viewport || !slotCount) return;

      const vw = viewport.clientWidth;
      const cardW = vw < 640 ? 270 : 296;
      const stepPx = getStepPx();
      const centerX = Math.max(12, (vw - cardW) * 0.5);
      const maxVisibleHalf = Math.max(2.4, Math.min(slotCount / 2 - 0.15, vw / stepPx + 0.6));

      const nextIdx = mod(Math.round(pos), slotCount);
      if (nextIdx !== activeSlotRef.current) {
        activeSlotRef.current = nextIdx;
        setActiveSlot(nextIdx);
        if (hapticOnChange) {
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
        const y = absD < 0.3 ? -6 : Math.min(26, absD * 7);
        const z = -absD * 55;
        const rotateY = Math.max(-28, Math.min(28, -delta * 8));
        const scale = Math.max(0.76, 1.03 - absD * 0.085);

        let opacity = 1;
        if (absD > maxVisibleHalf - 0.85) {
          opacity = Math.max(0, 1 - (absD - (maxVisibleHalf - 0.85)) / 0.85);
        }

        const zIdx = Math.max(1, 80 - Math.round(absD * 8));
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${rotateY.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        el.style.zIndex = String(zIdx);
        el.style.opacity = opacity.toFixed(3);
        el.style.pointerEvents = opacity > 0.25 ? "auto" : "none";
      }
    },
    [slotCount, getStepPx]
  );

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
        renderWheel(wheelPosRef.current, false);
        return;
      }

      snapTweenRef.current = gsap.to(proxy, {
        pos: target,
        duration: Math.min(0.9, Math.max(0.45, Math.abs(delta) * 0.16 + 0.42)),
        ease: "power3.out",
        onUpdate: () => {
          wheelPosRef.current = mod(proxy.pos, slotCount);
          renderWheel(wheelPosRef.current, false);
        },
        onComplete: () => {
          wheelPosRef.current = mod(targetSlot, slotCount);
          renderWheel(wheelPosRef.current, false);
          if (dragRef.current.isTouch) triggerWheelHaptic("settle");
        },
      });
    },
    [slotCount, reduced, renderWheel]
  );

  useEffect(() => {
    renderWheel(0, false);
    const onResize = () => renderWheel(wheelPosRef.current, false);
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, [renderWheel]);

  useEffect(() => {
    if (!slotCount) return undefined;
    let lastTime = performance.now();

    const tick = () => {
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
      lastTime = now;

      if (!spinningCoastRef.current || dragRef.current.active) return;

      const v = velocityRef.current;
      if (Math.abs(v) > 0.28) {
        wheelPosRef.current = mod(wheelPosRef.current + v * dt, slotCount);
        velocityRef.current = v * Math.exp(-2.8 * dt);
        renderWheel(wheelPosRef.current, dragRef.current.isTouch);
      } else {
        spinningCoastRef.current = false;
        velocityRef.current = 0;
        spinToSlot(mod(Math.round(wheelPosRef.current), slotCount));
      }
    };

    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      snapTweenRef.current?.kill();
    };
  }, [slotCount, renderWheel, spinToSlot]);

  const handlePointerDown = (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (e.target.closest("button.cogni-view-brackets")) return;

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
    const instVel = Math.max(-24, Math.min(24, deltaCards / dt));
    velocityRef.current = velocityRef.current * 0.42 + instVel * 0.58;

    drag.lastX = e.clientX;
    drag.lastTime = now;
    drag.totalMove += Math.abs(dx);

    renderWheel(wheelPosRef.current, drag.isTouch);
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
      // Ignore
    }

    if (cancelled) {
      spinToSlot(mod(Math.round(wheelPosRef.current), slotCount));
      return;
    }

    const idleMs = performance.now() - drag.lastTime;
    if (idleMs > 90) {
      velocityRef.current *= Math.max(0, 1 - (idleMs - 90) / 140);
    }

    if (drag.totalMove >= 7 && Math.abs(velocityRef.current) > 0.35 && !reduced) {
      spinningCoastRef.current = true;
    } else if (drag.totalMove >= 7) {
      spinToSlot(mod(Math.round(wheelPosRef.current), slotCount));
    }
  };

  const safeActive = mod(activeSlot, slotCount);

  return (
    <section
      id="live-musical"
      className="live-musical-section relative z-[2] w-full scroll-mt-24 py-8 sm:py-12"
    >
      <div className="section-heading-wrapper">
        <div className="section-heading-text-group">
          <span className="section-heading-subtext text-[#00ff9c]">
            NIGHT SHOWCASES · HOLD &amp; SPIN SIDEWAYS
          </span>
          <h2 data-wave-text className="section-heading-text">
            LIVE MUSICAL PERFORMANCES
          </h2>
        </div>
        <div className="section-heading-line" />
        <span className="section-heading-year">
          {FEST_CONFIG.festBrand} {FEST_CONFIG.festYear}
        </span>
      </div>

      {/* Hold & Drag Sideways Spinning Wheel Using Event Card Design */}
      <div
        ref={viewportRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(e) => finishDrag(e, false)}
        onPointerCancel={(e) => finishDrag(e, true)}
        className={`relative mx-auto h-[490px] w-full max-w-[1440px] touch-pan-y select-none overflow-hidden ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
        style={{ perspective: "1300px" }}
        aria-roledescription="carousel"
        aria-label="Pro Shows spinning wheel — drag sideways to spin or click View Details"
      >
        {proShowCards.map((item, idx) => (
          <div
            key={item.cardId}
            ref={(el) => {
              slotRefs.current[idx] = el;
            }}
            className="absolute top-1/2 left-0 -mt-[216px] w-[270px] will-change-transform sm:w-[296px]"
            style={{ transformStyle: "preserve-3d" }}
          >
            <HudEventCard
              event={{
                id: item.cardId,
                event_name: item.cardTitle,
                title: item.cardTitle,
                subtitle: item.cardSubtitle,
                category: item.topTag,
                prize_pool: item.prizeText,
                day: item.day,
              }}
              index={idx}
              posterSrc={item.poster}
              topLabelOverride={item.topTag}
              prizeLabel="CONCERT NIGHT"
              prizeValueOverride={item.prizeText}
              actionLabel="VIEW DETAILS"
              onSelect={() => {
                if (dragRef.current.totalMove < 7) {
                  if (idx === safeActive) {
                    setActiveShow(item);
                  } else {
                    spinToSlot(idx);
                  }
                }
              }}
            />
          </div>
        ))}
      </div>

      <div className="mt-2 flex items-center justify-center gap-4 px-4">
        <button
          type="button"
          onClick={() => spinToSlot(mod(safeActive - 1, slotCount))}
          className="doom-sound-btn px-4 py-2 text-xs"
        >
          ◄ Prev Act
        </button>
        <span className="font-mono text-xs tracking-[0.22em] text-[#9dffd6]/80 uppercase">
          {String(safeActive + 1).padStart(2, "0")} / {String(slotCount).padStart(2, "0")}
        </span>
        <button
          type="button"
          onClick={() => spinToSlot(mod(safeActive + 1, slotCount))}
          className="doom-sound-btn px-4 py-2 text-xs"
        >
          Next Act ►
        </button>
      </div>

      {/* Pro Show Concert Detail Popup */}
      <AnimatePresence>
        {activeShow && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveShow(null)}
            className="fixed inset-0 z-[160] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={activeShow.headline}
              className="cogni-card-wrapper is-yellow-pop-frame !h-auto max-h-[88vh] w-full max-w-md overflow-y-auto"
            >
              <button
                type="button"
                aria-label="Close showcase details"
                onClick={() => setActiveShow(null)}
                className="absolute top-3 right-3 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-[#00ff9c]/45 bg-black/85 text-white hover:border-[#fac738] hover:text-[#fac738]"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="relative aspect-[16/12] w-full overflow-hidden bg-black">
                <img
                  src={activeShow.poster}
                  alt={activeShow.posterAlt}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#030f0a] via-transparent to-black/25" />
              </div>

              <div className="space-y-4 p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#00ff9c]/55 bg-[#00ff9c]/15 px-3 py-1 font-mono text-[11px] font-bold text-[#9dffd6] uppercase">
                    <Radio className="h-3 w-3 text-[#00ff9c]" />
                    {activeShow.heading}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#fac738]">
                    <Calendar className="h-3 w-3" />
                    {activeShow.day === 1 ? "15 January 2027" : "16 January 2027"}
                  </span>
                </div>

                <h3 className="font-display text-xl font-bold tracking-wider text-[#eafff6] uppercase">
                  {activeShow.headline}
                </h3>

                <div className="flex flex-wrap gap-2">
                  {activeShow.artists.map((artist) => (
                    <span
                      key={artist}
                      className="inline-flex items-center gap-1 rounded-[2px] border border-[#00ff9c]/45 bg-[#00ff9c]/10 px-2.5 py-1 font-['Chakra_Petch',sans-serif] text-xs font-bold text-[#9dffd6] uppercase"
                    >
                      <Sparkles className="h-3 w-3 text-[#00ff9c]" />
                      {artist}
                    </span>
                  ))}
                </div>

                <p className="text-sm leading-relaxed text-[#b8ccc3]">
                  {activeShow.supportingText}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
