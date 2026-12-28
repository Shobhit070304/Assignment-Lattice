-- Clinic Management System - PostgreSQL Schema (Neon & Docker compatible)

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(191) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('PATIENT', 'DOCTOR')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_role ON users (role);

CREATE TABLE IF NOT EXISTS doctor_profiles (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  specialization VARCHAR(120) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_doctor_specialization ON doctor_profiles (specialization);

CREATE TABLE IF NOT EXISTS patient_profiles (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  date_of_birth DATE NULL,
  blood_group VARCHAR(10) NULL,
  allergies TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appointments (
  id SERIAL PRIMARY KEY,
  patient_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  doctor_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  appointment_date TIMESTAMPTZ NOT NULL,
  reason VARCHAR(500) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'REQUESTED' CHECK (status IN ('REQUESTED', 'ACCEPTED', 'REJECTED', 'COMPLETED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_appointments_patient_status ON appointments (patient_id, status);
CREATE INDEX IF NOT EXISTS idx_appointments_doctor_status ON appointments (doctor_id, status);
CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments (appointment_date);

CREATE TABLE IF NOT EXISTS medical_reports (
  id SERIAL PRIMARY KEY,
  patient_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  original_filename VARCHAR(255) NOT NULL,
  stored_filename VARCHAR(255) NOT NULL,
  mime_type VARCHAR(100) NOT NULL,
  file_size INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reports_patient ON medical_reports (patient_id);

CREATE TABLE IF NOT EXISTS doctor_notes (
  id SERIAL PRIMARY KEY,
  appointment_id INTEGER NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  doctor_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  note TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notes_appointment ON doctor_notes (appointment_id);

-- Seed 3 demo doctors (default password: Doctor@123)
INSERT INTO users (name, email, password_hash, role) VALUES
  ('Dr. Ananya Rao', 'ananya.rao@carepin.clinic', '$2a$10$Lj/fVHZhkprOIjzdtj/CqOKw9ljUgn4kWKGnY2.nKMhLGySSYaZRC', 'DOCTOR'),
  ('Dr. Vikram Mehta', 'vikram.mehta@carepin.clinic', '$2a$10$Lj/fVHZhkprOIjzdtj/CqOKw9ljUgn4kWKGnY2.nKMhLGySSYaZRC', 'DOCTOR'),
  ('Dr. Meera Iyer', 'meera.iyer@carepin.clinic', '$2a$10$Lj/fVHZhkprOIjzdtj/CqOKw9ljUgn4kWKGnY2.nKMhLGySSYaZRC', 'DOCTOR')
ON CONFLICT (email) DO NOTHING;

INSERT INTO doctor_profiles (user_id, specialization)
SELECT id, 'Cardiology' FROM users WHERE email = 'ananya.rao@carepin.clinic'
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO doctor_profiles (user_id, specialization)
SELECT id, 'Dermatology' FROM users WHERE email = 'vikram.mehta@carepin.clinic'
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO doctor_profiles (user_id, specialization)
SELECT id, 'Pediatrics' FROM users WHERE email = 'meera.iyer@carepin.clinic'
ON CONFLICT (user_id) DO NOTHING;
