import { useState } from "react";
import { Hexagon, Phone } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import OrganisersSection from "../sections/OrganisersSection";
import { FEST_CONFIG } from "../utils/festConfig";
import {
  FEST_COMMITTEES,
  OVERALL_COORDINATORS,
  SENIOR_LEADERSHIP,
} from "../data/organizersData";

function TeamAvatar({
  photo,
  alt,
  initials,
  borderClass = "border-[#00ff9c]",
  bgClass = "bg-[#04140e]",
  textClass = "text-[#9dffd6]",
}) {
  const [failed, setFailed] = useState(false);
  return (
    <div
      className={`flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 font-display text-base font-bold transition-colors duration-300 group-hover:border-[#fac738] ${borderClass} ${bgClass} ${textClass}`}
    >
      {photo && !failed ? (
        <img
          src={photo}
          alt={alt}
          onError={() => setFailed(true)}
          className="h-full w-full scale-105 object-cover object-top transition duration-300 group-hover:scale-100"
        />
      ) : (
        initials
      )}
    </div>
  );
}

function OrganizerProfileCard({ person }) {
  return (
    <div
      className="cogni-card-wrapper is-yellow-pop-frame group relative flex !h-auto items-center gap-4 p-5 pl-6 backdrop-blur-md"
    >
      {/* Left Event-Card Dots & Stripe Accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-3 bottom-3 left-1.5 flex flex-col items-center justify-between"
      >
        <div className="flex flex-col gap-1">
          {[0, 1, 2].map((dot) => (
            <span key={dot} className="block h-1 w-1 bg-white/80" />
          ))}
        </div>
        <div className="hud-striped-corner h-8 w-1.5 opacity-80" />
      </div>

      <TeamAvatar
        photo={person.photo}
        alt={person.name}
        initials={person.initials}
        borderClass="border-[#00ff9c]"
      />
      <div className="min-w-0">
        <span className="font-mono text-[10px] font-bold tracking-widest text-[#00ff9c] uppercase transition-colors duration-300 group-hover:text-[#fac738]">
          {person.role}
        </span>
        <h3 className="font-display text-sm font-bold tracking-wide text-[#eafff6] uppercase transition-colors duration-300 group-hover:text-[#fac738]">
          {person.name}
        </h3>
        <p className="mt-0.5 text-xs text-[#aebbb5]">{person.subtitle}</p>
        {person.phone && (
          <p className="mt-1 inline-flex items-center gap-1 font-mono text-[11px] text-[#9dffd6]/85">
            <Phone className="h-3 w-3 text-[#00ff9c]" />
            <span>{person.phone}</span>
          </p>
        )}
      </div>
    </div>
  );
}

function TeamSectionHeading({ label, code }) {
  return (
    <div className="mb-6 flex items-center gap-4">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-[#00ff9c]/55 bg-[#041810] text-[#00ff9c]">
        <Hexagon className="h-4 w-4" />
      </span>
      <div>
        <span className="block font-mono text-[10px] font-bold tracking-[0.24em] text-[#00ff9c] uppercase">
          {code}
        </span>
        <h2 className="font-display text-xl font-bold tracking-wider text-[#eafff6] uppercase">
          {label}
        </h2>
      </div>
      <div className="hidden h-[1px] flex-1 bg-gradient-to-r from-[#00ff9c]/45 via-[#00ff9c]/15 to-transparent sm:block" />
    </div>
  );
}

export default function TeamPage() {
  return (
    <div className="relative min-h-screen bg-transparent text-[#eafff6]">
      <Navbar />

      <main className="relative z-[2] pt-28 pb-16">
        <div className="mb-8 px-4 text-center">
          <p className="font-mono text-xs font-bold tracking-[0.28em] text-[#00ff9c] uppercase">
            {FEST_CONFIG.collegeName}
          </p>
          <h1 data-wave-text className="page-metallic-title mt-2">
            ORGANIZERS
          </h1>
        </div>

        {/* Patrons Cascade + Interactive 3D Doomsday Committees Sphere */}
        <OrganisersSection />

        {/* Structured Hierarchy Grid View (same sizing, event-card styling) */}
        <div className="mx-auto mt-14 max-w-6xl px-4">
          {/* Tier 1: Senior Leadership & Patrons */}
          <section className="mb-12">
            <TeamSectionHeading code="TIER 01 // LEADERSHIP" label="SENIOR LEADERSHIP & PATRONS" />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {SENIOR_LEADERSHIP.map((person) => (
                <OrganizerProfileCard key={person.id} person={person} />
              ))}
            </div>
          </section>

          {/* Tier 2: Overall Coordinator */}
          <section className="mb-12">
            <TeamSectionHeading code="TIER 02 // COORDINATION" label="OVERALL COORDINATOR" />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {OVERALL_COORDINATORS.map((person) => (
                <OrganizerProfileCard key={person.id} person={person} />
              ))}
            </div>
          </section>

          {/* Tier 3: All 21 Event Committees */}
          <section>
            <TeamSectionHeading code="TIER 03 // ARENAS" label="EVENT COMMITTEE IN-CHARGES" />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {FEST_COMMITTEES.map((c) => {
                const members = c.members || [
                  { name: c.faculty, initials: c.initials, photo: c.photo },
                ];
                return (
                  <div
                    key={`${c.no}-${c.committee}`}
                    className="cogni-card-wrapper is-yellow-pop-frame group relative flex !h-auto items-center gap-4 p-5 pl-6 backdrop-blur-md"
                  >
                    {/* Left Event-Card Dots & Stripe Accent */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute top-3 bottom-3 left-1.5 flex flex-col items-center justify-between"
                    >
                      <div className="flex flex-col gap-1">
                        {[0, 1, 2].map((dot) => (
                          <span key={dot} className="block h-1 w-1 bg-white/80" />
                        ))}
                      </div>
                      <div className="hud-striped-corner h-8 w-1.5 opacity-80" />
                    </div>

                    {members.length > 1 ? (
                      <div className="flex shrink-0 -space-x-3">
                        {members.map((m) => (
                          <TeamAvatar
                            key={m.name}
                            photo={m.photo}
                            alt={m.name}
                            initials={m.initials}
                            borderClass="border-[#00ff9c]/85"
                            bgClass="bg-[#04140e]"
                            textClass="text-[#00ff9c]"
                          />
                        ))}
                      </div>
                    ) : (
                      <TeamAvatar
                        photo={members[0].photo}
                        alt={members[0].name}
                        initials={members[0].initials}
                        borderClass="border-[#00ff9c]/80"
                        bgClass="bg-[#04140e]"
                        textClass="text-[#00ff9c]"
                      />
                    )}
                    <div className="min-w-0">
                      <span className="font-mono text-[10px] tracking-wider text-[#9dffd6]/65 uppercase transition-colors duration-300 group-hover:text-[#fac738]">
                        {String(c.no).padStart(2, "0")} · {c.roleNote.replace(/^Committee \d+ · /, "")}
                      </span>
                      <h3 className="mt-0.5 font-display text-sm font-bold tracking-wide text-[#eafff6] uppercase transition-colors duration-300 group-hover:text-[#fac738]">
                        {c.committee}
                      </h3>
                      <p className="mt-0.5 text-xs font-medium text-[#00ff9c]">{c.faculty}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
