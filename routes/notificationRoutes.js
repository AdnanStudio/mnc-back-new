const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/notificationController');
const router = express.Router();

router.use(protect);
router.get('/my', ctrl.getMyNotifications);
router.get('/', authorize('superadmin', 'admin'), ctrl.getAll);
router.get('/:id', authorize('superadmin', 'admin'), ctrl.getOne);
router.post('/', authorize('superadmin', 'admin'), ctrl.create);
router.delete('/:id', authorize('superadmin', 'admin'), ctrl.remove);

module.exports = router;
