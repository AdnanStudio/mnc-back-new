const mongoose = require('mongoose');
const classSchema = new mongoose.Schema(
  {
    name: { type: String, required: true }, // যেমন: Class 9, HSC 1st Year
    nameBn: String,
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);
module.exports = mongoose.model('Class', classSchema);
