const Student = require('../models/Student');
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const factory = require('../utils/crudFactory');
const generateUniqueId = require('../utils/idGenerator');
const asyncHandler = require('../utils/asyncHandler');

const populate = ['class', 'section', 'session', 'parent'];

exports.getAll = factory.getAll(Student, {
  searchFields: ['name', 'studentId', 'phone', 'fatherName'],
  populate,
});
exports.getOne = factory.getOne(Student, { populate });

// শিক্ষার্থী তৈরির সাথে সাথে লগইনের জন্য User account ও তৈরি হবে (ডিফল্ট পাসওয়ার্ড = ফোন নাম্বার)
exports.create = asyncHandler(async (req, res) => {
  const { name, phone, password, ...rest } = req.body;
  const hashed = await bcrypt.hash(password || phone || '123456', 10);
  const user = await User.create({ name, phone, password: hashed, role: 'student', mustChangePassword: true });
  const studentId = await generateUniqueId(Student, 'student', 'studentId');
  const student = await Student.create({ ...rest, name, phone, user: user._id, studentId });
  res.status(201).json({ success: true, data: student });
});

exports.update = factory.updateOne(Student);

exports.remove = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id);
  if (!student) return res.status(404).json({ success: false, message: 'শিক্ষার্থী পাওয়া যায়নি' });
  if (student.user) await User.findByIdAndDelete(student.user);
  await student.deleteOne();
  res.json({ success: true, data: {} });
});

// ক্লাস প্রমোশন - একাধিক শিক্ষার্থীকে একসাথে পরবর্তী ক্লাসে তোলা
exports.promoteStudents = asyncHandler(async (req, res) => {
  const { studentIds, toClass, toSection } = req.body;
  if (!studentIds || !studentIds.length) {
    return res.status(400).json({ success: false, message: 'কোনো শিক্ষার্থী নির্বাচন করা হয়নি' });
  }
  await Student.updateMany(
    { _id: { $in: studentIds } },
    { class: toClass, section: toSection, status: 'active' }
  );
  res.json({ success: true, message: `${studentIds.length} জন শিক্ষার্থী প্রমোট হয়েছে` });
});

// ক্লাস/সেকশন অনুযায়ী শিক্ষার্থী তালিকা (attendance, id-card batch ইত্যাদির জন্য ব্যবহৃত হয়)
exports.getByClassSection = asyncHandler(async (req, res) => {
  const { classId, sectionId } = req.query;
  const filter = { status: 'active' };
  if (classId) filter.class = classId;
  if (sectionId) filter.section = sectionId;
  const students = await Student.find(filter).populate(populate).sort('roll');
  res.json({ success: true, data: students });
});

// লগইন করা শিক্ষার্থী নিজের প্রোফাইল (নিজের ক্লাস/সেকশন জানতে - রুটিন/রেজাল্ট পেজে ব্যবহৃত হয়)
exports.getMyProfile = asyncHandler(async (req, res) => {
  const student = await Student.findOne({ user: req.user._id }).populate(populate);
  if (!student) return res.status(404).json({ success: false, message: 'শিক্ষার্থী প্রোফাইল পাওয়া যায়নি' });
  res.json({ success: true, data: student });
});
