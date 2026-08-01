const mongoose = require('mongoose');
const subjectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    code: String,
    class: { type: mongoose.Schema.Types.ObjectId, ref: 'Class' },
    fullMarks: {
      cq: { type: Number, default: 70 },
      mcq: { type: Number, default: 30 },
      practical: { type: Number, default: 0 },
    },
    teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher' },
  },
  { timestamps: true }
);
module.exports = mongoose.model('Subject', subjectSchema);
