# VIBRANZA / VIBRANZE // 27 — Project Context & Architecture Guide

This document provides developers and AI agents with an accurate map of the **VIBRANZA // 27 (VIBRANZE // 27)** event registration platform, live fest results portal, and staff dashboard for **Christ College, Vizhinjam** (`15-01-2027 & 16-01-2027`).

---

## 1. Tech Stack & Mandatory Runtime Rules

- **Frontend (`frontend/`):** React 18 (`^18.3.1`), Vite 6 (`^6.0.7`), Tailwind CSS 3, GSAP 3 (`ScrollTrigger`), Framer Motion 11, Lucide Icons, Axios (`^1.7.9`), Firebase Web SDK (`^13.4.0`), and custom WebGL shaders (`ParticleScene.jsx`).
- **Backend (`backend/`):** Python 3.14, Django 5 + Django REST Framework, SQLite (`backend/db.sqlite3` tracked for deployment, optional PostgreSQL via `dj-database-url`), `qrcode`, `Pillow`, `reportlab` (PDF pass builder), `openpyxl` (styled `.xlsx` export), `google-auth`, `requests`, and SMTP/console email delivery.
- **Python 3.14 Rule (Mandatory):** Always invoke `python3.14` (never `python`, `python3`, or `py`). Inside the virtual environment, use `backend\.venv\Scripts\python3.14.exe`.

---

## 2. Repository Layout

```text
student-registration/
├── .gitignore                        # Ignores .venv, node_modules, dist, .env, media/, *.backup
├── README.md                         # Project overview & quick start
├── context.md                        # This architecture reference
├── update.md                         # Tracking sheet for provisional/poster-only event fields
├── backend/
│   ├── .env.example                  # Sample Django, SMTP, OTP, UPI & Firebase env vars
│   ├── db.sqlite3                    # Tracked SQLite database (events, staff, config, results, registrations)
│   ├── requirements.txt              # Python dependencies
│   ├── manage.py                     # Django CLI entry point
│   ├── config/
│   │   ├── settings.py               # DRF, CORS, DB, SMTP, media, fest & OTP settings
│   │   └── urls.py                   # Root /api/ + /admin/ + debug /media/ routing
│   └── fest/
│       ├── models.py                 # 7 core models + 3 results models + 2 auth helpers
│       ├── admin.py                  # Django Admin (includes inline Staff login/password creation)
│       ├── authentication.py         # Bearer AuthToken issuance, verification & revocation
│       ├── permissions.py            # Role resolution (MAIN_ADMIN, TEACHER, COORDINATOR, VOLUNTEER) & scoping
│       ├── visibility_service.py     # IST-aware schedule & Day 1/2 gallery visibility engine
│       ├── export_service.py         # Filtered CSV & styled Excel (.xlsx) workbook builders
│       ├── email_service.py          # Email OTP & registration ticket confirmation mailer
│       ├── firebase_auth.py          # Firebase ID token verification
│       ├── serializers.py            # DRF serializers & validation payloads
│       ├── utils.py                  # VB27-... Ticket ID, QR PNG & ReportLab PDF pass generators
│       ├── views.py                  # Public events, gallery, leaderboard, winners, tickets, registrations
│       ├── views_auth.py             # OTP, Firebase, Staff Login, Logout, /auth/me, /visibility
│       ├── views_attendance.py       # QR verification, attendance marking & Spot Registration
│       ├── views_dashboard.py        # Scoped Staff Dashboard stats, CRUD, filtering & CSV/XLSX exports
│       ├── urls.py                   # /api/* URL routing
│       ├── tests.py                  # Automated Django API, auth, visibility & export tests
│       ├── migrations/               # Django migrations (0001 through 0013)
│       └── management/commands/
│           ├── seed_results.py       # Seeds Day 1 & Day 2 team matches, standings & winners
│           ├── seed_events.py        # Legacy/base competition seed data
│           └── seed_vibranza_events.py # Pre-0011 event/staff migration helper
└── frontend/
    ├── .env.example                  # Sample Vite API & Firebase client env vars
    ├── index.html                    # Loads Orbitron, Manrope, Space Grotesk, Oxanium fonts
    ├── package.json                  # Frontend scripts & dependencies
    ├── vite.config.js                # Vite chunks & local /api + /media dev proxy -> 127.0.0.1:8000
    ├── public/images/
    │   ├── ccv-logo.jpg / ccv-badge.png / vibranza-logo.webp
    │   ├── campus/                   # Christ College campus photographs
    │   ├── fest/                     # Event posters, DJ/musical artwork, footer-robot.png, payment-qr.jpg
    │   └── organizers/               # Organizer & faculty coordinator portraits (.webp)
    └── src/
        ├── App.jsx                   # BrowserRouter routes + conditional ParticleScene / ScrollProgress / ChatAssistant
        ├── index.css                 # Global styles, HUD cards, marquee keyframes, reduced-motion fallbacks
        ├── api/client.js             # Axios client with Bearer token interceptor & export blob downloader
        ├── context/AuthContext.jsx   # Global auth state (Participant + Staff session & visibilityConfig)
        ├── data/
        │   ├── eventsData.js         # Section groupings, visual metadata & program categories
        │   ├── eventsFallback.json   # Offline/fallback competition catalog
        │   └── organizersData.js     # CORE_ORGANIZERS & FEST_COMMITTEES
        ├── hooks/useEventsData.js    # Async event loader + ScrollTrigger refresh trigger
        ├── utils/
        │   ├── animations.js         # prefersReducedMotion & initSmoothWheelScroll
        │   ├── festConfig.js         # Central fest branding, Day 1/Day 2 descriptions, FAQs, sponsors
        │   └── firebaseClient.js     # Firebase Google Sign-In & email verification helpers
        ├── components/
        │   ├── ParticleScene.jsx     # Fixed WebGL 3-stage morphing point cloud + ambient starfield
        │   ├── Navbar.jsx            # Fixed glass navbar (hides /schedule when hidden in SiteConfiguration)
        │   ├── Footer.jsx            # Mascot CTA, sitemap & club credits
        │   ├── ScrollProgress.jsx    # Top violet scroll indicator bar (disabled on dashboard)
        │   ├── ChatAssistant.jsx     # Quick fest navigation assistant widget (disabled on dashboard)
        │   ├── HeroAuthModal.jsx     # Modal auth wrapper (allowTeacherLogin={false})
        │   ├── ParticipantAuthPanel.jsx # Email OTP + Sign with Google + Existing Account login
        │   ├── HudEventCard.jsx      # Chamfered HUD event card
        │   ├── MobileEventCarousel.jsx # Touch-friendly mobile event carousel
        │   ├── EventIcon.jsx         # Category & event icon mapper
        │   ├── EventModal.jsx        # Event details, rules, fee & inline registration modal
        │   ├── RegistrationForm.jsx  # Event registration form (reuses verified profile + UPI QR upload)
        │   ├── DigitalTicket.jsx     # Live pass card + QR preview + PDF download link
        │   ├── DayLeaderboardSection.jsx # UEFA-style TeamMatch cards & team-wise TeamStanding table
        │   ├── DayWinnersSection.jsx # Compact 1st/2nd/3rd IndividualWinner podium cards
        │   ├── CountdownBanner.jsx   # IST countdown widget
        │   ├── PartnerLogo.jsx       # Sponsor badge cards
        │   └── MagneticButton.jsx    # Tactile hover CTA button
        ├── sections/
        │   ├── HeroSection.jsx
        │   ├── AboutSection.jsx
        │   ├── ScheduleSection.jsx
        │   ├── BothDaysProgramsSection.jsx
        │   ├── LiveMusicalSection.jsx
        │   ├── OrganisersSection.jsx
        │   ├── PartnersSection.jsx
        │   ├── GalleryPreviewSection.jsx
        │   └── FaqSection.jsx
        └── pages/
            ├── HomePage.jsx          # Main landing experience
            ├── EventsPage.jsx        # Filterable event catalog (/events, /events/:track)
            ├── ProShowsPage.jsx      # Pro Shows subpage (/pro-shows)
            ├── SchedulePage.jsx      # Day 01 & Day 02 schedule (/schedule)
            ├── GalleryPage.jsx       # Campus gallery + gated Day 1/Day 2 leaderboard & winners (/gallery)
            ├── SponsorsPage.jsx      # Partners & sponsors (/sponsors)
            ├── TeamPage.jsx          # Organizers & committees (/team)
            ├── ContactPage.jsx       # Campus contact details (/contact)
            ├── RegisterPage.jsx      # Registration & instant QR pass page (/register)
            ├── TicketPage.jsx        # Public QR/ticket verification page (/ticket/:ticketId)
            ├── LoginPage.jsx         # Staff login page (/login)
            └── TeacherDashboardPage.jsx # White-surface Coordinator/Teacher Dashboard (/teacher/dashboard)
```

---

## 3. Database & Models (`backend/fest/models.py`)

Following migrations `0011`–`0013`, the backend uses **7 core operational models**, **3 public results models**, and **2 authentication helper models**:

- **Core Models (7):**
  1. `Participant` — Verified student accounts (linked optional `User`, `SCHOOL`/`COLLEGE`, institution/department/semester, auth provider).
  2. `Event` — Competitions across `Day 1`, `Day 2`, and `Both Days` (`day=0`, e.g. `FOOTBALL 5s` covering NEXTGEN 5s & INFERNO 5s in `Sports & E-Gaming Arena`), category, fees, form config, QR/WhatsApp overrides, and `display_order`.
  3. `Staff` — Dashboard accounts with roles `TEACHER`, `COORDINATOR`, and `VOLUNTEER`, `assigned_events` scoping, `is_active`, `can_spot_register`, and `can_mark_winners`.
  4. `Registration` — Individual or team registrations (`VB27-...` `ticket_id`, `qr_token`, `payment_status`, `payment_reference`, `registration_status`, `attendance_status`, `registration_source`, soft-delete flags).
  5. `GalleryImage` — Campus/event/stage and Day 1/Day 2 photos.
  6. `Sponsor` — Partner & sponsor records.
  7. `SiteConfiguration` — Solo configuration (`pk=1`) controlling IST dates, visibility modes (`AUTO` / `PUBLIC` / `HIDDEN`) for `day1_gallery_mode`, `day2_gallery_mode`, and `schedule_mode`, leaderboard publication flags, and default UPI QR details (`Shyni Viju` • `shynialbert-1@okaxis`).
- **Results & Scoreboard Models (3):**
  - `TeamStanding` — Team-wise wins, matches played, and points per day.
  - `TeamMatch` — Match-by-match fixture scorecards (`LIVE`, `UPCOMING`, `COMPLETED`) with team logos/badges.
  - `IndividualWinner` — Event-wise 1st / 2nd / 3rd place podium winners (`IndividualWinnerInline` inside `EventAdmin`).
- **Auth Models (2):** `AuthToken`, `EmailOTP`.

---

## 4. Roles, Auth & Coordinator Dashboard

### Staff Provisioning & Login
- Main Administrators manage staff inside Django Admin (`/admin/` -> **Staff**). `StaffAdmin` includes direct **`Login Username`** (`login_username`) and **`Dashboard Password`** (`login_password`) fields to create/update a linked Django `User` and assign `assigned_events` in one step.
- `StaffLoginView` (`/api/auth/login/`) authenticates active staff (`staff_profile.is_active` and `user.is_active`) or superusers and returns a Bearer `AuthToken`.
- `HeroAuthModal.jsx` sets `allowTeacherLogin={false}` so the hero auth modal focuses on student accounts (`Sign with Email` / `Sign with Google`), while `/register` (`ParticipantAuthPanel`) and `/login` (`LoginPage.jsx`) support staff login.

### Dashboard Permissions & Exports (`permissions.py`, `export_service.py`, `TeacherDashboardPage.jsx`)
- **Role Capabilities (`get_subadmin_permissions`):**
  - `MAIN_ADMIN` (Django superuser): Sees all events; full CRUD + visibility + export (`can_export_data = True`).
  - `TEACHER` / `COORDINATOR`: Strictly scoped to `Staff.assigned_events`; can view/edit registrations, check in QR codes, spot-register (`if can_spot_register`), and export filtered CSV/Excel (`can_export_data = True`).
  - `VOLUNTEER`: Allowed into `IsDashboardStaff` (`TeacherDashboardPage.jsx` + QR/attendance endpoints), scoped to `assigned_events`; can view registrations and perform spot registration (`if can_spot_register`), with `can_export_data = False` and `can_edit_registrations = False`.
- **Dashboard UI (`/teacher/dashboard`):**
  - Renders with a crisp white background (`App.jsx` disables `ParticleScene`, `ScrollProgress`, and `ChatAssistant` on `/teacher/dashboard`).
  - Includes a filter bar supporting `search`, `event`, `day`, `date_scope`, custom `date`/`date_from`/`date_to`, `institution`, `department`, `semester`, `registration_type`, `registration_status`, `attendance_status`, `payment_status`, and row selection (`ids`).
  - **Filtered Data Export:** Staff with `can_export_data` can download the active filtered/selected registrations via:
    1. The **`Download (N)...`** selector right inside the filter bar (`Download CSV (.csv)` / `Download Excel (.xlsx)`).
    2. Header **`Export CSV (N)`** / **`Export Excel (N)`** buttons or sidebar export links.
  - Non-exporting roles (`VOLUNTEER`) see a **`Download (Teacher/Coordinator only)`** indicator badge in the filter bar explaining the restriction.

---

## 5. Scroll Animation, WebGL & CSS Critical Rules

### WebGL 3-Stage Morphing Particle Engine (`frontend/src/components/ParticleScene.jsx`)
- Fixed at `z-index: 0` across public pages (unmounted on `/teacher/dashboard` via `App.jsx`; `showMorphModels={isHome}` limits 3D morph shapes to the landing page).
- Interpolates between Stage `0.0` (3D Rocket), Stage `1.0` (`/images/vibranza-logo.webp`), and Stage `2.0` (3D Earth Globe), anchored to `.about-section`, `#schedule` (where the logo begins dissolving), `#live-musical` (keeps dispersed cosmic swirl across Live Musical Performances), and `.organisers-section` / `#team` (where the Earth Globe completes formation).
- `initSmoothWheelScroll()` (`frontend/src/utils/animations.js`) smooths discrete desktop wheel ticks via `gsap.ticker` and `ScrollTrigger.update()`.

### Critical CSS / Overflow Constraints (`frontend/src/index.css`)
- **Never apply `overflow: hidden` or `overflow-x: hidden` to `html`, `body`, or `#root`**. Doing so breaks `position: sticky` and GSAP `ScrollTrigger` calculations.
- Marquee clipping stays strictly scoped to `.organisers-marquee-viewport`.
- Public routes follow `SiteConfiguration` visibility: `Navbar.jsx` hides `Schedule` when `schedule_visible` is `false`, and `GalleryPage.jsx` shows `Day 1` / `Day 2` tabs (with `DayLeaderboardSection` & `DayWinnersSection`) only when `day1_gallery_visible` / `day2_gallery_visible` evaluate to `true`.

---

## 6. Backend REST API Reference (`backend/fest/urls.py`)

### Health, Config & Auth
| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/health/` | Service health check |
| `GET` | `/api/site-config/`, `/api/visibility/` | Public IST countdown & visibility flags (`schedule_visible`, `day1_gallery_visible`, `day2_gallery_visible`) |
| `POST` | `/api/auth/otp/request/` | Request hashed email OTP |
| `POST` | `/api/auth/otp/verify/` | Verify OTP and issue Bearer token |
| `POST` | `/api/auth/firebase/` | Verify Firebase ID token (Email/Google) and issue Bearer token |
| `POST` | `/api/auth/login/` | Staff username/email + password login |
| `POST` | `/api/auth/logout/` | Revoke current Bearer token |
| `GET`, `PATCH` | `/api/auth/me/`, `/api/participant/profile/` | Fetch current session or update participant profile |

### Public Data, Tickets & Attendance
| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/events/`, `/api/events/day/<day>/`, `/api/events/<lookup>/` | Public event catalog & detail lookup (by ID or slug) |
| `GET` | `/api/gallery/` | Public & visibility-gated gallery images |
| `GET` | `/api/leaderboard/` | Day 1 & Day 2 team matches + team-wise standings (when published) |
| `GET` | `/api/winners/` | Day 1 & Day 2 published individual event winners |
| `GET` | `/api/sponsors/`, `/api/schedules/` | Public sponsors & visibility-gated schedules |
| `POST` | `/api/registrations/` | Create online registration, generate `VB27-...` ticket + QR + email |
| `GET` | `/api/registrations/mine/` | Logged-in participant's registrations |
| `POST` | `/api/registrations/spot/` | Spot registration desk entry (staff permission gated) |
| `GET` | `/api/tickets/<ticket_id>/`, `/api/tickets/<ticket_id>/pdf/` | Ticket lookup JSON & ReportLab PDF download |
| `POST`, `GET` | `/api/attendance/verify-qr/`, `/api/attendance/mark/`, `/api/attendance/records/` | QR pass verification & attendance check-in |

### Role-Scoped Coordinator / Admin Dashboard (`/api/dashboard/*`)
| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/dashboard/overview/` | Role-scoped KPI metrics & assigned events summary |
| `GET` | `/api/dashboard/registrations/` | Filtered & paginated registrations list (`_apply_registration_filters`) |
| `GET` | `/api/dashboard/registrations/export/csv/` | Export currently filtered/selected (`ids`) registrations to `.csv` |
| `GET` | `/api/dashboard/registrations/export/xlsx/` | Export currently filtered/selected (`ids`) registrations to styled `.xlsx` |
| `GET`, `PATCH` | `/api/dashboard/registrations/<pk>/` | Inspect or update registration status/payment/attendance |
| `POST` | `/api/dashboard/registrations/<pk>/soft-delete/`, `.../restore/` | Soft-delete (Main Admin) or restore registration |
| `GET`, `POST`, `PATCH`, `DELETE` | `/api/dashboard/events/`, `/gallery/`, `/sponsors/`, `/schedules/`, `/visibility/`, `/roles/` | Main Admin management endpoints |
| `GET` | `/api/dashboard/audit-logs/`, `/api/dashboard/notifications/` | Dashboard audit & notification feeds |

---

## 7. Local Development, Seeding & Verification Commands

### Backend (Windows PowerShell + `python3.14`)
```powershell
cd d:\study\work\eventpage\student-registration\backend
.\.venv\Scripts\python3.14.exe manage.py check
.\.venv\Scripts\python3.14.exe manage.py migrate
.\.venv\Scripts\python3.14.exe manage.py seed_results
.\.venv\Scripts\python3.14.exe manage.py test fest
.\.venv\Scripts\python3.14.exe manage.py runserver 127.0.0.1:8000 --noreload
```

### Frontend (Windows PowerShell)
```powershell
cd d:\study\work\eventpage\student-registration\frontend
npm install
npm run dev -- --host 127.0.0.1 --port 5173
npm run build
```
