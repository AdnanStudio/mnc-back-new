const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/studentController');
const router = express.Router();

router.get('/by-class', protect, ctrl.getByClassSection);
router.get('/me', protect, authorize('student'), ctrl.getMyProfile);
router.post('/promote', protect, authorize('superadmin', 'admin'), ctrl.promoteStudents);

router.route('/')
  .get(protect, ctrl.getAll)
  .post(protect, authorize('superadmin', 'admin'), ctrl.create);

router.route('/:id')
  .get(protect, ctrl.getOne)
  .put(protect, authorize('superadmin', 'admin'), ctrl.update)
  .delete(protect, authorize('superadmin', 'admin'), ctrl.remove);

module.exports = router;
