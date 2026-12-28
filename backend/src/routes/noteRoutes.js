const express = require('express');
const {
  updateDoctorNote,
  deleteDoctorNote,
} = require('../controllers/noteController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

// Only doctors can edit or delete their notes; patients receive 403 Forbidden
router.put('/:noteId', authorize('DOCTOR'), updateDoctorNote);
router.delete('/:noteId', authorize('DOCTOR'), deleteDoctorNote);

module.exports = router;
