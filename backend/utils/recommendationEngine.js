// utils/recommendationEngine.js

const rules = [
    {
      keywords: ['lab', 'equipment', 'computer', 'hardware'],
      recommendation: 'Upgrade laboratory equipment and practical learning resources.'
    },
    {
      keywords: ['teacher', 'teaching', 'explain', 'understand', 'lecture'],
      recommendation: 'Improve teaching methodology and communication skills training for faculty.'
    },
    {
      keywords: ['internet', 'wifi', 'network', 'slow'],
      recommendation: 'Enhance campus internet speed and network infrastructure.'
    },
    {
      keywords: ['assignment', 'workload', 'pressure', 'too much'],
      recommendation: 'Review and balance academic workload and assignments.'
    },
    {
      keywords: ['classroom', 'projector', 'ac', 'facility'],
      recommendation: 'Improve classroom facilities and learning environment.'
    },
    {
      keywords: ['exam', 'paper', 'difficulty', 'grading'],
      recommendation: 'Review examination difficulty level and grading fairness.'
    }
  ];
  
  function generateRecommendations(comments = []) {
    let scores = {};
  
    comments.forEach(c => {
      const text = (c.text || '').toLowerCase();
  
      rules.forEach(rule => {
        rule.keywords.forEach(keyword => {
          if (text.includes(keyword)) {
            scores[rule.recommendation] =
              (scores[rule.recommendation] || 0) + 1;
          }
        });
      });
    });
  
    return Object.entries(scores)
      .sort((a, b) => b[1] - a[1])
      .map(([recommendation, mentions]) => ({
        recommendation,
        mentions
      }));
  }
  
  module.exports = { generateRecommendations };