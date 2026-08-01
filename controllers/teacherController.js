const Teacher = require('../models/Teacher');
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const factory = require('../utils/crudFactory');
const generateUniqueId = require('../utils/idGenerator');
const asyncHandler = require('../utils/asyncHandler');

const populate = ['subjects', 'classes'];

exports.getAll = factory.getAll(Teacher, {
  searchFields: ['name', 'teacherId', 'phone', 'email'],
  populate,
});
exports.getOne = factory.getOne(Teacher, { populate });

exports.create = asyncHandler(async (req, res) => {
  const { name, phone, password, ...rest } = req.body;
  const hashed = await bcrypt.hash(password || phone || '123456', 10);
  const user = await User.create({ name, phone, password: hashed, role: 'teacher', mustChangePassword: true });
  const teacherId = await generateUniqueId(Teacher, 'teacher', 'teacherId');
  const teacher = await Teacher.create({ ...rest, name, phone, user: user._id, teacherId });
  res.status(201).json({ success: true, data: teacher });
});

exports.update = factory.updateOne(Teacher);

exports.remove = asyncHandler(async (req, res) => {
  const teacher = await Teacher.findById(req.params.id);
  if (!teacher) return res.status(404).json({ success: false, message: 'শিক্ষক পাওয়া যায়নি' });
  if (teacher.user) await User.findByIdAndDelete(teacher.user);
  await teacher.deleteOne();
  res.json({ success: true, data: {} });
});

// লগইন করা শিক্ষক নিজের প্রোফাইল + এসাইনড ক্লাস/সাবজেক্ট দেখবে
exports.getMyProfile = asyncHandler(async (req, res) => {
  const teacher = await Teacher.findOne({ user: req.user._id }).populate(populate);
  if (!teacher) return res.status(404).json({ success: false, message: 'শিক্ষক প্রোফাইল পাওয়া যায়নি' });
  res.json({ success: true, data: teacher });
});

// পদবি অনুযায়ী সাজানো তালিকা (Principal, Vice Principal, Teacher...) - পাবলিক "শিক্ষক তালিকা" পেজের জন্য
exports.getPublicList = asyncHandler(async (req, res) => {
  const teachers = await Teacher.find().sort('positionOrder name').select('name designation photo phone email qualification positionOrder');
  res.json({ success: true, data: teachers });
});
