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
    <div className="relative min-h-screen bg-transparent text-[#eafff6]">
      <Navbar />

      <main className="relative z-[2] pt-28 pb-16">
        <div className="mb-14 px-4 text-center">
          <p className="font-mono text-xs font-bold tracking-[0.28em] text-[#00ff9c] uppercase">
            INDUSTRY &amp; CAMPUS ALLIES • {FEST_CONFIG.festName}
          </p>
          <h1 data-wave-text className="page-metallic-title mt-2">
            OUR SPONSORS
          </h1>
        </div>

        {loading ? (
          <div className="flex h-56 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-[#00ff9c]" />
          </div>
        ) : sponsors.length === 0 ? (
          <div className="mx-auto max-w-xl px-4 text-center">
            <div className="rounded-[4px] border border-[#00ff9c]/25 bg-[#030f0a]/85 p-8 font-mono text-xs text-[#c7ddd4] backdrop-blur-md">
              Official sponsors for VIBRANZA 2027 will appear here as announced.
            </div>
          </div>
        ) : (
          <>
            {featured && (
              <div className="mx-auto mb-16 max-w-5xl px-4">
                <div
                  className="relative flex flex-col items-center justify-between gap-8 border border-[#00ff9c]/35 bg-[#03100b]/90 p-8 backdrop-blur-md md:flex-row md:p-12"
                  style={{
                    clipPath: "polygon(0 0, 96% 0, 100% 10%, 100% 100%, 4% 100%, 0 90%)",
                  }}
                >
                  <div
                    aria-hidden="true"
                    className="absolute top-0 bottom-0 left-0 w-2 bg-gradient-to-b from-[#00b473] via-[#00ff9c] to-[#00b473]"
                  />

                  <div className="flex w-full max-w-[340px] items-center justify-center rounded-[4px] border border-[#00ff9c]/30 bg-white p-8 shadow-lg">
                    <SponsorVisual sponsor={featured} />
                  </div>

                  <div className="flex-1 text-center md:text-left">
                    <h2 className="font-mono text-xs font-bold tracking-[0.26em] text-[#00ff9c] uppercase">
                      {featured.tier_label || "PRESENTED BY"}
                    </h2>
                    <h3 className="mt-1 font-display text-2xl font-bold tracking-wider text-[#eafff6] uppercase sm:text-3xl">
                      {featured.name}
                    </h3>
                    {featured.description && (
                      <p className="mt-4 text-sm leading-relaxed text-[#b8ccc3]">
                        {featured.description}
                      </p>
                    )}
                    {featured.website_url && (
                      <a
                        href={featured.website_url}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#00ff9c] hover:underline"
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
                    className="rounded-[4px] border border-[#00ff9c]/25 bg-[#030f0a]/85 p-6 backdrop-blur-md transition hover:border-[#00ff9c]"
                  >
                    <span className="font-mono text-[10px] font-bold tracking-widest text-[#00ff9c] uppercase">
                      {item.tier_label || item.tier}
                    </span>
                    <h3 className="mt-2 font-display text-lg font-bold tracking-wide text-[#eafff6] uppercase">
                      {item.name}
                    </h3>
                    {item.description && (
                      <p className="mt-2 text-xs leading-relaxed text-[#b8ccc3]">{item.description}</p>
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
          <Link to="/contact" className="doom-cta px-7 py-3 text-xs">
            Partner With VIBRANZE // 27
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
