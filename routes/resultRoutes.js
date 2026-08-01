const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/resultController');
const router = express.Router();

router.use(protect);
router.get('/my', ctrl.getMyResults);
router.get('/leaderboard', ctrl.getLeaderboard);
router.get('/export', authorize('superadmin', 'admin', 'teacher'), ctrl.exportResultsExcel);
router.get('/:id/card', ctrl.downloadResultCard);
router.post('/entry', authorize('superadmin', 'admin', 'teacher'), ctrl.enterSubjectMarks);
router.put('/:id/publish', authorize('superadmin', 'admin'), ctrl.publishResult);

router.route('/').get(authorize('superadmin', 'admin', 'teacher'), ctrl.getAll);
router.route('/:id').get(ctrl.getOne).delete(authorize('superadmin', 'admin'), ctrl.remove);

module.exports = router;
