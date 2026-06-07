const Engagement = require('../models/Engagement');

function calculateLevel(score) {
  if (score >= 70) return 'High';
  if (score >= 40) return 'Medium';
  return 'Low';
}

async function updateEngagement(userId, submissionCount = 1, commentCount = 0) {
  let record = await Engagement.findOne({ student: userId });

  if (!record) {
    record = new Engagement({ student: userId });
  }

  record.totalSubmissions += submissionCount;
  record.totalComments += commentCount;
  record.lastActive = new Date();

  // ⭐ SIMPLE SCORING SYSTEM
  const score =
    (record.totalSubmissions * 10) +
    (record.totalComments * 2);

  record.score = score;
  record.level = calculateLevel(score);

  await record.save();
  return record;
}

module.exports = { updateEngagement };