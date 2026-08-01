const Routine = require('../models/Routine');
const factory = require('../utils/crudFactory');
const asyncHandler = require('../utils/asyncHandler');

const populate = ['class', 'section', 'periods.subject', 'periods.teacher'];

exports.getAll = factory.getAll(Routine, { populate });
exports.getOne = factory.getOne(Routine, { populate });
exports.remove = factory.deleteOne(Routine);

// একটি ক্লাস/সেকশন/দিনের রুটিন তৈরি বা আপডেট (upsert)
exports.saveRoutine = asyncHandler(async (req, res) => {
  const { class: classId, section, day, periods } = req.body;
  const doc = await Routine.findOneAndUpdate(
    { class: classId, section, day },
    { class: classId, section, day, periods },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  res.json({ success: true, data: doc });
});

// লগইন করা শিক্ষকের নিজস্ব সাপ্তাহিক শিডিউল
exports.getMyRoutine = asyncHandler(async (req, res) => {
  const Teacher = require('../models/Teacher');
  const teacher = await Teacher.findOne({ user: req.user._id });
  if (!teacher) return res.json({ success: true, data: [] });
  const routines = await Routine.find({ 'periods.teacher': teacher._id }).populate(populate);
  res.json({ success: true, data: routines });
});
