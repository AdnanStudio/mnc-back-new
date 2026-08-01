const mongoose = require('mongoose');
const feeCategorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    amount: { type: Number, required: true },
    class: { type: mongoose.Schema.Types.ObjectId, ref: 'Class' },
    frequency: { type: String, enum: ['monthly', 'one-time', 'yearly'], default: 'monthly' },
  },
  { timestamps: true }
);
module.exports = mongoose.model('FeeCategory', feeCategorySchema);
