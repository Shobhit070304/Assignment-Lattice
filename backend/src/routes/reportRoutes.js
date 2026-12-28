const express = require('express');
const {
  uploadMedicalReport,
  listMedicalReports,
  downloadMedicalReport,
  deleteMedicalReport,
} = require('../controllers/reportController');
const { authenticate, authorize } = require('../middleware/auth');
const uploadReport = require('../middleware/upload');

const router = express.Router();

router.use(authenticate);

router.post('/', authorize('PATIENT'), uploadReport.single('file'), uploadMedicalReport);
router.get('/', authorize('PATIENT', 'DOCTOR'), listMedicalReports);
router.get('/:id/download', authorize('PATIENT', 'DOCTOR'), downloadMedicalReport);
router.delete('/:id', authorize('PATIENT'), deleteMedicalReport);

module.exports = router;
