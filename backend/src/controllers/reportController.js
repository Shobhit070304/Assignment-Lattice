const fs = require('fs');
const path = require('path');
const pool = require('../config/db');
const config = require('../config/env');
const AppError = require('../utils/AppError');

/**
 * Checks whether a doctor has an ACCEPTED or COMPLETED appointment with the given patient.
 */
async function doctorHasPatientAccess(doctorId, patientId) {
  const { rows } = await pool.query(
    `SELECT id FROM appointments
     WHERE doctor_id = $1 AND patient_id = $2 AND status IN ('ACCEPTED', 'COMPLETED')
     LIMIT 1`,
    [doctorId, patientId]
  );
  return rows.length > 0;
}

/**
 * POST /api/reports
 * Uploads a single medical report (PDF, JPG/JPEG, PNG; max 5 MB) with a required title.
 */
async function uploadMedicalReport(req, res, next) {
  try {
    if (!req.file) {
      return next(new AppError('Please attach a PDF, JPG, JPEG, or PNG file.', 400));
    }

    const title = req.body.title ? String(req.body.title).trim() : '';
    if (title.length < 2 || title.length > 200) {
      // Remove orphaned file from disk if metadata validation fails
      await fs.promises.unlink(req.file.path).catch(() => {});
      return next(
        new AppError(
          title.length === 0
            ? 'Report title is required.'
            : 'Report title must be between 2 and 200 characters.',
          400
        )
      );
    }

    const { rows } = await pool.query(
      `INSERT INTO medical_reports
       (patient_id, title, original_filename, stored_filename, mime_type, file_size)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, patient_id AS "patientId", title,
                 original_filename AS "originalFilename",
                 mime_type AS "mimeType", file_size AS "fileSize",
                 created_at AS "createdAt"`,
      [
        req.user.id,
        title.slice(0, 200),
        req.file.originalname,
        req.file.filename,
        req.file.mimetype,
        req.file.size,
      ]
    );

    return res.status(201).json({
      success: true,
      message: 'Medical report uploaded successfully.',
      report: rows[0],
    });
  } catch (err) {
    if (req.file?.path) {
      await fs.promises.unlink(req.file.path).catch(() => {});
    }
    return next(err);
  }
}

/**
 * GET /api/reports
 * Lists reports for the authenticated patient, or for an authorized doctor via ?patientId=...
 */
async function listMedicalReports(req, res, next) {
  try {
    let targetPatientId = req.user.id;

    if (req.user.role === 'DOCTOR') {
      const requestedPatientId = Number(req.query.patientId);
      if (!Number.isInteger(requestedPatientId) || requestedPatientId <= 0) {
        return next(new AppError('Doctors must specify a valid patientId query parameter.', 400));
      }

      const allowed = await doctorHasPatientAccess(req.user.id, requestedPatientId);
      if (!allowed) {
        return next(
          new AppError(
            'Access denied. Doctors can view patient reports only with an accepted or completed appointment.',
            403
          )
        );
      }
      targetPatientId = requestedPatientId;
    }

    const { rows: reports } = await pool.query(
      `SELECT id, patient_id AS "patientId", title,
              original_filename AS "originalFilename",
              mime_type AS "mimeType", file_size AS "fileSize",
              created_at AS "createdAt"
       FROM medical_reports
       WHERE patient_id = $1
       ORDER BY created_at DESC`,
      [targetPatientId]
    );

    return res.json({ success: true, reports });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/reports/:id/download
 * Streams the report file to the owning patient or an authorized doctor.
 */
async function downloadMedicalReport(req, res, next) {
  try {
    const reportId = Number(req.params.id);
    if (!Number.isInteger(reportId) || reportId <= 0) {
      return next(new AppError('Invalid report ID.', 400));
    }

    const { rows } = await pool.query('SELECT * FROM medical_reports WHERE id = $1', [reportId]);
    if (rows.length === 0) {
      return next(new AppError('Medical report not found.', 404));
    }

    const report = rows[0];

    if (req.user.role === 'PATIENT' && report.patient_id !== req.user.id) {
      return next(new AppError('You can only download your own medical reports.', 403));
    }

    if (req.user.role === 'DOCTOR') {
      const allowed = await doctorHasPatientAccess(req.user.id, report.patient_id);
      if (!allowed) {
        return next(
          new AppError(
            'Access denied. Doctors can download reports only with an accepted or completed appointment.',
            403
          )
        );
      }
    }

    const safeName = path.basename(report.stored_filename);
    const filePath = path.resolve(config.upload.dir, safeName);
    if (!fs.existsSync(filePath)) {
      return next(new AppError('Stored report file was not found on disk.', 404));
    }

    return res.download(filePath, report.original_filename);
  } catch (err) {
    return next(err);
  }
}

/**
 * DELETE /api/reports/:id
 * Deletes a patient's medical report record and removes the stored file from disk.
 */
async function deleteMedicalReport(req, res, next) {
  try {
    const reportId = Number(req.params.id);
    if (!Number.isInteger(reportId) || reportId <= 0) {
      return next(new AppError('Invalid report ID.', 400));
    }

    const { rows } = await pool.query('SELECT * FROM medical_reports WHERE id = $1', [reportId]);
    if (rows.length === 0) {
      return next(new AppError('Medical report not found.', 404));
    }

    const report = rows[0];
    if (report.patient_id !== req.user.id) {
      return next(new AppError('You can only delete your own medical reports.', 403));
    }

    await pool.query('DELETE FROM medical_reports WHERE id = $1', [reportId]);

    const safeName = path.basename(report.stored_filename);
    const filePath = path.resolve(config.upload.dir, safeName);
    await fs.promises.unlink(filePath).catch((err) => {
      if (err.code !== 'ENOENT') {
        console.warn('[Report cleanup warning]', err.message);
      }
    });

    return res.json({
      success: true,
      message: 'Medical report deleted.',
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  uploadMedicalReport,
  listMedicalReports,
  downloadMedicalReport,
  deleteMedicalReport,
};
