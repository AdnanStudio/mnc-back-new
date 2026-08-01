const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/parentController');
const router = express.Router();

router.use(protect, authorize('superadmin', 'admin'));
router.route('/').get(ctrl.getAll).post(ctrl.create);
router.route('/:id').get(ctrl.getOne).put(ctrl.update).delete(ctrl.remove);

module.exports = router;
