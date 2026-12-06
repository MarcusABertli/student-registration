import { useState } from "react";
import { Link } from "react-router-dom";
import { OFFICIAL_COMPETITIONS_FALLBACK } from "../data/eventsData";
import { FEST_CONFIG } from "../utils/festConfig";

export default function EventsShowcaseSection({ onQuickSelectShowcase }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const items = OFFICIAL_COMPETITIONS_FALLBACK.slice(0, 4).map((ev) => ({
    id: ev.id,
    name: ev.event_name,
    category: ev.category,
    prize: ev.prize_pool,
    image: ev.poster,
    desc: ev.description,
  }));
  const active = items[activeIdx];

  return (
    <section id="events" className="events-landing-landingpage-wrapper">
      <div className="section-heading-wrapper">
        <h2 className="section-heading-text">EVENTS</h2>
        <div className="section-heading-line" />
        <span className="section-heading-year">{FEST_CONFIG.festName}</span>
      </div>

      <div className="events-content-container">
        <div className="event-details-side">
          <h3 className="event-detail-title">{active.name}</h3>
          <div className="event-detail-line" />
          <p className="event-detail-desc">{active.desc}</p>
          <div className="event-prize-tag">PRIZES WORTH : {active.prize}</div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onQuickSelectShowcase?.(active)}
              className="event-know-more-btn"
            >
              Register / Details
            </button>
            <Link
              to={`/events?category=${encodeURIComponent(active.category)}`}
              className="event-know-more-btn border-white/25 text-white hover:border-[#b75ff6]"
            >
              Know more
            </Link>
          </div>
        </div>

        <div className="event-cards-side">
          {items.map((item, idx) => {
            const isActive = idx === activeIdx;
            return (
              <div key={item.id} className="event-card-wrapper">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setActiveIdx(idx)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActiveIdx(idx);
                    }
                  }}
                  style={{ zIndex: isActive ? 99 : 10 - idx }}
                  className={`event-polygon-card ${isActive ? "active" : ""}`}
                >
                  <div className="card-image-wrapper">
                    <img src={item.image} alt={item.name} loading="lazy" />
                    <div className="card-overlay-text">{item.name}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-8 flex justify-center">
        <Link to="/events" className="explore-events-btn">
          EXPLORE ALL EVENTS
        </Link>
      </div>
    </section>
  );
}
