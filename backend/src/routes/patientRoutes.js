const express = require('express');
const {
  getMyProfile,
  updateMyProfile,
  getPatientProfileById,
} = require('../controllers/patientController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

router.get('/me', authorize('PATIENT'), getMyProfile);
router.put('/me', authorize('PATIENT'), updateMyProfile);
router.get('/:patientId', authorize('PATIENT', 'DOCTOR'), getPatientProfileById);

module.exports = router;
