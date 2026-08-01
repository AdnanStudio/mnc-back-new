const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/assignmentController');
const router = express.Router();

router.use(protect);
router.get('/export', ctrl.exportExcel);
router.route('/').get(ctrl.getAll).post(authorize('superadmin', 'admin', 'teacher'), ctrl.create);
router.route('/:id')
  .get(ctrl.getOne)
  .put(authorize('superadmin', 'admin', 'teacher'), ctrl.update)
  .delete(authorize('superadmin', 'admin', 'teacher'), ctrl.remove);

module.exports = router;
