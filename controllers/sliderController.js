const Slider = require('../models/Slider');
const factory = require('../utils/crudFactory');
exports.getAll = factory.getAll(Slider, { searchFields: ['title'] });
exports.getOne = factory.getOne(Slider);
exports.create = factory.createOne(Slider);
exports.update = factory.updateOne(Slider);
exports.remove = factory.deleteOne(Slider);
