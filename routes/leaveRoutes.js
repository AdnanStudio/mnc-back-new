const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/leaveController');
const router = express.Router();

router.use(protect);
router.get('/my', ctrl.getMyLeaves);
router.get('/history/pdf', ctrl.downloadLeaveHistoryPdf);
router.put('/:id/review', authorize('superadmin', 'admin'), ctrl.reviewLeave);
router.route('/').get(authorize('superadmin', 'admin'), ctrl.getAll).post(ctrl.create);
router.route('/:id').get(ctrl.getOne).delete(ctrl.remove);

module.exports = router;
