const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const WebsiteSettings = require('../models/WebsiteSettings');
const asyncHandler = require('../utils/asyncHandler');
const { COLORS, drawSealCorner } = require('../utils/pdfHelpers');

const CARD_W = 153; // ~54mm portrait ID card (CR80) in PDF points
const CARD_H = 243; // ~86mm

async function getQrImage(text) {
  return QRCode.toBuffer(text, { margin: 1, width: 180, color: { dark: '#17231D', light: '#FFFFFF' } });
}

function cardShell(doc, x, y) {
  doc.roundedRect(x, y, CARD_W, CARD_H, 10).lineWidth(1).stroke(COLORS.border);
  doc.roundedRect(x, y, CARD_W, 34, 10).fill(COLORS.primary);
  doc.rect(x, y + 24, CARD_W, 10).fill(COLORS.primary); // corner radius patch for bottom of header
}

function drawStudentFront(doc, x, y, student, settings) {
  cardShell(doc, x, y);
  const collegeName = settings?.collegeName?.bn || settings?.collegeName?.en || 'শিক্ষা প্রতিষ্ঠান';
  doc.fillColor('#FFFFFF').fontSize(9).text(collegeName, x + 6, y + 6, { width: CARD_W - 12, align: 'center' });
  doc.fillColor(COLORS.accent).fontSize(7).text('STUDENT ID CARD', x, y + 20, { width: CARD_W, align: 'center' });

  // ফটো বক্স
  const photoX = x + CARD_W / 2 - 30;
  const photoY = y + 40;
  doc.roundedRect(photoX, photoY, 60, 70, 4).lineWidth(1).stroke(COLORS.border);
  doc.fontSize(6).fillColor('#9A9488').text('PHOTO', photoX, photoY + 30, { width: 60, align: 'center' });

  doc.fillColor(COLORS.ink).fontSize(11).text(student.name, x + 6, y + 116, { width: CARD_W - 12, align: 'center' });
  doc.fontSize(7).fillColor('#5B6B62');
  const classLabel = `${student.class?.name || ''} - ${student.section?.name || ''}`;
  doc.text(classLabel, x + 6, y + 132, { width: CARD_W - 12, align: 'center' });
  doc.text(`Roll: ${student.roll || '-'}  |  Session: ${settings?.currentSession || student.session?.title || ''}`, x + 6, y + 144, {
    width: CARD_W - 12,
    align: 'center',
  });
  doc.fontSize(8).fillColor(COLORS.primary).text(student.studentId, x + 6, y + 160, { width: CARD_W - 12, align: 'center' });
  drawSealCorner(doc, x + CARD_W - 16, y + CARD_H - 16, 12);
}

async function drawStudentBack(doc, x, y, student, settings) {
  cardShell(doc, x, y);
  doc.fillColor('#FFFFFF').fontSize(9).text('যোগাযোগ ও যাচাই তথ্য', x, y + 10, { width: CARD_W, align: 'center' });

  const qr = await getQrImage(`${process.env.CLIENT_URL || ''}/verify/${student.studentId}`);
  doc.image(qr, x + CARD_W / 2 - 26, y + 42, { width: 52, height: 52 });

  doc.fontSize(6.5).fillColor(COLORS.ink);
  let ty = y + 100;
  doc.text(`ঠিকানা: ${student.address || '-'}`, x + 8, ty, { width: CARD_W - 16 });
  ty += 20;
  doc.text(`ফোন: ${student.phone || '-'}`, x + 8, ty, { width: CARD_W - 16 });
  ty += 12;
  doc.text(`মেয়াদ: জুন ${new Date().getFullYear() + 1}`, x + 8, ty, { width: CARD_W - 16 });
  ty += 16;
  doc.moveTo(x + 20, ty + 14).lineTo(x + CARD_W - 20, ty + 14).lineWidth(0.7).stroke(COLORS.ink);
  doc.fontSize(6).text('অধ্যক্ষের স্বাক্ষর', x + 8, ty + 16, { width: CARD_W - 16, align: 'center' });
}

// একজন শিক্ষার্থীর ID কার্ড (সামনে + পেছনে, ২ পেজের PDF)
exports.singleStudentIdCard = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id).populate('class section session');
  if (!student) return res.status(404).json({ success: false, message: 'শিক্ষার্থী পাওয়া যায়নি' });
  const settings = await WebsiteSettings.findOne();

  const doc = new PDFDocument({ size: [CARD_W + 20, CARD_H + 20], margin: 0 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=id-card-${student.studentId}.pdf`);
  doc.pipe(res);
  drawStudentFront(doc, 10, 10, student, settings);
  doc.addPage({ size: [CARD_W + 20, CARD_H + 20], margin: 0 });
  await drawStudentBack(doc, 10, 10, student, settings);
  doc.end();
});

// ক্লাস ধরে ব্যাচ ডাউনলোড - A4 পেজে ৩x৩ গ্রিডে সব শিক্ষার্থীর কার্ড (শুধু সামনের অংশ, প্রিন্টের জন্য)
exports.batchClassIdCards = asyncHandler(async (req, res) => {
  const { classId } = req.params;
  const students = await Student.find({ class: classId, status: 'active' }).populate('class section session').sort('roll');
  if (!students.length) return res.status(404).json({ success: false, message: 'এই ক্লাসে কোনো শিক্ষার্থী পাওয়া যায়নি' });
  const settings = await WebsiteSettings.findOne();

  const doc = new PDFDocument({ size: 'A4', margin: 20 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=id-cards-batch.pdf`);
  doc.pipe(res);

  const cols = 3;
  const gapX = 18;
  const gapY = 18;
  let col = 0;
  let row = 0;
  const rowsPerPage = 3;

  students.forEach((student, idx) => {
    if (idx > 0 && idx % (cols * rowsPerPage) === 0) {
      doc.addPage({ size: 'A4', margin: 20 });
      col = 0;
      row = 0;
    }
    const x = 20 + col * (CARD_W + gapX);
    const y = 20 + row * (CARD_H + gapY);
    drawStudentFront(doc, x, y, student, settings);
    col += 1;
    if (col >= cols) {
      col = 0;
      row += 1;
    }
  });

  doc.end();
});

// শিক্ষকের ID কার্ড
exports.singleTeacherIdCard = asyncHandler(async (req, res) => {
  const teacher = await Teacher.findById(req.params.id);
  if (!teacher) return res.status(404).json({ success: false, message: 'শিক্ষক পাওয়া যায়নি' });
  const settings = await WebsiteSettings.findOne();

  const doc = new PDFDocument({ size: [CARD_W + 20, CARD_H + 20], margin: 0 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=id-card-${teacher.teacherId}.pdf`);
  doc.pipe(res);

  cardShell(doc, 10, 10);
  const collegeName = settings?.collegeName?.bn || settings?.collegeName?.en || 'শিক্ষা প্রতিষ্ঠান';
  doc.fillColor('#FFFFFF').fontSize(9).text(collegeName, 16, 16, { width: CARD_W - 12, align: 'center' });
  doc.fillColor(COLORS.accent).fontSize(7).text('TEACHER ID CARD', 10, 30, { width: CARD_W, align: 'center' });
  const photoX = 10 + CARD_W / 2 - 30;
  doc.roundedRect(photoX, 50, 60, 70, 4).lineWidth(1).stroke(COLORS.border);
  doc.fontSize(6).fillColor('#9A9488').text('PHOTO', photoX, 80, { width: 60, align: 'center' });
  doc.fillColor(COLORS.ink).fontSize(11).text(teacher.name, 16, 126, { width: CARD_W - 12, align: 'center' });
  doc.fontSize(7).fillColor('#5B6B62').text(teacher.designation, 16, 142, { width: CARD_W - 12, align: 'center' });
  doc.fontSize(8).fillColor(COLORS.primary).text(teacher.teacherId, 16, 158, { width: CARD_W - 12, align: 'center' });
  doc.fontSize(6.5).fillColor(COLORS.ink).text(`ফোন: ${teacher.phone || '-'}`, 16, 190, { width: CARD_W - 12, align: 'center' });
  drawSealCorner(doc, 10 + CARD_W - 16, 10 + CARD_H - 16, 12);
  doc.end();
});
