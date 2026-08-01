const mongoose = require('mongoose');
const invoiceSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    items: [
      {
        label: String,
        feeCategory: { type: mongoose.Schema.Types.ObjectId, ref: 'FeeCategory' },
        amount: Number,
      },
    ],
    discount: { type: Number, default: 0 },
    fine: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    status: { type: String, enum: ['pending', 'paid', 'overdue'], default: 'pending' },
    month: String,
    year: String,
    paidDate: Date,
    method: { type: String, enum: ['cash', 'bkash', 'nagad', 'bank', 'other'], default: 'cash' },
    receiptNo: { type: String, unique: true, sparse: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);
module.exports = mongoose.model('Invoice', invoiceSchema);
