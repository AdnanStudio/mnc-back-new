const mongoose = require('mongoose');
const gallerySchema = new mongoose.Schema(
  {
    image: { type: String, required: true },
    caption: String,
    category: { type: String, default: 'general' },
  },
  { timestamps: true }
);
module.exports = mongoose.model('Gallery', gallerySchema);
