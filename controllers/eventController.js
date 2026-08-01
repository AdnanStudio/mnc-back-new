const Event = require('../models/Event');
const factory = require('../utils/crudFactory');
exports.getAll = factory.getAll(Event, { searchFields: ['title', 'location'] });
exports.getOne = factory.getOne(Event);
exports.create = factory.createOne(Event);
exports.update = factory.updateOne(Event);
exports.remove = factory.deleteOne(Event);
