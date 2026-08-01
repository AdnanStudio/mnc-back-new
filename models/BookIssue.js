const mongoose = require('mongoose');
const bookIssueSchema = new mongoose.Schema(
  {
    book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
    borrower: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    borrowerRole: String,
    issueDate: { type: Date, default: Date.now },
    dueDate: Date,
    returnDate: Date,
    status: { type: String, enum: ['issued', 'returned', 'overdue'], default: 'issued' },
  },
  { timestamps: true }
);
module.exports = mongoose.model('BookIssue', bookIssueSchema);
