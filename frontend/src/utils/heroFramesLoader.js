export const BG_FRAME_COUNT = 152;
export const CHAR_FRAME_COUNT = 151;
export const PANEL_COUNT = 23;
export const TOTAL_PRELOAD_COUNT = BG_FRAME_COUNT + CHAR_FRAME_COUNT + PANEL_COUNT;

const FRAME_CACHE_NAME = "vb27-hero-frames-v3";
const KEYFRAME_STEP = 2;
const MAX_ACTIVE_DECODES = 4;

export const bgFrameSrc = (i) =>
  `/hero-bg-frames/frame_${String(Math.min(BG_FRAME_COUNT - 1, Math.max(0, i)) + 1).padStart(4, "0")}.webp`;

export const charFrameSrc = (i) =>
  `/hero-char-frames/frame_${String(Math.min(CHAR_FRAME_COUNT - 1, Math.max(0, i)) + 1).padStart(4, "0")}.webp`;

export const panelSrc = (i) => `/panels/panel- (${i + 1}).jpg`;

const state = {
  started: false,
  completed: false,
  bgBlobs: new Array(BG_FRAME_COUNT),
  charBlobs: new Array(CHAR_FRAME_COUNT),
  bgFallbackImgs: new Array(BG_FRAME_COUNT),
  charFallbackImgs: new Array(CHAR_FRAME_COUNT),
  bgBitmaps: new Array(BG_FRAME_COUNT),
  charBitmaps: new Array(CHAR_FRAME_COUNT),
  decodingBg: new Set(),
  decodingChar: new Set(),
  panelFrames: new Array(PANEL_COUNT),
  progress: {
    loaded: 0,
    total: TOTAL_PRELOAD_COUNT,
    bgLoaded: 0,
    charLoaded: 0,
    panelsLoaded: 0,
    percent: 0,
  },
  listeners: new Set(),
  promise: null,
};

function notify() {
  const snapshot = { ...state.progress };
  state.listeners.forEach((fn) => fn(snapshot));
}

function getDecodeTargetWidth() {
  if (typeof window === "undefined") return 960;
  return window.innerWidth <= 768 ? 640 : 960;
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

async function openFrameCache() {
  try {
    if (typeof caches !== "undefined") {
      return await caches.open(FRAME_CACHE_NAME);
    }
  } catch {
    // CacheStorage may be blocked cleanly in restricted contexts
  }
  return null;
}

async function fetchFrameBlob(url, cache) {
  try {
    if (cache) {
      const hit = await cache.match(url);
      if (hit) {
        return await hit.blob();
      }
      const network = await fetch(url, { cache: "force-cache" });
      if (network.ok) {
        try {
          await cache.put(url, network.clone());
        } catch {
          // Ignore quota issues
        }
        return await network.blob();
      }
    }
    const res = await fetch(url, { cache: "force-cache" });
    if (res.ok) return await res.blob();
  } catch {
    // Fallback to HTMLImageElement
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

function runQueue(tasks, concurrency, onStepDone) {
  let nextIdx = 0;
  let active = 0;
  let doneCount = 0;

  return new Promise((resolve) => {
    if (!tasks.length) {
      resolve();
      return;
    }

    const pump = () => {
      while (active < concurrency && nextIdx < tasks.length) {
        const task = tasks[nextIdx++];
        active += 1;
        Promise.resolve(task())
          .catch(() => {})
          .finally(() => {
            active -= 1;
            doneCount += 1;
            onStepDone?.();
            if (doneCount >= tasks.length) resolve();
            else pump();
          });
      }
    };

    pump();
  });
}

export function getCachedHeroFrames() {
  return {
    completed: state.completed,
    progress: { ...state.progress },
  };
}

/**
 * Decode nearest GPU ImageBitmaps around `centerIdx` on demand so scrolling back and forth
 * keeps ~75 GPU bitmaps hot (~260 MB VRAM max) with zero synchronous decode stalls.
 */
export function warmHeroBitmapWindow(centerIdx) {
  const clamped = Math.max(0, Math.min(BG_FRAME_COUNT - 1, Math.round(centerIdx)));
  const minKeep = Math.max(0, clamped - 8);
  const maxKeep = Math.min(BG_FRAME_COUNT - 1, clamped + 12);

  // Trim stale odd-frame bitmaps cleanly to bound GPU VRAM while keeping every keyframe hot
  for (let i = 0; i < BG_FRAME_COUNT; i += 1) {
    if (i > 20 && i < BG_FRAME_COUNT - 2 && i % KEYFRAME_STEP !== 0 && Math.abs(i - clamped) > 22) {
      if (state.bgBitmaps[i]) {
        state.bgBitmaps[i].close?.();
        state.bgBitmaps[i] = null;
      }
      if (i < CHAR_FRAME_COUNT && state.charBitmaps[i]) {
        state.charBitmaps[i].close?.();
        state.charBitmaps[i] = null;
      }
    }
  }

  for (let offset = 0; offset <= Math.max(maxKeep - clamped, clamped - minKeep); offset += 1) {
    if (state.decodingBg.size + state.decodingChar.size >= MAX_ACTIVE_DECODES) break;
    const candidates = offset === 0 ? [clamped] : [clamped + offset, clamped - offset];
    for (let c = 0; c < candidates.length; c += 1) {
      if (state.decodingBg.size + state.decodingChar.size >= MAX_ACTIVE_DECODES) break;
      const idx = candidates[c];
      if (idx < minKeep || idx > maxKeep) continue;

      if (!state.bgBitmaps[idx] && state.bgBlobs[idx] && !state.decodingBg.has(idx)) {
        state.decodingBg.add(idx);
        decodeBitmapFromBlob(state.bgBlobs[idx]).then((bmp) => {
          state.decodingBg.delete(idx);
          if (bmp) state.bgBitmaps[idx] = bmp;
        });
      }

      if (
        idx < CHAR_FRAME_COUNT &&
        !state.charBitmaps[idx] &&
        state.charBlobs[idx] &&
        !state.decodingChar.has(idx) &&
        state.decodingBg.size + state.decodingChar.size < MAX_ACTIVE_DECODES
      ) {
        state.decodingChar.add(idx);
        decodeBitmapFromBlob(state.charBlobs[idx]).then((bmp) => {
          state.decodingChar.delete(idx);
          if (bmp) state.charBitmaps[idx] = bmp;
        });
      }
    }
  }
}

export function getHeroDrawableFrame(kind, idx) {
  const count = kind === "char" ? CHAR_FRAME_COUNT : BG_FRAME_COUNT;
  const clamped = Math.max(0, Math.min(count - 1, Math.round(idx)));
  const bitmaps = kind === "char" ? state.charBitmaps : state.bgBitmaps;
  const fallbacks = kind === "char" ? state.charFallbackImgs : state.bgFallbackImgs;

  if (bitmaps[clamped]) return bitmaps[clamped];

  // Fallback to closest already-decoded frame within +/-6 frames so canvas never flashes blank
  for (let d = 1; d <= 10; d += 1) {
    if (clamped - d >= 0 && bitmaps[clamped - d]) return bitmaps[clamped - d];
    if (clamped + d < count && bitmaps[clamped + d]) return bitmaps[clamped + d];
  }
  return fallbacks[clamped] || null;
}

export function preloadHeroExperienceAssets(onProgress) {
  if (onProgress) {
    state.listeners.add(onProgress);
    onProgress({ ...state.progress });
  }

  if (state.completed) {
    return Promise.resolve({ completed: true });
  }

  if (!state.promise) {
    state.started = true;
    state.promise = (async () => {
      const cache = await openFrameCache();
      const tasks = [];

      for (let i = 0; i < PANEL_COUNT; i += 1) {
        const url = panelSrc(i);
        tasks.push(async () => {
          state.panelFrames[i] = await loadFallbackImg(url);
          state.progress.panelsLoaded += 1;
          state.progress.loaded += 1;
          state.progress.percent = Math.min(
            100,
            Math.round((state.progress.loaded / TOTAL_PRELOAD_COUNT) * 100)
          );
          notify();
        });
      }

      // Interleave bg (152) + char (151) WebPs so keyframes 0..20, every 5th frame, and finale 151..152 decode into VRAM
      for (let i = 0; i < BG_FRAME_COUNT; i += 1) {
        const idx = i;
        tasks.push(async () => {
          const url = bgFrameSrc(idx);
          const blob = await fetchFrameBlob(url, cache);
          if (blob) {
            state.bgBlobs[idx] = blob;
            if (idx <= 20 || idx >= BG_FRAME_COUNT - 2 || idx % KEYFRAME_STEP === 0) {
              state.bgBitmaps[idx] = await decodeBitmapFromBlob(blob);
            }
          } else {
            state.bgFallbackImgs[idx] = await loadFallbackImg(url);
          }
          state.progress.bgLoaded += 1;
          state.progress.loaded += 1;
          state.progress.percent = Math.min(
            100,
            Math.round((state.progress.loaded / TOTAL_PRELOAD_COUNT) * 100)
          );
          notify();
        });

        if (idx < CHAR_FRAME_COUNT) {
          tasks.push(async () => {
            const url = charFrameSrc(idx);
            const blob = await fetchFrameBlob(url, cache);
            if (blob) {
              state.charBlobs[idx] = blob;
              if (idx <= 20 || idx >= CHAR_FRAME_COUNT - 2 || idx % KEYFRAME_STEP === 0) {
                state.charBitmaps[idx] = await decodeBitmapFromBlob(blob);
              }
            } else {
              state.charFallbackImgs[idx] = await loadFallbackImg(url);
            }
            state.progress.charLoaded += 1;
            state.progress.loaded += 1;
            state.progress.percent = Math.min(
              100,
              Math.round((state.progress.loaded / TOTAL_PRELOAD_COUNT) * 100)
            );
            notify();
          });
        }
      }

      await runQueue(tasks, 6);
      warmHeroBitmapWindow(0);

      state.progress.loaded = TOTAL_PRELOAD_COUNT;
      state.progress.percent = 100;
      state.completed = true;
      notify();
      return { completed: true };
    })();
  }

  return state.promise;
}

export function unsubscribeHeroPreload(onProgress) {
  state.listeners.delete(onProgress);
}
