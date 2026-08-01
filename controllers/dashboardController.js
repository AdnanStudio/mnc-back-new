const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const Notice = require('../models/Notice');
const AdmissionApplication = require('../models/AdmissionApplication');
const ContactMessage = require('../models/ContactMessage');
const Invoice = require('../models/Invoice');
const Class = require('../models/Class');
const asyncHandler = require('../utils/asyncHandler');

// ড্যাশবোর্ড হোমপেজের স্ট্যাট কার্ডের জন্য সারাংশ তথ্য
exports.getStats = asyncHandler(async (req, res) => {
  const [students, teachers, classes, pendingAdmissions, unreadMessages, pendingInvoices, totalPayments, notices] = await Promise.all([
    Student.countDocuments({ status: 'active' }),
    Teacher.countDocuments(),
    Class.countDocuments(),
    AdmissionApplication.countDocuments({ status: 'pending' }),
    ContactMessage.countDocuments({ isRead: false }),
    Invoice.countDocuments({ status: 'pending' }),
    Invoice.countDocuments(), // মোট পেমেন্ট/ইনভয়েস সংখ্যা (স্ট্যাটাস নির্বিশেষে) - ড্যাশবোর্ড স্ট্যাট কার্ডের জন্য
    Notice.countDocuments({ isPublished: true }),
  ]);
  res.json({
    success: true,
    data: { students, teachers, classes, pendingAdmissions, unreadMessages, pendingInvoices, totalPayments, notices },
  });
});
