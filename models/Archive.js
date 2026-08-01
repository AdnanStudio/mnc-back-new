const mongoose = require('mongoose');

// স্পেসিফিকেশনে ৪ জায়গায় বলা হয়েছে: "past X backup links with title, date, and Google Drive link"
// (attendance, assignment, result, member) - এই একটা মডেল সবগুলোকে কভার করে, category দিয়ে আলাদা
const archiveSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    date: { type: Date, required: true },
    driveLink: { type: String, required: true },
    category: { type: String, enum: ['attendance', 'assignment', 'result', 'member'], required: true },
    note: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model('Archive', archiveSchema);
