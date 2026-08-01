const mongoose = require('mongoose');
// governing body, teacher training এবং club - তিনটাই এক মডেল, type দিয়ে আলাদা
const memberSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    designation: String, // president, secretary, member ইত্যাদি
    photo: { type: String, default: '' },
    type: { type: String, enum: ['governing-body', 'teacher-training', 'club'], required: true },
    order: { type: Number, default: 0 },
    sessionYear: String,
    extraInfo: String,
  },
  { timestamps: true }
);
module.exports = mongoose.model('Member', memberSchema);
