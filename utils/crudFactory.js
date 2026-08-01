// জেনেরিক CRUD ফ্যাক্টরি - বেশিরভাগ মডিউল (Class, Section, Notice, Gallery ইত্যাদি) এই ফাংশনগুলো reuse করে
const asyncHandler = require('./asyncHandler');
const ApiFeatures = require('./apiFeatures');

exports.getAll = (Model, opts = {}) =>
  asyncHandler(async (req, res) => {
    const baseFilter = opts.baseFilter ? await opts.baseFilter(req) : {};
    let query = Model.find(baseFilter);
    const features = new ApiFeatures(query, req.query).search(opts.searchFields).filter().sort().paginate();
    features.filterQuery = { ...baseFilter, ...features.filterQuery };
    let finalQuery = features.query;
    if (opts.populate) finalQuery = finalQuery.populate(opts.populate);
    const [data, total] = await Promise.all([finalQuery, Model.countDocuments(features.filterQuery)]);
    res.json({ success: true, count: data.length, total, page: features.page, data });
  });

exports.getOne = (Model, opts = {}) =>
  asyncHandler(async (req, res) => {
    let query = Model.findById(req.params.id);
    if (opts.populate) query = query.populate(opts.populate);
    const doc = await query;
    if (!doc) return res.status(404).json({ success: false, message: 'তথ্য পাওয়া যায়নি' });
    res.json({ success: true, data: doc });
  });

exports.createOne = (Model, opts = {}) =>
  asyncHandler(async (req, res) => {
    const payload = opts.beforeCreate ? await opts.beforeCreate(req) : req.body;
    const doc = await Model.create(payload);
    res.status(201).json({ success: true, data: doc });
  });

exports.updateOne = (Model, opts = {}) =>
  asyncHandler(async (req, res) => {
    const payload = opts.beforeUpdate ? await opts.beforeUpdate(req) : req.body;
    const doc = await Model.findByIdAndUpdate(req.params.id, payload, { new: true, runValidators: true });
    if (!doc) return res.status(404).json({ success: false, message: 'তথ্য পাওয়া যায়নি' });
    res.json({ success: true, data: doc });
  });

exports.deleteOne = (Model, opts = {}) =>
  asyncHandler(async (req, res) => {
    const doc = await Model.findById(req.params.id);
    if (!doc) return res.status(404).json({ success: false, message: 'তথ্য পাওয়া যায়নি' });
    if (opts.beforeDelete) await opts.beforeDelete(doc, req);
    await doc.deleteOne();
    res.json({ success: true, data: {} });
  });
