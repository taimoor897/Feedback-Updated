const mongoose = require('mongoose');

const engagementSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  totalSubmissions: {
    type: Number,
    default: 0
  },

  totalComments: {
    type: Number,
    default: 0
  },

  lastActive: {
    type: Date,
    default: Date.now
  },

  score: {
    type: Number,
    default: 0
  },

  level: {
    type: String,
    enum: ['High', 'Medium', 'Low'],
    default: 'Low'
  }
});

module.exports = mongoose.model('Engagement', engagementSchema);