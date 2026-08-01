const Section = require('../models/Section');
const factory = require('../utils/crudFactory');
const opts = { searchFields: ['name'], populate: ['class'] };
exports.getAll = factory.getAll(Section, opts);
exports.getOne = factory.getOne(Section, { populate: ['class'] });
exports.create = factory.createOne(Section);
exports.update = factory.updateOne(Section);
exports.remove = factory.deleteOne(Section);
