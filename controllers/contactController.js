const ContactMessage = require('../models/ContactMessage');
const factory = require('../utils/crudFactory');
const asyncHandler = require('../utils/asyncHandler');

exports.getAll = factory.getAll(ContactMessage, { searchFields: ['name', 'email', 'subject'] });
exports.getOne = factory.getOne(ContactMessage);
// Public: ওয়েবসাইট এর Contact ফর্ম থেকে যে কেউ বার্তা পাঠাতে পারবে, লগইন লাগবে না
exports.create = factory.createOne(ContactMessage);
exports.update = factory.updateOne(ContactMessage); // isRead টগল করতে ব্যবহার হবে
exports.remove = factory.deleteOne(ContactMessage);
exports.markRead = asyncHandler(async (req, res) => {
  const doc = await ContactMessage.findByIdAndUpdate(req.params.id, { isRead: true }, { new: true });
  res.json({ success: true, data: doc });
});
