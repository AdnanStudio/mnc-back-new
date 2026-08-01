const mongoose = require('mongoose');

const teacherSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    teacherId: { type: String, unique: true },
    name: { type: String, required: true },
    designation: {
      type: String,
      enum: ['Principal', 'Vice Principal', 'Senior Teacher', 'Teacher', 'Instructor'],
      default: 'Teacher',
    },
    positionOrder: { type: Number, default: 100 }, // ছোট সংখ্যা আগে দেখায় (Principal=1)
    qualification: String,
    subjects: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Subject' }],
    classes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Class' }],
    phone: String,
    email: String,
    photo: { type: String, default: '' },
    joiningDate: Date,
    address: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model('Teacher', teacherSchema);
