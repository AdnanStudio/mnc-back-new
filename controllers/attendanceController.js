const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const ExcelJS = require('exceljs');
const asyncHandler = require('../utils/asyncHandler');

// শিক্ষক শুধু নিজের দায়িত্বপ্রাপ্ত ক্লাসের জন্যই উপস্থিতি নিতে পারবেন
async function assertTeacherOwnsClass(req, classId) {
  if (req.user.role !== 'teacher') return true;
  const Teacher = require('../models/Teacher');
  const Subject = require('../models/Subject');
  const teacherProfile = await Teacher.findOne({ user: req.user._id });
  if (!teacherProfile) return false;
  const directMatch = teacherProfile.classes?.some((c) => String(c) === String(classId));
  if (directMatch) return true;
  const subjectMatch = await Subject.findOne({ class: classId, teacher: teacherProfile._id });
  return !!subjectMatch;
}

// একদিনের একটি ক্লাস/সেকশন/সাবজেক্ট এর উপস্থিতি সেভ (upsert - আগে থেকে থাকলে আপডেট হবে)
exports.markAttendance = asyncHandler(async (req, res) => {
  const { date, class: classId, section, subject, records } = req.body;
  if (!date || !classId || !section || !records) {
    return res.status(400).json({ success: false, message: 'তারিখ, ক্লাস, সেকশন এবং উপস্থিতি রেকর্ড আবশ্যক' });
  }
  const allowed = await assertTeacherOwnsClass(req, classId);
  if (!allowed) {
    return res.status(403).json({ success: false, message: 'এই ক্লাসের উপস্থিতি নেওয়ার অনুমতি আপনার নেই' });
  }
  const query = { date, class: classId, section, subject: subject || null };
  const doc = await Attendance.findOneAndUpdate(
    query,
    { ...query, records, markedBy: req.user._id },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  res.json({ success: true, data: doc });
});

// একটি নির্দিষ্ট তারিখ/ক্লাস/সেকশনের উপস্থিতি লোড করা (আগে থেকে নেওয়া থাকলে দেখানোর জন্য)
exports.getAttendanceByDate = asyncHandler(async (req, res) => {
  const { date, classId, sectionId, subjectId } = req.query;
  const filter = { date, class: classId, section: sectionId };
  if (subjectId) filter.subject = subjectId;
  const doc = await Attendance.findOne(filter).populate('records.student', 'name studentId roll photo');
  res.json({ success: true, data: doc || null });
});

// তারিখ-রেঞ্জ অনুযায়ী রিপোর্ট (উপস্থিতির হার সহ)
exports.getAttendanceReport = asyncHandler(async (req, res) => {
  const { classId, sectionId, from, to } = req.query;
  const filter = {};
  if (classId) filter.class = classId;
  if (sectionId) filter.section = sectionId;
  if (from && to) filter.date = { $gte: from, $lte: to };

  const records = await Attendance.find(filter)
    .populate('records.student', 'name studentId roll')
    .sort('date');

  // প্রতি শিক্ষার্থীর উপস্থিতি সারাংশ তৈরি
  const summary = {};
  records.forEach((day) => {
    day.records.forEach((r) => {
      if (!r.student) return;
      const key = String(r.student._id);
      if (!summary[key]) {
        summary[key] = { student: r.student, present: 0, absent: 0, late: 0, leave: 0, total: 0 };
      }
      summary[key][r.status] = (summary[key][r.status] || 0) + 1;
      summary[key].total += 1;
    });
  });

  res.json({ success: true, days: records.length, data: Object.values(summary) });
});

// Excel এক্সপোর্ট
exports.exportAttendanceExcel = asyncHandler(async (req, res) => {
  const { classId, sectionId, from, to } = req.query;
  const filter = {};
  if (classId) filter.class = classId;
  if (sectionId) filter.section = sectionId;
  if (from && to) filter.date = { $gte: from, $lte: to };

  const records = await Attendance.find(filter).populate('records.student', 'name studentId roll').sort('date');

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Attendance');
  sheet.columns = [
    { header: 'তারিখ', key: 'date', width: 14 },
    { header: 'রোল', key: 'roll', width: 10 },
    { header: 'শিক্ষার্থীর নাম', key: 'name', width: 26 },
    { header: 'স্টুডেন্ট আইডি', key: 'studentId', width: 16 },
    { header: 'স্ট্যাটাস', key: 'status', width: 14 },
  ];
  records.forEach((day) => {
    day.records.forEach((r) => {
      if (!r.student) return;
      sheet.addRow({ date: day.date, roll: r.student.roll, name: r.student.name, studentId: r.student.studentId, status: r.status });
    });
  });
  sheet.getRow(1).font = { bold: true };

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename=attendance-report.xlsx');
  await workbook.xlsx.write(res);
  res.end();
});

exports.deleteAttendance = asyncHandler(async (req, res) => {
  const doc = await Attendance.findByIdAndDelete(req.params.id);
  if (!doc) return res.status(404).json({ success: false, message: 'পাওয়া যায়নি' });
  res.json({ success: true, data: {} });
});

// একটা নির্দিষ্ট তারিখের আগের সব উপস্থিতি রেকর্ড একসাথে মুছে ফেলা ("old data cleanup support" - স্পেসিফিকেশনে উল্লেখিত)
exports.bulkCleanupOldAttendance = asyncHandler(async (req, res) => {
  const { beforeDate } = req.body;
  if (!beforeDate) {
    return res.status(400).json({ success: false, message: 'তারিখ আবশ্যক' });
  }
  const result = await Attendance.deleteMany({ date: { $lt: beforeDate } });
  res.json({ success: true, message: `${result.deletedCount} টি পুরনো রেকর্ড মুছে ফেলা হয়েছে`, deletedCount: result.deletedCount });
});
