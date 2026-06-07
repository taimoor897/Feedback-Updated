const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');

const { generateLeaderboard } = require('../utils/leaderboardEngine');

// 🏆 GET LEADERBOARD
router.get('/', auth, async (req, res) => {
  try {
    const data = await generateLeaderboard();

    res.json({
      leaderboard: data.slice(0, 10) // top 10 only
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Leaderboard error" });
  }
});

module.exports = router;