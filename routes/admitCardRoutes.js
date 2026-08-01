const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/admitCardController');
const router = express.Router();

router.get('/student/:id', protect, authorize('superadmin', 'admin'), ctrl.generateAdmitCard);

module.exports = router;
