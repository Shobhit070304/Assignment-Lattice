# CarePin — Clinic Management System

A full-stack Clinic Management platform built with **Node.js 20+**, **Express.js**, **MySQL**, **Multer**, **Resend**, and a **React + Tailwind CSS** frontend inspired by the tactile design system of `satik.in`.

---

## Project Structure

```text
Assignment-Lattice/
├── backend/
│   ├── database/
│   │   ├── schema.sql                             # MySQL schema export (submission SQL file)
│   │   └── migrate.js                             # Idempotent schema migration runner
│   ├── docs/
│   │   ├── swagger.yaml                           # OpenAPI 3.0 specification
│   │   └── clinic-management.postman_collection.json
│   ├── src/
│   │   ├── config/                                # Env config & MySQL pool
│   │   ├── controllers/                           # Route handlers (auth, doctors, patients, appointments, reports, notes)
│   │   ├── middleware/                            # JWT auth, role authorization, Multer upload, error handler
│   │   ├── routes/                                # Express routers
│   │   ├── services/                              # Resend email service (non-blocking)
│   │   ├── utils/                                 # Operational AppError class
│   │   ├── app.js                                 # Express app + Swagger UI (/api-docs)
│   │   └── server.js                              # Server entrypoint
│   ├── tests/
│   │   └── api.test.js                            # API & authorization tests
│   ├── uploads/                                   # Stored medical reports
│   ├── .env.example
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/client.js                          # Fetch API wrapper
│   │   ├── components/                            # Reusable Tailwind UI primitives & Navbar
│   │   ├── context/AuthContext.jsx                # JWT session state
│   │   └── pages/                                 # LandingPage, AuthPage, PatientDashboard, DoctorDashboard
│   ├── .env.example
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml                             # One-click MySQL + Backend + Frontend deployment
└── README.md
```

---

## Key Features & Rules Implemented

- **Authentication (`PATIENT` / `DOCTOR`)**:
  - Register with `role` (`PATIENT` or `DOCTOR`, where `DOCTOR` requires `specialization`).
  - Passwords hashed with `bcryptjs`; JWT authentication via `Authorization: Bearer <token>`.
  - Sends an **onboarding welcome email via Resend** on registration.
- **Patients & Doctors**:
  - Search doctors by specialization (`GET /api/doctors?specialization=...`).
  - Patients can view and update their `dateOfBirth`, `bloodGroup`, and `allergies`.
  - Doctors can view a patient's profile and medical reports **only** if they have an `ACCEPTED` or `COMPLETED` appointment with that patient (`403 Forbidden` otherwise).
- **Appointments & Resend Email Notifications**:
  - Patients request an appointment (`REQUESTED`).
  - Assigned doctors can `ACCEPT` or `REJECT` a `REQUESTED` appointment, or mark an `ACCEPTED` appointment `COMPLETED`.
  - Patients cannot change appointment statuses (`403 Forbidden`).
  - Sends Resend emails on new appointment request (to doctor), acceptance (to patient), and rejection (to patient). Email errors are caught safely and never undo appointment updates.
- **Medical Reports (Multer)**:
  - Upload one report at a time with a required `title` (`PDF`, `JPG/JPEG`, `PNG` only, max `5 MB`).
  - Patients can list, download, and delete their reports (deleting removes both the DB row and stored file on disk).
  - Authorized doctors (`ACCEPTED`/`COMPLETED` appointment) can list and download the patient's reports.
- **Doctor Notes**:
  - Assigned doctors can add notes to `ACCEPTED` or `COMPLETED` appointments.
  - Patients and authorized doctors can read notes; patients receive `403 Forbidden` if attempting to edit or delete notes.
  - An appointment can only be marked `COMPLETED` once at least one doctor note has been added.

---

## Option 1: One-Click Docker Deployment (Recommended)

Make sure Docker Desktop / Docker Engine is running, then run from the repository root:

```bash
docker compose up --build -d
```

This starts:
- **MySQL 8.0** on port `3306` (automatically initializes `backend/database/schema.sql`)
- **Backend API** on `http://localhost:5000` (Swagger UI at `http://localhost:5000/api-docs`)
- **Frontend UI** on `http://localhost:3000`

---

## Option 2: Local Development Setup

### 1. Database Setup (Neon PostgreSQL)

Copy `backend/.env.example` to `backend/.env`, set your Neon `DATABASE_URL` (`postgresql://...`), `JWT_SECRET`, and `RESEND_API_KEY`, then run:

```bash
cd backend
npm install
npm run migrate
npm run seed
```

*(Note: [backend/database/schema.pg.sql](backend/database/schema.pg.sql) is used for Neon PostgreSQL; [backend/database/schema.sql](backend/database/schema.sql) and [docker-compose.yml](docker-compose.yml) remain configured for MySQL Docker deployment.)*

### Seeded Demo Doctors

`schema.sql` and `npm run seed` include 3 dummy doctors (password: `Doctor@123`):
- `ananya.rao@carepin.clinic` — **Cardiology**
- `vikram.mehta@carepin.clinic` — **Dermatology**
- `meera.iyer@carepin.clinic` — **Pediatrics**

### 2. Run the Backend Server

```bash
cd backend
npm install
npm run dev
```

- API base URL: `http://localhost:5000/api`
- Swagger UI: `http://localhost:5000/api-docs`
- Health check: `GET http://localhost:5000/api/health`

### 3. Run the Frontend App

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

- Frontend URL: `http://localhost:5173`

---

## Running Backend Tests

```bash
cd backend
npm test
```

---

## API Documentation & Artifacts

- **Database Schema Export**: [backend/database/schema.sql](backend/database/schema.sql)
- **OpenAPI / Swagger Spec**: [backend/docs/swagger.yaml](backend/docs/swagger.yaml) (also served live at `/api-docs`)
- **Postman Collection**: [backend/docs/clinic-management.postman_collection.json](backend/docs/clinic-management.postman_collection.json)
