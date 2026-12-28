const express = require('express');
const { searchDoctors } = require('../controllers/doctorController');

const router = express.Router();

router.get('/', searchDoctors);

module.exports = router;
