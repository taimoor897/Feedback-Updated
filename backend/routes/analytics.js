const express = require('express');
const router = express.Router();
const Response = require('../models/Response');
const Form = require('../models/Form');
const { auth } = require('../middleware/auth');
const { generateRecommendations } = require('../utils/recommendationEngine');
const { generateSummary } = require('../utils/summaryEngine'); // ⭐ ADDED

// Get analytics for a form (creator/admin/faculty)
router.get('/form/:formId', auth, async (req, res) => {
  try {
    const form = await Form.findById(req.params.formId);
    if (!form) return res.status(404).json({ message: 'Form not found' });

    const isCreator = form.createdBy?.toString() === req.user._id.toString();
    if (!isCreator && req.user.role === 'student') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    // Fetch responses with student info
    const responses = await Response.find({ form: req.params.formId })
      .populate('submittedBy', 'name email');

    // build per-question aggregates
    const questionStats = {};
    form.questions.forEach(q => {
      questionStats[q.qid] = {
        qid: q.qid,
        label: q.label,
        type: q.type,
        totalResponses: 0,
        rating: { count: 0, sum: 0, avg: 0 },
        choices: {}
      };

      if (Array.isArray(q.options)) {
        q.options.forEach(opt => {
          questionStats[q.qid].choices[opt] = 0;
        });
      }
    });

    // sentiment summary
    let pos = 0, neg = 0, neu = 0;
    let sentimentSum = 0;
    const comments = [];

    responses.forEach(r => {

      // sentiment
      if (r.sentiment) {
        sentimentSum += r.sentiment.score || 0;

        if (r.sentiment.label === 'positive') pos++;
        else if (r.sentiment.label === 'negative') neg++;
        else neu++;
      }

      // iterate answers
      (r.answers || []).forEach(a => {
        const q = questionStats[a.qid];
        if (!q) return;

        q.totalResponses++;

        // rating
        if (q.type === 'rating') {
          const v = Number(a.value);
          if (!isNaN(v)) {
            q.rating.count++;
            q.rating.sum += v;
          }
        }

        // radio choices
        if (q.type === 'radio') {
          if (typeof a.value === 'string') {
            q.choices[a.value] = (q.choices[a.value] || 0) + 1;
          }
        }

        // checkbox choices
        if (q.type === 'checkbox') {
          if (Array.isArray(a.value)) {
            a.value.forEach(opt => {
              q.choices[opt] = (q.choices[opt] || 0) + 1;
            });
          }
        }

        // collect text comments
        if (typeof a.value === 'string' && q.type !== 'rating') {
          comments.push({
            text: a.value,
            sentiment: r.sentiment ? r.sentiment.label : 'neutral',
            student: r.submittedBy
              ? { name: r.submittedBy.name, email: r.submittedBy.email }
              : null
          });
        }

        if (Array.isArray(a.value) && q.type === 'checkbox') {
          a.value.forEach(val => {
            comments.push({
              text: val,
              sentiment: r.sentiment ? r.sentiment.label : 'neutral',
              student: r.submittedBy
                ? { name: r.submittedBy.name, email: r.submittedBy.email }
                : null
            });
          });
        }
      });
    });

    // finalize averages
    Object.values(questionStats).forEach(q => {
      if (q.rating.count > 0) {
        q.rating.avg = +(q.rating.sum / q.rating.count).toFixed(2);
      }
    });

    const totalResponses = responses.length;
    const sentimentAvg =
      totalResponses > 0 ? +(sentimentSum / totalResponses).toFixed(3) : 0;

    // ⭐ AI MODULES
    const recommendations = generateRecommendations(comments);

    const summary = generateSummary({
      sentiment: {
        positive: pos,
        negative: neg,
        neutral: neu
      },
      comments
    });

    // ⭐ FIXED: weighted satisfaction score
    const total = pos + neg + neu;

    const weightedScore =
      total > 0
        ? ((pos * 1) + (neu * 0.5) + (neg * 0)) / total
        : 0;

    const satisfaction = Math.round(weightedScore * 100);

    res.json({
      formId: form._id,
      title: form.title,
      totalResponses,
      sentiment: {
        positive: pos,
        negative: neg,
        neutral: neu,
        averageScore: sentimentAvg
      },
      satisfaction, // ⭐ NEW ADDED
      questions: questionStats,
      comments,
      recommendations,
      summary // ⭐ NEW ADDED
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error computing analytics' });
  }
});

module.exports = router;