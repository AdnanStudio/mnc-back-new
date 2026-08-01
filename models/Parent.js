const mongoose = require('mongoose');

const parentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    parentId: { type: String, unique: true },
    name: { type: String, required: true },
    phone: String,
    occupation: String,
    relation: { type: String, enum: ['Father', 'Mother', 'Guardian'], default: 'Guardian' },
    students: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Student' }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Parent', parentSchema);
