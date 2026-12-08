# VIBRANZA // 2027 — Christ College, Vizhinjam Fest Platform

Official festival website, participant account & event registration platform, QR/PDF pass ticketing engine, backend-gated Day 1/Day 2 gallery & schedule system, and Coordinator Teacher portal built with **React (Vite + Tailwind + Framer Motion + GSAP + Three.js)** and **Django 5 + Django REST Framework**.

---

## Core Architecture & Features

- **Hero Participant Registration & Verified Sessions**:
  - Clicking **REGISTER** in the homepage hero opens Participant Account Registration (`School` vs `College` conditional Semester validation).
  - Supports **Django Email OTP** (hashed/salted OTPs with expiry, cooldown, and rate limiting) and **Firebase Authentication** (Email verification / Google Auth linked to Django `Participant`).
  - Once verified, the hero button becomes **EXPLORE EVENTS**, and individual event registrations reuse the participant's saved profile without re-asking personal details.
- **Dynamic Event Registration Forms (`Event.form_config`)**:
  - Supports `NONE` (selected-only), `SOLO`, `TEAM` (fixed & flexible team sizes), and `DUAL` (Solo or Team).
  - Default UPI QR (`Shyni Viju` • `shynialbert-1@okaxis`) inherited automatically from `EventVisibilityConfig` with per-event QR & WhatsApp Group invite link overrides.
  - Confirmation emails embed unique Ticket/Reference ID, PDF pass attachment, WhatsApp Group invite button (`NotificationLog` with duplicate protection).
- **Teacher / Event Coordinator Portal (`/login` & `/teacher/dashboard`)**:
  - Dedicated simple React workspace (Teachers never access Django Admin).
  - Strictly scoped to assigned events/committees (`403` enforced on cross-event API access).
  - Search, multi-filtering, sorting, event-wise statistics, CSV/Excel (`.xlsx`) downloads matching filters, and audited soft-deletion (`RegistrationAuditLog`).
- **Main Administrator Administration (`/admin/`)**:
  - Full control in Django Admin for Teacher account creation, event/committee assignments, Sub-Admin permissions, Gallery Day 1/Day 2 uploads, Sponsors CRUD, Schedules CRUD, `EventVisibilityConfig` (IST pre-event lock & manual overrides), soft-delete restoration, and bulk exports.
- **Flutter QR Check-In & Spot Desk Ready**:
  - Cryptographic `qr_token`, `Attendance` duplicate check-in lock (`/api/attendance/verify-qr/`, `/api/attendance/mark/`), and Spot Registration endpoint (`/api/registrations/spot/`).

---

## Quick Start

### 1. Backend Setup (Python 3.14 + Django)

```powershell
cd backend
python3.14 -m venv .venv
.\.venv\Scripts\python3.14.exe -m pip install -r requirements.txt
copy .env.example .env
.\.venv\Scripts\python3.14.exe manage.py migrate
.\.venv\Scripts\python3.14.exe manage.py seed_vibranza_events --with-sample-staff
.\.venv\Scripts\python3.14.exe manage.py runserver
```

### 2. Frontend Setup (React + Vite)

```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```

Open `http://localhost:5173` for the site, `/teacher/dashboard` (or `/login`) for Coordinators, and `http://127.0.0.1:8000/admin/` for Main Administrator.

---

## Environment Variables

- **`backend/.env`**:
  - `SECRET_KEY`, `DEBUG`, `ALLOWED_HOSTS`, `DATABASE_URL` (optional PostgreSQL)
  - `EMAIL_BACKEND`, `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USE_TLS`, `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD`, `DEFAULT_FROM_EMAIL`
  - `OTP_EXPIRY_MINUTES`, `OTP_RESEND_COOLDOWN_SECONDS`, `OTP_MAX_ATTEMPTS`, `OTP_RATE_LIMIT_WINDOW_MINUTES`, `OTP_RATE_LIMIT_MAX_REQUESTS`
  - `FIREBASE_PROJECT_ID` (required to enable Firebase ID token verification on `/api/auth/firebase/`)
  - `DEFAULT_UPI_ID` (`shynialbert-1@okaxis`), `DEFAULT_UPI_NAME` (`Shyni Viju`)
- **`frontend/.env`**:
  - `VITE_API_BASE_URL`
  - `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`
