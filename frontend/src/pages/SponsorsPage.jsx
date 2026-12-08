import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ExternalLink, Loader2 } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import PartnerLogo from "../components/PartnerLogo";
import { fetchPublicSponsors, resolveBackendAssetUrl } from "../api/client";
import { FEST_CONFIG } from "../utils/festConfig";

function SponsorVisual({ sponsor }) {
  if (sponsor?.logo_url) {
    return (
      <img
        src={resolveBackendAssetUrl(sponsor.logo_url)}
        alt={sponsor.name}
        className="max-h-20 w-auto object-contain"
      />
    );
  }
  return <PartnerLogo partner={{ id: sponsor.name, name: sponsor.name, tier: sponsor.tier_label }} />;
}

export default function SponsorsPage() {
  const [sponsors, setSponsors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchPublicSponsors()
      .then((res) => {
        if (active && Array.isArray(res)) setSponsors(res);
      })
      .catch(() => {
        if (active) setSponsors([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const featured =
    sponsors.find((s) => s.tier === "PRESENTING_PARTNER" || s.tier === "TITLE_SPONSOR") ||
    sponsors[0];
  const spotlightTiers = sponsors.filter((s) => s.id !== featured?.id).slice(0, 3);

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

        {loading ? (
          <div className="flex h-56 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-[#b75ff6]" />
          </div>
        ) : sponsors.length === 0 ? (
          <div className="mx-auto max-w-xl px-4 text-center">
            <div className="rounded-xl border border-white/15 bg-black/70 p-8 text-xs text-white/75">
              Official sponsors for VIBRANZA 2027 will appear here as announced.
            </div>
          </div>
        ) : (
          <>
            {featured && (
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
                    <SponsorVisual sponsor={featured} />
                  </div>

                  <div className="flex-1 text-center md:text-left">
                    <h2 className="font-display text-2xl font-bold tracking-wider text-[#b75ff6] uppercase sm:text-4xl">
                      {featured.tier_label || "PRESENTED BY"}
                    </h2>
                    <h3 className="mt-1 font-display text-xl font-bold tracking-wider text-[#ebddf7] uppercase sm:text-3xl">
                      {featured.name}
                    </h3>
                    {featured.description && (
                      <p className="mt-4 text-sm leading-relaxed text-white/75">
                        {featured.description}
                      </p>
                    )}
                    {featured.website_url && (
                      <a
                        href={featured.website_url}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-4 inline-flex items-center gap-1.5 font-tech text-xs text-[#fbb144] hover:underline"
                      >
                        <span>Visit Partner Website</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            )}

            {spotlightTiers.length > 0 && (
              <div className="mx-auto mb-16 grid max-w-5xl gap-6 px-4 md:grid-cols-3">
                {spotlightTiers.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-lg border border-white/12 bg-black/65 p-6 backdrop-blur-sm transition hover:border-[#b75ff6]/60"
                  >
                    <span className="font-tech text-[10px] tracking-widest text-[#fbb144] uppercase">
                      {item.tier_label || item.tier}
                    </span>
                    <h3 className="mt-2 font-display text-lg font-bold text-white uppercase">
                      {item.name}
                    </h3>
                    {item.description && (
                      <p className="mt-2 text-xs leading-relaxed text-white/70">{item.description}</p>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="sponsors-grid">
              {sponsors.map((sponsor) => (
                <div key={sponsor.id} className="sponsor-card">
                  <SponsorVisual sponsor={sponsor} />
                </div>
              ))}
            </div>
          </>
        )}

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
