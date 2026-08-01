const Page = require('../models/Page');
const asyncHandler = require('../utils/asyncHandler');

// পাবলিক - slug দিয়ে একটি পেজের কন্টেন্ট ব্লক লোড হবে (History, Mission & Vision ইত্যাদি)
exports.getBySlug = asyncHandler(async (req, res) => {
  const page = await Page.findOne({ slug: req.params.slug });
  if (!page) return res.json({ success: true, data: { slug: req.params.slug, title: '', blocks: [] } });
  res.json({ success: true, data: page });
});

exports.getAll = asyncHandler(async (req, res) => {
  const pages = await Page.find().sort('slug');
  res.json({ success: true, data: pages });
});

// এডমিন - কোনো coding ছাড়াই ব্লক দিয়ে পেজ কন্টেন্ট সেভ/আপডেট করবে (upsert)
exports.upsertPage = asyncHandler(async (req, res) => {
  const { slug, title, blocks } = req.body;
  const page = await Page.findOneAndUpdate(
    { slug },
    { slug, title, blocks },
    { upsert: true, new: true, setDefaultsOnInsert: true, runValidators: true }
  );
  res.json({ success: true, data: page });
});

exports.remove = asyncHandler(async (req, res) => {
  await Page.findByIdAndDelete(req.params.id);
  res.json({ success: true, data: {} });
});
