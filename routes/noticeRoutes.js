const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/noticeController');
const router = express.Router();

router.get('/', ctrl.getAll); // পাবলিক - সবাই নোটিশ দেখতে পারবে
router.get('/:id', ctrl.getOne);
router.post('/', protect, authorize('superadmin', 'admin'), ctrl.create);
router.put('/:id', protect, authorize('superadmin', 'admin'), ctrl.update);
router.delete('/:id', protect, authorize('superadmin', 'admin'), ctrl.remove);

module.exports = router;
