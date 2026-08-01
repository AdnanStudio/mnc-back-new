const mongoose = require('mongoose');
const routineSchema = new mongoose.Schema(
  {
    class: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true },
    section: { type: mongoose.Schema.Types.ObjectId, ref: 'Section', required: true },
    day: { type: String, enum: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], required: true },
    periods: [
      {
        subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject' },
        teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher' },
        startTime: String,
        endTime: String,
        room: String,
      },
    ],
  },
  { timestamps: true }
);
routineSchema.index({ class: 1, section: 1, day: 1 }, { unique: true });
module.exports = mongoose.model('Routine', routineSchema);
