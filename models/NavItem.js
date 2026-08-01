const mongoose = require('mongoose');
const navItemSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    href: { type: String, required: true },
    parent: { type: mongoose.Schema.Types.ObjectId, ref: 'NavItem', default: null },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    color: { type: String, default: '' }, // পাবলিক হোমপেজে এই গ্রুপের লিংক-বক্স হেডারের রঙ (খালি রাখলে ডিফল্ট প্যালেট থেকে সাইকেল হবে)
  },
  { timestamps: true }
);
module.exports = mongoose.model('NavItem', navItemSchema);
