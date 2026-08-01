const mongoose = require('mongoose');
// CMS - প্রতিটি নেভিগেশন সাব-পেজ (History, Mission & Vision, ইত্যাদি) এর কন্টেন্ট ব্লক আকারে সংরক্ষিত হয়
const blockSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['paragraph', 'cards', 'stats', 'timeline', 'steps', 'infobox', 'alertbox', 'table', 'list', 'calendarEvents'],
      required: true,
    },
    data: mongoose.Schema.Types.Mixed,
    order: { type: Number, default: 0 },
  },
  { _id: true }
);

const pageSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    blocks: [blockSchema],
  },
  { timestamps: true }
);
module.exports = mongoose.model('Page', pageSchema);
