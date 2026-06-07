const mongoose = require('mongoose');

const responseSchema = new mongoose.Schema({
  form: { type: mongoose.Schema.Types.ObjectId, ref: 'Form', required: true },
  submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  answers: [
    {
      qid: String,
      value: mongoose.Schema.Types.Mixed // support string, number, array
    }
  ],
  // New sentiment fields (for module 6)
  sentiment: {
    score: { type: Number, default: 0 },       // numeric sentiment score
    comparative: { type: Number, default: 0 }, // normalized score (if available)
    label: { type: String, enum: ['positive','neutral','negative'], default: 'neutral' }
  },
  submittedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Response', responseSchema);
