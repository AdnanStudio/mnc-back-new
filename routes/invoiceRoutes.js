const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/invoiceController');
const router = express.Router();

router.use(protect);
router.get('/my', ctrl.getMyInvoices);
router.get('/export', authorize('superadmin', 'admin', 'accountant'), ctrl.exportInvoicesExcel);
router.get('/:id/pdf', ctrl.downloadInvoicePdf);
router.put('/:id/mark-paid', authorize('superadmin', 'admin', 'accountant'), ctrl.markPaid);

router.route('/')
  .get(authorize('superadmin', 'admin', 'accountant'), ctrl.getAll)
  .post(authorize('superadmin', 'admin', 'accountant'), ctrl.create);
router.route('/:id')
  .get(ctrl.getOne)
  .put(authorize('superadmin', 'admin', 'accountant'), ctrl.update)
  .delete(authorize('superadmin', 'admin', 'accountant'), ctrl.remove);

module.exports = router;
