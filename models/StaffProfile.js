const mongoose = require('mongoose');

// staff, librarian, accountant - তিনটাই এই এক মডেল ব্যবহার করে, category দিয়ে আলাদা হয়
const staffProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    staffId: { type: String, unique: true },
    name: { type: String, required: true },
    category: { type: String, enum: ['staff', 'librarian', 'accountant'], required: true },
    designation: String,
    department: String,
    phone: String,
    photo: { type: String, default: '' },
    joiningDate: Date,
  },
  { timestamps: true }
);

module.exports = mongoose.model('StaffProfile', staffProfileSchema);
