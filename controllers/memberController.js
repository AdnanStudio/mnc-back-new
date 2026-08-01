const Member = require('../models/Member');
const factory = require('../utils/crudFactory');
// ?type=governing-body|teacher-training|club দিয়ে ফিল্টার হয়
exports.getAll = factory.getAll(Member, { searchFields: ['name', 'designation'] });
exports.getOne = factory.getOne(Member);
exports.create = factory.createOne(Member);
exports.update = factory.updateOne(Member);
exports.remove = factory.deleteOne(Member);
