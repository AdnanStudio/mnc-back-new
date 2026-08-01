const BookIssue = require('../models/BookIssue');
const Book = require('../models/Book');
const factory = require('../utils/crudFactory');
const asyncHandler = require('../utils/asyncHandler');

const populate = ['book', 'borrower'];

exports.getAll = factory.getAll(BookIssue, { populate });
exports.getOne = factory.getOne(BookIssue, { populate });

// বই ইস্যু করা - উপলব্ধ কপি কমে যাবে
exports.issueBook = asyncHandler(async (req, res) => {
  const { book: bookId, borrower, borrowerRole, dueDate } = req.body;
  const book = await Book.findById(bookId);
  if (!book) return res.status(404).json({ success: false, message: 'বই পাওয়া যায়নি' });
  if (book.availableCopies < 1) {
    return res.status(400).json({ success: false, message: 'এই মুহূর্তে কোনো কপি উপলব্ধ নেই' });
  }
  book.availableCopies -= 1;
  await book.save();
  const issue = await BookIssue.create({ book: bookId, borrower, borrowerRole, dueDate, status: 'issued' });
  res.status(201).json({ success: true, data: issue });
});

// বই ফেরত - উপলব্ধ কপি বেড়ে যাবে
exports.returnBook = asyncHandler(async (req, res) => {
  const issue = await BookIssue.findById(req.params.id);
  if (!issue) return res.status(404).json({ success: false, message: 'পাওয়া যায়নি' });
  if (issue.status === 'returned') {
    return res.status(400).json({ success: false, message: 'এই বই ইতিমধ্যে ফেরত দেওয়া হয়েছে' });
  }
  issue.status = 'returned';
  issue.returnDate = new Date();
  await issue.save();
  const book = await Book.findById(issue.book);
  if (book) {
    book.availableCopies = Math.min(book.totalCopies, book.availableCopies + 1);
    await book.save();
  }
  res.json({ success: true, data: issue });
});

exports.remove = factory.deleteOne(BookIssue);
