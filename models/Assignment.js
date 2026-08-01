const mongoose = require('mongoose');
const assignmentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: String,
    class: { type: mongoose.Schema.Types.ObjectId, ref: 'Class' },
    section: { type: mongoose.Schema.Types.ObjectId, ref: 'Section' },
    category: String,
    driveLink: String,
    startDate: Date,
    endDate: Date,
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);
module.exports = mongoose.model('Assignment', assignmentSchema);
