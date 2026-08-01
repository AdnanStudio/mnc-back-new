const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/contactController');
const router = express.Router();

router.post('/', ctrl.create); // পাবলিক - Contact ফর্ম থেকে বার্তা পাঠানো
router.get('/', protect, authorize('superadmin', 'admin'), ctrl.getAll);
router.get('/:id', protect, authorize('superadmin', 'admin'), ctrl.getOne);
router.put('/:id/read', protect, authorize('superadmin', 'admin'), ctrl.markRead);
router.delete('/:id', protect, authorize('superadmin', 'admin'), ctrl.remove);

module.exports = router;
