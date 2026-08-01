const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/routineController');
const router = express.Router();

router.use(protect);
router.get('/my-routine', authorize('teacher'), ctrl.getMyRoutine);
router.route('/').get(ctrl.getAll).post(authorize('superadmin', 'admin'), ctrl.saveRoutine);
router.route('/:id').get(ctrl.getOne).delete(authorize('superadmin', 'admin'), ctrl.remove);

module.exports = router;
