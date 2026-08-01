const PDFDocument = require('pdfkit');
const Student = require('../models/Student');
const Subject = require('../models/Subject');
const WebsiteSettings = require('../models/WebsiteSettings');
const asyncHandler = require('../utils/asyncHandler');
const { COLORS, drawDocumentHeader, drawFooterNote, drawSignatureLine, drawSealCorner } = require('../utils/pdfHelpers');

const PAGE_W = 595.28; // A4 width in points

// একজন শিক্ষার্থীর জন্য A4 সাইজের এডমিট কার্ড
exports.generateAdmitCard = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { examName, examCenter, regNo, examDate, examTime, examDay } = req.query;
  const student = await Student.findById(id).populate('class section session');
  if (!student) return res.status(404).json({ success: false, message: 'শিক্ষার্থী পাওয়া যায়নি' });
  const settings = await WebsiteSettings.findOne();
  const subjects = await Subject.find({ class: student.class?._id }).select('name code');

  const doc = new PDFDocument({ size: 'A4', margin: 0 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=admit-card-${student.studentId}.pdf`);
  doc.pipe(res);

  let y = drawDocumentHeader(doc, settings, { title: 'পরীক্ষার প্রবেশপত্র (ADMIT CARD)', width: PAGE_W });
  y += 20;

  doc.roundedRect(40, y, PAGE_W - 80, 2, 0).fill(COLORS.accent);
  y += 20;

  // ফটো বক্স ডান পাশে
  doc.roundedRect(PAGE_W - 140, y, 90, 110, 4).lineWidth(1).stroke(COLORS.border);
  doc.fontSize(8).fillColor('#9A9488').text('ছাত্র/ছাত্রীর ছবি', PAGE_W - 140, y + 50, { width: 90, align: 'center' });

  doc.fillColor(COLORS.ink).fontSize(11);
  const rows = [
    ['পরীক্ষার নাম', examName || '-'],
    ['শিক্ষার্থীর নাম', student.name],
    ['স্টুডেন্ট আইডি', student.studentId],
    ['রেজিস্ট্রেশন নং', regNo || '-'],
    ['শ্রেণি / শাখা', `${student.class?.name || ''} / ${student.section?.name || ''}`],
    ['রোল নম্বর', String(student.roll || '-')],
    ['সেশন', student.session?.title || '-'],
    ['পরীক্ষার কেন্দ্র', examCenter || settings?.address || '-'],
    ['পরীক্ষার তারিখ/দিন', `${examDate || '-'} ${examDay ? `(${examDay})` : ''}`],
    ['পরীক্ষার সময়', examTime || '-'],
  ];
  let ry = y;
  rows.forEach(([label, value]) => {
    doc.fontSize(9).fillColor('#5B6B62').text(label, 40, ry, { width: 140 });
    doc.fontSize(10).fillColor(COLORS.ink).text(`: ${value}`, 185, ry, { width: PAGE_W - 340 });
    ry += 20;
  });
  y = ry + 12;

  // বিষয় তালিকা (কোড + নাম) - স্পেসিফিকেশনে উল্লেখিত
  if (subjects.length) {
    doc.fontSize(9).fillColor(COLORS.primary).text('পরীক্ষার বিষয়সমূহ (Subject Code - Name)', 40, y);
    y += 16;
    const half = Math.ceil(subjects.length / 2);
    const col1 = subjects.slice(0, half);
    const col2 = subjects.slice(half);
    const startY = y;
    col1.forEach((s, i) => {
      doc.fontSize(8.5).fillColor(COLORS.ink).text(`${s.code || '-'}  —  ${s.name}`, 40, y + i * 15, { width: 250 });
    });
    col2.forEach((s, i) => {
      doc.fontSize(8.5).fillColor(COLORS.ink).text(`${s.code || '-'}  —  ${s.name}`, 300, startY + i * 15, { width: 250 });
    });
    y = startY + Math.max(col1.length, col2.length) * 15 + 12;
  }

  doc.fontSize(9).fillColor(COLORS.ink).text(
    'নির্দেশনা: পরীক্ষার হলে প্রবেশের সময় অবশ্যই এই প্রবেশপত্র সাথে আনতে হবে। কোনো ইলেকট্রনিক ডিভাইস, মোবাইল ফোন অথবা অসদুপায় অবলম্বনের চেষ্টা সম্পূর্ণ নিষিদ্ধ।',
    40,
    y,
    { width: PAGE_W - 80 }
  );
  y += 60;

  drawSignatureLine(doc, 40, y, 160, 'পরীক্ষার্থীর স্বাক্ষর');
  drawSignatureLine(doc, PAGE_W / 2 - 80, y, 160, 'নিয়ন্ত্রকের স্বাক্ষর');
  drawSignatureLine(doc, PAGE_W - 200, y, 160, 'অধ্যক্ষের স্বাক্ষর');

  drawSealCorner(doc, PAGE_W - 60, 60, 24);
  drawFooterNote(doc, 780, PAGE_W, `এই প্রবেশপত্রটি স্বয়ংক্রিয়ভাবে তৈরি — ${settings?.collegeName?.bn || ''}`);

  doc.end();
});
