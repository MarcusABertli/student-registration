# VIBRANZA / VIBRANZE // 27 — Project Context & Architecture Guide

This document provides future agents and developers with a complete map of the **VIBRANZE // 27 (VIBRANZA)** event registration platform for **Christ College, Vizhinjam** (`15-01-2027 & 16-01-2027`).

---

## 1. Tech Stack & Runtime Rules

- **Frontend:** React 18, Vite 6, Tailwind CSS 3, GSAP 3 (`ScrollTrigger`), Framer Motion 11, Lucide Icons, custom WebGL shaders.
- **Backend:** Python 3.14, Django + Django REST Framework (`backend/fest`), SQLite (`backend/db.sqlite3` default), `qrcode[pil]`, `reportlab` (PDF ticket generation), SMTP/console email service.
- **Python Rule (Mandatory):** Always use `python3.14` (never `python`, `python3`, or `py`). Inside the virtual environment, run `backend\.venv\Scripts\python3.14.exe`.

---

## 2. Repository Layout

```text
student-registration/
├── context.md                        # This architecture reference
├── README.md                         # Project overview
├── backend/
│   ├── .env.example                  # Sample backend environment config (SMTP, fest metadata)
│   ├── requirements.txt              # Python dependencies
│   ├── manage.py                     # Django CLI entry point
│   ├── config/
│   │   ├── settings.py               # DRF, CORS, SQLite, SMTP, media, fest settings
│   │   └── urls.py                   # API + media routes
│   ├── media/qrcodes/                # Generated QR pass PNGs (VB27-...)
│   └── fest/
│       ├── models.py                 # Event & Registration models
│       ├── serializers.py            # Validation & ticket payload serialization
│       ├── views.py                  # REST views (events, registration, ticket verify, PDF)
│       ├── urls.py                   # /api/* URL routing
│       ├── utils.py                  # VB27-... ID generator, QR PNG maker, ReportLab PDF builder
│       ├── email_service.py          # HTML confirmation email + PDF attachment sender
│       ├── tests.py                  # Automated API & ticket tests
│       └── management/commands/seed_events.py  # Seeds 14 Day 1 & Day 2 fest events
└── frontend/
    ├── .env.example                  # Sample frontend Vite env vars
    ├── index.html                    # Loads Orbitron, Manrope, Space Grotesk, Oxanium fonts
    ├── package.json                  # Frontend packages & scripts (dev, build)
    ├── tailwind.config.js            # Custom Cognizance-adapted theme tokens
    ├── public/images/
    │   ├── ccv-logo.jpg              # Full Christ College Vizhinjam crest
    │   ├── ccv-badge.png             # Rounded square CCV badge for header & tickets
    │   ├── vibranza-logo.webp        # Event Logo sampled by WebGL ParticleScene (State 1)
    │   ├── campus/                   # Christ College campus photos (gallery & events)
    │   ├── fest/                     # Custom dark fest artwork + transparent footer-robot.png
    │   └── posters/                  # Fallback SVG posters
    └── src/
        ├── App.jsx                   # BrowserRouter routes + fixed ParticleScene + ChatAssistant
        ├── index.css                 # Cognizance dark theme styles, marqee keyframes, cards, footer
        ├── api/client.js             # Axios wrapper for /api/events, /api/registrations, /api/tickets
        ├── data/organizersData.js    # Editable CORE_ORGANIZERS (Row 1) & FEST_COMMITTEES (Row 2)
        ├── hooks/useEventsData.js    # Async event loader + window ScrollTrigger refresh trigger
        ├── utils/
        │   ├── animations.js         # prefersReducedMotion, initSmoothWheelScroll, Framer variants
        │   └── festConfig.js         # Central metadata, days, credits, partners, FAQs, schedule
        ├── components/
        │   ├── ParticleScene.jsx     # Fixed WebGL 3-stage morphing point cloud + ambient stars
        │   ├── Navbar.jsx            # Fixed glass navbar (College Logo + Christ College Vizhinjam)
        │   ├── Footer.jsx            # Mascot CTA, sitemap, border-top + centered club credits
        │   ├── ScrollProgress.jsx    # Top violet scroll indicator bar
        │   ├── HudEventCard.jsx      # Chamfered HUD event card with vertical rotated label
        │   ├── EventModal.jsx        # Event details & inline registration dialog
        │   ├── RegistrationForm.jsx  # Full Name / Department / Email form submitting to Django
        │   ├── DigitalTicket.jsx     # Live pass card + QR preview + PDF download link
        │   ├── PartnerLogo.jsx       # Vector sponsor badge cards
        │   ├── MagneticButton.jsx    # Tactile hover button (respects reduced motion)
        │   └── ChatAssistant.jsx     # Quick fest navigation assistant widget
        ├── sections/
        │   ├── HeroSection.jsx       # Stylized V-initial "VIBRANZA", "College Fest", "15-01-2027 & 16-01-2027"
        │   ├── AboutSection.jsx      # Underlined "ABOUT VIBRANZA" heading + right WebGL logo stage
        │   ├── ScheduleSection.jsx   # Interactive Day 1/2 & category filters + horizontal HUD cards
        │   ├── OrganisersSection.jsx # Dual-direction CSS marquee (Row 1 LTR, Row 2 RTL)
        │   ├── PartnersSection.jsx   # Sponsor cards grid + Earth globe backdrop
        │   ├── GalleryPreviewSection.jsx # Campus & arena 3-card preview
        │   ├── FaqSection.jsx        # Dark frosted FAQ accordion over blurred Earth globe
        │   ├── PerformersSection.jsx # Pro-shows carousel (used on /pro-shows page)
        │   └── EventsShowcaseSection.jsx # Legacy showcase deck (not mounted on HomePage)
        └── pages/
            ├── HomePage.jsx          # Main landing experience (Hero -> About -> Schedule -> Organizers -> Sponsors -> Gallery -> FAQs -> Footer)
            ├── EventsPage.jsx        # Filterable full catalog (/events)
            ├── WorkshopsPage.jsx     # Workshops & hands-on tracks (/workshops)
            ├── ProShowsPage.jsx      # Pro Shows & Performers subpage (/pro-shows)
            ├── SchedulePage.jsx      # Full Day 01 & Day 02 timeline (/schedule)
            ├── GalleryPage.jsx       # Campus & event gallery lightbox (/gallery)
            ├── SponsorsPage.jsx      # Partners & sponsors showcase (/sponsors)
            ├── TeamPage.jsx          # Organizers marquee + management & committee cards (/team)
            ├── ContactPage.jsx       # Campus contact details & inquiry info (/contact)
            ├── RegisterPage.jsx      # Dedicated registration & instant QR pass generator (/register)
            └── TicketPage.jsx        # Public verification page (/ticket/:ticketId)
```

---

## 3. Scroll Animation & Styling Critical Rules

### WebGL 3-Stage Morphing Particle Engine (`frontend/src/components/ParticleScene.jsx`)
- Mounted fixed at `z-index: 0` across the app (`showMorphModels={isHome}` so subpages show only the ambient starfield).
- Renders:
  1. **Ambient Starfield:** 2,100 desktop / 480 mobile particles (`#ffffff` & violet).
  2. **Morphing Point Cloud:** 15,500 desktop / 4,200 mobile particles interpolating smoothly across 3 shapes based on `uProgress` (`0.0` to `2.0`):
     - **State `0.0` (Hero):** Up-right diagonal **3D Rocket** scaled `1.44x` (`startPositions`) positioned in the right hero stage.
     - **State `1.0` (About):** Pixel-sampled **`/images/vibranza-logo.webp`** (`280x280` luminance canvas sampling, scaled to `35.0` world units) aligned alongside `.about-text-content`.
     - **State `2.0` (Sponsors / Gallery / FAQs):** Rotating **3D Continental Earth Globe** (`isEarthLand`).
- **Scroll Sync:** Computes geometric scroll targets directly every frame from `.about-section`, `#schedule`, and `.workshop-landing-section` bounding rectangles (`computeScrollTarget()`) and smooths `uProgress` via frame-rate-independent exponential damping (`1 - Math.exp(-dt * rate)`) with Hermite `smoothstep` and gentle helical swirl (`MORPH_VS`).
- **Smooth Wheel Scrolling:** `initSmoothWheelScroll()` (`frontend/src/utils/animations.js`) smooths discrete desktop mouse-wheel ticks via `gsap.ticker` and `ScrollTrigger.update()` without blocking coarse touch pointers, horizontal `.sliider` tracks, modals, scrollbar drags, or `prefers-reduced-motion`.

### Critical CSS / Overflow Constraints (`frontend/src/index.css`)
- **Do NOT add `overflow: hidden` or `overflow-x: hidden` to `html`, `body`, or main scroll wrappers (`#root`, `<main>`).** Doing so breaks `position: sticky` and scroll triggers.
- Horizontal marquee clipping is scoped strictly to `.organisers-marquee-viewport` (`overflow: hidden; overflow-x: clip;`), paired with `.marquee-fade-mask` CSS gradient edge fades.
- Row 1 (`.organisers-track-ltr`) and Row 2 (`.organisers-track-rtl`) use pure CSS `@keyframes marqueeLTR` / `marqueeRTL` with `animation-play-state: paused` on hover and `prefers-reduced-motion: reduce` fallback.

---

## 4. Customizing Data & Content

- **Organizers & Committees:** Edit `frontend/src/data/organizersData.js` (`CORE_ORGANIZERS` & `FEST_COMMITTEES`). Add portrait paths to `photo` (default `null` renders initials inside circular placeholders).
- **Fest Branding, Credits & Sections:** Edit `frontend/src/utils/festConfig.js`:
  - `heroMainPrefix` / `heroMainRest` (`V` + `IBRANZA`), `heroSubtitle` (`College Fest`), `datesNumeric` (`15-01-2027 & 16-01-2027`)
  - `aboutPlaceholder`
  - `designedBy` (`Web Design Club, Christ College Vizhinjam`) & `associationLine` (`In Association with [Partner / Association Name]`)
  - `partners`, `galleryItems`, `faqs`, `scheduleTimeline`, `performers`.
- **Homepage Flow (`HomePage.jsx`):** `HeroSection -> AboutSection -> ScheduleSection -> OrganisersSection -> PartnersSection -> GalleryPreviewSection -> FaqSection -> Footer`. (`EventsShowcaseSection` and `PerformersSection` are excluded from the landing page while `/events` and `/pro-shows` routes remain active.)

---

## 5. Backend REST API Reference (`backend/fest/urls.py`)

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/events/` | List events (optional `?day=1\|2&category=...`) |
| `GET` | `/api/events/day/<day>/` | List Day 1 or Day 2 events |
| `GET` | `/api/events/<id>/` | Event detail + remaining seats |
| `POST` | `/api/registrations/` | Create registration (`full_name`, `department`, `email`, `event`), generate `VB27-E{id:02d}-{token}` ID & QR PNG, trigger email |
| `GET` | `/api/tickets/<ticket_id>/` | Retrieve ticket pass + QR image URL |
| `GET` | `/api/tickets/<ticket_id>/pdf/` | Stream ReportLab PDF ticket (`VIBRANZE27-{ticket_id}.pdf`) |

---

## 6. Local Development & Verification Commands

### Backend (PowerShell / Windows)
```powershell
cd d:\study\work\eventpage\student-registration\backend
.\.venv\Scripts\python3.14.exe manage.py migrate
.\.venv\Scripts\python3.14.exe manage.py seed_events
.\.venv\Scripts\python3.14.exe manage.py test fest
.\.venv\Scripts\python3.14.exe manage.py runserver 127.0.0.1:8000 --noreload
```

### Frontend (PowerShell / Windows)
```powershell
cd d:\study\work\eventpage\student-registration\frontend
npm install
npm run dev -- --host 127.0.0.1 --port 5173
npm run build
```
