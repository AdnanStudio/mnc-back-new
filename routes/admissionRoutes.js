const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/admissionController');
const router = express.Router();

router.post('/', ctrl.create); // পাবলিক - ওয়েবসাইট থেকে ভর্তি আবেদন
router.get('/', protect, authorize('superadmin', 'admin'), ctrl.getAll);
router.get('/:id', protect, authorize('superadmin', 'admin'), ctrl.getOne);
router.put('/:id', protect, authorize('superadmin', 'admin'), ctrl.update);
router.delete('/:id', protect, authorize('superadmin', 'admin'), ctrl.remove);

module.exports = router;
