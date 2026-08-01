const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    studentId: { type: String, unique: true },
    name: { type: String, required: true },
    fatherName: String,
    motherName: String,
    dob: Date,
    gender: { type: String, enum: ['Male', 'Female', 'Other'] },
    bloodGroup: String,
    religion: String,
    phone: String,
    address: String,
    photo: { type: String, default: '' },
    class: { type: mongoose.Schema.Types.ObjectId, ref: 'Class' },
    section: { type: mongoose.Schema.Types.ObjectId, ref: 'Section' },
    session: { type: mongoose.Schema.Types.ObjectId, ref: 'Session' },
    roll: Number,
    group: { type: String, enum: ['Science', 'Humanities', 'Business Studies', 'General', ''], default: '' },
    admissionDate: { type: Date, default: Date.now },
    parent: { type: mongoose.Schema.Types.ObjectId, ref: 'Parent' },
    status: { type: String, enum: ['active', 'promoted', 'left', 'graduated'], default: 'active' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Student', studentSchema);
