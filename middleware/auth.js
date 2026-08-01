const jwt = require('jsonwebtoken');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

// লগইন করা আছে কিনা যাচাই করে, req.user সেট করে
exports.protect = asyncHandler(async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'লগইন প্রয়োজন (Please login)' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user || !req.user.isActive) {
      return res.status(401).json({ success: false, message: 'অ্যাকাউন্ট সক্রিয় নেই' });
    }
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'সেশন মেয়াদ শেষ, আবার লগইন করুন' });
  }
});

// নির্দিষ্ট রোল ছাড়া বাকিদের আটকায়। ব্যবহার: authorize('superadmin','admin')
exports.authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ success: false, message: 'এই কাজের অনুমতি আপনার নেই' });
  }
  next();
};
