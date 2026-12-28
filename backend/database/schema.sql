-- Clinic Management System - MySQL Database Schema
-- Compatible with MySQL 8.0+

CREATE DATABASE IF NOT EXISTS clinic_management
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE clinic_management;

-- Core users table for both PATIENT and DOCTOR accounts
CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(191) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('PATIENT', 'DOCTOR') NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_users_email (email),
  KEY idx_users_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Doctor-specific profile (specialization)
CREATE TABLE IF NOT EXISTS doctor_profiles (
  user_id INT UNSIGNED PRIMARY KEY,
  specialization VARCHAR(120) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_doctor_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  KEY idx_doctor_specialization (specialization)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Patient-specific health profile
CREATE TABLE IF NOT EXISTS patient_profiles (
  user_id INT UNSIGNED PRIMARY KEY,
  date_of_birth DATE NULL,
  blood_group VARCHAR(10) NULL,
  allergies TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_patient_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Appointments connecting patients and doctors
CREATE TABLE IF NOT EXISTS appointments (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  patient_id INT UNSIGNED NOT NULL,
  doctor_id INT UNSIGNED NOT NULL,
  appointment_date DATETIME NOT NULL,
  reason VARCHAR(500) NOT NULL,
  status ENUM('REQUESTED', 'ACCEPTED', 'REJECTED', 'COMPLETED') NOT NULL DEFAULT 'REQUESTED',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_appointment_patient FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_appointment_doctor FOREIGN KEY (doctor_id) REFERENCES users(id) ON DELETE CASCADE,
  KEY idx_appointments_patient_status (patient_id, status),
  KEY idx_appointments_doctor_status (doctor_id, status),
  KEY idx_appointments_date (appointment_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Patient-uploaded medical reports (PDF, JPG/JPEG, PNG up to 5 MB)
CREATE TABLE IF NOT EXISTS medical_reports (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  patient_id INT UNSIGNED NOT NULL,
  title VARCHAR(200) NOT NULL,
  original_filename VARCHAR(255) NOT NULL,
  stored_filename VARCHAR(255) NOT NULL,
  mime_type VARCHAR(100) NOT NULL,
  file_size INT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_report_patient FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE,
  KEY idx_reports_patient (patient_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Clinical notes added by the assigned doctor on an accepted appointment
CREATE TABLE IF NOT EXISTS doctor_notes (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  appointment_id INT UNSIGNED NOT NULL,
  doctor_id INT UNSIGNED NOT NULL,
  note TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_note_appointment FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE CASCADE,
  CONSTRAINT fk_note_doctor FOREIGN KEY (doctor_id) REFERENCES users(id) ON DELETE CASCADE,
  KEY idx_notes_appointment (appointment_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed 3 demo doctors (default password: Doctor@123)
INSERT IGNORE INTO users (name, email, password_hash, role) VALUES
  ('Dr. Ananya Rao', 'ananya.rao@carepin.clinic', '$2a$10$Lj/fVHZhkprOIjzdtj/CqOKw9ljUgn4kWKGnY2.nKMhLGySSYaZRC', 'DOCTOR'),
  ('Dr. Vikram Mehta', 'vikram.mehta@carepin.clinic', '$2a$10$Lj/fVHZhkprOIjzdtj/CqOKw9ljUgn4kWKGnY2.nKMhLGySSYaZRC', 'DOCTOR'),
  ('Dr. Meera Iyer', 'meera.iyer@carepin.clinic', '$2a$10$Lj/fVHZhkprOIjzdtj/CqOKw9ljUgn4kWKGnY2.nKMhLGySSYaZRC', 'DOCTOR');

INSERT IGNORE INTO doctor_profiles (user_id, specialization)
SELECT id, 'Cardiology' FROM users WHERE email = 'ananya.rao@carepin.clinic';

INSERT IGNORE INTO doctor_profiles (user_id, specialization)
SELECT id, 'Dermatology' FROM users WHERE email = 'vikram.mehta@carepin.clinic';

INSERT IGNORE INTO doctor_profiles (user_id, specialization)
SELECT id, 'Pediatrics' FROM users WHERE email = 'meera.iyer@carepin.clinic';
