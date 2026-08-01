const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

const signToken = (user) => jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
  expiresIn: process.env.JWT_EXPIRE || '7d',
});

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000,
});

// ফোন নাম্বার + পাসওয়ার্ড দিয়ে লগইন, রোল অনুযায়ী রিডাইরেক্ট ফ্রন্টএন্ড এ হবে
exports.login = asyncHandler(async (req, res) => {
  const { phone, password } = req.body;
  if (!phone || !password) {
    return res.status(400).json({ success: false, message: 'ফোন নাম্বার এবং পাসওয়ার্ড দিন' });
  }
  const user = await User.findOne({ phone }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ success: false, message: 'ফোন নাম্বার অথবা পাসওয়ার্ড ভুল হয়েছে' });
  }
  if (!user.isActive) {
    return res.status(403).json({ success: false, message: 'আপনার অ্যাকাউন্ট নিষ্ক্রিয় করা হয়েছে' });
  }
  const token = signToken(user);
  res.cookie('token', token, cookieOptions());
  res.json({
    success: true,
    token,
    user: {
      id: user._id,
      name: user.name,
      role: user.role,
      photo: user.photo,
      mustChangePassword: user.mustChangePassword,
    },
  });
});

exports.me = asyncHandler(async (req, res) => {
  res.json({ success: true, data: req.user });
});

exports.logout = (req, res) => {
  res.clearCookie('token', cookieOptions());
  res.json({ success: true, message: 'লগআউট সম্পন্ন হয়েছে' });
};

// ইউজার নিজে নিজের পাসওয়ার্ড বদলাবে (নতুন পাসওয়ার্ড সেট, mustChangePassword থাকলে)
exports.changeMyPassword = asyncHandler(async (req, res) => {
  const { newPassword } = req.body;
  if (!newPassword || newPassword.length < 6) {
    return res.status(400).json({ success: false, message: 'পাসওয়ার্ড কমপক্ষে ৬ ক্যারেক্টার হতে হবে' });
  }
  const user = await User.findById(req.user._id);
  user.password = await bcrypt.hash(newPassword, 10);
  user.mustChangePassword = false;
  await user.save();
  res.json({ success: true, message: 'পাসওয়ার্ড পরিবর্তন হয়েছে' });
});
