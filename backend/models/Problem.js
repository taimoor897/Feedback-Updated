const mongoose = require('mongoose');

const problemSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  studentName: { type: String, required: true },   // store student name
  studentEmail: { type: String, required: true },  // store student email
  text: { type: String, required: true, trim: true },
  createdAt: { type: Date, default: Date.now },
  status: { type: String, enum: ['new','read','resolved'], default: 'new' }
});

module.exports = mongoose.model('Problem', problemSchema);
