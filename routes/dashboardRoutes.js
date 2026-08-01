const express = require('express');
const { protect } = require('../middleware/auth');
const ctrl = require('../controllers/dashboardController');
const router = express.Router();

router.get('/stats', protect, ctrl.getStats);

module.exports = router;
