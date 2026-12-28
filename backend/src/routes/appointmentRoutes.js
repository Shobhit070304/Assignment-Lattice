const express = require('express');
const {
  createAppointment,
  listAppointments,
  updateAppointmentStatus,
} = require('../controllers/appointmentController');
const {
  addDoctorNote,
  getAppointmentNotes,
} = require('../controllers/noteController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

router.post('/', authorize('PATIENT'), createAppointment);
router.get('/', authorize('PATIENT', 'DOCTOR'), listAppointments);
router.patch('/:id/status', authorize('DOCTOR'), updateAppointmentStatus);

// Nested consultation notes endpoints per appointment
router.post('/:appointmentId/notes', authorize('DOCTOR'), addDoctorNote);
router.get('/:appointmentId/notes', authorize('PATIENT', 'DOCTOR'), getAppointmentNotes);

module.exports = router;
