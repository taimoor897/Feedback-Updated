const express = require('express');
const router = express.Router();
const Problem = require('../models/Problem');
const { auth } = require('../middleware/auth');

// Submit a new problem
router.post('/', auth, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || text.trim() === '') return res.status(400).json({ message: 'Problem cannot be empty' });

    const problem = new Problem({
      student: req.user._id,
      studentName: req.user.name,       // added
      studentEmail: req.user.email, 
      text
    });
    await problem.save();
    res.status(201).json({ message: 'Problem submitted', problem });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin: get all problems
router.get('/', auth, async (req, res) => {
  try {
    // only admins can see all problems
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });

    const problems = await Problem.find().populate('student','name email').sort({ createdAt: -1 });
    res.json(problems);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
