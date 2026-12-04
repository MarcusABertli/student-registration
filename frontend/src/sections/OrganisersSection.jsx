import { Link } from "react-router-dom";
import { FEST_CONFIG } from "../utils/festConfig";
import { CORE_ORGANIZERS, FEST_COMMITTEES } from "../data/organizersData";

export default function OrganisersSection() {
  const row1 = [...CORE_ORGANIZERS, ...CORE_ORGANIZERS];
  const row2 = [...FEST_COMMITTEES, ...FEST_COMMITTEES];

  return (
    <section id="team" className="organisers-section relative z-[2] w-full scroll-mt-20 py-16">
      <div className="section-heading-wrapper">
        <div className="section-heading-text-group">
          <span className="section-heading-subtext">LEADERSHIP &amp; COMMITTEES</span>
          <h2 className="section-heading-text">ORGANIZERS</h2>
        </div>
        <div className="section-heading-line" />
        <span className="section-heading-year">{FEST_CONFIG.collegeShort}</span>
      </div>

      {/* Row 1: Core Organizers (Director, Manager, Principal, Faculty Coordinators) — Scrolling Left to Right */}
      <div className="mb-10">
        <p className="mb-4 px-[8vw] font-tech text-xs tracking-[0.2em] text-[#b75ff6] uppercase">
          CORE ORGANIZERS · PATRONS &amp; FACULTY COORDINATORS
        </p>
        <div className="organisers-marquee-viewport marquee-fade-mask border-y border-white/10 bg-[#06040a]/80 py-6">
          <div className="organisers-track-ltr gap-10 px-5">
            {row1.map((person, idx) => {
              const isGold = person.accent === "gold";
              return (
                <div
                  key={`${person.name}-${idx}`}
                  className="flex w-[210px] shrink-0 flex-col items-center text-center"
                >
                  <div
                    className={`relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 bg-[#120b1c] shadow-lg transition-transform duration-300 hover:scale-105 ${
                      isGold
                        ? "border-[#fbb144] shadow-[0_0_20px_rgba(251,177,68,0.28)]"
                        : "border-[#b75ff6] shadow-[0_0_20px_rgba(183,95,246,0.3)]"
                    }`}
                  >
                    {person.photo ? (
                      <img
                        src={person.photo}
                        alt={person.name}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <span className="font-display text-xl font-extrabold text-white">
                        {person.initials}
                      </span>
                    )}
                  </div>

                  {/* Labels beneath each circle: Role (Director, Manager, Faculty Coordinator, etc.) + Name */}
                  <span
                    className={`mt-3 font-tech text-[11px] font-bold tracking-widest uppercase ${
                      isGold ? "text-[#fbb144]" : "text-[#b75ff6]"
                    }`}
                  >
                    {person.role}
                  </span>
                  <h3 className="mt-1 font-display text-sm font-bold text-white">
                    {person.name}
                  </h3>
                  <p className="mt-0.5 font-sans text-xs text-white/65">{person.subtitle}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Row 2: Committees (Committee Name primary + Faculty Name secondary) — Scrolling Right to Left */}
      <div>
        <p className="mb-4 px-[8vw] text-right font-tech text-xs tracking-[0.2em] text-[#fbb144] uppercase">
          COMMITTEES · FACULTY LEADS
        </p>
        <div className="organisers-marquee-viewport marquee-fade-mask border-y border-white/10 bg-[#06040a]/80 py-6">
          <div className="organisers-track-rtl gap-10 px-5">
            {row2.map((item, idx) => (
              <div
                key={`${item.committee}-${idx}`}
                className="flex w-[225px] shrink-0 flex-col items-center text-center"
              >
                <div className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-[#b75ff6]/75 bg-gradient-to-br from-[#1b0e2d] to-black shadow-[0_0_22px_rgba(183,95,246,0.25)] transition-transform duration-300 hover:scale-105">
                  {item.photo ? (
                    <img
                      src={item.photo}
                      alt={item.committee}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <span className="font-display text-lg font-extrabold tracking-wider text-[#ebddf7]">
                      {item.initials}
                    </span>
                  )}
                </div>

                {/* Two-line label beneath each circle: Committee Name (primary) + Faculty Name (secondary) */}
                <h3 className="mt-3.5 font-display text-sm font-bold text-white uppercase">
                  {item.committee}
                </h3>
                <p className="mt-0.5 font-sans text-xs font-medium text-[#b75ff6]">
                  {item.faculty}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8 flex justify-center">
        <Link to="/team" className="event-know-more-btn">
          Meet Full Organising Team
        </Link>
      </div>
    </section>
  );
}
