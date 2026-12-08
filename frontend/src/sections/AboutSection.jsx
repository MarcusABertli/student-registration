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
            {FEST_CONFIG.locationFull}
          </h4>
          <h2 className="about-title">{FEST_CONFIG.festName}</h2>
          <div className="about-divider" />
          <p className="about-description">{FEST_CONFIG.aboutPlaceholder}</p>

          {/*<h3 className="about-theme-title">{FEST_CONFIG.tagline}</h3>
          <div className="about-divider" />
          <p className="about-theme-description">
            From Day 01 Inter-School Competitions for High School &amp; Higher Secondary students to
            Day 02 Inter-Collegiate Level Competitions for Undergraduate &amp; Postgraduate talent,
            plus Football 5s, E-Games, Creative Competitions, Fun Zone, and Live Musical Performances
            with DJ Sibin, Thekkinkadu Band, Attam Kalasamithy, and Jassi Gift.
          </p>*/}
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
