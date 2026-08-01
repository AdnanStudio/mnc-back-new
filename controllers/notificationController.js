const Notification = require('../models/Notification');
const factory = require('../utils/crudFactory');
const asyncHandler = require('../utils/asyncHandler');

exports.getAll = factory.getAll(Notification, { searchFields: ['title', 'message'] });
exports.getOne = factory.getOne(Notification);
exports.create = factory.createOne(Notification);
exports.remove = factory.deleteOne(Notification);

// একটা নির্দিষ্ট ইউজারের জন্য পাঠানো নোটিফিকেশন (user সেট করা) শুধু সেই ইউজারই দেখবে -
// role অনুযায়ী broadcast (user ফিল্ড খালি) শুধু তখনই হবে যখন কোনো নির্দিষ্ট ইউজার টার্গেট করা হয়নি
exports.getMyNotifications = asyncHandler(async (req, res) => {
  const items = await Notification.find({
    $or: [
      { user: req.user._id },
      { user: { $exists: false }, role: 'all' },
      { user: { $exists: false }, role: req.user.role },
    ],
  }).sort('-createdAt').limit(50);

  const data = items.map((n) => {
    const daysOld = Math.floor((Date.now() - new Date(n.createdAt)) / (1000 * 60 * 60 * 24));
    return { ...n.toObject(), daysOld };
  });
  res.json({ success: true, data });
});
