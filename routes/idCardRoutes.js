const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/idCardController');
const router = express.Router();

router.use(protect, authorize('superadmin', 'admin'));
router.get('/student/:id', ctrl.singleStudentIdCard);
router.get('/student/batch/:classId', ctrl.batchClassIdCards);
router.get('/teacher/:id', ctrl.singleTeacherIdCard);

module.exports = router;
