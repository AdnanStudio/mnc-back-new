const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/bookController');
const router = express.Router();

router.get('/', protect, ctrl.getAll);
router.get('/:id', protect, ctrl.getOne);
router.post('/', protect, authorize('superadmin', 'admin', 'librarian'), ctrl.create);
router.put('/:id', protect, authorize('superadmin', 'admin', 'librarian'), ctrl.update);
router.delete('/:id', protect, authorize('superadmin', 'admin', 'librarian'), ctrl.remove);

module.exports = router;
