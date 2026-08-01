const Class = require('../models/Class');
const factory = require('../utils/crudFactory');
const opts = { searchFields: ['name', 'nameBn'] };
exports.getAll = factory.getAll(Class, opts);
exports.getOne = factory.getOne(Class);
exports.create = factory.createOne(Class);
exports.update = factory.updateOne(Class);
exports.remove = factory.deleteOne(Class);
