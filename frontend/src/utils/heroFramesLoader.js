export const BG_FRAME_COUNT = 152;
export const CHAR_FRAME_COUNT = 151;

const FRAME_CACHE_NAME = "vb27-hero-frames-v5";
const ANCHOR_STEP = 4;
// Phones: smaller warm window, fewer parallel fetches, less RAM held in blobs.
// The full 303-frame set is ~25 MB; mobile should only pull frames near the
// current scroll position, not the whole keyframe spine up front.
const IS_MOBILE =
  typeof window !== "undefined" &&
  window.innerWidth < 900 &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(pointer: coarse)").matches;
const SAVE_DATA =
  typeof navigator !== "undefined" && Boolean(navigator.connection?.saveData);
const LIGHT_LOAD = IS_MOBILE || SAVE_DATA;
const WINDOW_AHEAD = LIGHT_LOAD ? 8 : 14;
const WINDOW_BEHIND = LIGHT_LOAD ? 4 : 6;
const MAX_ACTIVE_FETCHES = LIGHT_LOAD ? 2 : 3;
const MAX_ACTIVE_DECODES = 1;
const MAX_RAM_BLOBS = LIGHT_LOAD ? 70 : 140;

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
  direction: 1,
  warmStarted: false,
  entrySeeded: false,

  bgBlobs: new Array(BG_FRAME_COUNT),
  charBlobs: new Array(CHAR_FRAME_COUNT),
  bgFallbackImgs: new Array(BG_FRAME_COUNT),
  charFallbackImgs: new Array(CHAR_FRAME_COUNT),
  bgBitmaps: new Array(BG_FRAME_COUNT),
  charBitmaps: new Array(CHAR_FRAME_COUNT),

  inFlightFetch: new Map(), // key "bg:12" | "char:12" -> Promise
  wantedOrder: [],
  activeFetches: 0,
  activeDecodes: 0,
  decodingKeys: new Set(),
  readyListeners: new Set(),
};

function notifyFrameReady(kind, idx) {
  state.readyListeners.forEach((fn) => fn({ kind, idx }));
}

export function onHeroFrameReady(listener) {
  if (typeof listener !== "function") return () => {};
  state.readyListeners.add(listener);
  return () => {
    state.readyListeners.delete(listener);
  };
}

function getDecodeTargetWidth() {
  if (typeof window === "undefined") return 960;
  return window.innerWidth <= 768 ? 480 : 960;
}

async function decodeBitmapFromBlob(blob) {
  if (typeof createImageBitmap !== "function" || !blob) return null;
  const resizeWidth = getDecodeTargetWidth();
  try {
    return await createImageBitmap(blob, {
      resizeWidth,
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
    if (img.complete) resolve(img);
    else {
      img.onload = () => resolve(img);
      img.onerror = () => resolve(img);
    }
  });
}

function evictDistantResources(centerIdx) {
  const canonCenter = canonicalBgIdx(centerIdx);
  for (let i = 0; i < BG_FRAME_COUNT; i += 1) {
    if (!isAnchorSlot("bg", i) && Math.abs(i - canonCenter) > 20) {
      if (state.bgBitmaps[i]) {
        state.bgBitmaps[i].close?.();
        state.bgBitmaps[i] = null;
      }
    }
  }
  for (let i = 0; i < CHAR_FRAME_COUNT; i += 1) {
    if (!isAnchorSlot("char", i) && Math.abs(i - centerIdx) > 20) {
      if (state.charBitmaps[i]) {
        state.charBitmaps[i].close?.();
        state.charBitmaps[i] = null;
      }
    }
  }

  if (state.hasCacheStorage) {
    let ramBlobCount = 0;
    for (let i = 0; i < BG_FRAME_COUNT; i += 1) {
      if (state.bgBlobs[i]) ramBlobCount += 1;
      if (i < CHAR_FRAME_COUNT && state.charBlobs[i]) ramBlobCount += 1;
    }
    if (ramBlobCount > MAX_RAM_BLOBS) {
      for (let i = 0; i < BG_FRAME_COUNT; i += 1) {
        if (Math.abs(i - canonCenter) > 30 && !isAnchorSlot("bg", i)) {
          state.bgBlobs[i] = null;
        }
        if (i < CHAR_FRAME_COUNT && Math.abs(i - centerIdx) > 30 && !isAnchorSlot("char", i)) {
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
      srcFn: charFrameSrc,
    };
  }
  return {
    count: BG_FRAME_COUNT,
    bitmaps: state.bgBitmaps,
    blobs: state.bgBlobs,
    fallbacks: state.bgFallbackImgs,
    srcFn: bgFrameSrc,
  };
}

function startDecodeSlot(kind, idx) {
  const { bitmaps, blobs } = getSlotArrays(kind);
  const key = `${kind}:${idx}`;
  if (bitmaps[idx] || !blobs[idx] || state.decodingKeys.has(key)) return;
  if (state.activeDecodes >= MAX_ACTIVE_DECODES) return;

  state.decodingKeys.add(key);
  state.activeDecodes += 1;

  decodeBitmapFromBlob(blobs[idx])
    .then((bmp) => {
      state.decodingKeys.delete(key);
      state.activeDecodes -= 1;
      if (bmp) {
        if (isAnchorSlot(kind, idx) || Math.abs(idx - state.focusIdx) <= 30) {
          bitmaps[idx] = bmp;
          notifyFrameReady(kind, idx);
        } else {
          bmp.close?.();
        }
      }
      pumpQueues();
    })
    .catch(() => {
      state.decodingKeys.delete(key);
      state.activeDecodes -= 1;
      pumpQueues();
    });
}

function startFetchSlot(kind, idx) {
  const { blobs, fallbacks, srcFn } = getSlotArrays(kind);
  const key = `${kind}:${idx}`;
  if (blobs[idx] || fallbacks[idx] || state.inFlightFetch.has(key)) return false;

  const url = srcFn(idx);
  state.activeFetches += 1;

  const p = fetchFrameBlob(url)
    .then(async (blob) => {
      if (blob) {
        blobs[idx] = blob;
        pumpQueues();
      } else {
        const img = await loadFallbackImg(url);
        fallbacks[idx] = img;
        notifyFrameReady(kind, idx);
      }
    })
    .catch(() => {})
    .finally(() => {
      state.activeFetches -= 1;
      state.inFlightFetch.delete(key);
      pumpQueues();
    });

  state.inFlightFetch.set(key, p);
  return true;
}

function pumpQueues() {
  for (let i = 0; i < state.wantedOrder.length; i += 1) {
    if (
      state.activeFetches >= MAX_ACTIVE_FETCHES &&
      state.activeDecodes >= MAX_ACTIVE_DECODES
    ) {
      break;
    }

    const { kind, idx } = state.wantedOrder[i];
    const { bitmaps, blobs, fallbacks } = getSlotArrays(kind);
    if (bitmaps[idx] || fallbacks[idx]) continue;

    if (blobs[idx]) {
      if (state.activeDecodes < MAX_ACTIVE_DECODES) {
        startDecodeSlot(kind, idx);
      }
    } else if (state.activeFetches < MAX_ACTIVE_FETCHES) {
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
 * Prioritize paired bg + char fetch/decode around current scroll frame & direction.
 */
export function warmHeroBitmapWindow(centerIdx, direction = 1) {
  const clamped = clampBgIdx(centerIdx);
  const dir = direction < 0 ? -1 : 1;
  if (state.warmStarted && state.focusIdx === clamped && state.direction === dir) {
    return;
  }
  state.warmStarted = true;
  state.focusIdx = clamped;
  state.direction = dir;

  evictDistantResources(clamped);

  const list = [];
  const seen = new Set();

  pushWantedPair(list, seen, clamped);
  for (const step of [2, 4, 6, 8, 12]) {
    const strideTarget = clamped + dir * step;
    if (strideTarget >= 0 && strideTarget < BG_FRAME_COUNT) {
      pushWantedPair(list, seen, strideTarget);
    }
  }

  const maxSpan = Math.max(WINDOW_AHEAD, WINDOW_BEHIND);
  for (let d = 1; d <= maxSpan; d += 1) {
    if (d <= WINDOW_AHEAD) {
      const ahead = clamped + dir * d;
      if (ahead >= 0 && ahead < BG_FRAME_COUNT) {
        pushWantedPair(list, seen, ahead);
      }
    }
    if (d <= WINDOW_BEHIND) {
      const behind = clamped - dir * d;
      if (behind >= 0 && behind < BG_FRAME_COUNT) {
        pushWantedPair(list, seen, behind);
      }
    }
  }

  // Keep finale morph frame hot near end of timeline
  pushWantedPair(list, seen, BG_FRAME_COUNT - 1);
  if (!LIGHT_LOAD) appendGlobalKeyframeSpine(list, seen);

  state.wantedOrder = list;
  pumpQueues();
}

/**
 * Progressive non-blocking entry warmup: seeds initial entry frames 0..6 + finale 151 immediately,
 * then streams the sparse keyframe spine after startup settle without stalling initial frames.
 */
export function preloadHeroEntryFrames() {
  if (state.entrySeeded) return;
  state.entrySeeded = true;

  const list = [];
  const seen = new Set();
  for (let i = 0; i <= 6; i += 1) {
    pushWantedPair(list, seen, i);
  }
  pushWantedPair(list, seen, BG_FRAME_COUNT - 1);

  state.wantedOrder = list;
  pumpQueues();

  const scheduleSpine = () => {
    if (state.warmStarted || LIGHT_LOAD) return;
    const spineList = [];
    const spineSeen = new Set();
    for (let i = 0; i <= 8; i += 1) {
      pushWantedPair(spineList, spineSeen, i);
    }
    appendGlobalKeyframeSpine(spineList, spineSeen);
    state.wantedOrder = spineList;
    pumpQueues();
  };

  if (typeof window !== "undefined") {
    if (typeof window.requestIdleCallback === "function") {
      window.requestIdleCallback(scheduleSpine, { timeout: 2400 });
    } else {
      window.setTimeout(scheduleSpine, 1200);
    }
  }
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
 * - While scrolling forward (or backward), scan ONLY between targetIdx and lastDrawnIdx so frames
 *   never jump backwards when scrolling forward or overshoot ahead of the user's scroll position.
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

  // Initial paint or direct scrollbar teleport before intermediate frames exist:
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
