# VIBRANZA 2027 — Content Gaps & Pending Updates (`update.md`)

This document tracks every area of the **VIBRANZA 2027** website that was left `TBA`, provisional, or placeholder because the supplied source documents (**Official 2-Page Poster**, **`VIBRANZA_2027_All_Events_Exact_Detail.xlsx`**, **`Committe incharges (2).docx`**, and uploaded portraits) left those fields blank or conflicting.

Public UI labels such as `"no Drive file"`, `"resolved from Poster"`, and `"detailed rules pending Drive file"` have been removed from the website registration and event modals. Use this checklist when updating [seed_events.py](backend/fest/management/commands/seed_events.py), [organizersData.js](frontend/src/data/organizersData.js), [festConfig.js](frontend/src/utils/festConfig.js), and [eventsFallback.json](frontend/src/data/eventsFallback.json).

---

## 1. Registration Fees Status Across Events

Only **1 documented competition** currently has a finalized fee amount; all other competitions have a fee field in source files without an available amount and are displayed as **`To be announced`** / **`Not stated`** (with **no `₹` rupee currency symbol** rendered until organizers supply the exact fee amount):

- **Fee Available (1 event)**:
  - **FASHION FIESTA** — **`₹1000`** (`registration_fee = 1000.00`, rupee symbol `₹` kept in cards and modal).
- **Fee Field Present, Amount Unavailable (15 DOCX events + 9 Poster-only competitions)**:
  - **TECHBLIZT / WEBXCELERATE AI** — `To be announced`
  - **Group Dance — Dance Damakka** (Day 01 School) — blank in source file (`To be announced`)
  - **Group Dance — Beat Blast** (Day 02 College) — blank in source file (`To be announced`)
  - **BISQUEST** — blank in source file (`To be announced`)
  - **RHYTHM WARRIORS — Music Band** — `Not stated`
  - **Mind Matters** (Day 01 School) — `To be announced`
  - **Mindscape** (Day 02 College) — `To be announced`
  - **FREEZE IT!** — blank / `__` in source file (`To be announced`)
  - **CRISPELLO — Spell Bee** — `Not stated`
  - **FOOTBALL 5s** *(NEXTGEN 5s · Day 1 & INFERNO 5s · Day 2 — Both Days)* — per team, amount blank (`Per team — Amount to be announced`)
  - **TECHVORTEX / PITCH MIND AI** — `To be announced`
  - **IPL AUCTION** — blank / `To be announced`
  - **SPOT CHOREOGRAPHY** — per participant, amount blank (`Per participant — Amount to be announced`)
  - **SYNERGY 360° — Best Management Team** — amount blank (`To be announced`)
  - **Poster-only Competitions** (`E-GAMES`, `Day 02 MUSIC BAND`, `CINEMIX`, `SPOT PHOTOGRAPHY`, `REELS MAKING COMPETITION`, `CREATIVE INSTAGRAM STORY`, `NAIL ART`, `FACE PAINTING`, `MEHANDI ART`) — `To be announced`

> UI/UX Rule Implemented: In [eventsData.js](frontend/src/data/eventsData.js), [HudEventCard.jsx](frontend/src/components/HudEventCard.jsx), and [EventModal.jsx](frontend/src/components/EventModal.jsx), the rupee symbol (`₹` / `<IndianRupee />`) is shown **only** when a numeric `registration_fee` exists (`FASHION FIESTA — ₹1000`). Events without a finalized fee amount hide the rupee symbol cleanly.

---

## 2. Events With Poster Entries Only (Blank Timings, Venues, Rules & Coordinators)

These **9 competitions** appear on the official 2-page PDF poster with their titles, brief descriptions, and prize totals, while detailed rules, schedules, venues, team sizes, and coordinators were blank in the source workbook:

| Day | Event | Poster Prize Pool | Fields Currently `TBA` / Missing |
| --- | --- | --- | --- |
| Day 02 | **MUSIC BAND** | `₹14,000` | Timing, venue, spot registration, team size, faculty coordinators, student coordinators, prize split, rule sheet |
| Day 02 | **CINEMIX** | `₹7,000` | Timing, venue, spot registration, team size, faculty coordinators, student coordinators, prize split, rule sheet |
| Both Days | **E-GAMES** *(PES · PUBG · Mini Militia)* | `₹6,000` | Timing, venue, spot registration, squad size per game, faculty coordinators, student coordinators, game-wise prize split, match rules |
| Both Days | **SPOT PHOTOGRAPHY** | `₹3,000` | Timing, venue, spot registration, team size, theme, coordinators, prize split, rules |
| Both Days | **REELS MAKING COMPETITION** | `₹3,000` | Timing, venue, spot registration, team size, coordinators, prize split, submission rules |
| Both Days | **CREATIVE INSTAGRAM STORY** | `₹3,000` | Timing, venue, spot registration, team size, coordinators, prize split, rules |
| Both Days | **NAIL ART** | `₹3,000` | Timing, venue, spot registration, team size, coordinators, prize split, rules |
| Both Days | **FACE PAINTING** | `₹3,000` | Timing, venue, spot registration, team size, coordinators, prize split, rules |
| Both Days | **MEHANDI ART** | `₹3,000` | Timing, venue, spot registration, team size, coordinators, prize split, rules |

### Fun Zone (Both Days — 7 Activities)
- Activities listed on Poster: *Funny Photo Booth*, *Lucky Number Hunt*, *Spin and Win*, *Coin Balancing*, *Stand the Bottle*, *Cover the Red Circle*, *Arranging Cup Challenge*.
- **Missing**: Stall timings, campus zone/location, entry token pricing, and activity-wise guidelines (Committee #20 Faculty In-charge: **Dr Arunima Raj**).

---

## 3. Blank or Conflicting Fields in Documented Events

Since **the official Poster is the authoritative document**, Poster prize totals are used on all cards and modals, while conflicting prize splits from older Word docs are omitted until aligned:

| Day | Event | Blank / Unconfirmed Items | Poster vs. Word Doc Prize Difference |
| --- | --- | --- | --- |
| Day 01 | **CRISPELLO** | Registration fee (`TBA`) | Matches (`₹22,000` = `10k + 7k + 5k`) |
| Day 01 | **BIZQUEST** | Registration fee (`TBA`); winner prize split; payment QR / UPI details | Poster: **`₹10,000`** \| Word doc: `₹12,000` (`6k / 4k / 2k`) |
| Day 01 | **TECHNOVA** | Registration fee (`TBA`); winner prize split; payment QR / UPI details | Poster: **`₹12,000`** \| Word doc: `₹10,000` (`6k / 3k / 1k`) |
| Day 01 | **MIND MATTERS** | Registration fee (`TBA`); spot reg policy; *Reel for a Cause* upload deadline vs on-day rule; winner split | Poster: **`₹10,000`** \| Word doc: `₹12,000` (`6k / 4k / 2k`) |
| Day 01 | **FREEZE IT** | Registration fee (`TBA`); exact school class eligibility (e.g. IX–XII); winner split | Poster: **`₹14,000`** \| Word doc: `₹19,000` (`10k / 6k / 3k`) |
| Day 01 | **DANCE DHAMMAKKA** | Registration fee (`TBA`); team size discrepancy (`6–11` vs `6–12` in rules); winner split | Poster: **`₹14,000`** \| Word doc: `₹21,000` (incl. ₹2k Best Choreography & ₹2k Best Costume) |
| Day 01 | **MUSIC BAND** | Registration fee (`TBA`); spot reg confirmation; 2nd & 3rd prize amounts; phone numbers missing for 4 student coordinators (*Abdul Ahad*, *Abdul Salam*, *Nandakumar*, *Arsha* — omitted from public Contact Us tab until numbers are provided) | Poster: **`₹12,000`** \| Word doc lists `1st: ₹12,000` only |
| Day 02 | **BEST MANAGER** | Registration fee (`TBA`); 1st/2nd/3rd prize breakdown | Poster: **`₹10,000`** \| Word doc: `₹12,000` total |
| Day 02 | **TECH WAR** | Registration fee (`TBA`) | Matches (`₹10,000` = `6k + 3k + 1k`) |
| Day 02 | **SPOT CHOREOGRAPHY** | Registration fee (`TBA`); winner split | Poster: **`₹7,000`** \| Word doc: `₹12,000` (`6k / 4k / 2k`) |
| Day 02 | **FASHION FIESTA** | **Venue (`TBA`)**; specific UG/PG course eligibility; fee confirmation (`₹1,000` in doc); winner split | Poster: **`₹16,000`** \| Word doc: `₹18,000` (`10k / 5k / 3k`) |
| Day 02 | **DANCE DHAMMAKKA** | Registration fee (`TBA`); team size discrepancy (`6–11` vs `6–12` in rules); winner split | Poster: **`₹16,000`** \| Word doc: `₹21,000` (incl. Best Choreography & Costume) |
| Day 02 | **MIND MATTERS** | Registration fee (`TBA`); spot reg policy; *Reel for a Cause* upload instructions; winner split | Poster: **`₹10,000`** \| Word doc: `₹12,000` (`6k / 4k / 2k`) |
| Day 02 | **IPL AUCTION** | **Timing (`TBA`)**, **Venue (`TBA`)**, **Spot Registration (`TBA`)**, Registration fee (`TBA`); winner split; final category/budget/squad limits confirmation | Poster: **`₹7,000`** \| Word doc: `To be announced` |
| Both Days | **FOOTBALL 5s** *(NEXTGEN 5s & INFERNO 5s)* | **Timing (`TBA`)**; Registration fee (`TBA`); school U-age / class cutoff & max team cap; winner split | Poster: **`₹6,000`** \| Word doc: `₹16,000` each tournament (`8k / 5k / 3k`) |

---

## 4. Organizers, Leadership & Faculty Portraits

### A. Leadership Roles
- **Confirmed**: Manager (*Fr. (Dr) Benny Sebastian CMI*), Director (*Fr. Robin Anandakattu CMI*), Principal (*Dr Joseph K A*), Vice Principal (*Mr Umesh S R*), Overall Coordinator (*Dr Shain R J*).
- **Pending Verification**: **Other Overall Coordinators / Joint Coordinators** — only Committee #1 (`Dr Shain R J`, *Overall Coordination & Administration*) was listed in the DOCX. Add any additional overall coordinators in `OVERALL_COORDINATORS` inside [organizersData.js](frontend/src/data/organizersData.js).

### B. Event Faculty Coordinators Missing Portrait Photos (9 People)
Currently rendered with circular initials fallback badges; supply headshots under `frontend/public/images/organizers/` and update `photo` in `EVENT_FACULTY_COORDINATORS` inside [organizersData.js](frontend/src/data/organizersData.js):

1. `Ms. Sruthi Sunil` (`Crispello` — Day 01)
2. `Ms. Giri Krishna L` (`Crispello` — Day 01)
3. `Dr Aswathy J S` (`BizQuest` — Day 01)
4. `Sreelekshmi S L` (`Technova` — Day 01)
5. `Dr Aswathy S A` (`Dance Dhammakka` — Day 01 & Day 02)
6. `Sreeja B` (`Music Band` — Day 01)
7. `Seethu Vijayan` (`Music Band` — Day 01)
8. `Aarcha G L` (`Spot Choreography` — Day 02)
9. `Mr Ambadi` (`IPL Auction` — Day 02)

### C. Name Spelling Differences Across Source Files
Exact source spellings were preserved where provided; verify if canonical faculty spellings are preferred:
- Committee #2 (*Finance & Budget*): `"Mr Umesh Sir SR"` (DOCX) vs `"Mr Umesh S R"` (Leadership & photo label).
- Committee #9 / #17 vs Tech War: `"Ms Lakshmi Chandran C P"` (#9) / `"Ms Lekshmi Chandren C P"` (#17) vs `"Lekshmi Chandran C P"` (Excel).
- Committee #14 (*Social Media*): `"Dr Roshni R J"` (DOCX) vs `"Dr Roshini M J"` (Photo sheet `W01`).
- Committee #7 (*Travel & Hospitality*): `"Dr Chitra V S"` (DOCX) vs `"Ms Chithra V S"` (Photo sheet `W15`).
- Committee #22 (*Website*): `"Ms Shiny A L"` (DOCX) vs `"Ms Shyni A L"` (Photo sheet `W05`).
- Committee #18 (*Cleaning & Waste Management*): `"Mr Arsha A S"` (DOCX) vs `"Ms Arsha A S"` (Photo sheet `W12`).

---

## 5. Live Musical Nights, Sponsors, Contact & Payment Workflow

- **Live Musical Showcases ([LiveMusicalSection.jsx](frontend/src/sections/LiveMusicalSection.jsx))**:
  - **Day 01 – DJ Night (DJ Sibin)** & **Day 02 – Live Mega Musical Event (Thekkinkadu Band • Attam Kalasamithy • Jassi Gift)**: Concert start/end timings, stage location, and concert entry pass rules are not provided in the docs.
- **Sponsors & Association Line ([festConfig.js](frontend/src/utils/festConfig.js))**:
  - `associationLine`: Currently `"In Association with [Partner / Association Name]"`.
  - `partners` and `sponsorsDetailed` (`CLOUDFORGE AI`, `KERALA STARTUP GRID`, `CYBERVAULT SEC`, `SOUNDWAVE PRO`, etc.) are placeholder demo entries awaiting actual event sponsors & logos.
- **Official Help Desk & Social Links ([festConfig.js](frontend/src/utils/festConfig.js))**:
  - `contact.email` (`vibranze27@christcollege.edu.in`), `contact.phone` (`+91 98470 27027`), and placeholder social links (`instagram.com`, `youtube.com`, `linkedin.com`, `x.com`) should be replaced with the official fest desk contacts.
- **Registration Uploads & UPI QR ([RegistrationForm.jsx](frontend/src/components/RegistrationForm.jsx))**:
  - Source sheets reference uploading School/College IDs, authorization letters, MP3 audio tracks, and UPI payment screenshot / Transaction IDs. Currently the form collects Name, Department/School/College, and Email and generates an instant `VB27` QR pass without payment gateway / file upload fields until payment details are finalised.
