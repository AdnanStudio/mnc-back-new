const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/settingsController');
const router = express.Router();

router.get('/', ctrl.getSettings); // পাবলিক - হোমপেজে দরকার
router.put('/', protect, authorize('superadmin', 'admin'), ctrl.updateSettings);

module.exports = router;
