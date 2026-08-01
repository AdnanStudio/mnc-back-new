const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/pageController');
const router = express.Router();

router.get('/', protect, authorize('superadmin', 'admin'), ctrl.getAll);
router.get('/:slug', ctrl.getBySlug); // পাবলিক - CMS পেজ কন্টেন্ট
router.post('/', protect, authorize('superadmin', 'admin'), ctrl.upsertPage);
router.delete('/:id', protect, authorize('superadmin', 'admin'), ctrl.remove);

module.exports = router;
