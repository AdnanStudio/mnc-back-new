const mongoose = require('mongoose');
const noticeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: String,
    category: String,
    urgency: { type: String, enum: ['normal', 'important', 'urgent'], default: 'normal' },
    startDate: Date,
    endDate: Date,
    driveLink: String,
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);
module.exports = mongoose.model('Notice', noticeSchema);
