const Leave = require('../models/Leave');
const factory = require('../utils/crudFactory');
const asyncHandler = require('../utils/asyncHandler');
const PDFDocument = require('pdfkit');
const WebsiteSettings = require('../models/WebsiteSettings');
const { COLORS, drawDocumentHeader, drawFooterNote } = require('../utils/pdfHelpers');

exports.getAll = factory.getAll(Leave, { populate: ['applicant', 'reviewedBy'] });
exports.getOne = factory.getOne(Leave, { populate: ['applicant', 'reviewedBy'] });
exports.create = factory.createOne(Leave, {
  beforeCreate: (req) => ({ ...req.body, applicant: req.user._id, applicantRole: req.user.role }),
});
exports.remove = factory.deleteOne(Leave);

// admin/superadmin অনুমোদন বা বাতিল করবে
exports.reviewLeave = asyncHandler(async (req, res) => {
  const { status, reviewNote } = req.body;
  const leave = await Leave.findByIdAndUpdate(
    req.params.id,
    { status, reviewNote, reviewedBy: req.user._id },
    { new: true }
  );
  if (!leave) return res.status(404).json({ success: false, message: 'পাওয়া যায়নি' });
  res.json({ success: true, data: leave });
});

// নিজের ছুটির আবেদন দেখার জন্য (student/teacher/staff)
exports.getMyLeaves = asyncHandler(async (req, res) => {
  const leaves = await Leave.find({ applicant: req.user._id }).sort('-createdAt');
  res.json({ success: true, data: leaves });
});

// staff/teacher/librarian/accountant দের ছুটির ইতিহাস PDF ডাউনলোড (স্পেসিফিকেশনে উল্লেখিত)
exports.downloadLeaveHistoryPdf = asyncHandler(async (req, res) => {
  const targetUserId = req.user.role === 'superadmin' || req.user.role === 'admin' ? req.params.userId || req.user._id : req.user._id;
  const leaves = await Leave.find({ applicant: targetUserId }).populate('applicant reviewedBy').sort('-createdAt');
  const settings = await WebsiteSettings.findOne();
  const PAGE_W = 595.28;

  const doc = new PDFDocument({ size: 'A4', margin: 0 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename=leave-history.pdf');
  doc.pipe(res);

  let y = drawDocumentHeader(doc, settings, { title: 'ছুটির ইতিহাস (LEAVE HISTORY)', width: PAGE_W });
  y += 20;

  const applicantName = leaves[0]?.applicant?.name || req.user.name;
  doc.fontSize(10).fillColor(COLORS.ink).text(`নাম: ${applicantName}`, 40, y);
  y += 24;

  if (!leaves.length) {
    doc.fontSize(10).fillColor('#6B7A72').text('কোনো ছুটির আবেদন পাওয়া যায়নি', 40, y);
  }

  leaves.forEach((l) => {
    if (y > 760) {
      doc.addPage();
      y = 40;
    }
    doc.fontSize(9).fillColor(COLORS.ink);
    doc.text(`${new Date(l.fromDate).toLocaleDateString('bn-BD')} — ${new Date(l.toDate).toLocaleDateString('bn-BD')}`, 40, y, { width: 200 });
    doc.text(l.reason, 250, y, { width: 200 });
    doc.fillColor(l.status === 'approved' ? COLORS.primary : l.status === 'rejected' ? COLORS.danger : '#9C7527');
    doc.text(l.status === 'approved' ? 'অনুমোদিত' : l.status === 'rejected' ? 'বাতিল' : 'অপেক্ষমান', 460, y, { width: 90 });
    y += 22;
    doc.moveTo(40, y).lineTo(PAGE_W - 40, y).lineWidth(0.4).stroke(COLORS.border);
    y += 8;
  });

  drawFooterNote(doc, 780, PAGE_W, `এই তালিকা স্বয়ংক্রিয়ভাবে তৈরি — ${settings?.collegeName?.bn || ''}`);
  doc.end();
});
