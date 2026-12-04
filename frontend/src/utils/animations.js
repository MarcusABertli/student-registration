import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export const fadeUpVariant = {
  hidden: { opacity: 0, y: 28 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      delay,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
};

export const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.05,
    },
  },
};

export const scaleRevealVariant = {
  hidden: { opacity: 0, scale: 0.94, y: 18 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  },
};

export function registerGsapReveal(elements, options = {}) {
  if (prefersReducedMotion() || !elements) return () => {};
  const ctx = gsap.context(() => {
    gsap.fromTo(
      elements,
      { y: options.y ?? 36, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: options.duration ?? 0.75,
        stagger: options.stagger ?? 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: options.trigger || elements,
          start: options.start || "top 84%",
          once: true,
        },
      }
    );
  });
  return () => ctx.revert();
}

/**
 * Lightweight Lenis-equivalent smooth wheel momentum controller synced with GSAP ticker.
 * Smooths discrete desktop mouse-wheel ticks while never blocking trackpads, modals,
 * horizontal carousels, native scrollbar drags, or prefers-reduced-motion.
 */
export function initSmoothWheelScroll() {
  if (typeof window === "undefined" || prefersReducedMotion()) return () => {};
  if (window.matchMedia("(pointer: coarse)").matches) return () => {};

  let targetY = window.scrollY;
  let currentY = window.scrollY;
  let active = false;
  let lastTick = performance.now();

  const onWheel = (e) => {
    if (e.defaultPrevented || e.ctrlKey) return;
    if (Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
    const hit = e.target;
    if (hit && typeof hit.closest === "function") {
      if (hit.closest('[role="dialog"], .sliider, .mobile-drawer-panel, textarea, select')) {
        return;
      }
    }
    e.preventDefault();
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    if (!active) {
      currentY = window.scrollY;
      targetY = currentY;
      lastTick = performance.now();
    }
    targetY = Math.max(0, Math.min(maxScroll, targetY + e.deltaY));
    active = true;
  };

  const onNativeScroll = () => {
    // Ignore native scroll events emitted by our own ticker-driven window.scrollTo
    if (active && Math.abs(window.scrollY - currentY) <= 2.5) return;
    targetY = window.scrollY;
    currentY = window.scrollY;
    active = false;
  };

  const tick = () => {
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTick) * 0.001));
    lastTick = now;
    if (!active) return;

    const alpha = 1 - Math.exp(-dt * 8.5);
    currentY += (targetY - currentY) * alpha;
    if (Math.abs(targetY - currentY) < 0.4) {
      currentY = targetY;
      active = false;
    }

    window.scrollTo(0, currentY);
    ScrollTrigger.update();
  };

  window.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("scroll", onNativeScroll, { passive: true });
  gsap.ticker.add(tick);

  return () => {
    window.removeEventListener("wheel", onWheel);
    window.removeEventListener("scroll", onNativeScroll);
    gsap.ticker.remove(tick);
  };
}
