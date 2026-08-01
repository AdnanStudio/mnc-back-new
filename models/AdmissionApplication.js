const mongoose = require('mongoose');
const admissionApplicationSchema = new mongoose.Schema(
  {
    studentName: { type: String, required: true },
    fatherName: String,
    motherName: String,
    dob: Date,
    phone: { type: String, required: true },
    email: String,
    appliedClass: { type: mongoose.Schema.Types.ObjectId, ref: 'Class' },
    group: String,
    previousSchool: String,
    address: String,
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    notes: String,
  },
  { timestamps: true }
);
module.exports = mongoose.model('AdmissionApplication', admissionApplicationSchema);
