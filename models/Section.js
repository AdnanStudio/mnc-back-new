const mongoose = require('mongoose');
const sectionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true }, // যেমন: A, B, Science
    class: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true },
  },
  { timestamps: true }
);
module.exports = mongoose.model('Section', sectionSchema);
