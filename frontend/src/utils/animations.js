import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

let activeLenisInstance = null;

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

export function pauseSmoothScroll() {
  activeLenisInstance?.stop();
}

export function resumeSmoothScroll() {
  activeLenisInstance?.start();
}

/**
 * Official Lenis smooth scroll controller synced to GSAP ticker and ScrollTrigger.
 * Skips dialogs, horizontal wheel carousels, selects, and reduced-motion environments.
 */
export function initSmoothWheelScroll() {
  if (typeof window === "undefined" || prefersReducedMotion()) return () => {};
  if (window.matchMedia("(pointer: coarse)").matches) return () => {};

  const lenis = new Lenis({
    duration: 1.15,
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
  const onLenisScroll = () => ScrollTrigger.update();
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
