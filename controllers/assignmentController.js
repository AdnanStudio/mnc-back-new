const Assignment = require('../models/Assignment');
const factory = require('../utils/crudFactory');
const asyncHandler = require('../utils/asyncHandler');
const ExcelJS = require('exceljs');

const opts = { searchFields: ['title', 'category'], populate: ['class', 'section'] };
exports.getAll = factory.getAll(Assignment, opts);
exports.getOne = factory.getOne(Assignment, { populate: ['class', 'section'] });
exports.create = factory.createOne(Assignment, { beforeCreate: (req) => ({ ...req.body, createdBy: req.user._id }) });
exports.update = factory.updateOne(Assignment);
exports.remove = factory.deleteOne(Assignment);

// অ্যাসাইনমেন্টের ইতিহাস Excel এ এক্সপোর্ট (স্পেসিফিকেশনে উল্লেখিত)
exports.exportExcel = asyncHandler(async (req, res) => {
  const assignments = await Assignment.find().populate('class section').sort('-createdAt');
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Assignments');
  sheet.columns = [
    { header: 'শিরোনাম', key: 'title', width: 28 },
    { header: 'ক্লাস', key: 'className', width: 16 },
    { header: 'সেকশন', key: 'sectionName', width: 12 },
    { header: 'ক্যাটাগরি', key: 'category', width: 16 },
    { header: 'শুরুর তারিখ', key: 'startDate', width: 14 },
    { header: 'শেষ তারিখ', key: 'endDate', width: 14 },
    { header: 'Drive লিংক', key: 'driveLink', width: 30 },
  ];
  assignments.forEach((a) =>
    sheet.addRow({
      title: a.title,
      className: a.class?.name || '',
      sectionName: a.section?.name || '',
      category: a.category,
      startDate: a.startDate ? new Date(a.startDate).toLocaleDateString('bn-BD') : '',
      endDate: a.endDate ? new Date(a.endDate).toLocaleDateString('bn-BD') : '',
      driveLink: a.driveLink || '',
    })
  );
  sheet.getRow(1).font = { bold: true };
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename=assignments-history.xlsx');
  await workbook.xlsx.write(res);
  res.end();
});
