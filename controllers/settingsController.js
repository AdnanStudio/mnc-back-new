const WebsiteSettings = require('../models/WebsiteSettings');
const asyncHandler = require('../utils/asyncHandler');

// সিঙ্গেলটন - সবসময় প্রথম রেকর্ডটাই ব্যবহার হয়, না থাকলে খালি ডিফল্ট তৈরি হয়
exports.getSettings = asyncHandler(async (req, res) => {
  let settings = await WebsiteSettings.findOne();
  if (!settings) settings = await WebsiteSettings.create({});
  res.json({ success: true, data: settings });
});

exports.updateSettings = asyncHandler(async (req, res) => {
  let settings = await WebsiteSettings.findOne();
  if (!settings) settings = await WebsiteSettings.create(req.body);
  else settings = await WebsiteSettings.findByIdAndUpdate(settings._id, req.body, { new: true, runValidators: true });
  res.json({ success: true, data: settings });
});
