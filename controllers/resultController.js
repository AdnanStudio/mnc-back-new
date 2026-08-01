const Result = require('../models/Result');
const WebsiteSettings = require('../models/WebsiteSettings');
const factory = require('../utils/crudFactory');
const asyncHandler = require('../utils/asyncHandler');
const { getGrade, computeGPA } = require('../utils/grade');
const PDFDocument = require('pdfkit');
const { COLORS, drawDocumentHeader, drawFooterNote, drawSignatureLine, drawSealCorner } = require('../utils/pdfHelpers');

const populate = ['student', 'class', 'section', 'session', 'subjects.subject'];

exports.getAll = factory.getAll(Result, { populate });
exports.getOne = factory.getOne(Result, { populate });
exports.remove = factory.deleteOne(Result);

// একজন শিক্ষক নিজের সাবজেক্টের জন্য মার্ক এন্ট্রি করেন - একাধিক শিক্ষকের এন্ট্রি একই Result ডকুমেন্টে merge হয়
exports.enterSubjectMarks = asyncHandler(async (req, res) => {
  const { student, class: classId, section, session, examName, subject, cq, mcq, practical, fullMark } = req.body;

  // শিক্ষক শুধু নিজের দায়িত্বপ্রাপ্ত বিষয়েই মার্ক দিতে পারবেন (admin/superadmin এ বাধা নেই)
  if (req.user.role === 'teacher') {
    const Teacher = require('../models/Teacher');
    const teacherProfile = await Teacher.findOne({ user: req.user._id });
    const allowed = teacherProfile?.subjects?.some((s) => String(s) === String(subject));
    if (!allowed) {
      return res.status(403).json({ success: false, message: 'এই বিষয়ে মার্ক দেওয়ার অনুমতি আপনার নেই' });
    }
  }

  const total = Number(cq || 0) + Number(mcq || 0) + Number(practical || 0);
  const percent = fullMark ? (total / fullMark) * 100 : total;
  const g = getGrade(percent);

  let result = await Result.findOne({ student, examName, session });
  if (!result) {
    result = await Result.create({ student, class: classId, section, session, examName, subjects: [], status: 'draft' });
  }

  const idx = result.subjects.findIndex((s) => String(s.subject) === String(subject));
  const entry = { subject, cq, mcq, practical, total, grade: g.letter, gradePoint: g.point, enteredBy: req.user._id };
  if (idx >= 0) result.subjects[idx] = entry;
  else result.subjects.push(entry);

  result.gpa = computeGPA(result.subjects);
  result.status = 'pending';
  await result.save();
  res.json({ success: true, data: result });
});

// এডমিন ফলাফল অনুমোদন করে প্রকাশ করবে - এর আগে অভিভাবক/শিক্ষার্থী দেখতে পাবে না
exports.publishResult = asyncHandler(async (req, res) => {
  const result = await Result.findByIdAndUpdate(
    req.params.id,
    { status: 'published', approvedBy: req.user._id },
    { new: true }
  );
  if (!result) return res.status(404).json({ success: false, message: 'পাওয়া যায়নি' });
  res.json({ success: true, data: result, message: 'ফলাফল প্রকাশিত হয়েছে' });
});

// ক্লাস-ভিত্তিক লিডারবোর্ড (GPA অনুযায়ী সাজানো)
exports.getLeaderboard = asyncHandler(async (req, res) => {
  const { classId, examName, session } = req.query;
  const filter = { status: 'published' };
  if (classId) filter.class = classId;
  if (examName) filter.examName = examName;
  if (session) filter.session = session;
  const results = await Result.find(filter).populate('student', 'name studentId roll photo').sort('-gpa');
  res.json({ success: true, data: results });
});

// লগইন করা শিক্ষার্থী/অভিভাবক নিজের প্রকাশিত ফলাফল দেখবে
// সব ফলাফল Excel এ এক্সপোর্ট (স্পেসিফিকেশনে উল্লেখিত)
exports.exportResultsExcel = asyncHandler(async (req, res) => {
  const { classId, examName, session } = req.query;
  const filter = {};
  if (classId) filter.class = classId;
  if (examName) filter.examName = examName;
  if (session) filter.session = session;

  const ExcelJS = require('exceljs');
  const results = await Result.find(filter).populate('student class section').sort('-gpa');
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Results');
  sheet.columns = [
    { header: 'রোল', key: 'roll', width: 10 },
    { header: 'শিক্ষার্থীর নাম', key: 'name', width: 26 },
    { header: 'স্টুডেন্ট আইডি', key: 'studentId', width: 16 },
    { header: 'ক্লাস', key: 'className', width: 14 },
    { header: 'পরীক্ষা', key: 'examName', width: 20 },
    { header: 'GPA', key: 'gpa', width: 10 },
    { header: 'স্ট্যাটাস', key: 'status', width: 14 },
  ];
  results.forEach((r) =>
    sheet.addRow({
      roll: r.student?.roll,
      name: r.student?.name,
      studentId: r.student?.studentId,
      className: r.class?.name,
      examName: r.examName,
      gpa: r.gpa,
      status: r.status,
    })
  );
  sheet.getRow(1).font = { bold: true };
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename=results.xlsx');
  await workbook.xlsx.write(res);
  res.end();
});

exports.getMyResults = asyncHandler(async (req, res) => {
  const Student = require('../models/Student');
  const Parent = require('../models/Parent');

  let studentIds = [];
  if (req.user.role === 'parent') {
    const parent = await Parent.findOne({ user: req.user._id });
    studentIds = parent?.students || [];
  } else {
    const student = await Student.findOne({ user: req.user._id });
    if (student) studentIds = [student._id];
  }
  if (!studentIds.length) return res.json({ success: true, data: [] });

  const results = await Result.find({ student: { $in: studentIds }, status: 'published' }).populate(populate).sort('-createdAt');
  res.json({ success: true, data: results });
});

// সার্টিফিকেট স্টাইলের ফলাফল মার্কশিট (PDF) - শুধু প্রকাশিত ফলাফলের জন্য
exports.downloadResultCard = asyncHandler(async (req, res) => {
  const result = await Result.findById(req.params.id).populate(populate);
  if (!result) return res.status(404).json({ success: false, message: 'পাওয়া যায়নি' });
  if (result.status !== 'published') {
    return res.status(403).json({ success: false, message: 'ফলাফল এখনো প্রকাশিত হয়নি' });
  }
  const settings = await WebsiteSettings.findOne();
  const PAGE_W = 595.28;

  const doc = new PDFDocument({ size: 'A4', margin: 0 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=result-${result.student?.studentId}.pdf`);
  doc.pipe(res);

  let y = drawDocumentHeader(doc, settings, { title: `একাডেমিক ফলাফল - ${result.examName}`, width: PAGE_W });
  y += 20;

  doc.fontSize(9).fillColor(COLORS.ink);
  doc.text(`শিক্ষার্থীর নাম: ${result.student?.name || ''}`, 40, y);
  doc.text(`স্টুডেন্ট আইডি: ${result.student?.studentId || ''}`, PAGE_W - 220, y, { width: 180, align: 'right' });
  y += 16;
  doc.text(`শ্রেণি/শাখা: ${result.class?.name || ''} / ${result.section?.name || ''}`, 40, y);
  doc.text(`রোল: ${result.student?.roll || '-'}`, PAGE_W - 220, y, { width: 180, align: 'right' });
  y += 30;

  doc.rect(40, y, PAGE_W - 80, 22).fill(COLORS.primary);
  doc.fillColor('#FFFFFF').fontSize(9);
  doc.text('বিষয়', 48, y + 6, { width: 180 });
  doc.text('CQ', 230, y + 6, { width: 50, align: 'center' });
  doc.text('MCQ', 285, y + 6, { width: 50, align: 'center' });
  doc.text('ব্যবহারিক', 340, y + 6, { width: 60, align: 'center' });
  doc.text('মোট', 405, y + 6, { width: 50, align: 'center' });
  doc.text('গ্রেড', 460, y + 6, { width: 80, align: 'center' });
  y += 22;

  doc.fillColor(COLORS.ink);
  result.subjects.forEach((s) => {
    doc.fontSize(9);
    doc.text(s.subject?.name || '-', 48, y + 5, { width: 180 });
    doc.text(String(s.cq ?? '-'), 230, y + 5, { width: 50, align: 'center' });
    doc.text(String(s.mcq ?? '-'), 285, y + 5, { width: 50, align: 'center' });
    doc.text(String(s.practical ?? '-'), 340, y + 5, { width: 60, align: 'center' });
    doc.text(String(s.total ?? '-'), 405, y + 5, { width: 50, align: 'center' });
    doc.text(s.grade || '-', 460, y + 5, { width: 80, align: 'center' });
    y += 18;
    doc.moveTo(40, y).lineTo(PAGE_W - 40, y).lineWidth(0.4).stroke(COLORS.border);
    y += 4;
  });

  y += 16;
  doc.fontSize(13).fillColor(COLORS.primaryDark).text(`সর্বমোট GPA: ${result.gpa?.toFixed(2)}`, 40, y);
  y += 60;

  drawSignatureLine(doc, 40, y, 160, 'শ্রেণি শিক্ষকের স্বাক্ষর');
  drawSignatureLine(doc, PAGE_W - 200, y, 160, 'অধ্যক্ষের স্বাক্ষর');

  drawSealCorner(doc, PAGE_W - 60, 60, 24);
  drawFooterNote(doc, 780, PAGE_W, `এই ফলাফল পত্র স্বয়ংক্রিয়ভাবে তৈরি — ${settings?.collegeName?.bn || ''}`);

  doc.end();
});
