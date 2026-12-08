import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PartnerLogo from "../components/PartnerLogo";
import { fetchPublicSponsors, resolveBackendAssetUrl } from "../api/client";
import { FEST_CONFIG } from "../utils/festConfig";

export default function PartnersSection() {
  const [sponsors, setSponsors] = useState([]);

  useEffect(() => {
    let active = true;
    fetchPublicSponsors()
      .then((res) => {
        if (active && Array.isArray(res)) setSponsors(res);
      })
      .catch(() => {
        if (active) setSponsors([]);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="sponsors" className="workshop-landing-section">
      <div className="mx-auto flex w-full flex-col items-center">
        <div className="section-heading-wrapper">
          <div className="section-heading-text-group">
            <span className="section-heading-subtext">OFFICIAL</span>
            <h2 className="section-heading-text">PARTNERS &amp; SPONSORS</h2>
          </div>
          <div className="section-heading-line" />
          <span className="section-heading-year">{FEST_CONFIG.festName}</span>
        </div>

        <div className="sponsors-grid">
          {sponsors.map((sponsor) => (
            <div key={sponsor.id} className="sponsor-card">
              {sponsor.logo_url ? (
                <img
                  src={resolveBackendAssetUrl(sponsor.logo_url)}
                  alt={sponsor.name}
                  className="max-h-20 w-auto object-contain"
                />
              ) : (
                <PartnerLogo
                  partner={{
                    id: sponsor.name,
                    name: sponsor.name,
                    tier: sponsor.tier_label,
                  }}
                />
              )}
            </div>
          ))}
        </div>

        {/*<div className="mt-4 flex flex-wrap justify-center gap-4">
          <Link to="/events" className="landing-event-button">
            Explore Events
          </Link>
          <Link to="/sponsors" className="event-know-more-btn">
            View All Sponsors
          </Link>
        </div>*/}
      </div>
    </section>
  );
}
