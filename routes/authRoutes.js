const express = require('express');
const { protect } = require('../middleware/auth');
const ctrl = require('../controllers/authController');
const router = express.Router();

router.post('/login', ctrl.login);
router.post('/logout', ctrl.logout);
router.get('/me', protect, ctrl.me);
router.put('/change-password', protect, ctrl.changeMyPassword);

module.exports = router;
