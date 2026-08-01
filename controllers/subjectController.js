const Subject = require('../models/Subject');
const factory = require('../utils/crudFactory');
const opts = { searchFields: ['name', 'code'], populate: ['class', 'teacher'] };
exports.getAll = factory.getAll(Subject, opts);
exports.getOne = factory.getOne(Subject, { populate: ['class', 'teacher'] });
exports.create = factory.createOne(Subject);
exports.update = factory.updateOne(Subject);
exports.remove = factory.deleteOne(Subject);
