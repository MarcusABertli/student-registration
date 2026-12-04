# NEXUS // 26 — Next-Gen College Fest Website

A full-stack futuristic technology, robotics, and esports college festival platform built with **React.js (Vite + Tailwind CSS + Framer Motion + GSAP ScrollTrigger)** and **Django + Django REST Framework**.

Designed around a dark cyber-arena aesthetic (`#080B14`) with glassmorphism panels, neon cyan/purple/magenta accents, interactive two-day event switching, horizontal scroll event showcases, automated QR code & esports PDF pass generation, and SMTP email delivery.

---

## Project Structure

```text
student-registration/
├── backend/
│   ├── config/                  # Django project settings, URLs, WSGI/ASGI
│   ├── fest/                    # Core festival app
│   │   ├── management/commands/
│   │   │   └── seed_events.py   # Seeds 10 Day 1 & Day 2 events
│   │   ├── models.py            # Event & Registration models
│   │   ├── serializers.py       # Validation & duplicate-registration guard
│   │   ├── views.py             # REST API & PDF pass endpoints
│   │   ├── utils.py             # Unique Ticket ID, QR PNG & ReportLab PDF generator
│   │   ├── email_service.py     # HTML + plaintext email with PDF attachment
│   │   └── tests.py             # API, duplicate prevention, QR, PDF & email tests
│   ├── .env.example
│   └── requirements.txt
├── frontend/
│   ├── public/images/
│   │   ├── campus/              # Host campus photography (Christ College)
│   │   └── posters/             # Futuristic SVG event posters
│   ├── src/
│   │   ├── api/client.js        # Axios API service layer
│   │   ├── components/          # Navbar, Footer, EventCard, EventModal, DigitalTicket, etc.
│   │   ├── pages/               # HomePage, TicketPage (/ticket/:ticketId)
│   │   ├── sections/            # Hero, Two-Day Schedule, Horizontal Events, About, Highlights, Sponsors, Venue
│   │   └── utils/               # Centralized animation variants & festConfig.js
│   ├── .env.example
│   └── package.json
└── README.md
```

---

## Quick Start

### 1. Backend Setup (Django + DRF)

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt

copy .env.example .env
python manage.py migrate
python manage.py seed_events
python manage.py runserver
```

The API server runs at `http://127.0.0.1:8000`.

### 2. Frontend Setup (React + Vite)

```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```

The frontend runs at `http://localhost:5173`.

---

## Environment Variables

### Backend (`backend/.env`)

- `SECRET_KEY` — Django secret key (change in production)
- `DEBUG` — `True` for development, `False` for production
- `ALLOWED_HOSTS` — Comma-separated hostnames (e.g. `localhost,127.0.0.1`)
- `DATABASE_URL` — Optional PostgreSQL connection string (`postgres://user:pass@host:5432/dbname`). Defaults to SQLite (`backend/db.sqlite3`) when unset.
- `CORS_ALLOWED_ORIGINS` — Frontend origin(s), e.g. `http://localhost:5173,http://127.0.0.1:5173`
- `FRONTEND_URL` — Base URL used for QR verification links and emailed pass links
- `EMAIL_BACKEND` — `django.core.mail.backends.console.EmailBackend` for local dev or `django.core.mail.backends.smtp.EmailBackend` for live SMTP
- `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USE_TLS`, `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD`, `DEFAULT_FROM_EMAIL` — Standard SMTP credentials (never commit real passwords)

### Frontend (`frontend/.env`)

- `VITE_API_BASE_URL` — Backend API base URL (default: `http://127.0.0.1:8000/api`)
- `VITE_FEST_NAME` — Festival display name (default: `NEXUS // 26`)
- `VITE_COLLEGE_NAME` — Host college name (default: `Christ College`)

---

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/events/` | List all events (optional `?day=1\|2` and `?category=...`) |
| `GET` | `/api/events/day/1/` | Retrieve Day 1 events |
| `GET` | `/api/events/day/2/` | Retrieve Day 2 events |
| `GET` | `/api/events/{id}/` | Retrieve full details and rules for an event |
| `POST` | `/api/registrations/` | Validate registration, prevent duplicates, generate QR + PDF, send email |
| `GET` | `/api/tickets/{ticket_id}/` | Retrieve ticket details for verification |
| `GET` | `/api/tickets/{ticket_id}/pdf/` | Download the event-specific esports PDF pass |

---

## Running Tests

```powershell
backend\.venv\Scripts\python.exe backend\manage.py test fest
```

Frontend production build check:

```powershell
cd frontend
npm run build
```
