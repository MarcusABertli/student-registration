import { FEST_CONFIG } from "../utils/festConfig";

export default function AboutSection() {
  return (
    <section id="about" className="about-section">
      <div className="about-heading-wrap">
        <h2 className="about-main-title">ABOUT VIBRANZA</h2>
        <div className="about-main-title-underline" aria-hidden="true" />
      </div>

      <div className="about-content-wrapper">
        <div className="about-text-content">
          <h4 className="about-subtitle">
            {FEST_CONFIG.collegeName} • {FEST_CONFIG.datesNumeric}
          </h4>
          <h2 className="about-title">{FEST_CONFIG.festName}</h2>
          <div className="about-divider" />
          <p className="about-description">{FEST_CONFIG.aboutPlaceholder}</p>

          <h3 className="about-theme-title">{FEST_CONFIG.tagline}</h3>
          <div className="about-divider" />
          <p className="about-theme-description">
            Entering the next level celebrates the leap where curiosity meets craft—from
            15kg combat robotics and 24-hour AI sprints to choreographed dance finals,
            floodlit tournaments, hands-on workshops, and live evening concerts under the
            Vizhinjam sky.
          </p>
        </div>

        {/* Right-hand viewport reserved for the morphed 3D VIBRANZA Event Logo */}
        <div
          className="flex h-[260px] w-full max-w-[360px] shrink-0 items-center justify-center lg:h-[380px] lg:w-[420px] lg:max-w-none"
          aria-hidden="true"
        />
      </div>
    </section>
  );
}
