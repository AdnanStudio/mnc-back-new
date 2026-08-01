const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'নাম আবশ্যক'] },
    phone: { type: String, required: [true, 'ফোন নাম্বার আবশ্যক'], unique: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    password: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ['superadmin', 'admin', 'teacher', 'student', 'parent', 'staff', 'librarian', 'accountant'],
      required: true,
    },
    photo: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
    mustChangePassword: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
