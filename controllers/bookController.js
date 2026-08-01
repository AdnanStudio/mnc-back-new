const Book = require('../models/Book');
const factory = require('../utils/crudFactory');
const asyncHandler = require('../utils/asyncHandler');
const opts = { searchFields: ['title', 'author', 'isbn', 'category'] };
exports.getAll = factory.getAll(Book, opts);
exports.getOne = factory.getOne(Book);
exports.create = factory.createOne(Book, { beforeCreate: (req) => ({ ...req.body, availableCopies: req.body.totalCopies }) });

// totalCopies বাড়ালে/কমালে availableCopies ও সেই অনুপাতে সমন্বয় হবে (যতগুলো ইতিমধ্যে ইস্যু আছে তা হিসাবে রেখে)
exports.update = asyncHandler(async (req, res) => {
  const existing = await Book.findById(req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'পাওয়া যায়নি' });

  const body = { ...req.body };
  if (body.totalCopies !== undefined && Number(body.totalCopies) !== existing.totalCopies) {
    const issuedCopies = existing.totalCopies - existing.availableCopies;
    body.availableCopies = Math.max(0, Number(body.totalCopies) - issuedCopies);
  }
  const book = await Book.findByIdAndUpdate(req.params.id, body, { new: true, runValidators: true });
  res.json({ success: true, data: book });
});

exports.remove = factory.deleteOne(Book);
