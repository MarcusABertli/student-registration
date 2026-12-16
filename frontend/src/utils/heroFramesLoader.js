import { isHeroSceneMounted, subscribeHeroSceneMounted } from "./homeIntroState";

export const BG_FRAME_COUNT = 152;
export const CHAR_FRAME_COUNT = 151;

// Starter buffer ahead of playhead on desktop: 54 frame pairs (~1.4s Zone C lead on top of ~3s Logo+Text background loading)
export const STARTER_BUFFER_PAIRS = 54;
export const INTRO_READINESS_TIMEOUT_MS = 8000;
export const HERO_LOGO_SRC = "/images/fest/vibranza-hero-logo.webp";

const FRAME_CACHE_NAME = "vb27-hero-frames-v6";
const ANCHOR_STEP = 4;

function isConstrainedDevice() {
  if (typeof window === "undefined") return false;
  const saveData = Boolean(navigator.connection?.saveData);
  const isMobile =
    window.innerWidth <= 767 ||
    Boolean(
      window.matchMedia?.("(pointer: coarse)")?.matches && window.innerWidth < 900
    );
  return saveData || isMobile;
}

function isLowSpecLaptop() {
  if (typeof navigator === "undefined" || isConstrainedDevice()) return false;
  const cores = typeof navigator.hardwareConcurrency === "number" ? navigator.hardwareConcurrency : 8;
  const mem = typeof navigator.deviceMemory === "number" ? navigator.deviceMemory : 8;
  return cores <= 4 || mem <= 4;
}

export function isMobileHeroViewport() {
  if (typeof window === "undefined") return false;
  return window.matchMedia?.("(max-width: 767px)")?.matches ?? window.innerWidth <= 767;
}

function getLoaderConfig() {
  const constrained = isConstrainedDevice();
  if (constrained) {
    return {
      constrained: true,
      windowAhead: 8,
      windowBehind: 4,
      maxActiveFetches: 2,
      maxActiveDecodes: 1,
      decodeWidth: 480,
      maxCachedBitmaps: 70,
      maxRamBlobs: 70,
      skipGlobalSpine: true,
    };
  }
  const lowSpec = isLowSpecLaptop();
  return {
    constrained: false,
    windowAhead: lowSpec ? 90 : 104,
    windowBehind: 4,
    maxActiveFetches: lowSpec ? 6 : 10,
    maxActiveDecodes: lowSpec ? 4 : 6,
    // Always decode desktop frames natively at 960px to avoid slow software rescaling
    decodeWidth: 960,
    maxCachedBitmaps: lowSpec ? 200 : 260,
    maxRamBlobs: 300,
    skipGlobalSpine: false,
  };
}

// 23 duplicate bg frame indices mapped canonically to their byte-identical twin file
const BG_ALIAS_TO_CANONICAL = {
  6: 5,
  10: 9,
  23: 22,
  26: 25,
  40: 39,
  52: 51,
  55: 54,
  58: 57,
  69: 68,
  71: 70,
  73: 72,
  84: 83,
  86: 85,
  98: 97,
  101: 100,
  103: 102,
  113: 112,
  119: 118,
  127: 126,
  131: 130,
  134: 133,
  143: 142,
  146: 145,
};

function clampBgIdx(i) {
  return Math.min(BG_FRAME_COUNT - 1, Math.max(0, Math.round(i)));
}

function clampCharIdx(i) {
  return Math.min(CHAR_FRAME_COUNT - 1, Math.max(0, Math.round(i)));
}

export function canonicalBgIdx(i) {
  const clamped = clampBgIdx(i);
  return BG_ALIAS_TO_CANONICAL[clamped] ?? clamped;
}

const BG_CANONICAL_ANCHORS = new Set();
for (let i = 0; i < BG_FRAME_COUNT; i += 1) {
  if (i <= 8 || i >= BG_FRAME_COUNT - 2 || i % ANCHOR_STEP === 0) {
    BG_CANONICAL_ANCHORS.add(canonicalBgIdx(i));
  }
}

export const bgFrameSrc = (i) =>
  `/hero-bg-frames/frame_${String(canonicalBgIdx(i) + 1).padStart(4, "0")}.webp`;

export const charFrameSrc = (i) =>
  `/hero-char-frames/frame_${String(clampCharIdx(i) + 1).padStart(4, "0")}.webp`;

function isAnchorSlot(kind, slotIdx) {
  if (kind === "bg") return BG_CANONICAL_ANCHORS.has(slotIdx);
  return slotIdx <= 8 || slotIdx >= CHAR_FRAME_COUNT - 2 || slotIdx % ANCHOR_STEP === 0;
}

const state = {
  cachePromise: null,
  hasCacheStorage: typeof caches !== "undefined",
  focusIdx: 0,
  lastOrderCenter: -999,
  direction: 1,
  warmStarted: false,
  entrySeeded: false,
  finaleOnlySeeded: false,
  mobileIntroMode: false,

  bgBlobs: new Array(BG_FRAME_COUNT),
  charBlobs: new Array(CHAR_FRAME_COUNT),
  bgFallbackImgs: new Array(BG_FRAME_COUNT),
  charFallbackImgs: new Array(CHAR_FRAME_COUNT),
  bgBitmaps: new Array(BG_FRAME_COUNT),
  charBitmaps: new Array(CHAR_FRAME_COUNT),
  bgStatus: new Array(BG_FRAME_COUNT).fill("idle"), // "idle" | "ready" | "error"
  charStatus: new Array(CHAR_FRAME_COUNT).fill("idle"),

  inFlightFetch: new Map(), // key "bg:12" | "char:12" -> Promise
  wantedOrder: [],
  activeFetches: 0,
  activeDecodes: 0,
  decodeEvictTick: 0,
  decodingKeys: new Set(),
  readyListeners: new Set(),

  readiness: {
    started: false,
    mobile: false,
    starterPairs: STARTER_BUFFER_PAIRS,
    logoSettled: false,
    logoOk: false,
    fontsSettled: false,
    finaleSettled: false,
    starterPairsReady: 0,
    progress: 0,
    done: false,
    timedOut: false,
    hasError: false,
    timeoutId: 0,
    listeners: new Set(),
    promise: null,
    resolvePromise: null,
  },
};

function getReadinessSnapshot() {
  const r = state.readiness;
  return {
    started: r.started,
    mobile: r.mobile,
    starterPairs: r.starterPairs,
    logoSettled: r.logoSettled,
    logoOk: r.logoOk,
    fontsSettled: r.fontsSettled,
    finaleSettled: r.finaleSettled,
    starterPairsReady: r.starterPairsReady,
    progress: r.progress,
    done: r.done,
    timedOut: r.timedOut,
    hasError: r.hasError,
  };
}

function isSlotReady(kind, logicalIdx) {
  if (kind === "char") {
    const ci = clampCharIdx(logicalIdx);
    return Boolean(state.charBitmaps[ci] || state.charFallbackImgs[ci]);
  }
  const bi = canonicalBgIdx(logicalIdx);
  return Boolean(state.bgBitmaps[bi] || state.bgFallbackImgs[bi]);
}

function isSlotSettled(kind, logicalIdx) {
  if (kind === "char") {
    const ci = clampCharIdx(logicalIdx);
    return isSlotReady("char", ci) || state.charStatus[ci] === "error";
  }
  const bi = canonicalBgIdx(logicalIdx);
  return isSlotReady("bg", bi) || state.bgStatus[bi] === "error";
}

function isSlotError(kind, logicalIdx) {
  if (kind === "char") {
    return state.charStatus[clampCharIdx(logicalIdx)] === "error";
  }
  return state.bgStatus[canonicalBgIdx(logicalIdx)] === "error";
}

function emitReadiness() {
  const snap = getReadinessSnapshot();
  state.readiness.listeners.forEach((fn) => fn(snap));
}

function recomputeReadiness() {
  const r = state.readiness;
  if (!r.started || r.done) return;

  const finaleBgIdx = canonicalBgIdx(BG_FRAME_COUNT - 1);
  r.finaleSettled = isSlotSettled("bg", finaleBgIdx);
  if (isSlotError("bg", finaleBgIdx)) r.hasError = true;

  let settledUnits = 0;
  let totalUnits = 0;

  if (r.mobile) {
    totalUnits = 4; // logo (1) + fonts (1) + finale (2)
    if (r.logoSettled) settledUnits += 1;
    if (r.fontsSettled) settledUnits += 1;
    if (r.finaleSettled) settledUnits += 2;
  } else {
    const pairCount = r.starterPairs;
    let readyPairs = 0;
    let settledPairHalfUnits = 0;
    for (let i = 0; i < pairCount; i += 1) {
      const bgDone = isSlotSettled("bg", i);
      const charDone = isSlotSettled("char", i);
      if (isSlotError("bg", i) || isSlotError("char", i)) {
        r.hasError = true;
      }
      if (bgDone) settledPairHalfUnits += 0.5;
      if (charDone) settledPairHalfUnits += 0.5;
      if (bgDone && charDone) readyPairs += 1;
    }
    r.starterPairsReady = readyPairs;

    // Weight: logo(2) + fonts(2) + finale(3) + starterPairs
    totalUnits = 7 + pairCount;
    if (r.logoSettled) settledUnits += 2;
    if (r.fontsSettled) settledUnits += 2;
    if (r.finaleSettled) settledUnits += 3;
    settledUnits += settledPairHalfUnits;
  }

  const allCountedSettled =
    r.logoSettled &&
    r.fontsSettled &&
    r.finaleSettled &&
    (r.mobile || r.starterPairsReady >= r.starterPairs);

  if (allCountedSettled) {
    r.progress = 1;
    r.done = true;
    if (r.timeoutId) {
      clearTimeout(r.timeoutId);
      r.timeoutId = 0;
    }
    emitReadiness();
    r.resolvePromise?.(getReadinessSnapshot());
  } else {
    r.progress = Math.min(0.99, totalUnits > 0 ? settledUnits / totalUnits : 0);
    emitReadiness();
  }
}

function notifyFrameReady(kind, idx) {
  state.readyListeners.forEach((fn) => fn({ kind, idx }));
  recomputeReadiness();
}

export function onHeroFrameReady(listener) {
  if (typeof listener !== "function") return () => {};
  state.readyListeners.add(listener);
  return () => {
    state.readyListeners.delete(listener);
  };
}

export function subscribeHeroIntroReadiness(listener) {
  if (typeof listener !== "function") return () => {};
  state.readiness.listeners.add(listener);
  listener(getReadinessSnapshot());
  return () => {
    state.readiness.listeners.delete(listener);
  };
}

function getDecodeTargetWidth() {
  return getLoaderConfig().decodeWidth;
}

async function decodeBitmapFromBlob(blob) {
  if (typeof createImageBitmap !== "function" || !blob) return null;
  const { decodeWidth } = getLoaderConfig();
  if (decodeWidth >= 960) {
    // Motion frames on disk are already 960px wide; avoid slow software rescaler path on high-spec desktop
    try {
      return await createImageBitmap(blob);
    } catch {
      return null;
    }
  }
  try {
    return await createImageBitmap(blob, {
      resizeWidth: decodeWidth,
      resizeQuality: "medium",
    });
  } catch {
    try {
      return await createImageBitmap(blob);
    } catch {
      return null;
    }
  }
}

function getFrameCache() {
  if (!state.hasCacheStorage) return Promise.resolve(null);
  if (!state.cachePromise) {
    state.cachePromise = caches.open(FRAME_CACHE_NAME).catch(() => {
      state.hasCacheStorage = false;
      return null;
    });
  }
  return state.cachePromise;
}

async function fetchFrameBlob(url) {
  try {
    const cache = await getFrameCache();
    if (cache) {
      const hit = await cache.match(url);
      if (hit) {
        return await hit.blob();
      }
      const network = await fetch(url, { cache: "force-cache" });
      if (network.ok) {
        try {
          cache.put(url, network.clone()).catch(() => {});
        } catch {
          // Ignore quota limits
        }
        return await network.blob();
      }
    }
    const res = await fetch(url, { cache: "force-cache" });
    if (res.ok) return await res.blob();
  } catch {
    // Fallback to Image decode below
  }
  return null;
}

function loadFallbackImg(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    if (img.complete) {
      resolve(img.naturalWidth > 0 ? img : null);
    } else {
      img.onload = () => resolve(img.naturalWidth > 0 ? img : null);
      img.onerror = () => resolve(null);
    }
  });
}

function evictDistantResources(centerIdx) {
  const { windowAhead, windowBehind, maxCachedBitmaps, maxRamBlobs } = getLoaderConfig();
  const canonCenter = canonicalBgIdx(centerIdx);
  const finaleIdx = canonicalBgIdx(BG_FRAME_COUNT - 1);
  for (let i = 0; i < BG_FRAME_COUNT; i += 1) {
    if (i === finaleIdx) continue;
    const outsideBehind = i < canonCenter - windowBehind;
    const outsideAhead = i > canonCenter + windowAhead;
    if (outsideBehind || (!isAnchorSlot("bg", i) && outsideAhead)) {
      if (state.bgBitmaps[i]) {
        state.bgBitmaps[i].close?.();
        state.bgBitmaps[i] = null;
      }
    }
  }
  for (let i = 0; i < CHAR_FRAME_COUNT; i += 1) {
    const outsideBehind = i < centerIdx - windowBehind;
    const outsideAhead = i > centerIdx + windowAhead;
    if (outsideBehind || (!isAnchorSlot("char", i) && outsideAhead)) {
      if (state.charBitmaps[i]) {
        state.charBitmaps[i].close?.();
        state.charBitmaps[i] = null;
      }
    }
  }

  // Enforce hard cap on cached bitmaps, always preserving forward-window & finale bitmaps
  const cached = [];
  for (let i = 0; i < BG_FRAME_COUNT; i += 1) {
    if (state.bgBitmaps[i]) {
      const dist = Math.abs(i - canonCenter);
      const inForwardWindow = i >= canonCenter && i <= canonCenter + windowAhead;
      const priority =
        i === 0 || i === BG_FRAME_COUNT - 1 || dist <= 2
          ? 3
          : inForwardWindow || i >= canonCenter - windowBehind
            ? 2
            : isAnchorSlot("bg", i)
              ? 1
              : 0;
      cached.push({ kind: "bg", idx: i, dist, priority });
    }
  }
  for (let i = 0; i < CHAR_FRAME_COUNT; i += 1) {
    if (state.charBitmaps[i]) {
      const dist = Math.abs(i - centerIdx);
      const inForwardWindow = i >= centerIdx && i <= centerIdx + windowAhead;
      const priority =
        i === 0 || dist <= 2
          ? 3
          : inForwardWindow || i >= centerIdx - windowBehind
            ? 2
            : isAnchorSlot("char", i)
              ? 1
              : 0;
      cached.push({ kind: "char", idx: i, dist, priority });
    }
  }
  if (cached.length > maxCachedBitmaps) {
    cached.sort((a, b) => a.priority - b.priority || b.dist - a.dist);
    let excess = cached.length - maxCachedBitmaps;
    for (let k = 0; k < cached.length && excess > 0; k += 1) {
      const item = cached[k];
      if (item.priority >= 3) continue;
      if (item.kind === "bg" && state.bgBitmaps[item.idx]) {
        state.bgBitmaps[item.idx].close?.();
        state.bgBitmaps[item.idx] = null;
        excess -= 1;
      } else if (item.kind === "char" && state.charBitmaps[item.idx]) {
        state.charBitmaps[item.idx].close?.();
        state.charBitmaps[item.idx] = null;
        excess -= 1;
      }
    }
  }

  if (state.hasCacheStorage) {
    let ramBlobCount = 0;
    for (let i = 0; i < BG_FRAME_COUNT; i += 1) {
      if (state.bgBlobs[i]) ramBlobCount += 1;
      if (i < CHAR_FRAME_COUNT && state.charBlobs[i]) ramBlobCount += 1;
    }
    if (ramBlobCount > maxRamBlobs) {
      // Only evict blobs strictly BEHIND playhead so forward blobs remain hot in RAM
      for (let i = 0; i < BG_FRAME_COUNT; i += 1) {
        if (i < canonCenter - 12 && !isAnchorSlot("bg", i)) {
          state.bgBlobs[i] = null;
        }
        if (i < CHAR_FRAME_COUNT && i < centerIdx - 12 && !isAnchorSlot("char", i)) {
          state.charBlobs[i] = null;
        }
      }
    }
  }
}

function getSlotArrays(kind) {
  if (kind === "char") {
    return {
      count: CHAR_FRAME_COUNT,
      bitmaps: state.charBitmaps,
      blobs: state.charBlobs,
      fallbacks: state.charFallbackImgs,
      status: state.charStatus,
      srcFn: charFrameSrc,
    };
  }
  return {
    count: BG_FRAME_COUNT,
    bitmaps: state.bgBitmaps,
    blobs: state.bgBlobs,
    fallbacks: state.bgFallbackImgs,
    status: state.bgStatus,
    srcFn: bgFrameSrc,
  };
}

function isWithinDecodeWindow(kind, idx) {
  if (kind === "bg" && idx === canonicalBgIdx(BG_FRAME_COUNT - 1)) return true;
  const { windowAhead, windowBehind } = getLoaderConfig();
  const focus = kind === "bg" ? canonicalBgIdx(state.focusIdx) : state.focusIdx;
  return idx >= focus - windowBehind && idx <= focus + windowAhead;
}

function startDecodeSlot(kind, idx) {
  const { bitmaps, blobs, fallbacks, status, srcFn } = getSlotArrays(kind);
  const { maxActiveDecodes } = getLoaderConfig();
  const key = `${kind}:${idx}`;
  if (bitmaps[idx] || fallbacks[idx] || !blobs[idx] || state.decodingKeys.has(key)) return;
  if (!isWithinDecodeWindow(kind, idx)) return;
  if (state.activeDecodes >= maxActiveDecodes) return;

  state.decodingKeys.add(key);
  state.activeDecodes += 1;

  decodeBitmapFromBlob(blobs[idx])
    .then(async (bmp) => {
      state.decodingKeys.delete(key);
      state.activeDecodes -= 1;
      if (bmp) {
        if (isWithinDecodeWindow(kind, idx)) {
          bitmaps[idx] = bmp;
          status[idx] = "ready";
          state.decodeEvictTick += 1;
          if (state.decodeEvictTick % 8 === 0) {
            evictDistantResources(state.focusIdx);
          }
          notifyFrameReady(kind, idx);
        } else {
          bmp.close?.();
        }
      } else {
        const img = await loadFallbackImg(srcFn(idx));
        if (img) {
          fallbacks[idx] = img;
          status[idx] = "ready";
        } else {
          status[idx] = "error";
        }
        notifyFrameReady(kind, idx);
      }
      pumpQueues();
    })
    .catch(() => {
      state.decodingKeys.delete(key);
      state.activeDecodes -= 1;
      status[idx] = "error";
      recomputeReadiness();
      pumpQueues();
    });
}

function startFetchSlot(kind, idx) {
  const { blobs, fallbacks, status, srcFn } = getSlotArrays(kind);
  const key = `${kind}:${idx}`;
  if (blobs[idx] || fallbacks[idx] || status[idx] === "error" || state.inFlightFetch.has(key)) {
    return false;
  }

  const url = srcFn(idx);
  state.activeFetches += 1;

  const p = fetchFrameBlob(url)
    .then(async (blob) => {
      if (blob) {
        blobs[idx] = blob;
        pumpQueues();
      } else {
        const img = await loadFallbackImg(url);
        if (img) {
          fallbacks[idx] = img;
          status[idx] = "ready";
        } else {
          status[idx] = "error";
        }
        notifyFrameReady(kind, idx);
      }
    })
    .catch(() => {
      status[idx] = "error";
      recomputeReadiness();
    })
    .finally(() => {
      state.activeFetches -= 1;
      state.inFlightFetch.delete(key);
      pumpQueues();
    });

  state.inFlightFetch.set(key, p);
  return true;
}

function pumpQueues() {
  const { maxActiveFetches, maxActiveDecodes } = getLoaderConfig();
  for (let i = 0; i < state.wantedOrder.length; i += 1) {
    if (
      state.activeFetches >= maxActiveFetches &&
      state.activeDecodes >= maxActiveDecodes
    ) {
      break;
    }

    const { kind, idx } = state.wantedOrder[i];
    const { bitmaps, blobs, fallbacks, status } = getSlotArrays(kind);
    if (bitmaps[idx] || fallbacks[idx] || status[idx] === "error") continue;

    if (blobs[idx]) {
      if (state.activeDecodes < maxActiveDecodes && isWithinDecodeWindow(kind, idx)) {
        startDecodeSlot(kind, idx);
      }
    } else if (state.activeFetches < maxActiveFetches) {
      startFetchSlot(kind, idx);
    }
  }
}

function pushWantedPair(list, seen, logicalIdx) {
  const charIdx = clampCharIdx(logicalIdx);
  const bgIdx = canonicalBgIdx(logicalIdx);
  const bgKey = `bg:${bgIdx}`;
  if (!seen.has(bgKey)) {
    seen.add(bgKey);
    list.push({ kind: "bg", idx: bgIdx });
  }
  const charKey = `char:${charIdx}`;
  if (!seen.has(charKey)) {
    seen.add(charKey);
    list.push({ kind: "char", idx: charIdx });
  }
}

function pushWantedBgOnly(list, seen, logicalIdx) {
  const bgIdx = canonicalBgIdx(logicalIdx);
  const bgKey = `bg:${bgIdx}`;
  if (!seen.has(bgKey)) {
    seen.add(bgKey);
    list.push({ kind: "bg", idx: bgIdx });
  }
}

function appendGlobalKeyframeSpine(list, seen) {
  // Coarse 8-frame pairs first so every part of timeline stays populated quickly
  for (let a = 0; a < BG_FRAME_COUNT; a += 8) {
    pushWantedPair(list, seen, a);
  }
  // Fill in remaining 4-frame anchor pairs smoothly across timeline
  for (let a = 4; a < BG_FRAME_COUNT; a += 8) {
    pushWantedPair(list, seen, a);
  }
  pushWantedPair(list, seen, BG_FRAME_COUNT - 1);
}

/**
 * Prioritize paired bg + char fetch/decode around current frame & direction.
 * Never downloads 0..150 when running in mobile-finale-only mode.
 */
export function warmHeroBitmapWindow(centerIdx, direction = 1, sequentialForward = false) {
  if (state.mobileIntroMode && centerIdx < BG_FRAME_COUNT - 1) {
    return;
  }
  const clamped = clampBgIdx(centerIdx);
  const dir = direction < 0 ? -1 : 1;
  if (state.warmStarted && state.focusIdx === clamped && state.direction === dir) {
    return;
  }
  const dirChanged = state.direction !== dir;
  state.focusIdx = clamped;
  state.direction = dir;

  const needOrderRebuild =
    !state.warmStarted ||
    dirChanged ||
    Math.abs(clamped - state.lastOrderCenter) >= 6 ||
    clamped >= BG_FRAME_COUNT - 2;

  if (!needOrderRebuild) {
    pumpQueues();
    return;
  }

  state.warmStarted = true;
  state.lastOrderCenter = clamped;
  evictDistantResources(clamped);

  const { windowAhead, windowBehind, constrained, skipGlobalSpine } = getLoaderConfig();

  const list = [];
  const seen = new Set();

  if (state.mobileIntroMode) {
    pushWantedBgOnly(list, seen, BG_FRAME_COUNT - 1);
    state.wantedOrder = list;
    pumpQueues();
    return;
  }

  pushWantedPair(list, seen, clamped);
  const strides = constrained ? [2, 4, 6, 8] : [2, 4, 6, 8, 12];
  for (const step of strides) {
    const strideTarget = clamped + dir * step;
    if (strideTarget >= 0 && strideTarget < BG_FRAME_COUNT) {
      pushWantedPair(list, seen, strideTarget);
    }
  }

  const maxSpan = Math.max(windowAhead, windowBehind);
  for (let d = 1; d <= maxSpan; d += 1) {
    if (d <= windowAhead) {
      const ahead = clamped + dir * d;
      if (ahead >= 0 && ahead < BG_FRAME_COUNT) {
        pushWantedPair(list, seen, ahead);
      }
    }
    if (d <= windowBehind) {
      const behind = clamped - dir * d;
      if (behind >= 0 && behind < BG_FRAME_COUNT) {
        pushWantedPair(list, seen, behind);
      }
    }
  }

  // Keep finale morph frame hot near end of timeline
  pushWantedBgOnly(list, seen, BG_FRAME_COUNT - 1);
  if (sequentialForward && dir > 0) {
    for (let i = Math.max(0, clamped); i < BG_FRAME_COUNT - 1; i += 1) {
      pushWantedPair(list, seen, i);
    }
  } else if (!skipGlobalSpine) {
    appendGlobalKeyframeSpine(list, seen);
  }

  state.wantedOrder = list;
  pumpQueues();
}

/**
 * Ensures ONLY the final comic frame (frame_0152.webp) is loaded.
 * Used on mobile viewports, reduced-motion, or returning visits to `/`.
 */
export function ensureHeroFinaleFrame() {
  state.finaleOnlySeeded = true;
  if (isMobileHeroViewport()) {
    state.mobileIntroMode = true;
  }
  const list = [];
  const seen = new Set();
  pushWantedBgOnly(list, seen, BG_FRAME_COUNT - 1);
  state.wantedOrder = list;
  pumpQueues();
}

/**
 * Releases motion-frame bitmaps & blobs (0..150) once the intro rests on frame_0152.webp.
 */
export function releaseIntroMotionBitmaps() {
  const finaleIdx = canonicalBgIdx(BG_FRAME_COUNT - 1);
  state.wantedOrder = [];
  for (let i = 0; i < BG_FRAME_COUNT; i += 1) {
    if (i === finaleIdx) continue;
    if (state.bgBitmaps[i]) {
      state.bgBitmaps[i].close?.();
      state.bgBitmaps[i] = null;
    }
    state.bgBlobs[i] = null;
    state.bgFallbackImgs[i] = null;
  }
  for (let i = 0; i < CHAR_FRAME_COUNT; i += 1) {
    if (state.charBitmaps[i]) {
      state.charBitmaps[i].close?.();
      state.charBitmaps[i] = null;
    }
    state.charBlobs[i] = null;
    state.charFallbackImgs[i] = null;
  }
}

function preloadLogoForIntro() {
  return new Promise((resolve) => {
    if (typeof window === "undefined") {
      resolve(true);
      return;
    }
    const img = new Image();
    img.decoding = "sync";
    img.src = HERO_LOGO_SRC;
    const finish = (ok) => {
      if (ok && typeof img.decode === "function") {
        img.decode().catch(() => {}).finally(() => resolve(true));
      } else {
        resolve(ok);
      }
    };
    if (img.complete) {
      finish(img.naturalWidth > 0);
    } else {
      img.onload = () => finish(img.naturalWidth > 0);
      img.onerror = () => resolve(false);
    }
  });
}

function waitForFontsForIntro() {
  if (typeof document === "undefined" || !document.fonts) {
    return Promise.resolve();
  }
  const waitFontLink = new Promise((resolve) => {
    const linkEl = document.getElementById("vb27-google-fonts");
    if (
      !linkEl ||
      linkEl.rel === "stylesheet" ||
      linkEl.sheet ||
      linkEl.dataset.fontError === "1"
    ) {
      resolve();
      return;
    }
    const done = () => resolve();
    linkEl.addEventListener("load", done, { once: true });
    linkEl.addEventListener("error", done, { once: true });
    setTimeout(done, 1200);
  });

  return waitFontLink.then(() =>
    Promise.race([
      Promise.allSettled([
        document.fonts.ready,
        document.fonts.load('900 48px "Orbitron"'),
        document.fonts.load('700 16px "Chakra Petch"'),
      ]),
      new Promise((resolve) => setTimeout(resolve, 1200)),
    ])
  );
}

/**
 * Prepares intro readiness and exposes real progress + completion for the Home loading screen.
 * Counts: logo, fonts ready, finale frame, and (on desktop only) STARTER_BUFFER_PAIRS frame pairs.
 * On mobile (<= 767px), loads ONLY logo + fonts + finale frame (never 0..150).
 */
export function prepareHeroIntroReadiness(options = {}) {
  const mobile =
    typeof options.mobile === "boolean" ? options.mobile : isMobileHeroViewport();
  const timeoutMs =
    typeof options.timeoutMs === "number"
      ? options.timeoutMs
      : INTRO_READINESS_TIMEOUT_MS;

  const r = state.readiness;
  if (r.started) {
    return r.promise;
  }

  r.started = true;
  r.mobile = mobile;
  r.starterPairs = mobile ? 0 : STARTER_BUFFER_PAIRS;
  state.mobileIntroMode = mobile;

  r.promise = new Promise((resolve) => {
    r.resolvePromise = resolve;
  });

  // Safety timeout: never hang forever on loading screen
  r.timeoutId = setTimeout(() => {
    if (r.done) return;
    r.timedOut = true;
    r.progress = 1;
    r.done = true;
    r.timeoutId = 0;
    emitReadiness();
    r.resolvePromise?.(getReadinessSnapshot());
  }, timeoutMs);

  // 1) Count logo
  preloadLogoForIntro().then((ok) => {
    r.logoSettled = true;
    r.logoOk = ok;
    if (!ok) r.hasError = true;
    recomputeReadiness();
  });

  // 2) Count fonts ready
  waitForFontsForIntro().then(() => {
    r.fontsSettled = true;
    recomputeReadiness();
  });

  // 3) Queue finale immediately, then stream desktop starter buffer once HomePage hero mounts (avoids starving lazy JS chunks on slow links)
  state.entrySeeded = true;
  const finaleOnlyList = [];
  const finaleSeen = new Set();
  pushWantedBgOnly(finaleOnlyList, finaleSeen, BG_FRAME_COUNT - 1);
  state.wantedOrder = finaleOnlyList;
  pumpQueues();
  recomputeReadiness();

  if (!mobile) {
    let pairsQueued = false;
    const queueDesktopFrames = () => {
      if (pairsQueued || r.done) return;
      pairsQueued = true;
      const list = [];
      const seen = new Set();
      pushWantedBgOnly(list, seen, BG_FRAME_COUNT - 1);
      for (let i = 0; i < STARTER_BUFFER_PAIRS; i += 1) {
        pushWantedPair(list, seen, i);
      }
      if (!getLoaderConfig().skipGlobalSpine) {
        for (let i = STARTER_BUFFER_PAIRS; i < BG_FRAME_COUNT - 1; i += 1) {
          pushWantedPair(list, seen, i);
        }
      }
      state.wantedOrder = list;
      pumpQueues();
      recomputeReadiness();
    };

    if (isHeroSceneMounted()) {
      queueDesktopFrames();
    } else {
      const unsubMounted = subscribeHeroSceneMounted(() => {
        unsubMounted();
        queueDesktopFrames();
      });
      setTimeout(() => {
        unsubMounted();
        queueDesktopFrames();
      }, 1500);
    }
  }

  return r.promise;
}

/**
 * Progressive non-blocking entry warmup. On mobile (<=767px), seeds ONLY finale frame.
 */
export function preloadHeroEntryFrames() {
  if (isMobileHeroViewport()) {
    ensureHeroFinaleFrame();
    return;
  }
  if (state.entrySeeded) return;
  state.entrySeeded = true;

  const list = [];
  const seen = new Set();
  pushWantedBgOnly(list, seen, BG_FRAME_COUNT - 1);
  for (let i = 0; i < STARTER_BUFFER_PAIRS; i += 1) {
    pushWantedPair(list, seen, i);
  }
  if (!getLoaderConfig().skipGlobalSpine) {
    for (let i = STARTER_BUFFER_PAIRS; i < BG_FRAME_COUNT - 1; i += 1) {
      pushWantedPair(list, seen, i);
    }
  }

  state.wantedOrder = list;
  pumpQueues();
}

export function isHeroFramePairReady(logicalIdx, needChar = true) {
  if (!isSlotReady("bg", logicalIdx)) return false;
  if (needChar && !isSlotReady("char", logicalIdx)) return false;
  return true;
}

export function isHeroFramePairSettledOrErrored(logicalIdx, needChar = true) {
  if (!isSlotSettled("bg", logicalIdx)) return false;
  if (needChar && !isSlotSettled("char", logicalIdx)) return false;
  return true;
}

export function isHeroBufferRangeReady(fromIdx, lookahead = 2, needChar = true) {
  const end = Math.min(CHAR_FRAME_COUNT - 1, fromIdx + lookahead);
  for (let i = fromIdx; i <= end; i += 1) {
    if (!isHeroFramePairSettledOrErrored(i, needChar)) return false;
  }
  return true;
}

function getReadySlot(kind, logicalIdx) {
  if (kind === "char") {
    const ci = clampCharIdx(logicalIdx);
    return state.charBitmaps[ci] || state.charFallbackImgs[ci] || null;
  }
  const bi = canonicalBgIdx(logicalIdx);
  return state.bgBitmaps[bi] || state.bgFallbackImgs[bi] || null;
}

/**
 * Resolve single-frame draw sources with strict bg/char synchronization and monotonic flow:
 * - Both layers ALWAYS come from the exact same logical frame index so Doom never doubles/desyncs.
 * - While playing forward (or backward), scan ONLY between targetIdx and lastDrawnIdx so frames
 *   never jump backwards when advancing or overshoot ahead of the playhead.
 */
export function getSynchronizedHeroFrames(targetIdx, lastDrawnIdx = -1, scrollDir = 1, needChar = true) {
  const clampedTarget = clampCharIdx(targetIdx);

  const tryLogical = (i) => {
    const bgSource = getReadySlot("bg", i);
    if (!bgSource) return null;
    if (!needChar) return { resolvedIdx: i, bgSource, charSource: null, exact: i === clampedTarget };
    const charSource = getReadySlot("char", i);
    if (!charSource) return null;
    return { resolvedIdx: i, bgSource, charSource, exact: i === clampedTarget };
  };

  const exactHit = tryLogical(clampedTarget);
  if (exactHit) return exactHit;

  // Monotonic bracket scan between targetIdx and lastDrawnIdx (never skips backwards/forwards out of flow)
  if (lastDrawnIdx >= 0 && lastDrawnIdx < CHAR_FRAME_COUNT) {
    if (scrollDir >= 0 && lastDrawnIdx <= clampedTarget) {
      for (let i = clampedTarget - 1; i >= lastDrawnIdx; i -= 1) {
        const hit = tryLogical(i);
        if (hit) return hit;
      }
    } else if (scrollDir < 0 && lastDrawnIdx >= clampedTarget) {
      for (let i = clampedTarget + 1; i <= lastDrawnIdx; i += 1) {
        const hit = tryLogical(i);
        if (hit) return hit;
      }
    }
  }

  // Initial paint or fallback before intermediate frames exist:
  // search outward for closest synchronized pair
  for (let d = 1; d < CHAR_FRAME_COUNT; d += 1) {
    if (clampedTarget - d >= 0) {
      const hit = tryLogical(clampedTarget - d);
      if (hit) return hit;
    }
    if (clampedTarget + d < CHAR_FRAME_COUNT) {
      const hit = tryLogical(clampedTarget + d);
      if (hit) return hit;
    }
  }

  return { resolvedIdx: -1, bgSource: null, charSource: null, exact: false };
}

export function getHeroBgOnlyFrame(idx) {
  const clamped = clampBgIdx(idx);
  const direct = getReadySlot("bg", clamped);
  if (direct) return { source: direct, resolvedIdx: canonicalBgIdx(clamped), exact: true };
  if (state.mobileIntroMode) {
    return { source: null, resolvedIdx: -1, exact: false };
  }
  for (let d = 1; d <= 24; d += 1) {
    if (clamped - d >= 0) {
      const s = getReadySlot("bg", clamped - d);
      if (s) return { source: s, resolvedIdx: canonicalBgIdx(clamped - d), exact: false };
    }
    if (clamped + d < BG_FRAME_COUNT) {
      const s = getReadySlot("bg", clamped + d);
      if (s) return { source: s, resolvedIdx: canonicalBgIdx(clamped + d), exact: false };
    }
  }
  return { source: null, resolvedIdx: -1, exact: false };
}
