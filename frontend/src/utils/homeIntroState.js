import { prefersReducedMotion } from "./animations";

const initialPathname =
  typeof window !== "undefined" ? window.location.pathname : "/";
const initialHash =
  typeof window !== "undefined" ? window.location.hash : "";

let homeIntroCompleted = false;
let heroSceneMounted = false;
let heroPlaybackStarted = false;
let particleSceneReady = false;

const completionListeners = new Set();
const sceneMountedListeners = new Set();
const playbackStartListeners = new Set();
const particleReadyListeners = new Set();

export function isFreshHomePageEntry() {
  return (
    typeof window !== "undefined" &&
    initialPathname === "/" &&
    !initialHash &&
    window.location.pathname === "/" &&
    !window.location.hash
  );
}

export function shouldRunHomeIntro() {
  if (typeof window === "undefined") return false;
  if (prefersReducedMotion()) return false;
  if (homeIntroCompleted) return false;
  return isFreshHomePageEntry();
}

export function isHomeIntroCompleted() {
  return homeIntroCompleted;
}

export function markHomeIntroCompleted() {
  if (homeIntroCompleted) return;
  homeIntroCompleted = true;
  completionListeners.forEach((fn) => fn());
}

export function subscribeHomeIntroCompleted(listener) {
  if (typeof listener !== "function") return () => {};
  if (homeIntroCompleted) {
    listener();
    return () => {};
  }
  completionListeners.add(listener);
  return () => {
    completionListeners.delete(listener);
  };
}

export function isHeroSceneMounted() {
  return heroSceneMounted;
}

export function markHeroSceneMounted() {
  if (heroSceneMounted) return;
  heroSceneMounted = true;
  sceneMountedListeners.forEach((fn) => fn());
}

export function subscribeHeroSceneMounted(listener) {
  if (typeof listener !== "function") return () => {};
  if (heroSceneMounted) {
    listener();
    return () => {};
  }
  sceneMountedListeners.add(listener);
  return () => {
    sceneMountedListeners.delete(listener);
  };
}

export function isHeroPlaybackStarted() {
  return heroPlaybackStarted;
}

export function markHeroPlaybackStarted() {
  if (heroPlaybackStarted) return;
  heroPlaybackStarted = true;
  playbackStartListeners.forEach((fn) => fn());
}

export function subscribeHeroPlaybackStarted(listener) {
  if (typeof listener !== "function") return () => {};
  if (heroPlaybackStarted) {
    listener();
    return () => {};
  }
  playbackStartListeners.add(listener);
  return () => {
    playbackStartListeners.delete(listener);
  };
}

export function isParticleSceneReady() {
  return particleSceneReady;
}

export function markParticleSceneReady() {
  if (particleSceneReady) return;
  particleSceneReady = true;
  particleReadyListeners.forEach((fn) => fn());
}

export function subscribeParticleSceneReady(listener) {
  if (typeof listener !== "function") return () => {};
  if (particleSceneReady) {
    listener();
    return () => {};
  }
  particleReadyListeners.add(listener);
  return () => {
    particleReadyListeners.delete(listener);
  };
}
