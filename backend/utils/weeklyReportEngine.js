const Response = require('../models/Response');

/**
 * Generate weekly AI report
 */
async function generateWeeklyReport() {
  // get last 7 days
  const now = new Date();
  const lastWeek = new Date();
  lastWeek.setDate(now.getDate() - 7);

  const responses = await Response.find({
    submittedAt: { $gte: lastWeek }
  }).populate('submittedBy', 'name');

  const total = responses.length;

  if (total === 0) {
    return "No feedback collected this week.";
  }

  let positive = 0;
  let negative = 0;
  let neutral = 0;
  let sentimentScoreSum = 0;

  const keywords = {
    lab: 0,
    teacher: 0,
    internet: 0,
    exam: 0
  };

  responses.forEach(r => {
    // sentiment
    if (r.sentiment) {
      sentimentScoreSum += r.sentiment.score || 0;

      if (r.sentiment.label === 'positive') positive++;
      else if (r.sentiment.label === 'negative') negative++;
      else neutral++;
    }

    // keyword detection
    (r.answers || []).forEach(a => {
      const text = (a.value || "").toString().toLowerCase();

      if (text.includes("lab") || text.includes("equipment")) keywords.lab++;
      if (text.includes("teacher") || text.includes("teaching")) keywords.teacher++;
      if (text.includes("internet")) keywords.internet++;
      if (text.includes("exam")) keywords.exam++;
    });
  });

  // satisfaction calculation
  const satisfaction =
    Math.round(((positive + neutral) / total) * 100);

  // find major issue
  const issues = Object.entries(keywords)
    .sort((a, b) => b[1] - a[1])
    .filter(([_, v]) => v > 0)
    .map(([k]) => k);

  let issueText = "No major issues reported.";

  if (issues.length > 0) {
    issueText = `Main issue: ${issues[0]}`;
  }

  return `📊 Weekly Report:
This week: ${total} responses collected.
Overall satisfaction: ${satisfaction}%.
${issueText}.`;
}

module.exports = { generateWeeklyReport };