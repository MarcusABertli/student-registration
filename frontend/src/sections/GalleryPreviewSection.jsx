import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, Lock } from "lucide-react";
import { fetchPublicGallery, resolveBackendAssetUrl } from "../api/client";
import { FEST_CONFIG } from "../utils/festConfig";

export default function GalleryPreviewSection() {
  const [galleryData, setGalleryData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchPublicGallery()
      .then((res) => {
        if (active) setGalleryData(res);
      })
      .catch(() => {
        if (active) setGalleryData(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const visibility = galleryData?.visibility || {};
  const preview = (galleryData?.images || []).slice(0, 3);

  return (
    <section id="gallery" className="relative z-[2] w-full scroll-mt-24 py-14">
      <div className="section-heading-wrapper">
        <div className="section-heading-text-group">
          {/*<span className="section-heading-subtext">CAMPUS &amp; ARENA</span>*/}
          <h2 className="section-heading-text">GALLERY</h2>
        </div>
        <div className="section-heading-line" />
        <span className="section-heading-year">{FEST_CONFIG.collegeShort}</span>
      </div>

      {loading ? (
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-6 px-[5%] md:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-56 animate-pulse rounded-xl border border-white/10 bg-[#0d0814]"
            />
          ))}
        </div>
      ) : preview.length > 0 ? (
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-6 px-[5%] md:grid-cols-3">
          {preview.map((item) => (
            <Link
              key={item.id}
              to="/gallery"
              className="group relative overflow-hidden rounded-xl border border-white/15 bg-black/70 transition hover:border-[#b75ff6]/65"
            >
              <img
                src={resolveBackendAssetUrl(item.image_url)}
                alt={item.title}
                loading="lazy"
                className="h-56 w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
              <div className="absolute right-4 bottom-4 left-4">
                <span className="font-tech text-[10px] tracking-widest text-[#b75ff6] uppercase">
                  Day 0{item.day || 1} • {item.category}
                </span>
                <h3 className="font-display text-sm font-bold text-white uppercase">
                  {item.title}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="mx-auto max-w-3xl px-[5%]">
          <div className="rounded-2xl border border-[#b75ff6]/35 bg-[#0c0714]/90 p-8 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[#fbb144]/40 bg-[#fbb144]/10 text-[#fbb144]">
              <Lock className="h-5 w-5" />
            </div>
            <h3 className="font-display text-lg font-extrabold text-white uppercase">
              Day 01 &amp; Day 02 Gallery Unlocks on Event Days
            </h3>
            <p className="mx-auto mt-2 max-w-lg text-xs leading-relaxed text-white/70 sm:text-sm">
              {visibility.coming_soon_message ||
                "Live campus, stage, and competition highlights appear here automatically during 15 & 16 January 2027 (IST)."}
            </p>
            <div className="mt-4 inline-flex items-center gap-2 font-tech text-[11px] font-bold tracking-widest text-[#b75ff6] uppercase">
              <Calendar className="h-3.5 w-3.5 text-[#fbb144]" />
              <span>15 &amp; 16 January 2027 • IST</span>
            </div>
          </div>
        </div>
      )}

      <div className="mt-8 flex justify-center">
        <Link to="/gallery" className="event-know-more-btn">
          {preview.length > 0 ? "Open Full Gallery" : "View Gallery Status & Countdown"}
        </Link>
      </div>
    </section>
  );
}
