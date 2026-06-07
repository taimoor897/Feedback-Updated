// routes/forms.js (or a new route)
const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Response = require('../models/Response');
const { auth } = require('../middleware/auth');

router.get('/:formId/submissions-status', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });

    const students = await User.find({ role: 'student' }).select('name email');
    const responses = await Response.find({ form: req.params.formId }).select('submittedBy');

    const submittedIds = new Set(responses.map(r => r.submittedBy.toString()));

    const statusList = students.map(s => ({
      _id: s._id,
      name: s.name,
      email: s.email,
      submitted: submittedIds.has(s._id.toString())
    }));

    res.json(statusList);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
