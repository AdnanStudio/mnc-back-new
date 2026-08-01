const Gallery = require('../models/Gallery');
const factory = require('../utils/crudFactory');
exports.getAll = factory.getAll(Gallery, { searchFields: ['caption', 'category'] });
exports.getOne = factory.getOne(Gallery);
exports.create = factory.createOne(Gallery);
exports.update = factory.updateOne(Gallery);
exports.remove = factory.deleteOne(Gallery);
