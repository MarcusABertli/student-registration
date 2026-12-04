import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import OrganisersSection from "../sections/OrganisersSection";
import { FEST_CONFIG } from "../utils/festConfig";
import { CORE_ORGANIZERS, FEST_COMMITTEES } from "../data/organizersData";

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

        {/* Dual-direction Marquee from Sketch */}
        <OrganisersSection />

        {/* Structured Grid View */}
        <div className="mx-auto mt-10 max-w-6xl px-4">
          <h2 className="mb-6 font-display text-xl font-bold tracking-wider text-[#b75ff6] uppercase">
            MANAGEMENT &amp; FACULTY COORDINATORS
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CORE_ORGANIZERS.map((person) => (
              <div
                key={person.name}
                className="flex items-center gap-4 rounded-xl border border-white/12 bg-black/70 p-5 backdrop-blur-sm"
              >
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#b75ff6] bg-[#140a22] font-display text-base font-bold text-white">
                  {person.photo ? (
                    <img src={person.photo} alt={person.name} className="h-full w-full object-cover" />
                  ) : (
                    person.initials
                  )}
                </div>
                <div>
                  <span className="font-tech text-[10px] tracking-widest text-[#fbb144] uppercase">
                    {person.role}
                  </span>
                  <h3 className="font-display text-sm font-bold text-white">
                    {person.name}
                  </h3>
                  <p className="text-xs text-white/65">{person.subtitle}</p>
                </div>
              </div>
            ))}
          </div>

          <h2 className="mt-14 mb-6 font-display text-xl font-bold tracking-wider text-white uppercase">
            FESTIVAL COMMITTEES &amp; WEB DESIGN CLUB
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEST_COMMITTEES.map((c) => (
              <div
                key={c.committee}
                className="flex items-center gap-4 rounded-xl border border-white/12 bg-black/70 p-5 backdrop-blur-sm"
              >
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#fbb144]/80 bg-[#1a1308] font-display text-base font-bold text-[#fbb144]">
                  {c.photo ? (
                    <img src={c.photo} alt={c.committee} className="h-full w-full object-cover" />
                  ) : (
                    c.initials
                  )}
                </div>
                <div>
                  <h3 className="font-display text-sm font-bold text-white uppercase">
                    {c.committee}
                  </h3>
                  <p className="text-xs font-medium text-[#b75ff6]">{c.faculty}</p>
                  <p className="mt-0.5 font-tech text-[10px] tracking-wider text-white/55 uppercase">
                    {c.roleNote}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
