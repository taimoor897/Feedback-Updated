const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');

const { generateWeeklyReport } = require('../utils/weeklyReportEngine');

// 📊 GET WEEKLY REPORT
router.get('/', auth, async (req, res) => {
  try {
    const report = await generateWeeklyReport();

    res.json({
      report
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Weekly report error" });
  }
});

module.exports = router;