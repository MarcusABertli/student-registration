import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

let activeLenisInstance = null;
const scrollSubscribers = new Set();
let nativeScrollWired = false;
let nativeRafId = 0;
let docResizeObserver = null;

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

export function getLenisInstance() {
  return activeLenisInstance;
}

const bgWaveOccluders = new Set();
const bgWaveListeners = new Set();

export function setBgWaveOccluded(sourceKey, occluded) {
  if (!sourceKey) return;
  const before = bgWaveOccluders.size > 0;
  if (occluded) bgWaveOccluders.add(sourceKey);
  else bgWaveOccluders.delete(sourceKey);
  const after = bgWaveOccluders.size > 0;
  if (before !== after) {
    bgWaveListeners.forEach((fn) => fn(after));
  }
}

export function isBgWaveOccluded() {
  return bgWaveOccluders.size > 0;
}

export function subscribeBgWaveOcclusion(listener) {
  if (typeof listener !== "function") return () => {};
  bgWaveListeners.add(listener);
  listener(bgWaveOccluders.size > 0);
  return () => {
    bgWaveListeners.delete(listener);
  };
}

export function pauseSmoothScroll() {
  activeLenisInstance?.stop();
}

export function resumeSmoothScroll() {
  activeLenisInstance?.start();
}

export function getScrollState() {
  if (typeof window === "undefined") {
    return { scrollY: 0, maxScroll: 0, progress: 0, velocity: 0 };
  }
  const lenis = activeLenisInstance;
  const scrollY = lenis ? lenis.scroll : window.scrollY;
  const maxScroll = Math.max(
    0,
    lenis && Number.isFinite(lenis.limit)
      ? lenis.limit
      : document.documentElement.scrollHeight - window.innerHeight
  );
  const progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
  const velocity = lenis ? lenis.velocity : 0;
  return { scrollY, maxScroll, progress, velocity };
}

function emitScrollSubscribers() {
  if (!scrollSubscribers.size) return;
  const state = getScrollState();
  scrollSubscribers.forEach((fn) => fn(state));
}

function wireNativeScrollFallback() {
  if (nativeScrollWired || typeof window === "undefined") return;
  nativeScrollWired = true;
  const onNativeEvent = () => {
    // When Lenis owns scrolling, onLenisScroll emits synchronously inside GSAP's RAF tick.
    // On touch/scrollbar drags without Lenis, coalesce native events to one vsync RAF cleanly.
    if (!nativeRafId) {
      nativeRafId = requestAnimationFrame(() => {
        nativeRafId = 0;
        emitScrollSubscribers();
      });
    }
  };
  window.addEventListener("scroll", onNativeEvent, { passive: true });
  window.addEventListener("resize", onNativeEvent, { passive: true });
  if (typeof ResizeObserver !== "undefined" && document.body) {
    docResizeObserver = new ResizeObserver(() => {
      activeLenisInstance?.resize();
      ScrollTrigger.refresh();
      emitScrollSubscribers();
    });
    docResizeObserver.observe(document.body);
  }
}

/**
 * Subscribe any scroll-driven section or HUD to one authoritative scroll stream.
 */
export function subscribeScroll(listener) {
  if (typeof listener !== "function") return () => {};
  wireNativeScrollFallback();
  scrollSubscribers.add(listener);
  listener(getScrollState());
  return () => {
    scrollSubscribers.delete(listener);
    if (!scrollSubscribers.size && docResizeObserver) {
      docResizeObserver.disconnect();
      docResizeObserver = null;
    }
  };
}

/**
 * Scroll cleanly through Lenis when active (avoiding competing browser smooth scroll).
 */
export function scrollToTarget(target, options = {}) {
  if (typeof window === "undefined") return;
  const { immediate = false, duration = 1.0, offset = 0 } = options;
  const lenis = activeLenisInstance;
  if (lenis) {
    lenis.scrollTo(target, { immediate, duration, offset });
    return;
  }
  if (typeof target === "number") {
    window.scrollTo({
      top: Math.max(0, target + offset),
      behavior: immediate ? "instant" : "smooth",
    });
    return;
  }
  const el = typeof target === "string" ? document.querySelector(target) : target;
  if (!el) return;
  const top = Math.max(0, window.scrollY + el.getBoundingClientRect().top + offset);
  window.scrollTo({ top, behavior: immediate ? "instant" : "smooth" });
}

/**
 * Official Lenis smooth scroll controller synced to GSAP ticker and ScrollTrigger.
 * Skips dialogs, horizontal wheel carousels, selects, and reduced-motion environments.
 */
export function initSmoothWheelScroll() {
  if (typeof window === "undefined" || prefersReducedMotion()) return () => {};
  if (window.matchMedia("(pointer: coarse)").matches) return () => {};

  wireNativeScrollFallback();

  const lenis = new Lenis({
    duration: 1.05,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.4,
    prevent: (node) => {
      if (!node || typeof node.closest !== "function") return false;
      return Boolean(
        node.closest(
          '[role="dialog"], [data-lenis-prevent], .sliider, .mobile-drawer-panel, textarea, select'
        )
      );
    },
  });

  activeLenisInstance = lenis;
  const onLenisScroll = () => {
    if (nativeRafId) {
      cancelAnimationFrame(nativeRafId);
      nativeRafId = 0;
    }
    ScrollTrigger.update();
    emitScrollSubscribers();
  };
  lenis.on("scroll", onLenisScroll);

  const tick = (time) => {
    lenis.raf(time * 1000);
  };

  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  return () => {
    lenis.off("scroll", onLenisScroll);
    gsap.ticker.remove(tick);
    lenis.destroy();
    if (activeLenisInstance === lenis) {
      activeLenisInstance = null;
    }
  };
}
