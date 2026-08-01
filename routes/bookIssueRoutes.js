const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/bookIssueController');
const router = express.Router();

router.use(protect, authorize('superadmin', 'admin', 'librarian'));
router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getOne);
router.post('/issue', ctrl.issueBook);
router.put('/:id/return', ctrl.returnBook);
router.delete('/:id', ctrl.remove);

module.exports = router;
