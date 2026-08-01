const Archive = require('../models/Archive');
const factory = require('../utils/crudFactory');

exports.getAll = factory.getAll(Archive, { searchFields: ['title', 'category'] });
exports.getOne = factory.getOne(Archive);
exports.create = factory.createOne(Archive);
exports.update = factory.updateOne(Archive);
exports.remove = factory.deleteOne(Archive);
