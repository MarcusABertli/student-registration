import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Image as ImageIcon, X } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import DayLeaderboardSection from "../components/DayLeaderboardSection";
import DayWinnersSection from "../components/DayWinnersSection";
import { fetchPublicGallery, resolveBackendAssetUrl } from "../api/client";

const BASE_GALLERY_FILTERS = ["All", "Campus", "Events", "Stage"];

export default function GalleryPage() {
  const [filter, setFilter] = useState("All");
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchPublicGallery()
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {
        if (active) setError("Unable to load gallery photos right now.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const visibility = data?.visibility || {};
  const visibleTabs = useMemo(() => {
    const tabs = [...BASE_GALLERY_FILTERS];
    if (visibility.day1_gallery_visible) tabs.push("Day 1");
    if (visibility.day2_gallery_visible) tabs.push("Day 2");
    return tabs;
  }, [visibility.day1_gallery_visible, visibility.day2_gallery_visible]);

  useEffect(() => {
    if (!visibleTabs.includes(filter)) {
      setFilter("All");
    }
  }, [visibleTabs, filter]);

  const allImages = useMemo(() => data?.images || [], [data]);

  const filteredImages = useMemo(() => {
    if (filter === "All") return allImages;
    if (filter === "Day 1") return allImages.filter((i) => Number(i.day) === 1);
    if (filter === "Day 2") return allImages.filter((i) => Number(i.day) === 2);
    return allImages.filter(
      (i) => (i.category || "").toLowerCase() === filter.toLowerCase()
    );
  }, [allImages, filter]);

  const closeLightbox = useCallback(() => setLightboxIdx(null), []);
  const showPrev = useCallback(() => {
    setLightboxIdx((idx) => {
      if (idx === null || !filteredImages.length) return null;
      return (idx - 1 + filteredImages.length) % filteredImages.length;
    });
  }, [filteredImages.length]);
  const showNext = useCallback(() => {
    setLightboxIdx((idx) => {
      if (idx === null || !filteredImages.length) return null;
      return (idx + 1) % filteredImages.length;
    });
  }, [filteredImages.length]);

  useEffect(() => {
    if (lightboxIdx === null) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showPrev();
      if (e.key === "ArrowRight") showNext();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, closeLightbox, showPrev, showNext]);

  const activePhoto =
    lightboxIdx !== null && filteredImages[lightboxIdx]
      ? filteredImages[lightboxIdx]
      : null;

  return (
    <div className="relative min-h-screen bg-transparent text-white">
      <Navbar />

      <main className="relative z-[2] pt-28 pb-16">
        <div className="mb-10 px-4 text-center">
          <p className="font-tech text-xs tracking-[0.28em] text-[#ebddf7]/80 uppercase">
            VIBRANZA // 27 AT A GLANCE
          </p>
          <h1 className="page-metallic-title mt-2">GALLERY</h1>
        </div>

        {loading ? (
          <div className="mx-auto grid max-w-[1380px] grid-cols-1 gap-5 px-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="h-[290px] animate-pulse rounded-xl border border-white/10 bg-[#0d0814]"
              />
            ))}
          </div>
        ) : error ? (
          <div className="mx-auto max-w-xl px-4 text-center">
            <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 p-6 text-xs text-amber-200">
              {error}
            </div>
          </div>
        ) : (
          <>
            <div className="mb-12 flex flex-wrap justify-center gap-4 px-4">
              {visibleTabs.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setFilter(tab);
                    setLightboxIdx(null);
                  }}
                  className={`border-b-2 px-4 py-1.5 font-display text-xs font-bold tracking-widest uppercase transition ${
                    filter === tab
                      ? "border-[#b75ff6] text-[#b75ff6]"
                      : "border-transparent text-white/75 hover:text-white"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {(filter === "Day 1" || filter === "Day 2") && (
              <div className="mb-14">
                <DayLeaderboardSection day={filter === "Day 2" ? 2 : 1} />
                <DayWinnersSection day={filter === "Day 2" ? 2 : 1} />
              </div>
            )}

            {filteredImages.length === 0 ? (
              <div className="mx-auto mb-14 max-w-lg px-4 text-center">
                <div className="rounded-2xl border border-white/12 bg-black/65 p-10 backdrop-blur-sm">
                  <ImageIcon className="mx-auto h-10 w-10 text-white/35" />
                  <h2 className="mt-3 font-display text-lg font-bold text-white uppercase">
                    No Photos Found
                  </h2>
                  <p className="mt-1.5 text-xs text-white/60">
                    No published photographs found under {filter} yet.
                  </p>
                </div>
              </div>
            ) : (
              <section className="mx-auto mb-14 max-w-[1380px] px-5">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredImages.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setLightboxIdx(idx)}
                      className="group relative overflow-hidden rounded-xl border border-white/10 bg-black text-left shadow-[0_10px_24px_rgba(0,0,0,0.45)] transition hover:border-[#b75ff6]/65"
                    >
                      <img
                        src={resolveBackendAssetUrl(item.image_url)}
                        alt={item.title}
                        loading="lazy"
                        className="h-[290px] w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                      <div className="absolute right-4 bottom-4 left-4">
                        <span className="font-tech text-[10px] tracking-widest text-[#b75ff6] uppercase">
                          {item.day === 1
                            ? "Day 01 • "
                            : item.day === 2
                            ? "Day 02 • "
                            : ""}
                          {item.category}
                        </span>
                        <h3 className="mt-0.5 font-display text-sm font-bold text-white uppercase">
                          {item.title}
                        </h3>
                        {item.caption && (
                          <p className="mt-0.5 text-xs text-white/70">{item.caption}</p>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>

      <Footer />

      {activePhoto && (
        <div
          onClick={closeLightbox}
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[200] flex items-center justify-center bg-black/92 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92vh] w-full max-w-4xl overflow-hidden rounded-2xl border border-[#b75ff6]/50 bg-[#0b0710]"
          >
            <button
              type="button"
              aria-label="Close image preview"
              onClick={closeLightbox}
              className="absolute top-3 right-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-black/80 text-white hover:text-[#b75ff6]"
            >
              <X className="h-5 w-5" />
            </button>

            {filteredImages.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous photograph"
                  onClick={showPrev}
                  className="absolute top-1/2 left-3 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/75 text-white transition hover:border-[#b75ff6] hover:text-[#b75ff6]"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  aria-label="Next photograph"
                  onClick={showNext}
                  className="absolute top-1/2 right-3 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/75 text-white transition hover:border-[#b75ff6] hover:text-[#b75ff6]"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}

            <img
              src={resolveBackendAssetUrl(activePhoto.image_url)}
              alt={activePhoto.title}
              className="max-h-[72vh] w-full bg-black object-contain"
            />
            <div className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <span className="font-tech text-[10px] tracking-widest text-[#b75ff6] uppercase">
                  {activePhoto.day ? `Day 0${activePhoto.day} • ` : ""}
                  {activePhoto.category}
                </span>
                <h2 className="font-display text-lg font-bold text-white uppercase">
                  {activePhoto.title}
                </h2>
                {(activePhoto.caption || activePhoto.description) && (
                  <p className="mt-1 text-xs text-white/75">
                    {activePhoto.caption || activePhoto.description}
                  </p>
                )}
              </div>
              <span className="font-tech text-xs text-white/55">
                {lightboxIdx + 1} / {filteredImages.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
