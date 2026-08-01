const StaffProfile = require('../models/StaffProfile');
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const factory = require('../utils/crudFactory');
const generateUniqueId = require('../utils/idGenerator');
const asyncHandler = require('../utils/asyncHandler');

// category (staff/librarian/accountant) req.query.category বা req.body.category দিয়ে আসবে
exports.getAll = factory.getAll(StaffProfile, { searchFields: ['name', 'phone', 'designation'] });
exports.getOne = factory.getOne(StaffProfile);

exports.create = asyncHandler(async (req, res) => {
  const { name, phone, password, category, designation, department, photo, joiningDate } = req.body;
  const hashed = await bcrypt.hash(password || phone, 10);
  const user = await User.create({ name, phone, password: hashed, role: category || 'staff', photo });
  const staffId = await generateUniqueId(StaffProfile, category === 'librarian' ? 'librarian' : category === 'accountant' ? 'accountant' : 'staff', 'staffId');
  const profile = await StaffProfile.create({ user: user._id, staffId, name, phone, category, designation, department, photo, joiningDate });
  res.status(201).json({ success: true, data: profile });
});

exports.update = factory.updateOne(StaffProfile);
exports.remove = asyncHandler(async (req, res) => {
  const staff = await StaffProfile.findById(req.params.id);
  if (!staff) return res.status(404).json({ success: false, message: 'পাওয়া যায়নি' });
  await User.findByIdAndDelete(staff.user);
  await staff.deleteOne();
  res.json({ success: true, data: {} });
});
