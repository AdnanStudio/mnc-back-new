const User = require('../models/User');
const bcrypt = require('bcryptjs');
const factory = require('../utils/crudFactory');
const asyncHandler = require('../utils/asyncHandler');

// শুধুমাত্র superadmin/admin ব্যবহারকারী ব্যবস্থাপনা করবে (এই রুটে middleware দিয়ে আটকানো আছে)
exports.getAll = factory.getAll(User, { searchFields: ['name', 'phone', 'email'] });
exports.getOne = factory.getOne(User);

exports.create = asyncHandler(async (req, res) => {
  const { name, phone, email, password, role, photo } = req.body;
  // শুধু superadmin নতুন superadmin তৈরি করতে পারবে - সাধারণ admin নিজেকে বা অন্য কাউকে সুপার এডমিন বানাতে পারবে না
  if (role === 'superadmin' && req.user.role !== 'superadmin') {
    return res.status(403).json({ success: false, message: 'শুধুমাত্র সুপার এডমিন নতুন সুপার এডমিন তৈরি করতে পারবেন' });
  }
  const hashed = await bcrypt.hash(password || phone, 10);
  const user = await User.create({ name, phone, email, password: hashed, role, photo, mustChangePassword: true });
  res.status(201).json({ success: true, data: { ...user.toObject(), password: undefined } });
});

exports.update = asyncHandler(async (req, res) => {
  const { password, role, isActive, ...rest } = req.body;

  // রোল পরিবর্তন (promote/demote) এবং অ্যাকাউন্ট সক্রিয়/নিষ্ক্রিয় করা শুধু superadmin করতে পারবে -
  // স্পেসিফিকেশনে শুধু Super Admin এর ক্ষমতা হিসেবে উল্লেখিত, সাধারণ Admin নয়
  if (req.user.role === 'superadmin') {
    if (role !== undefined) rest.role = role;
    if (isActive !== undefined) rest.isActive = isActive;
  } else if (role !== undefined || isActive !== undefined) {
    return res.status(403).json({ success: false, message: 'শুধুমাত্র সুপার এডমিন রোল বা অ্যাকাউন্ট স্ট্যাটাস পরিবর্তন করতে পারবেন' });
  }

  // নিজের রোল নিজে পরিবর্তন করা যাবে না (দুর্ঘটনাক্রমে নিজেকে লক-আউট এড়াতে)
  if (String(req.params.id) === String(req.user._id) && rest.role) {
    return res.status(400).json({ success: false, message: 'নিজের রোল নিজে পরিবর্তন করা যাবে না' });
  }

  const user = await User.findByIdAndUpdate(req.params.id, rest, { new: true, runValidators: true });
  if (!user) return res.status(404).json({ success: false, message: 'ইউজার পাওয়া যায়নি' });
  res.json({ success: true, data: user });
});

exports.remove = factory.deleteOne(User);

// পুরনো পাসওয়ার্ড ছাড়াই এডমিন যেকোনো ইউজারের পাসওয়ার্ড রিসেট করতে পারবে
exports.resetPassword = asyncHandler(async (req, res) => {
  const { newPassword } = req.body;
  if (!newPassword || newPassword.length < 6) {
    return res.status(400).json({ success: false, message: 'পাসওয়ার্ড কমপক্ষে ৬ ক্যারেক্টার হতে হবে' });
  }
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: 'ইউজার পাওয়া যায়নি' });
  user.password = await bcrypt.hash(newPassword, 10);
  user.mustChangePassword = true;
  await user.save();
  res.json({ success: true, message: 'পাসওয়ার্ড রিসেট করা হয়েছে' });
});
