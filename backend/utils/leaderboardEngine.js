const Engagement = require('../models/Engagement');
const Response = require('../models/Response');
const User = require('../models/User');

async function generateLeaderboard() {
  const students = await User.find({ role: 'student' });

  const leaderboard = [];

  for (let student of students) {
    const engagement = await Engagement.findOne({ student: student._id });

    const submissions = await Response.countDocuments({
      submittedBy: student._id
    });

    const comments = await Response.countDocuments({
      submittedBy: student._id,
      "answers.value": { $type: "string" }
    });

    const score =
      (engagement?.score || 0) * 2 +
      submissions * 5 +
      comments * 1;

    leaderboard.push({
      student: {
        id: student._id,
        name: student.name,
        email: student.email
      },
      score,
      engagement: engagement?.score || 0,
      submissions,
      comments
    });
  }

  // sort top first
  leaderboard.sort((a, b) => b.score - a.score);

  return leaderboard;
}

module.exports = { generateLeaderboard };