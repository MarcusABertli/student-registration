import { useState } from "react";
import { Link } from "react-router-dom";
import { FEST_CONFIG } from "../utils/festConfig";
import {
  CORE_ORGANIZERS,
  FEST_COMMITTEES,
  PATRONS_AND_OVERALL,
} from "../data/organizersData";

function AvatarImage({ photo, alt, initials, className = "text-xl" }) {
  const [failed, setFailed] = useState(false);

  if (!photo || failed) {
    return (
      <span className={`font-display font-extrabold text-white ${className}`}>
        {initials}
      </span>
    );
  }

  return (
    <img
      src={photo}
      alt={alt}
      onError={() => setFailed(true)}
      className="h-full w-full object-cover object-top"
    />
  );
}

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

      {/* Separate Static Leadership Section: Manager, Director, Principal, Vice Principal & Overall Coordinator */}
      <div className="mb-12">
        <p className="mb-5 px-[8vw] font-tech text-xs tracking-[0.2em] text-[#fbb144] uppercase">
          PATRONS · LEADERSHIP &amp; OVERALL COORDINATOR
        </p>
        <div className="border-y border-white/10 bg-[#06040a]/75 px-4 py-8 sm:px-[8vw]">
          <div className="mx-auto flex max-w-[1280px] flex-wrap items-start justify-center gap-x-6 gap-y-8 sm:gap-x-10">
            {PATRONS_AND_OVERALL.map((person) => {
              const isGold = person.accent === "gold";
              return (
                <div
                  key={person.id}
                  className="flex w-[152px] flex-col items-center text-center sm:w-[200px]"
                >
                  <div
                    className={`relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 bg-[#120b1c] shadow-lg transition-transform duration-300 hover:scale-105 ${
                      isGold
                        ? "border-[#fbb144] shadow-[0_0_22px_rgba(251,177,68,0.3)]"
                        : "border-[#b75ff6] shadow-[0_0_22px_rgba(183,95,246,0.32)]"
                    }`}
                  >
                    <AvatarImage
                      photo={person.photo}
                      alt={person.name}
                      initials={person.initials}
                    />
                  </div>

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

      {/* Row 1: Faculty Coordinators — Scrolling Left to Right */}
      <div className="mb-10">
        <p className="mb-4 px-[8vw] font-tech text-xs tracking-[0.2em] text-[#b75ff6] uppercase">
          CORE ORGANIZERS · FACULTY COORDINATORS
        </p>
        <div className="organisers-marquee-viewport marquee-fade-mask border-y border-white/10 bg-[#06040a]/80 py-6">
          <div className="organisers-track-ltr gap-10 px-5" style={{ animationDuration: "76s" }}>
            {row1.map((person, idx) => {
              const isGold = person.accent === "gold";
              return (
                <div
                  key={`${person.id || person.name}-${idx}`}
                  className="flex w-[210px] shrink-0 flex-col items-center text-center"
                >
                  <div
                    className={`relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 bg-[#120b1c] shadow-lg transition-transform duration-300 hover:scale-105 ${
                      isGold
                        ? "border-[#fbb144] shadow-[0_0_20px_rgba(251,177,68,0.28)]"
                        : "border-[#b75ff6] shadow-[0_0_20px_rgba(183,95,246,0.3)]"
                    }`}
                  >
                    <AvatarImage
                      photo={person.photo}
                      alt={person.name}
                      initials={person.initials}
                    />
                  </div>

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

      {/* Row 2: All 22 Event Committees (Committee Name primary + Faculty In-charge secondary) — Scrolling Right to Left */}
      <div>
        <p className="mb-4 px-[8vw] text-right font-tech text-xs tracking-[0.2em] text-[#fbb144] uppercase">
          22 EVENT COMMITTEES · FACULTY IN-CHARGES
        </p>
        <div className="organisers-marquee-viewport marquee-fade-mask border-y border-white/10 bg-[#06040a]/80 py-6">
          <div className="organisers-track-rtl gap-10 px-5" style={{ animationDuration: "105s" }}>
            {row2.map((item, idx) => {
              const members = item.members || [
                { name: item.faculty, initials: item.initials, photo: item.photo },
              ];
              return (
                <div
                  key={`${item.no}-${item.committee}-${idx}`}
                  className="flex w-[225px] shrink-0 flex-col items-center text-center"
                >
                  {members.length > 1 ? (
                    <div className="flex h-24 items-center justify-center -space-x-4">
                      {members.map((m) => (
                        <div
                          key={m.name}
                          className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-2 border-[#b75ff6]/85 bg-gradient-to-br from-[#1b0e2d] to-black shadow-[0_0_20px_rgba(183,95,246,0.28)] transition-transform duration-300 hover:z-10 hover:scale-105"
                        >
                          <AvatarImage
                            photo={m.photo}
                            alt={m.name}
                            initials={m.initials}
                            className="text-base text-[#ebddf7]"
                          />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-[#b75ff6]/75 bg-gradient-to-br from-[#1b0e2d] to-black shadow-[0_0_22px_rgba(183,95,246,0.25)] transition-transform duration-300 hover:scale-105">
                      <AvatarImage
                        photo={members[0].photo}
                        alt={members[0].name}
                        initials={members[0].initials}
                        className="text-lg tracking-wider text-[#ebddf7]"
                      />
                    </div>
                  )}

                  <h3 className="mt-3.5 font-display text-sm font-bold text-white uppercase">
                    {item.committee}
                  </h3>
                  <p className="mt-0.5 font-sans text-xs font-medium text-[#b75ff6]">
                    {item.faculty}
                  </p>
                </div>
              );
            })}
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
