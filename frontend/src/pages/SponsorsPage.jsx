import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import PartnerLogo from "../components/PartnerLogo";
import { FEST_CONFIG } from "../utils/festConfig";

export default function SponsorsPage() {
  const featured = FEST_CONFIG.sponsorsDetailed[0];
  const featuredPartner = FEST_CONFIG.partners.find((p) => p.name === featured.name) || FEST_CONFIG.partners[2];

  return (
    <div className="relative min-h-screen bg-transparent text-white">
      <Navbar />

      <main className="relative z-[2] pt-28 pb-16">
        <div className="mb-14 px-4 text-center">
          <p className="font-tech text-xs tracking-[0.28em] text-[#b75ff6] uppercase">
            INDUSTRY &amp; CAMPUS ALLIES • {FEST_CONFIG.festName}
          </p>
          <h1 className="page-metallic-title mt-2">OUR SPONSORS</h1>
        </div>

        {/* Cognizance-style Featured Title Sponsor Chamfered Banner */}
        <div className="mx-auto mb-16 max-w-5xl px-4">
          <div
            className="relative flex flex-col items-center justify-between gap-8 border border-white/10 bg-[#110e16]/90 p-8 md:flex-row md:p-12"
            style={{
              clipPath: "polygon(0 0, 96% 0, 100% 10%, 100% 100%, 4% 100%, 0 90%)",
            }}
          >
            <div
              aria-hidden="true"
              className="absolute top-0 bottom-0 left-0 w-2 bg-gradient-to-b from-[#8b2fd6] via-[#b75ff6] to-[#8b2fd6]"
            />

            <div className="flex w-full max-w-[340px] items-center justify-center rounded border border-white/10 bg-white p-8 shadow-lg">
              <PartnerLogo partner={featuredPartner} />
            </div>

            <div className="flex-1 text-center md:text-left">
              <h2 className="font-display text-2xl font-bold tracking-wider text-[#b75ff6] uppercase sm:text-4xl">
                PRESENTED BY
              </h2>
              <h3 className="mt-1 font-display text-xl font-bold tracking-wider text-[#ebddf7] uppercase sm:text-3xl">
                {featured.name}
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-white/75">
                {featured.description}
              </p>
            </div>
          </div>
        </div>

        {/* Sponsor Tiers */}
        <div className="mx-auto mb-16 grid max-w-5xl gap-6 px-4 md:grid-cols-3">
          {FEST_CONFIG.sponsorsDetailed.slice(1).map((item) => (
            <div
              key={item.name}
              className="rounded-lg border border-white/12 bg-black/65 p-6 backdrop-blur-sm transition hover:border-[#b75ff6]/60"
            >
              <span className="font-tech text-[10px] tracking-widest text-[#fbb144] uppercase">
                {item.tier}
              </span>
              <h3 className="mt-2 font-display text-lg font-bold text-white uppercase">
                {item.name}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-white/70">{item.description}</p>
            </div>
          ))}
        </div>

        {/* Partner Grid */}
        <div className="sponsors-grid">
          {FEST_CONFIG.partners.map((partner) => (
            <div key={partner.id} className="sponsor-card">
              <PartnerLogo partner={partner} />
            </div>
          ))}
        </div>

        <div className="mt-8 flex justify-center">
          <Link to="/contact" className="event-know-more-btn">
            Partner With VIBRANZE // 27
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
