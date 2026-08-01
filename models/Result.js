const mongoose = require('mongoose');
const resultSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    class: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true },
    section: { type: mongoose.Schema.Types.ObjectId, ref: 'Section' },
    session: { type: mongoose.Schema.Types.ObjectId, ref: 'Session' },
    examName: { type: String, required: true },
    subjects: [
      {
        subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject' },
        cq: { type: Number, default: 0 },
        mcq: { type: Number, default: 0 },
        practical: { type: Number, default: 0 },
        total: { type: Number, default: 0 },
        grade: String,
        gradePoint: Number,
        enteredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      },
    ],
    gpa: { type: Number, default: 0 },
    status: { type: String, enum: ['draft', 'pending', 'published'], default: 'draft' },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);
resultSchema.index({ student: 1, examName: 1, session: 1 }, { unique: true });
module.exports = mongoose.model('Result', resultSchema);
