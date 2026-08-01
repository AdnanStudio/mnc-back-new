const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/feeCategoryController');
const router = express.Router();

router.use(protect);
router.route('/').get(ctrl.getAll).post(authorize('superadmin', 'admin', 'accountant'), ctrl.create);
router.route('/:id')
  .get(ctrl.getOne)
  .put(authorize('superadmin', 'admin', 'accountant'), ctrl.update)
  .delete(authorize('superadmin', 'admin', 'accountant'), ctrl.remove);

module.exports = router;
