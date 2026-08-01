// centralized error handler - পুরো অ্যাপ crash না করে সবসময় পরিষ্কার JSON error দেয়
module.exports = (err, req, res, next) => {
  console.error(err.stack);
  let statusCode = err.statusCode || 500;
  let message = err.message || 'সার্ভারে একটি সমস্যা হয়েছে';

  if (err.name === 'CastError') {
    statusCode = 404;
    message = 'তথ্য পাওয়া যায়নি (ভুল ID)';
  }
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue || {})[0];
    message = `এই ${field || 'তথ্য'} ইতিমধ্যে ব্যবহৃত হয়েছে`;
  }
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors).map((e) => e.message).join(', ');
  }

  res.status(statusCode).json({ success: false, message });
};
