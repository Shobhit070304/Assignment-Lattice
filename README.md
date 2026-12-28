# CarePin — Clinic Management System

A full-stack Clinic Management application built with **Node.js 20+**, **Express.js**, **PostgreSQL**, **Multer**, **Resend**, and **React + Tailwind CSS**.

---

## Project Structure

```text
Assignment-Lattice/
├── backend/
│   ├── database/
│   │   ├── schema.sql                             # PostgreSQL schema + demo doctors seed
│   │   ├── migrate.js                             # Schema migration script
│   │   └── seed.js                                # Idempotent demo doctor seeder
│   ├── docs/
│   │   ├── swagger.yaml                           # OpenAPI 3.0 specification
│   │   └── clinic-management.postman_collection.json
│   ├── src/
│   │   ├── config/                                # Env parser & pg pool
│   │   ├── controllers/                           # Auth, doctors, patients, appointments, reports, notes
│   │   ├── middleware/                            # JWT auth, rate limiter, Multer upload, logger, error handler
│   │   ├── routes/                                # Express routers
│   │   ├── services/                              # Non-blocking Resend email service
│   │   ├── utils/                                 # AppError & Zod validation schemas
│   │   ├── app.js                                 # Express app + Swagger UI (/api-docs)
│   │   └── server.js                              # HTTP server entrypoint
│   ├── tests/api.test.js                          # Automated API tests
│   ├── Dockerfile
│   └── .env.example
├── frontend/
│   ├── public/favicon.svg
│   ├── src/
│   │   ├── api/client.js                          # REST API helper
│   │   ├── components/                            # Navbar, ReportPreviewModal, Tailwind UI primitives
│   │   ├── context/AuthContext.jsx                # JWT session context
│   │   └── pages/                                 # LandingPage, DoctorsPage, AuthPage, Dashboards
│   ├── Dockerfile
│   ├── vercel.json                                # SPA rewrite config for Vercel
│   └── .env.example
├── docker-compose.yml                             # Single-command Docker stack
├── render.yaml                                    # Render backend Blueprint
└── README.md
```

---

## Core Features

- **Role-Based Auth (`PATIENT` / `DOCTOR`)**: JWT auth, `bcryptjs` password hashing, Zod validation, rate limiting, and Resend onboarding emails.
- **Consent-First Privacy**: Doctors can view a patient's profile and download/preview medical reports **only** when they have an `ACCEPTED` or `COMPLETED` appointment with that patient.
- **Transactional Slot Booking**: `POST /api/appointments` locks the doctor row inside a PostgreSQL transaction (`FOR UPDATE`) and prevents double-booking within a 30-minute window (`409 Conflict`).
- **Appointment Workflow & Emails**: `REQUESTED → ACCEPTED / REJECTED → COMPLETED` (requires at least one doctor note before completing). Resend notifications never roll back status updates on email failure.
- **Medical Reports Vault**: Single-file upload (`PDF`, `JPG/JPEG`, `PNG` up to 5 MB, title required), inline browser preview modal, download, and delete.
- **Doctor Notes**: Doctors add/edit/delete notes on accepted/completed visits; patients have read-only access (`403 Forbidden` on edits/deletes).

---

## Option 1: Single-Command Setup (Docker)

Run the entire stack (PostgreSQL + Backend + Frontend) with one command:

```bash
docker compose up --build
```

- **Frontend**: `http://localhost:3000`
- **Backend API**: `http://localhost:5000/api`
- **Swagger UI**: `http://localhost:5000/api-docs`

---

## Option 2: Run Separately Without Docker (Neon PostgreSQL)

### 1. Backend Setup

```bash
cd backend
cp .env.example .env
```

Update `backend/.env` with your Neon `DATABASE_URL`, `JWT_SECRET`, and `RESEND_API_KEY`, then run:

```bash
npm install
npm run migrate
npm run dev
```

*(API runs on `http://localhost:5000/api`.)*

### 2. Frontend Setup

In a second terminal:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

*(Frontend runs on `http://localhost:5173`.)*

---

## Demo Doctor Accounts

Seeded automatically by `schema.sql` and `npm run seed` (password for all 3: `Doctor@123`):

- `ananya.rao@carepin.clinic` — **Cardiology**
- `vikram.mehta@carepin.clinic` — **Dermatology**
- `meera.iyer@carepin.clinic` — **Pediatrics**

---

## Deployment (Vercel + Render)

1. **Backend on Render (Docker)**:
   - Uses [render.yaml](render.yaml) with `runtime: docker`, `rootDir: backend`, `dockerfilePath: ./Dockerfile`, and health check `/api/health`.
   - If creating or updating the service manually in the Render Dashboard:
     - **Runtime / Language**: `Docker`
     - **Root Directory**: `backend`
     - **Dockerfile Path**: `./Dockerfile`
     - **Health Check Path**: `/api/health`
   - Set environment variables: `DATABASE_URL` (Neon connection string), `DB_SSL=true`, `JWT_SECRET`, `CLIENT_URL` (your Vercel URL), and `RESEND_API_KEY`.
   - *(Optional standalone backend container run)*:
     ```bash
     docker build -t carepin-api ./backend
     docker run -p 5000:5000 --env-file backend/.env carepin-api
     ```
2. **Frontend on Vercel**:
   - Import the `frontend/` directory on Vercel ([vercel.json](frontend/vercel.json) handles React Router rewrites).
   - Set `VITE_API_URL` to `https://<your-render-service>.onrender.com/api`.

---

## Testing & API Docs

```bash
cd backend
npm test
```

- **Database Schema**: [backend/database/schema.sql](backend/database/schema.sql)
- **OpenAPI Spec**: [backend/docs/swagger.yaml](backend/docs/swagger.yaml) (interactive UI at `/api-docs`)
- **Postman Collection**: [backend/docs/clinic-management.postman_collection.json](backend/docs/clinic-management.postman_collection.json)
