const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/teacherController');
const router = express.Router();

router.get('/public-list', ctrl.getPublicList); // পাবলিক "শিক্ষক তালিকা" পেজ - লগইন ছাড়াই
router.get('/me', protect, authorize('teacher'), ctrl.getMyProfile);

router.route('/')
  .get(protect, ctrl.getAll)
  .post(protect, authorize('superadmin', 'admin'), ctrl.create);

router.route('/:id')
  .get(protect, ctrl.getOne)
  .put(protect, authorize('superadmin', 'admin'), ctrl.update)
  .delete(protect, authorize('superadmin', 'admin'), ctrl.remove);

module.exports = router;
