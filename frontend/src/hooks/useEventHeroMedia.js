import { useMemo } from "react";
import { useSiteAssets } from "./useSiteAssets";
import { OFFICIAL_COMPETITIONS_FALLBACK } from "../data/eventsData";

export const HERO_PHOTO_COUNT = 24;

export const HERO_PHOTO_URLS = Array.from(
  { length: HERO_PHOTO_COUNT },
  (_, i) => `/images/hero-photos/hero-photo-${String(i + 1).padStart(2, "0")}.webp`
);

const SLUG_INDEX_MAP = new Map();
const ID_INDEX_MAP = new Map();
const NAME_INDEX_MAP = new Map();

OFFICIAL_COMPETITIONS_FALLBACK.forEach((ev, idx) => {
  if (ev.slug) SLUG_INDEX_MAP.set(String(ev.slug).toLowerCase(), idx);
  if (ev.id !== undefined && ev.id !== null) ID_INDEX_MAP.set(String(ev.id), idx);
  if (ev.event_name) {
    NAME_INDEX_MAP.set(`${Number(ev.day)}:${String(ev.event_name).toUpperCase().trim()}`, idx);
  }
});

/**
 * Resolves consistent Doomsday Hero artwork for any competition/event object,
 * matching EventScrollSection and EventsShowcaseSection 1:1 without using old fest event posters.
 */
export function useEventHeroMedia() {
  const assets = useSiteAssets();

  const photos = useMemo(
    () =>
      HERO_PHOTO_URLS.map(
        (fallback, i) => assets?.[`hero-photo-${String(i + 1).padStart(2, "0")}`] || fallback
      ),
    [assets]
  );

  const getEventHeroIndex = (event, fallbackIdx = 0) => {
    if (event) {
      const slugKey = event.slug ? String(event.slug).toLowerCase() : "";
      if (slugKey && SLUG_INDEX_MAP.has(slugKey)) return SLUG_INDEX_MAP.get(slugKey);
      if (event.id !== undefined && event.id !== null && ID_INDEX_MAP.has(String(event.id))) {
        return ID_INDEX_MAP.get(String(event.id));
      }
      const nameKey = `${Number(event.day)}:${String(event.event_name || event.title || "")
        .toUpperCase()
        .trim()}`;
      if (NAME_INDEX_MAP.has(nameKey)) return NAME_INDEX_MAP.get(nameKey);
      if (Number.isFinite(Number(event.display_order))) {
        return Math.max(0, Number(event.display_order) - 1);
      }
    }
    return Math.max(0, Number(fallbackIdx) || 0);
  };

  const getEventHeroImage = (event, fallbackIdx = 0) => {
    const customUrl = event?.poster_url;
    if (customUrl && !String(customUrl).includes("/images/fest/event-")) {
      return customUrl;
    }
    if (!photos.length) return "";
    const idx = getEventHeroIndex(event, fallbackIdx);
    return photos[idx % photos.length];
  };

  return { photos, getEventHeroIndex, getEventHeroImage };
}
