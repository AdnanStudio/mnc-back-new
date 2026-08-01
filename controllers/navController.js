const NavItem = require('../models/NavItem');
const factory = require('../utils/crudFactory');
const asyncHandler = require('../utils/asyncHandler');

exports.getAll = factory.getAll(NavItem, { searchFields: ['label'] });
exports.create = factory.createOne(NavItem);
exports.update = factory.updateOne(NavItem);
exports.remove = factory.deleteOne(NavItem);

// পাবলিক সাইটের জন্য - top-level + children সহ ট্রি আকারে দেয়
exports.getPublicTree = asyncHandler(async (req, res) => {
  const all = await NavItem.find({ isActive: true }).sort('order');
  const tops = all.filter((n) => !n.parent);
  const tree = tops.map((t) => ({
    ...t.toObject(),
    children: all.filter((c) => c.parent && String(c.parent) === String(t._id)),
  }));
  res.json({ success: true, data: tree });
});
