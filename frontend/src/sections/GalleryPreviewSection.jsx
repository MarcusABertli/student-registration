import { Link } from "react-router-dom";
import { FEST_CONFIG } from "../utils/festConfig";

export default function GalleryPreviewSection() {
  const preview = FEST_CONFIG.galleryItems.slice(0, 3);

  return (
    <section id="gallery" className="relative z-[2] w-full scroll-mt-24 py-14">
      <div className="section-heading-wrapper">
        <div className="section-heading-text-group">
          <span className="section-heading-subtext">CAMPUS &amp; ARENA</span>
          <h2 className="section-heading-text">GALLERY</h2>
        </div>
        <div className="section-heading-line" />
        <span className="section-heading-year">{FEST_CONFIG.collegeShort}</span>
      </div>

      <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-6 px-[5%] md:grid-cols-3">
        {preview.map((item) => (
          <Link
            key={item.title}
            to="/gallery"
            className="group relative overflow-hidden rounded-xl border border-white/15 bg-black/70 transition hover:border-[#b75ff6]/65"
          >
            <img
              src={item.src}
              alt={item.title}
              loading="lazy"
              className="h-56 w-full object-cover transition duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
            <div className="absolute right-4 bottom-4 left-4">
              <span className="font-tech text-[10px] tracking-widest text-[#b75ff6] uppercase">
                {item.category}
              </span>
              <h3 className="font-display text-sm font-bold text-white uppercase">
                {item.title}
              </h3>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-8 flex justify-center">
        <Link to="/gallery" className="event-know-more-btn">
          Open Full Gallery
        </Link>
      </div>
    </section>
  );
}
