function generateSummary(data) {
    const { sentiment, comments } = data;
  
    if (!comments || comments.length === 0) {
      return "No feedback available to generate summary.";
    }
  
    const negativeKeywords = {
      lab: 0,
      teacher: 0,
      internet: 0,
      classroom: 0,
      exam: 0
    };
  
    comments.forEach(c => {
      const text = c.text.toLowerCase();
  
      if (text.includes("lab") || text.includes("equipment")) negativeKeywords.lab++;
      if (text.includes("teacher") || text.includes("teaching")) negativeKeywords.teacher++;
      if (text.includes("internet") || text.includes("wifi")) negativeKeywords.internet++;
      if (text.includes("classroom")) negativeKeywords.classroom++;
      if (text.includes("exam") || text.includes("paper")) negativeKeywords.exam++;
    });
  
    // dominant issue detection
    let issues = Object.entries(negativeKeywords)
      .sort((a, b) => b[1] - a[1])
      .filter(([_, count]) => count > 0)
      .map(([key]) => key);
  
    // ⭐ FIXED SATISFACTION CALCULATION (REALISTIC AI LOGIC)
    const total =
      sentiment.positive + sentiment.neutral + sentiment.negative;
  
    const weightedScore =
      total > 0
        ? ((sentiment.positive * 1) +
           (sentiment.neutral * 0.5) +
           (sentiment.negative * 0)) / total
        : 0;
  
    const satisfaction = Math.round(weightedScore * 100);
  
    let issueText = "No major issues detected.";
  
    if (issues.length > 0) {
      const mapping = {
        lab: "lab equipment",
        teacher: "teaching quality",
        internet: "internet connectivity",
        classroom: "classroom facilities",
        exam: "examination system"
      };
  
      issueText =
        "Major concerns: " +
        issues.slice(0, 3).map(i => mapping[i]).join(", ") +
        ".";
    }
  
    return `Overall student satisfaction is ${satisfaction}%. ${issueText}`;
  }
  
  module.exports = { generateSummary };