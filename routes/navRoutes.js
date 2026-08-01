const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/navController');
const router = express.Router();

router.get('/tree', ctrl.getPublicTree); // পাবলিক - নেভিগেশন মেনু
router.get('/', protect, authorize('superadmin', 'admin'), ctrl.getAll);
router.post('/', protect, authorize('superadmin', 'admin'), ctrl.create);
router.put('/:id', protect, authorize('superadmin', 'admin'), ctrl.update);
router.delete('/:id', protect, authorize('superadmin', 'admin'), ctrl.remove);

module.exports = router;
