const mongoose = require('mongoose');
const attendanceSchema = new mongoose.Schema(
  {
    date: { type: String, required: true }, // YYYY-MM-DD (তারিখ ভিত্তিক ফিল্টার সহজ করার জন্য স্ট্রিং)
    class: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true },
    section: { type: mongoose.Schema.Types.ObjectId, ref: 'Section', required: true },
    subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject' },
    records: [
      {
        student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
        status: { type: String, enum: ['present', 'absent', 'late', 'leave'], default: 'present' },
      },
    ],
    markedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);
attendanceSchema.index({ date: 1, class: 1, section: 1, subject: 1 }, { unique: true });
module.exports = mongoose.model('Attendance', attendanceSchema);
