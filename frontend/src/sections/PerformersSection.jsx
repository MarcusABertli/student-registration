import { useEffect, useRef, useState } from "react";
import { FEST_CONFIG } from "../utils/festConfig";
import { prefersReducedMotion } from "../utils/animations";

export default function PerformersSection() {
  const trackRef = useRef(null);
  const [isDown, setIsDown] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollStart, setScrollStart] = useState(0);

  const items = [...FEST_CONFIG.performers, ...FEST_CONFIG.performers];

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    let rafId;
    const step = () => {
      const el = trackRef.current;
      if (el && !isDown && !isHovered) {
        el.scrollLeft += 1;
        if (el.scrollLeft >= el.scrollWidth / 2) {
          el.scrollLeft = 0;
        }
      }
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isDown, isHovered]);

  const handleMouseDown = (e) => {
    const el = trackRef.current;
    if (!el) return;
    setIsDown(true);
    setStartX(e.pageX - el.offsetLeft);
    setScrollStart(el.scrollLeft);
  };

  const handleMouseMove = (e) => {
    if (!isDown || !trackRef.current) return;
    e.preventDefault();
    const x = e.pageX - trackRef.current.offsetLeft;
    trackRef.current.scrollLeft = scrollStart - (x - startX) * 1.6;
  };

  return (
    <section id="pro-shows" className="performers-container">
      <div className="performers-header-wrapper">
        <div className="performers-title-block">
          <h2 className="performers-title-cyan">PRO SHOWS &amp;</h2>
          <h2 className="performers-title-white">PERFORMERS</h2>
        </div>
        <div className="performers-header-line" />
        <div className="performers-header-year">VIBRANZE // 27</div>
      </div>

      <div className="relative flex w-full items-center justify-center py-8">
        {/* Cognizance-style looping dotted curved path behind cards */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 320"
          fill="none"
          className="pointer-events-none absolute top-1/2 left-0 w-full -translate-y-1/2 opacity-80"
        >
          <path
            d="M-40 240 C 120 230, 190 120, 145 95 C 95 70, 85 170, 210 185 C 350 200, 490 25, 650 35 C 790 45, 760 225, 895 150 C 1020 80, 1140 165, 1265 235 C 1340 275, 1410 265, 1490 260"
            stroke="#ffffff"
            strokeWidth="2.5"
            strokeDasharray="3 8"
            strokeLinecap="round"
            strokeOpacity="0.85"
          />
        </svg>

        <div
          ref={trackRef}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => {
            setIsHovered(false);
            setIsDown(false);
          }}
          onMouseDown={handleMouseDown}
          onMouseUp={() => setIsDown(false)}
          onMouseMove={handleMouseMove}
          className={`sliider relative z-10 flex w-full items-center gap-10 overflow-x-auto px-10 py-6 ${
            isDown ? "cursor-grabbing" : "cursor-grab"
          }`}
        >
          {items.map((perf, idx) => {
            const shapeIdx = (idx % 3) + 1;
            return (
              <div key={`${perf.name}-${idx}`} className="sliide">
                <div className="performer-card-wrapper">
                  <div className={`performer-image-content shape-${shapeIdx}`}>
                    <img
                      src={perf.image}
                      alt={perf.name}
                      draggable="false"
                      loading="lazy"
                      className="performer-main-img"
                    />
                  </div>
                  <div className={`performer-overlay-content overlay-shape-${shapeIdx}`}>
                    <span className="performer-category">{perf.category}</span>
                    <span className="performer-name">{perf.name}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
