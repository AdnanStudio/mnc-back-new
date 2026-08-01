const Session = require('../models/Session');
const factory = require('../utils/crudFactory');
const opts = { searchFields: ['title'] };
exports.getAll = factory.getAll(Session, opts);
exports.getOne = factory.getOne(Session);
exports.create = factory.createOne(Session);
exports.update = factory.updateOne(Session);
exports.remove = factory.deleteOne(Session);
