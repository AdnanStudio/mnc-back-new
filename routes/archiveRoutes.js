const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/archiveController');
const router = express.Router();

router.get('/', protect, ctrl.getAll); // সবাই পুরনো তথ্যের লিংক দেখতে পারবে
router.get('/:id', protect, ctrl.getOne);
router.post('/', protect, authorize('superadmin', 'admin'), ctrl.create);
router.put('/:id', protect, authorize('superadmin', 'admin'), ctrl.update);
router.delete('/:id', protect, authorize('superadmin', 'admin'), ctrl.remove);

module.exports = router;
