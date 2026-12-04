import { useState } from "react";
import { X } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { FEST_CONFIG } from "../utils/festConfig";

const GALLERY_FILTERS = ["All", "Campus", "Events", "Stage"];

export default function GalleryPage() {
  const [filter, setFilter] = useState("All");
  const [lightbox, setLightbox] = useState(null);

  const items =
    filter === "All"
      ? FEST_CONFIG.galleryItems
      : FEST_CONFIG.galleryItems.filter((item) => item.category === filter);

  return (
    <div className="relative min-h-screen bg-transparent text-white">
      <Navbar />

      <main className="relative z-[2] pt-28 pb-16">
        <div className="mb-10 px-4 text-center">
          <p className="font-tech text-xs tracking-[0.28em] text-[#ebddf7]/80 uppercase">
            VIBRANZE // 27 AT A GLANCE
          </p>
          <h1 className="page-metallic-title mt-2">GALLERY</h1>
        </div>

        <div className="mb-12 flex flex-wrap justify-center gap-4 px-4">
          {GALLERY_FILTERS.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`border-b-2 px-4 py-1.5 font-display text-xs font-bold tracking-widest uppercase transition ${
                filter === cat
                  ? "border-[#b75ff6] text-[#b75ff6]"
                  : "border-transparent text-white/75 hover:text-white"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="mx-auto grid max-w-[1380px] grid-cols-1 gap-5 px-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <button
              key={item.title}
              type="button"
              onClick={() => setLightbox(item)}
              className="group relative overflow-hidden rounded-xl border border-white/10 bg-black text-left shadow-[0_10px_24px_rgba(0,0,0,0.45)] transition hover:border-[#b75ff6]/65"
            >
              <img
                src={item.src}
                alt={item.title}
                loading="lazy"
                className="h-[300px] w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
              <div className="absolute right-4 bottom-4 left-4">
                <span className="font-tech text-[10px] tracking-widest text-[#b75ff6] uppercase">
                  {item.category}
                </span>
                <h2 className="mt-0.5 font-display text-sm font-bold text-white uppercase">
                  {item.title}
                </h2>
                <p className="mt-0.5 text-xs text-white/70">{item.caption}</p>
              </div>
            </button>
          ))}
        </div>
      </main>

      <Footer />

      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-xl border border-[#b75ff6]/50 bg-[#0b0710]"
          >
            <button
              type="button"
              aria-label="Close image preview"
              onClick={() => setLightbox(null)}
              className="absolute top-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/80 text-white hover:text-[#b75ff6]"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={lightbox.src}
              alt={lightbox.title}
              className="max-h-[75vh] w-full object-contain bg-black"
            />
            <div className="p-4">
              <h3 className="font-display text-base font-bold text-white uppercase">
                {lightbox.title}
              </h3>
              <p className="mt-1 text-xs text-white/75">{lightbox.caption}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
