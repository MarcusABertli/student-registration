import { useEffect, useRef, useState } from "react";
import { useEventHeroMedia } from "../hooks/useEventHeroMedia";
import { getEventVisualMeta, formatEventFee, formatEventTeamBadge } from "../data/eventsData";
import { prefersReducedMotion, scrollToTarget, setBgWaveOccluded, subscribeScroll } from "../utils/animations";

const dayLabel = (day) =>
  day === 1
    ? "DAY 01 · SCHOOL LEVEL · 15 JAN"
    : day === 2
      ? "DAY 02 · COLLEGE LEVEL · 16 JAN"
      : "BOTH DAYS · 15 & 16 JAN";

const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));

/**
 * Full-screen Doomsday Story-Module Event Showcase.
 * Incoming events slide smoothly upward from below to stack over the previous event,
 * matching the vertical curtain stacking transition of Avengers: Doomsday.
 */
export default function EventScrollSection({ events = [], onSelectEvent }) {
  const sectionRef = useRef(null);
  const panelRefs = useRef([]);
  const dimRefs = useRef([]);
  const railFillRef = useRef(null);
  const reduced = prefersReducedMotion();

  const [active, setActive] = useState(0);
  const { photos } = useEventHeroMedia();

  const scrollToEventIndex = (idx) => {
    const section = sectionRef.current;
    if (!section || !events.length) return;
    const clamped = Math.max(0, Math.min(events.length - 1, idx));
    const total = Math.max(1, section.offsetHeight - window.innerHeight);
    const sectionTop = window.scrollY + section.getBoundingClientRect().top;
    const slice = 1 / events.length;
    const targetProgress = clamped === 0 ? slice * 0.45 : (clamped + 0.72) * slice;
    const targetY = sectionTop + targetProgress * total;
    scrollToTarget(targetY, { duration: 1.25, immediate: reduced });
  };

  useEffect(() => {
    if (!events.length) return undefined;

    const count = events.length;

    const applyProgress = (progress) => {
      const slice = 1 / count;
      const rawIdx = Math.min(count - 1, Math.floor(progress * count));

      // Compute which panel dominates view (transitions happen in first 48% of slices >= 1)
      let leadingIdx = rawIdx;
      if (rawIdx > 0) {
        const localT = clamp((progress - rawIdx * slice) / slice);
        if (localT < 0.24) leadingIdx = rawIdx - 1;
      }
      setActive((prev) => (prev === leadingIdx ? prev : leadingIdx));

      if (railFillRef.current) {
        railFillRef.current.style.transform = `scaleY(${clamp(progress, 0.03, 1).toFixed(4)})`;
      }

      if (reduced) return;

      for (let i = 0; i < count; i += 1) {
        const panel = panelRefs.current[i];
        const dim = dimRefs.current[i];
        if (!panel) continue;

        let yPct = 0;
        let dimOpacity = 0;
        let visible = true;

        if (i === 0) {
          // Panel 0 starts already covering the stage; recedes slightly as Panel 1 covers it
          if (count > 1 && progress > slice) {
            const nextLocal = clamp((progress - slice) / (slice * 0.48));
            yPct = -nextLocal * 14;
            dimOpacity = nextLocal * 0.72;
            if (nextLocal >= 1) visible = false;
          }
        } else {
          const start = i * slice;
          const enterEnd = start + slice * 0.48;
          const nextStart = (i + 1) * slice;
          const nextEnterEnd = nextStart + slice * 0.48;

          if (progress <= start) {
            yPct = 100;
            visible = false;
          } else if (progress < enterEnd) {
            const t = clamp((progress - start) / (enterEnd - start));
            // Smooth slight ease while remaining tightly linked to scroll
            const eased = t * t * (3 - 2 * t);
            yPct = (1 - eased) * 100;
          } else if (i < count - 1 && progress > nextStart) {
            const coverT = clamp((progress - nextStart) / (nextEnterEnd - nextStart));
            yPct = -coverT * 14;
            dimOpacity = coverT * 0.72;
            if (coverT >= 1) visible = false;
          }
        }

        panel.style.transform = `translate3d(0, ${yPct.toFixed(3)}%, 0)`;
        panel.style.visibility = visible ? "visible" : "hidden";
        panel.style.pointerEvents = visible && yPct < 35 ? "auto" : "none";
        if (dim) {
          dim.style.opacity = dimOpacity.toFixed(3);
        }
      }
    };

    let lastProgress = -1;
    let rafId = 0;

    const syncProgress = (force = false) => {
      rafId = 0;
      const section = sectionRef.current;
      if (!section) return;
      const total = section.offsetHeight - window.innerHeight;
      if (total <= 0) return;
      const rect = section.getBoundingClientRect();
      const coversViewport = rect.top <= 2 && rect.bottom >= window.innerHeight - 2;
      setBgWaveOccluded("event-showcase", coversViewport);
      const next = clamp(-rect.top / total);
      if (!force && Math.abs(next - lastProgress) < 0.0001) return;
      lastProgress = next;
      applyProgress(next);
    };

    const scheduleSync = () => {
      if (!rafId && !document.hidden) {
        rafId = requestAnimationFrame(() => syncProgress(false));
      }
    };

    syncProgress(true);
    const unsubScroll = subscribeScroll(scheduleSync);
    const onResize = () => syncProgress(true);
    window.addEventListener("resize", onResize, { passive: true });

    const onGotoEvent = (e) => {
      const targetEv = e?.detail?.event;
      if (!targetEv || !events.length) return;
      const idx = events.findIndex(
        (ev) =>
          (targetEv.id && ev.id === targetEv.id) ||
          (targetEv.slug && ev.slug === targetEv.slug) ||
          (ev.event_name === targetEv.event_name && Number(ev.day) === Number(targetEv.day))
      );
      if (idx >= 0) {
        scrollToEventIndex(idx);
      }
    };

    window.addEventListener("vibranze:showcase-goto", onGotoEvent);
    return () => {
      cancelAnimationFrame(rafId);
      setBgWaveOccluded("event-showcase", false);
      unsubScroll();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("vibranze:showcase-goto", onGotoEvent);
    };
  }, [events, reduced]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!events.length) return null;

  return (
    <section
      id="event-showcase"
      ref={sectionRef}
      className="relative bg-black"
      style={{ height: reduced ? "auto" : `${Math.max(440, events.length * 110)}vh` }}
      aria-label="VIBRANZA cinematic event showcase"
    >
      <div className={reduced ? "relative" : "sticky top-0 h-[100svh] w-full overflow-hidden"}>
        {events.map((ev, i) => {
          const isNear = reduced ? i === active : Math.abs(i - active) <= 2;
          const visualMeta = getEventVisualMeta(ev);
          const heroPhoto = photos.length ? photos[i % photos.length] : null;
          const src = heroPhoto || ev.poster_url || visualMeta.poster;
          const isNoDirectReg = String(ev.registration_mode || "").toUpperCase() === "NONE";
          const regOpen = !isNoDirectReg && ev.is_registration_open !== false;
          const regStatusLabel = isNoDirectReg
            ? "OPEN ENTRY"
            : regOpen
              ? "REGISTRATION OPEN"
              : "REGISTRATION CLOSED";

          if (reduced && i !== active) return null;

          return (
            <article
              key={`${ev.id || ev.slug || ev.event_name}-${i}`}
              ref={(el) => {
                panelRefs.current[i] = el;
              }}
              className="doom-story-panel will-change-transform"
              style={
                reduced
                  ? undefined
                  : {
                      position: "absolute",
                      inset: 0,
                      zIndex: i + 1,
                      transform: i === 0 ? "translate3d(0, 0%, 0)" : "translate3d(0, 100%, 0)",
                    }
              }
            >
              {isNear && (
                <img
                  src={src}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  className="doom-story-bg"
                />
              )}
              <span className="doom-story-scrim" aria-hidden="true" />
              <span className="doom-story-glow" aria-hidden="true" />
              <span className="doom-story-vignette" aria-hidden="true" />
              {/* Top glowing emerald curtain seam visible as incoming panel slides up from below */}
              <span className="doom-story-edge" aria-hidden="true" />

              {/* Top-right Counter */}
              <span className="doom-story-counter">
                {String(i + 1).padStart(2, "0")} / {String(events.length).padStart(2, "0")}
              </span>

              {/* Bottom-right Doomsday Story Content inside each curtain panel */}
              <div className="doom-story-content">
                <span className="doom-story-kicker">
                  {dayLabel(ev.day)} · {ev.category || "COMPETITION"}
                </span>

                <h2 className="doom-story-title">{ev.event_name || ev.title}</h2>
                <span className="doom-story-rule" aria-hidden="true" />

                <p className="doom-story-desc">
                  {(ev.description || ev.subtitle || "").slice(0, 220)}
                  {(ev.description || "").length > 220 ? "…" : ""}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-end gap-3 text-[11px] tracking-[0.18em] text-[#aebbb5] uppercase">
                  <span
                    className={`rounded-[2px] border px-2.5 py-1 font-bold ${
                      regOpen
                        ? "border-[#00ff9c]/60 bg-[#00ff9c]/10 text-[#00ff9c]"
                        : "border-white/25 bg-black/50 text-[#aebbb5]"
                    }`}
                  >
                    {regStatusLabel}
                  </span>
                  <span>{formatEventTeamBadge(ev)}</span>
                  <span>{formatEventFee(ev)}</span>
                  {ev.venue && <span>{ev.venue}</span>}
                </div>

                <div className="mt-5 flex flex-wrap justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectEvent?.(ev)}
                    className="doom-cta"
                  >
                    Explore &amp; Register
                  </button>
                </div>
              </div>

              {/* Dimming veil when next panel slides up over this one */}
              <span
                ref={(el) => {
                  dimRefs.current[i] = el;
                }}
                className="pointer-events-none absolute inset-0 z-[5] bg-black"
                style={{ opacity: 0 }}
                aria-hidden="true"
              />
            </article>
          );
        })}

        {/* Left Quick Controls & Progress Rail (always above rising curtain panels) */}
        <div className="absolute top-1/2 left-4 z-[80] hidden -translate-y-1/2 flex-col items-center gap-3 md:flex lg:left-8">
          <button
            type="button"
            onClick={() => scrollToEventIndex((active - 1 + events.length) % events.length)}
            aria-label="Previous event"
            className="doom-sound-btn px-2.5 py-2 text-[10px]"
          >
            ▲
          </button>
          <div className="h-32 w-[2px] overflow-hidden bg-[#9dffd6]/15">
            <div
              ref={railFillRef}
              className="h-full w-full origin-top bg-[#00ff9c]"
              style={{ transform: `scaleY(${((active + 1) / events.length).toFixed(4)})` }}
            />
          </div>
          <button
            type="button"
            onClick={() => scrollToEventIndex((active + 1) % events.length)}
            aria-label="Next event"
            className="doom-sound-btn px-2.5 py-2 text-[10px]"
          >
            ▼
          </button>
        </div>
      </div>
    </section>
  );
}
