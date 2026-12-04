import { Link } from "react-router-dom";
import PartnerLogo from "../components/PartnerLogo";
import { FEST_CONFIG } from "../utils/festConfig";

export default function PartnersSection() {
  return (
    <section id="sponsors" className="workshop-landing-section">
      <div className="mx-auto flex w-full flex-col items-center">
        <div className="section-heading-wrapper">
          <div className="section-heading-text-group">
            <span className="section-heading-subtext">OFFICIAL</span>
            <h2 className="section-heading-text">WORKSHOP PARTNERS &amp; SPONSORS</h2>
          </div>
          <div className="section-heading-line" />
          <span className="section-heading-year">{FEST_CONFIG.festName}</span>
        </div>

        <div className="sponsors-grid">
          {FEST_CONFIG.partners.map((partner) => (
            <div key={partner.id} className="sponsor-card">
              <PartnerLogo partner={partner} />
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap justify-center gap-4">
          <Link to="/workshops" className="landing-event-button">
            Explore More
          </Link>
          <Link to="/sponsors" className="event-know-more-btn">
            View All Sponsors
          </Link>
        </div>
      </div>
    </section>
  );
}
