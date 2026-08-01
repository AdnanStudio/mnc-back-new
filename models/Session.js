const mongoose = require('mongoose');
const sessionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, unique: true }, // যেমন: 2025-2026
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);
module.exports = mongoose.model('Session', sessionSchema);
