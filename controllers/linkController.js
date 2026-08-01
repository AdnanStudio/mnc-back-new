const LinkItem = require('../models/LinkItem');
const factory = require('../utils/crudFactory');
// ?type=quick|footer|important দিয়ে ফিল্টার হয় (frontend query param হিসেবে পাঠাবে, apiFeatures.filter() নিজে থেকেই ধরবে)
exports.getAll = factory.getAll(LinkItem, { searchFields: ['label'] });
exports.getOne = factory.getOne(LinkItem);
exports.create = factory.createOne(LinkItem);
exports.update = factory.updateOne(LinkItem);
exports.remove = factory.deleteOne(LinkItem);
