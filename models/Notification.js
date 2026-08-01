const mongoose = require('mongoose');
const notificationSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    message: String,
    role: { type: String, enum: ['all', 'admin', 'teacher', 'student', 'parent', 'staff', 'librarian', 'accountant'], default: 'all' },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    createdAt: { type: Date, default: Date.now, expires: 60 * 60 * 24 * 30 }, // ৩০ দিন পর অটো ডিলিট (TTL index)
  }
);
module.exports = mongoose.model('Notification', notificationSchema);
