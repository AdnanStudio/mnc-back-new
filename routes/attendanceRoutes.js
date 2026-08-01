const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/attendanceController');
const router = express.Router();

router.use(protect);
router.get('/report', ctrl.getAttendanceReport);
router.get('/export', ctrl.exportAttendanceExcel);
router.get('/by-date', ctrl.getAttendanceByDate);
router.post('/', authorize('superadmin', 'admin', 'teacher'), ctrl.markAttendance);
router.post('/cleanup', authorize('superadmin', 'admin'), ctrl.bulkCleanupOldAttendance);
router.delete('/:id', authorize('superadmin', 'admin'), ctrl.deleteAttendance);

module.exports = router;
