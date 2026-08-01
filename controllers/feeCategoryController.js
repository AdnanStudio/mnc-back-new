const FeeCategory = require('../models/FeeCategory');
const factory = require('../utils/crudFactory');
const opts = { searchFields: ['name'], populate: ['class'] };
exports.getAll = factory.getAll(FeeCategory, opts);
exports.getOne = factory.getOne(FeeCategory);
exports.create = factory.createOne(FeeCategory);
exports.update = factory.updateOne(FeeCategory);
exports.remove = factory.deleteOne(FeeCategory);
