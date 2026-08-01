const Parent = require('../models/Parent');
const User = require('../models/User');
const Student = require('../models/Student');
const bcrypt = require('bcryptjs');
const factory = require('../utils/crudFactory');
const generateUniqueId = require('../utils/idGenerator');
const asyncHandler = require('../utils/asyncHandler');

exports.getAll = factory.getAll(Parent, { searchFields: ['name', 'phone'], populate: ['students'] });
exports.getOne = factory.getOne(Parent, { populate: ['students'] });

exports.create = asyncHandler(async (req, res) => {
  const { name, phone, password, occupation, relation, students } = req.body;
  let userId;
  if (phone) {
    const hashed = await bcrypt.hash(password || phone, 10);
    const user = await User.create({ name, phone, password: hashed, role: 'parent' });
    userId = user._id;
  }
  const parentId = await generateUniqueId(Parent, 'parent', 'parentId');
  const parent = await Parent.create({ name, phone, occupation, relation, students, user: userId, parentId });
  // দ্বিমুখী সংযোগ: প্রতিটি লিংক করা শিক্ষার্থীর parent ফিল্ডও আপডেট হবে
  if (students?.length) {
    await Student.updateMany({ _id: { $in: students } }, { parent: parent._id });
  }
  res.status(201).json({ success: true, data: parent });
});

exports.update = asyncHandler(async (req, res) => {
  const existing = await Parent.findById(req.params.id);
  if (!existing) return res.status(404).json({ success: false, message: 'পাওয়া যায়নি' });

  const { students, ...rest } = req.body;
  const parent = await Parent.findByIdAndUpdate(req.params.id, { ...rest, students }, { new: true, runValidators: true });

  if (students) {
    const oldIds = (existing.students || []).map((s) => String(s));
    const newIds = students.map((s) => String(s));
    const removed = oldIds.filter((id) => !newIds.includes(id));
    const added = newIds.filter((id) => !oldIds.includes(id));
    if (removed.length) await Student.updateMany({ _id: { $in: removed } }, { $unset: { parent: '' } });
    if (added.length) await Student.updateMany({ _id: { $in: added } }, { parent: parent._id });
  }
  res.json({ success: true, data: parent });
});

exports.remove = asyncHandler(async (req, res) => {
  const parent = await Parent.findById(req.params.id);
  if (!parent) return res.status(404).json({ success: false, message: 'পাওয়া যায়নি' });
  if (parent.students?.length) await Student.updateMany({ _id: { $in: parent.students } }, { $unset: { parent: '' } });
  if (parent.user) await User.findByIdAndDelete(parent.user);
  await parent.deleteOne();
  res.json({ success: true, data: {} });
});
