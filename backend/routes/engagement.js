const express = require('express');
const router = express.Router();
const Engagement = require('../models/Engagement');
const { auth } = require('../middleware/auth');

// get current student engagement
router.get('/me', auth, async (req, res) => {
  try {
    const data = await Engagement.findOne({ student: req.user._id });

    if (!data) {
      return res.json({
        message: 'No engagement data yet',
        level: 'Low',
        score: 0
      });
    }

    res.json(data);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching engagement' });
  }
});

module.exports = router;