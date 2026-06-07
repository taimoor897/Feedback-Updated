const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { auth, permit } = require('../middleware/auth');

// 👮 ADMIN ONLY - GET ALL STUDENTS
router.get('/students', auth, permit('admin'), async (req, res) => {
  try {
    const students = await User.find({ role: 'student' })
      .select('name email role createdAt');

    res.json(students);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error fetching students' });
  }
});

module.exports = router;