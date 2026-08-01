const Notice = require('../models/Notice');
const factory = require('../utils/crudFactory');
const opts = { searchFields: ['title', 'category'] };
exports.getAll = factory.getAll(Notice, opts);
exports.getOne = factory.getOne(Notice);
exports.create = factory.createOne(Notice);
exports.update = factory.updateOne(Notice);
exports.remove = factory.deleteOne(Notice);
