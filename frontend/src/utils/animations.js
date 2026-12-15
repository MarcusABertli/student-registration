import gsap from "gsap";
import Lenis from "lenis";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const scrollSubscribers = new Set();
let nativeScrollWired = false;
let nativeRafId = 0;
let docResizeObserver = null;

export function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

let lenisInstance = null;

export function getLenisInstance() {
  return lenisInstance;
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
  lenisInstance?.stop();
}

export function resumeSmoothScroll() {
  lenisInstance?.start();
}

export function getScrollState() {
  if (typeof window === "undefined") {
    return { scrollY: 0, maxScroll: 0, progress: 0, velocity: 0 };
  }
  const scrollY = window.scrollY;
  const maxScroll = Math.max(
    0,
    document.documentElement.scrollHeight - window.innerHeight
  );
  const progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
  return { scrollY, maxScroll, progress, velocity: lenisInstance?.velocity ?? 0 };
}

function emitScrollSubscribers() {
  if (!scrollSubscribers.size) return;
  const state = getScrollState();
  scrollSubscribers.forEach((fn) => fn(state));
}

function wireNativeScrollFallback() {
  if (nativeScrollWired || typeof window === "undefined") return;
  nativeScrollWired = true;
  const onNativeScroll = () => {
    if (nativeRafId) return;
    nativeRafId = requestAnimationFrame(() => {
      nativeRafId = 0;
      // With Lenis active, ScrollTrigger updates from lenis.on("scroll")
      // on the GSAP ticker — do not update it twice per frame.
      if (!lenisInstance) ScrollTrigger.update();
      emitScrollSubscribers();
    });
  };
  const onNativeResize = () => {
    if (!nativeRafId) {
      nativeRafId = requestAnimationFrame(() => {
        nativeRafId = 0;
        ScrollTrigger.refresh();
        emitScrollSubscribers();
      });
    }
  };
  window.addEventListener("scroll", onNativeScroll, { passive: true });
  window.addEventListener("resize", onNativeResize, { passive: true });
  if (typeof ResizeObserver !== "undefined" && document.body) {
    docResizeObserver = new ResizeObserver(() => {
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
 * Programmatic scroll helper using native browser scrolling.
 */
export function scrollToTarget(target, options = {}) {
  if (typeof window === "undefined") return;
  const { immediate = false, offset = 0 } = options;
  const behavior = immediate || prefersReducedMotion() ? "instant" : "smooth";
  if (lenisInstance && !prefersReducedMotion()) {
    lenisInstance.scrollTo(target, {
      offset,
      immediate: behavior === "instant",
      duration: options.duration ?? 1.15,
    });
    return;
  }
  if (typeof target === "number") {
    window.scrollTo({
      top: Math.max(0, target + offset),
      behavior,
    });
    return;
  }
  const el = typeof target === "string" ? document.querySelector(target) : target;
  if (!el) return;
  const top = Math.max(0, window.scrollY + el.getBoundingClientRect().top + offset);
  window.scrollTo({ top, behavior });
}

/**
 * Smooth scrolling with the reference timing (avengers-doomsday-xi):
 * Lenis duration 1.15s, cubic ease-out, lerp 0.1, wheel 1, touch 1.4.
 * Native scroll events still fire, so subscribeScroll keeps working.
 */
export function initSmoothWheelScroll() {
  if (typeof window === "undefined" || prefersReducedMotion()) return () => {};
  wireNativeScrollFallback();
  if (lenisInstance) return () => {};
  const lenis = new Lenis({
    duration: 1.15,
    easing: (t) => 1 - Math.pow(1 - t, 3),
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.4,
    lerp: 0.1,
  });
  lenisInstance = lenis;
  // Synchronize GSAP and Lenis on one clock, like the reference site.
  lenis.on("scroll", ScrollTrigger.update);
  const raf = (time) => lenis.raf(time * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);
  return () => {
    gsap.ticker.remove(raf);
    lenis.destroy();
    if (lenisInstance === lenis) lenisInstance = null;
  };
}
