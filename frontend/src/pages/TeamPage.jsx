import { useState } from "react";
import { Phone } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import OrganisersSection from "../sections/OrganisersSection";
import { FEST_CONFIG } from "../utils/festConfig";
import {
  EVENT_FACULTY_COORDINATORS,
  FEST_COMMITTEES,
  OVERALL_COORDINATORS,
  SENIOR_LEADERSHIP,
} from "../data/organizersData";

function TeamAvatar({ photo, alt, initials, borderClass = "border-[#b75ff6]", bgClass = "bg-[#140a22]", textClass = "text-white" }) {
  const [failed, setFailed] = useState(false);
  return (
    <div
      className={`flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 font-display text-base font-bold ${borderClass} ${bgClass} ${textClass}`}
    >
      {photo && !failed ? (
        <img
          src={photo}
          alt={alt}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover object-top"
        />
      ) : (
        initials
      )}
    </div>
  );
}

function OrganizerProfileCard({ person }) {
  const isGold = person.accent === "gold";
  return (
    <div className="flex items-center gap-4 rounded-xl border border-white/12 bg-black/70 p-5 backdrop-blur-sm">
      <TeamAvatar
        photo={person.photo}
        alt={person.name}
        initials={person.initials}
        borderClass={isGold ? "border-[#fbb144]" : "border-[#b75ff6]"}
      />
      <div className="min-w-0">
        <span
          className={`font-tech text-[10px] font-bold tracking-widest uppercase ${
            isGold ? "text-[#fbb144]" : "text-[#b75ff6]"
          }`}
        >
          {person.role}
        </span>
        <h3 className="font-display text-sm font-bold text-white">{person.name}</h3>
        <p className="mt-0.5 text-xs text-white/65">{person.subtitle}</p>
        {person.phone && (
          <p className="mt-1 inline-flex items-center gap-1 font-tech text-[11px] text-[#ebddf7]/80">
            <Phone className="h-3 w-3 text-[#b75ff6]" />
            <span>{person.phone}</span>
          </p>
        )}
      </div>
    </div>
  );
}

export default function TeamPage() {
  return (
    <div className="relative min-h-screen bg-transparent text-white">
      <Navbar />

      <main className="relative z-[2] pt-28 pb-16">
        <div className="mb-8 px-4 text-center">
          <p className="font-tech text-xs tracking-[0.28em] text-[#b75ff6] uppercase">
            {FEST_CONFIG.collegeName}
          </p>
          <h1 className="page-metallic-title mt-2">ORGANIZERS</h1>
        </div>

        {/* Dual-direction Marquee */}
        <OrganisersSection />

        {/* Structured Hierarchy Grid View */}
        <div className="mx-auto mt-10 max-w-6xl px-4">
          {/* Tier 1: Senior Leadership & Patrons */}
          <h2 className="mb-6 font-display text-xl font-bold tracking-wider text-[#fbb144] uppercase">
            SENIOR LEADERSHIP &amp; PATRONS
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SENIOR_LEADERSHIP.map((person) => (
              <OrganizerProfileCard key={person.id} person={person} />
            ))}
          </div>

          {/* Tier 2: Overall Coordinator */}
          <h2 className="mt-12 mb-6 font-display text-xl font-bold tracking-wider text-[#b75ff6] uppercase">
            OVERALL COORDINATOR
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {OVERALL_COORDINATORS.map((person) => (
              <OrganizerProfileCard key={person.id} person={person} />
            ))}
          </div>

          {/* Tier 3: Event Faculty Coordinators */}
          <h2 className="mt-12 mb-6 font-display text-xl font-bold tracking-wider text-[#b75ff6] uppercase">
            EVENT FACULTY COORDINATORS
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {EVENT_FACULTY_COORDINATORS.map((person) => (
              <OrganizerProfileCard key={person.id} person={person} />
            ))}
          </div>

          {/* Tier 4: All 22 Event Committees */}
          <h2 className="mt-14 mb-6 font-display text-xl font-bold tracking-wider text-white uppercase">
            EVENT COMMITTEE IN-CHARGES (22 COMMITTEES)
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEST_COMMITTEES.map((c) => {
              const members = c.members || [
                { name: c.faculty, initials: c.initials, photo: c.photo },
              ];
              return (
                <div
                  key={`${c.no}-${c.committee}`}
                  className="flex items-center gap-4 rounded-xl border border-white/12 bg-black/70 p-5 backdrop-blur-sm"
                >
                  {members.length > 1 ? (
                    <div className="flex shrink-0 -space-x-3">
                      {members.map((m) => (
                        <TeamAvatar
                          key={m.name}
                          photo={m.photo}
                          alt={m.name}
                          initials={m.initials}
                          borderClass="border-[#fbb144]/85"
                          bgClass="bg-[#1a1308]"
                          textClass="text-[#fbb144]"
                        />
                      ))}
                    </div>
                  ) : (
                    <TeamAvatar
                      photo={members[0].photo}
                      alt={members[0].name}
                      initials={members[0].initials}
                      borderClass="border-[#fbb144]/80"
                      bgClass="bg-[#1a1308]"
                      textClass="text-[#fbb144]"
                    />
                  )}
                  <div className="min-w-0">
                    <span className="font-tech text-[10px] tracking-wider text-white/55 uppercase">
                      {String(c.no).padStart(2, "0")} · {c.roleNote.replace(/^Committee \d+ · /, "")}
                    </span>
                    <h3 className="mt-0.5 font-display text-sm font-bold text-white uppercase">
                      {c.committee}
                    </h3>
                    <p className="mt-0.5 text-xs font-medium text-[#b75ff6]">{c.faculty}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
