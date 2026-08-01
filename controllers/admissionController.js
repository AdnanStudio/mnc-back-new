const AdmissionApplication = require('../models/AdmissionApplication');
const factory = require('../utils/crudFactory');
exports.getAll = factory.getAll(AdmissionApplication, { searchFields: ['studentName', 'phone', 'email'], populate: ['appliedClass'] });
exports.getOne = factory.getOne(AdmissionApplication, { populate: ['appliedClass'] });
// Public: ওয়েবসাইট থেকে ভর্তি আবেদন জমা দেওয়া যাবে, লগইন লাগবে না
exports.create = factory.createOne(AdmissionApplication);
exports.update = factory.updateOne(AdmissionApplication); // status change (pending/approved/rejected)
exports.remove = factory.deleteOne(AdmissionApplication);
