const mongoose = require('mongoose');
const linkItemSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    url: { type: String, required: true },
    type: { type: String, enum: ['quick', 'footer', 'important'], required: true },
    order: { type: Number, default: 0 },
    color: { type: String, default: '' }, // 'quick' টাইপ লিংক পিলের রঙ (খালি রাখলে ডিফল্ট প্যালেট থেকে সাইকেল হবে)
  },
  { timestamps: true }
);
module.exports = mongoose.model('LinkItem', linkItemSchema);
