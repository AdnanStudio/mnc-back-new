const Invoice = require('../models/Invoice');
const WebsiteSettings = require('../models/WebsiteSettings');
const Notification = require('../models/Notification');
const factory = require('../utils/crudFactory');
const asyncHandler = require('../utils/asyncHandler');
const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');
const { COLORS, drawDocumentHeader, drawFooterNote, drawSignatureLine } = require('../utils/pdfHelpers');

const populate = ['student', 'items.feeCategory'];

exports.getAll = factory.getAll(Invoice, { populate, searchFields: ['receiptNo'] });
exports.getOne = factory.getOne(Invoice, { populate });

function calcTotal(items = [], discount = 0, fine = 0) {
  const itemsTotal = items.reduce((sum, i) => sum + Number(i.amount || 0), 0);
  return Math.max(0, itemsTotal - Number(discount || 0) + Number(fine || 0));
}

exports.create = asyncHandler(async (req, res) => {
  const { items, discount, fine } = req.body;
  const total = calcTotal(items, discount, fine);
  const receiptNo = `INV-${Date.now()}`;
  const invoice = await Invoice.create({ ...req.body, total, receiptNo, createdBy: req.user._id });
  res.status(201).json({ success: true, data: invoice });
});

exports.update = asyncHandler(async (req, res) => {
  const body = { ...req.body };
  if (body.items) body.total = calcTotal(body.items, body.discount, body.fine);
  const invoice = await Invoice.findByIdAndUpdate(req.params.id, body, { new: true, runValidators: true });
  if (!invoice) return res.status(404).json({ success: false, message: 'পাওয়া যায়নি' });
  res.json({ success: true, data: invoice });
});

exports.remove = factory.deleteOne(Invoice);

// পেমেন্ট নিশ্চিত করা (accountant/admin) - নিশ্চিত হলে student/parent এর জন্য নোটিফিকেশন তৈরি হয় (স্পেসিফিকেশনে উল্লেখিত)
exports.markPaid = asyncHandler(async (req, res) => {
  const { method } = req.body;
  const invoice = await Invoice.findByIdAndUpdate(
    req.params.id,
    { status: 'paid', paidDate: new Date(), method: method || 'cash' },
    { new: true }
  ).populate('student');
  if (!invoice) return res.status(404).json({ success: false, message: 'পাওয়া যায়নি' });

  await Notification.create({
    title: 'পেমেন্ট নিশ্চিত হয়েছে',
    message: `আপনার ৳${invoice.total} পেমেন্ট সফলভাবে গ্রহণ করা হয়েছে (রশিদ নং: ${invoice.receiptNo})`,
    role: 'student',
    user: invoice.student?.user,
  });

  res.json({ success: true, data: invoice, message: 'পেমেন্ট সম্পন্ন হয়েছে' });
});

// লগইন করা শিক্ষার্থী/অভিভাবক নিজের (বা লিংক করা সন্তানের) ইনভয়েস দেখবে
exports.getMyInvoices = asyncHandler(async (req, res) => {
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

  const invoices = await Invoice.find({ student: { $in: studentIds } }).populate(populate).sort('-createdAt');
  res.json({ success: true, data: invoices });
});

exports.exportInvoicesExcel = asyncHandler(async (req, res) => {
  const invoices = await Invoice.find().populate('student', 'name studentId').sort('-createdAt');
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Payments');
  sheet.columns = [
    { header: 'রশিদ নং', key: 'receiptNo', width: 20 },
    { header: 'শিক্ষার্থী', key: 'name', width: 24 },
    { header: 'স্টুডেন্ট আইডি', key: 'studentId', width: 16 },
    { header: 'মাস/বছর', key: 'month', width: 14 },
    { header: 'মোট', key: 'total', width: 12 },
    { header: 'স্ট্যাটাস', key: 'status', width: 12 },
  ];
  invoices.forEach((inv) =>
    sheet.addRow({
      receiptNo: inv.receiptNo,
      name: inv.student?.name,
      studentId: inv.student?.studentId,
      month: `${inv.month || ''} ${inv.year || ''}`,
      total: inv.total,
      status: inv.status,
    })
  );
  sheet.getRow(1).font = { bold: true };
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename=payments.xlsx');
  await workbook.xlsx.write(res);
  res.end();
});

// একটি ইনভয়েসের PDF রশিদ ডাউনলোড
exports.downloadInvoicePdf = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findById(req.params.id).populate('student');
  if (!invoice) return res.status(404).json({ success: false, message: 'পাওয়া যায়নি' });
  const settings = await WebsiteSettings.findOne();
  const PAGE_W = 595.28;

  const doc = new PDFDocument({ size: 'A4', margin: 0 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=invoice-${invoice.receiptNo}.pdf`);
  doc.pipe(res);

  let y = drawDocumentHeader(doc, settings, { title: 'পেমেন্ট রশিদ (PAYMENT RECEIPT)', width: PAGE_W });
  y += 20;

  doc.fontSize(9).fillColor(COLORS.ink);
  doc.text(`রশিদ নং: ${invoice.receiptNo}`, 40, y);
  doc.text(`তারিখ: ${new Date(invoice.createdAt).toLocaleDateString('bn-BD')}`, PAGE_W - 200, y, { width: 160, align: 'right' });
  y += 18;
  doc.text(`শিক্ষার্থীর নাম: ${invoice.student?.name || ''}`, 40, y);
  y += 16;
  doc.text(`স্টুডেন্ট আইডি: ${invoice.student?.studentId || ''}`, 40, y);
  doc.text(`মাস/বছর: ${invoice.month || ''} ${invoice.year || ''}`, PAGE_W - 200, y, { width: 160, align: 'right' });
  y += 30;

  // টেবিল হেডার
  doc.rect(40, y, PAGE_W - 80, 22).fill(COLORS.primary);
  doc.fillColor('#FFFFFF').fontSize(9).text('বিবরণ', 50, y + 6).text('পরিমাণ (৳)', PAGE_W - 140, y + 6, { width: 90, align: 'right' });
  y += 22;
  doc.fillColor(COLORS.ink);
  invoice.items.forEach((item) => {
    doc.fontSize(9).text(item.label || 'ফি', 50, y + 6).text(String(item.amount || 0), PAGE_W - 140, y + 6, { width: 90, align: 'right' });
    y += 20;
  });
  y += 6;
  doc.moveTo(40, y).lineTo(PAGE_W - 40, y).lineWidth(0.6).stroke(COLORS.border);
  y += 10;
  doc.fontSize(9).text(`ছাড় (Discount): ৳ ${invoice.discount || 0}`, 50, y);
  y += 16;
  doc.text(`জরিমানা (Fine): ৳ ${invoice.fine || 0}`, 50, y);
  y += 20;
  doc.fontSize(12).fillColor(COLORS.primaryDark).text(`সর্বমোট: ৳ ${invoice.total}`, 50, y);
  y += 16;
  doc.fontSize(10).fillColor(invoice.status === 'paid' ? COLORS.primary : COLORS.danger).text(
    `স্ট্যাটাস: ${invoice.status === 'paid' ? 'পরিশোধিত' : invoice.status === 'overdue' ? 'বকেয়া' : 'অপরিশোধিত'}`,
    50,
    y
  );

  y += 60;
  drawSignatureLine(doc, PAGE_W - 220, y, 160, 'হিসাবরক্ষকের স্বাক্ষর');
  drawFooterNote(doc, 780, PAGE_W, `এই রশিদটি স্বয়ংক্রিয়ভাবে তৈরি — ${settings?.collegeName?.bn || ''}`);

  doc.end();
});
