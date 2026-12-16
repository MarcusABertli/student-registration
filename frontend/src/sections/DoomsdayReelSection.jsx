import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { fetchPublicGallery, resolveBackendAssetUrl } from "../api/client";
import { FEST_CONFIG } from "../utils/festConfig";
import { prefersReducedMotion, subscribeScroll } from "../utils/animations";
import { useEventHeroMedia } from "../hooks/useEventHeroMedia";

const GALLERY_PHOTO_FRAMES = [
  {
    key: "gal-campus-main",
    category: "CAMPUS",
    title: "CHRIST COLLEGE VIZHINJAM",
    caption: "Host campus of VIBRANZA 2027 in Thiruvananthapuram, Kerala.",
    image: "/images/campus/christ-college-main.jpg",
  },
  {
    key: "gal-day1-dj",
    category: "PRO SHOW // DAY 01",
    title: "DJ SIBIN LIVE NIGHT",
    caption: "Day 01 headline electronic showcase on 15 January 2027.",
    image: "/images/fest/dj-sibin.webp",
  },
  {
    key: "gal-day2-musical",
    category: "MEGA MUSICAL // DAY 02",
    title: "THEKKINKADU BAND & JASSI GIFT",
    caption: "Day 02 grand live musical finale with Attam Kalasamithy.",
    image: "/images/fest/mega-musical-day2.webp",
  },
  {
    key: "gal-cultural",
    category: "STAGE & CULTURAL",
    title: "DANCE DHAMMAKKA & FASHION FIESTA",
    caption: "Choreography, spotlight stage performances, and ramp showdowns.",
    image: "/images/fest/event-cultural.webp",
  },
  {
    key: "gal-tech",
    category: "TECH ARENA",
    title: "WEBXCELERATE AI & TECHVORTEX",
    caption: "Inter-school and inter-collegiate AI & engineering challenges.",
    image: "/images/fest/event-robotics.webp",
  },
];

// Frame 6 onward: self-hosted looping Doomsday motion clips
const DOOMSDAY_GIF_FRAMES = [
  {
    key: "gal-gif-6",
    category: "DOOMSDAY MOTION // 06",
    title: "DOOMSDAY AWAKENS",
    caption: "Cinematic multiverse atmosphere — Day 01 & Day 02 arenas.",
    video: "/videos/char-doom.mp4",
    poster: "/videos/char-doom-poster.jpg",
    image: "/images/fest/event-sports.webp",
  },
  {
    key: "gal-gif-7",
    category: "DOOMSDAY MOTION // 07",
    title: "SPOTLIGHT ARENA",
    caption: "High-intensity stage battles across Christ College campus.",
    video: "/videos/char-blackpanther.mp4",
    poster: "/videos/char-blackpanther-poster.jpg",
    image: "/images/campus/christ-college-portico.jpg",
  },
  {
    key: "gal-gif-8",
    category: "DOOMSDAY MOTION // 08",
    title: "TECH & STRATEGY",
    caption: "Precision coding, management & quizzing championships.",
    video: "/videos/char-cyclops.mp4",
    poster: "/videos/char-cyclops-poster.jpg",
    image: "/images/fest/event-arts.webp",
  },
  {
    key: "gal-gif-9",
    category: "DOOMSDAY MOTION // 09",
    title: "CREATIVE VISIONS",
    caption: "Photography, film edits, fashion & visual storytelling.",
    video: "/videos/char-mystique.mp4",
    poster: "/videos/char-mystique-poster.jpg",
    image: "/images/campus/christ-college-sign.jpg",
  },
  {
    key: "gal-gif-10",
    category: "DOOMSDAY MOTION // 10",
    title: "NIGHT FINALE",
    caption: "DJ Sibin & Live Mega Musical experience.",
    video: "/videos/char-gambit.mp4",
    poster: "/videos/char-gambit-poster.jpg",
    image: "/images/fest/dj-sibin.webp",
  },
];

/**
 * Horizontal Doomsday Reel Archive serving as our VIBRANZA Fest Gallery
 * (final section above Footer). Frames 1–5 display gallery photos;
 * Frame 6 onward displays looping Doomsday motion clips.
 */
export default function DoomsdayReelSection() {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const fillRef = useRef(null);
  const videoRefs = useRef([]);
  const reduced = prefersReducedMotion();
  const [apiImages, setApiImages] = useState([]);
  const { photos } = useEventHeroMedia();

  useEffect(() => {
    let active = true;
    fetchPublicGallery()
      .then((res) => {
        if (!active) return;
        const imgs = Array.isArray(res?.images) ? res.images : [];
        setApiImages(imgs);
      })
      .catch(() => {
        // Keep bundled fallback gallery frames when API is offline
      });
    return () => {
      active = false;
    };
  }, []);

  const frames = useMemo(() => {
    const validApi = apiImages
      .filter((item) => item?.image_url || item?.image)
      .map((item, idx) => ({
        key: `api-gal-${item.id || idx}`,
        category: item.category || (item.day ? `DAY 0${item.day}` : "GALLERY"),
        title: item.title || item.caption || `VIBRANZA MOMENT ${String(idx + 1).padStart(2, "0")}`,
        caption: item.caption || `${FEST_CONFIG.collegeShort} · VIBRANZA 2027`,
        image: resolveBackendAssetUrl(item.image_url || item.image),
      }));

    // Frames 01–05: Gallery photos (swap legacy fest event placeholders with Hero artwork)
    const fallbackFive = GALLBACK_FILL(validApi.length).map((item, i) => {
      if (item.image && String(item.image).includes("/images/fest/event-") && photos.length) {
        return { ...item, image: photos[i % photos.length] };
      }
      return item;
    });
    const firstFivePhotos = [...validApi.slice(0, 5), ...fallbackFive].slice(0, 5);

    // Frame 06 onward: replace images with looping Doomsday motion clips
    const fromSixOnward = DOOMSDAY_GIF_FRAMES.map((gifItem, i) => {
      const apiMeta = validApi[5 + i];
      const safeImage =
        gifItem.image && String(gifItem.image).includes("/images/fest/event-") && photos.length
          ? photos[(5 + i) % photos.length]
          : gifItem.image;
      return {
        ...gifItem,
        image: safeImage,
        title: apiMeta?.title || gifItem.title,
        caption: apiMeta?.caption || gifItem.caption,
      };
    });

    return [...firstFivePhotos, ...fromSixOnward];
  }, [apiImages, photos]);

  useEffect(() => {
    if (reduced || !frames.length) return undefined;

    let cachedMaxShift = 0;
    let lastProgress = -1;

    const measure = () => {
      const track = trackRef.current;
      if (!track) return;
      cachedMaxShift = Math.max(
        0,
        track.scrollWidth - window.innerWidth + window.innerWidth * 0.16
      );
      lastProgress = -1;
    };

    const update = () => {
      if (document.hidden) return;
      const section = sectionRef.current;
      const track = trackRef.current;
      if (!section || !track) return;
      const total = section.offsetHeight - window.innerHeight;
      if (total <= 0) return;
      const rect = section.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, -rect.top / total));
      if (Math.abs(progress - lastProgress) < 0.0001) return;
      lastProgress = progress;
      track.style.transform = `translate3d(${(-progress * cachedMaxShift).toFixed(1)}px, 0, 0)`;
      if (fillRef.current) {
        fillRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }
    };

    const onResize = () => {
      measure();
      update();
    };

    measure();
    update();

    const ro =
      typeof ResizeObserver !== "undefined" && trackRef.current
        ? new ResizeObserver(onResize)
        : null;
    if (ro && trackRef.current) ro.observe(trackRef.current);

    const unsubScroll = subscribeScroll(update);
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      ro?.disconnect();
      unsubScroll();
      window.removeEventListener("resize", onResize);
    };
  }, [frames.length, reduced]);

  // Pause Gallery archive videos whenever section or individual slide is offscreen
  useEffect(() => {
    const videos = videoRefs.current.filter(Boolean);
    if (reduced || !videos.length || typeof IntersectionObserver === "undefined") {
      videos.forEach((v) => v?.pause());
      return undefined;
    }

    let sectionInView = false;
    const visibleSet = new Set();

    const syncVideos = () => {
      const lowPowerOrMobile =
        document.documentElement.dataset.lowPower === "1" ||
        window.innerWidth <= 768 ||
        Boolean(window.matchMedia?.("(pointer: coarse)")?.matches && window.innerWidth < 900);

      let frontVideo = null;
      if (lowPowerOrMobile && sectionInView && !document.hidden && visibleSet.size > 0) {
        const viewCenterX = window.innerWidth * 0.5;
        let bestDist = Infinity;
        videos.forEach((v) => {
          if (!visibleSet.has(v)) return;
          const r = v.getBoundingClientRect();
          const dist = Math.abs(r.left + r.width * 0.5 - viewCenterX);
          if (dist < bestDist) {
            bestDist = dist;
            frontVideo = v;
          }
        });
      }

      videos.forEach((v) => {
        const shouldPlay =
          sectionInView &&
          visibleSet.has(v) &&
          !document.hidden &&
          (!lowPowerOrMobile || v === frontVideo);
        if (shouldPlay) {
          if (v.preload === "none") v.preload = "metadata";
          if (v.paused) v.play().catch(() => {});
        } else if (!v.paused) {
          v.pause();
        }
      });
    };

    const sectionIo = new IntersectionObserver(
      ([entry]) => {
        sectionInView = Boolean(entry?.isIntersecting);
        syncVideos();
      },
      { rootMargin: "150px 0px" }
    );
    if (sectionRef.current) sectionIo.observe(sectionRef.current);

    const cardIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visibleSet.add(entry.target);
          else visibleSet.delete(entry.target);
        });
        syncVideos();
      },
      { rootMargin: "120px 180px" }
    );
    videos.forEach((v) => cardIo.observe(v));

    document.addEventListener("visibilitychange", syncVideos);
    return () => {
      document.removeEventListener("visibilitychange", syncVideos);
      sectionIo.disconnect();
      cardIo.disconnect();
      videos.forEach((v) => v.pause());
    };
  }, [frames.length, reduced]);

  return (
    <section
      id="gallery-archive"
      ref={sectionRef}
      className="relative border-t border-[#00ff9c]/15 bg-transparent"
      style={{
        height: reduced ? "auto" : `${frames.length * 48}svh`,
        overflowAnchor: "none",
      }}
      aria-label="VIBRANZA fest gallery archive"
    >
      <div
        className={
          reduced
            ? "relative py-16"
            : "sticky top-0 flex h-[100svh] items-center overflow-hidden"
        }
      >
        <div className="pointer-events-none absolute top-[11vh] right-[6vw] left-[6vw] z-[4] md:top-[10vh] md:right-auto">
          <span className="block font-mono text-[10px] tracking-[0.38em] text-[#00ff9c] uppercase sm:text-xs sm:tracking-[0.48em]">
            VIBRANZA // VISUAL ARCHIVE
          </span>
          <h2 data-wave-text className="mt-1.5 font-display text-2xl font-bold tracking-wider text-[#eafff6] uppercase sm:text-4xl">
            FEST GALLERY
          </h2>
        </div>

        <div className="absolute bottom-[9.5vh] left-[6vw] z-[5] md:top-[10.5vh] md:right-[6vw] md:bottom-auto md:left-auto">
          <Link to="/gallery" className="doom-cta">
            Full Gallery →
          </Link>
        </div>

        <div
          ref={trackRef}
          className={`flex items-center gap-[5vw] px-[14vw] will-change-transform ${
            reduced ? "overflow-x-auto py-16" : ""
          }`}
        >
          {frames.map((frame, idx) => (
            <Link
              key={frame.key}
              to="/gallery"
              className="group block w-[82vw] shrink-0 text-left md:w-[60vw]"
            >
              <div className="doom-reel-screen">
                {frame.image && (
                  <img
                    src={frame.image}
                    alt={frame.title}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                )}
                {frame.video && (
                  <video
                    ref={(el) => {
                      videoRefs.current[idx] = el;
                    }}
                    src={frame.video}
                    poster={frame.poster}
                    muted
                    loop
                    playsInline
                    disablePictureInPicture
                    preload="none"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                )}
                <span
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(rgba(0,0,0,0.08) 45%, rgba(0,8,5,0.88) 100%), radial-gradient(120% 100% at 50% 46%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.48) 100%)",
                  }}
                />
                <span className="doom-reel-bracket tl" />
                <span className="doom-reel-bracket tr" />
                <span className="doom-reel-bracket bl" />
                <span className="doom-reel-bracket br" />

                <div className="absolute top-3 left-5 z-[3] flex items-center gap-2 font-mono text-[10px] tracking-[0.24em] text-[#9dffd6] uppercase md:top-4 md:left-12 md:text-[11px] md:tracking-[0.3em]">
                  <span className="h-2 w-2 rounded-full bg-[#00ff9c] shadow-[0_0_12px_2px_rgba(0,255,156,0.7)]" />
                  <span>FRAME {String(idx + 1).padStart(2, "0")}</span>
                </div>
                <span className="absolute top-3 right-5 z-[3] font-mono text-[10px] tracking-[0.18em] text-[#d2f0e4]/75 uppercase md:top-4 md:right-12 md:text-[11px] md:tracking-[0.22em]">
                  {frame.category}
                </span>

                <div className="absolute right-5 bottom-4 left-5 z-[3] md:right-14 md:bottom-8 md:left-14">
                  <div className="mb-1 font-mono text-[9.5px] tracking-[0.28em] text-[#00ff9c]/85 uppercase md:mb-1.5 md:text-[10px] md:tracking-[0.38em]">
                    {FEST_CONFIG.collegeShort} · GALLERY
                  </div>
                  <div className="font-display text-lg leading-tight font-bold tracking-wider text-[#eafff6] uppercase drop-shadow-[0_2px_14px_rgba(0,0,0,0.9)] md:text-[clamp(1.4rem,2.8vw,2.4rem)]">
                    {frame.title}
                  </div>
                  <div className="mt-1 line-clamp-2 font-mono text-[11px] tracking-[0.08em] text-[#d6ece2]/85 md:mt-1.5 md:text-[clamp(11px,1vw,13px)] md:tracking-[0.14em]">
                    {frame.caption}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {!reduced && (
          <div className="pointer-events-none absolute right-[6vw] bottom-[7vh] left-[6vw] z-[4] h-[2px] overflow-hidden bg-[#9effd6]/12">
            <div
              ref={fillRef}
              className="h-full w-full origin-left bg-gradient-to-r from-[#00b473] via-[#00ff9c] to-[#9dffd6] shadow-[0_0_16px_1px_rgba(0,255,156,0.5)]"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
        )}
      </div>
    </section>
  );
}

function GALLBACK_FILL(apiCount) {
  return GALLERY_PHOTO_FRAMES.slice(Math.min(apiCount, 5));
}
