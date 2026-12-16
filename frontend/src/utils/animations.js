import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const scrollSubscribers = new Set();
let nativeScrollWired = false;
let nativeRafId = 0;
let resizeRafId = 0;
let docResizeObserver = null;
let lenisInstance = null;
let lastEmittedState = null;

export function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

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

let smoothScrollPausedCount = 0;
const scrollLocks = new Set();
let blockScrollListenersAttached = false;

const preventScrollEvent = (e) => {
  if (scrollLocks.size > 0) {
    e.preventDefault();
  }
};

function syncScrollLocks() {
  if (typeof document === "undefined") return;
  const locked = scrollLocks.size > 0;
  if (locked) {
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    if (!blockScrollListenersAttached) {
      blockScrollListenersAttached = true;
      window.addEventListener("wheel", preventScrollEvent, { passive: false });
      window.addEventListener("touchmove", preventScrollEvent, { passive: false });
    }
    if (lenisInstance) {
      lenisInstance.stop();
    }
  } else {
    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
    if (blockScrollListenersAttached) {
      blockScrollListenersAttached = false;
      window.removeEventListener("wheel", preventScrollEvent);
      window.removeEventListener("touchmove", preventScrollEvent);
    }
    if (lenisInstance && smoothScrollPausedCount === 0) {
      lenisInstance.resize();
      lenisInstance.start();
    }
    requestAnimationFrame(() => {
      if (scrollLocks.size === 0 && smoothScrollPausedCount === 0) {
        lenisInstance?.resize();
        lenisInstance?.start();
        ScrollTrigger.refresh();
      }
    });
  }
}

export function lockScroll(sourceKey) {
  if (!sourceKey) return;
  scrollLocks.add(sourceKey);
  syncScrollLocks();
}

export function unlockScroll(sourceKey) {
  if (!sourceKey) return;
  if (!scrollLocks.has(sourceKey)) return;
  scrollLocks.delete(sourceKey);
  syncScrollLocks();
}

export function isScrollLocked() {
  return scrollLocks.size > 0 || smoothScrollPausedCount > 0;
}

export function pauseSmoothScroll() {
  smoothScrollPausedCount += 1;
  if (lenisInstance) {
    lenisInstance.stop();
  }
}

export function resumeSmoothScroll() {
  smoothScrollPausedCount = Math.max(0, smoothScrollPausedCount - 1);
  if (lenisInstance && smoothScrollPausedCount === 0 && scrollLocks.size === 0) {
    lenisInstance.resize();
    lenisInstance.start();
  }
}

export function getScrollState() {
  if (typeof window === "undefined") {
    return { scrollY: 0, maxScroll: 0, progress: 0, velocity: 0 };
  }
  const scrollY = lenisInstance ? lenisInstance.scroll : window.scrollY;
  const maxScroll = Math.max(
    0,
    document.documentElement.scrollHeight - window.innerHeight
  );
  const progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
  const velocity = lenisInstance ? lenisInstance.velocity || 0 : 0;
  return { scrollY, maxScroll, progress, velocity };
}

function emitScrollSubscribers(force = false) {
  if (!scrollSubscribers.size) return;
  const state = getScrollState();
  if (
    !force &&
    lastEmittedState &&
    state.scrollY === lastEmittedState.scrollY &&
    state.maxScroll === lastEmittedState.maxScroll &&
    state.velocity === lastEmittedState.velocity
  ) {
    return;
  }
  lastEmittedState = state;
  scrollSubscribers.forEach((fn) => fn(state));
}

let lastObservedDocH = 0;

function wireNativeScrollFallback() {
  if (typeof window === "undefined") return;

  if (typeof ResizeObserver !== "undefined" && document.body && !docResizeObserver) {
    lastObservedDocH = document.documentElement.scrollHeight;
    const onBodyResize = () => {
      if (scrollLocks.size > 0) return;
      const curH = document.documentElement.scrollHeight;
      if (Math.abs(curH - lastObservedDocH) < 8) return;
      lastObservedDocH = curH;
      if (resizeRafId) return;
      resizeRafId = requestAnimationFrame(() => {
        resizeRafId = 0;
        lenisInstance?.resize();
        ScrollTrigger.refresh();
        emitScrollSubscribers(true);
      });
    };
    docResizeObserver = new ResizeObserver(onBodyResize);
    docResizeObserver.observe(document.body);
  }

  if (nativeScrollWired) return;
  nativeScrollWired = true;

  const onNativeScroll = () => {
    if (nativeRafId) return;
    nativeRafId = requestAnimationFrame(() => {
      nativeRafId = 0;
      if (!lenisInstance) {
        ScrollTrigger.update();
      }
      emitScrollSubscribers();
    });
  };

  const onNativeResize = () => {
    if (resizeRafId) return;
    resizeRafId = requestAnimationFrame(() => {
      resizeRafId = 0;
      lenisInstance?.resize();
      ScrollTrigger.refresh();
      emitScrollSubscribers(true);
    });
  };

  window.addEventListener("scroll", onNativeScroll, { passive: true });
  window.addEventListener("resize", onNativeResize, { passive: true });
}

/**
 * Subscribe any scroll-driven section or HUD to one authoritative RAF-coalesced scroll stream.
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
 * Programmatic scroll helper routed through Lenis when active (with native fallback for reduced motion/dashboard).
 */
export function scrollToTarget(target, options = {}) {
  if (typeof window === "undefined") return;
  const { immediate = false, offset = 0, duration } = options;
  const instant = immediate || prefersReducedMotion();

  if (lenisInstance) {
    if (instant) {
      lenisInstance.reset();
      lenisInstance.resize();
      lenisInstance.scrollTo(target, {
        offset,
        immediate: true,
        force: true,
      });
      if (typeof target === "number" && target + offset <= 0 && window.scrollY > 0) {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
      emitScrollSubscribers(true);
      return;
    }

    lenisInstance.resize();
    lenisInstance.scrollTo(target, {
      offset,
      immediate: false,
      ...(typeof duration === "number" ? { duration } : {}),
    });
    return;
  }

  const behavior = instant ? "instant" : "smooth";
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
 * Initialize Lenis smooth wheel scrolling synchronized to GSAP's ticker (single RAF clock).
 */
export function initSmoothWheelScroll() {
  if (typeof window === "undefined" || prefersReducedMotion()) {
    wireNativeScrollFallback();
    return () => {};
  }

  wireNativeScrollFallback();
  if (lenisInstance) {
    return () => {};
  }

  const lenis = new Lenis({
    duration: 1.15,
    easing: (t) => 1 - Math.pow(1 - t, 3),
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.4,
    lerp: 0.1,
  });

  lenisInstance = lenis;
  if (scrollLocks.size > 0 || smoothScrollPausedCount > 0) {
    lenis.stop();
  }

  let inLenisRaf = false;
  let lenisScrolledInRaf = false;

  const onLenisScroll = () => {
    ScrollTrigger.update();
    if (inLenisRaf) {
      lenisScrolledInRaf = true;
    }
  };

  lenis.on("scroll", onLenisScroll);

  const raf = (time) => {
    inLenisRaf = true;
    lenisScrolledInRaf = false;
    lenis.raf(time * 1000);
    inLenisRaf = false;
    if (lenisScrolledInRaf) {
      if (nativeRafId) {
        cancelAnimationFrame(nativeRafId);
        nativeRafId = 0;
      }
      emitScrollSubscribers();
    }
  };

  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);

  return () => {
    gsap.ticker.remove(raf);
    lenis.off("scroll", onLenisScroll);
    lenis.destroy();
    if (lenisInstance === lenis) {
      lenisInstance = null;
    }
    lastEmittedState = null;
  };
}
