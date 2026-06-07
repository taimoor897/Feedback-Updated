const express = require('express');
const router = express.Router();
const Response = require('../models/Response');
const Form = require('../models/Form');
const { auth } = require('../middleware/auth');
const User = require('../models/User');

const Notification = require('../models/Notification'); // ✅ ADDED
const { updateEngagement } = require('../utils/engagementEngine'); // ⭐ ADDED

const Sentiment = require('sentiment');
const sentiment = new Sentiment();

// Submit a response to a form (enhanced: compute sentiment)
router.post('/:formId', auth, async (req, res) => {
  try {
    const { formId } = req.params;
    const { answers } = req.body;

    const form = await Form.findById(formId);
    if (!form) return res.status(404).json({ message: 'Form not found' });

    // optionally enforce single submission
    const allowMultiple = form.allowMultipleSubmissions;
    if (!allowMultiple) {
      const existing = await Response.findOne({ form: formId, submittedBy: req.user._id });
      if (existing) return res.status(400).json({ message: 'You have already submitted this form' });
    }

    // Build a text blob from all textual answers for sentiment
    const textParts = [];
    (answers || []).forEach(a => {
      if (typeof a.value === 'string') textParts.push(a.value);
      else if (Array.isArray(a.value)) textParts.push(a.value.join(' '));
    });
    const combined = textParts.join(' ').trim();

    // compute sentiment only when there is text
    let sentimentResult = { score: 0, comparative: 0, label: 'neutral' };
    if (combined.length > 0) {
      const s = sentiment.analyze(combined);
      sentimentResult.score = s.score || 0;
      sentimentResult.comparative = s.comparative || 0;
      sentimentResult.label =
        s.score > 1 ? 'positive' : (s.score < -1 ? 'negative' : 'neutral');
    }

    const response = new Response({
      form: formId,
      submittedBy: req.user._id,
      answers: answers || [],
      sentiment: sentimentResult
    });

    await response.save();

    /* ===============================
       🔔 B. RESPONSE COUNT ALERT
    =============================== */
    const responseCount = await Response.countDocuments({ form: formId });

    if (responseCount === 10) {
      await Notification.create({
        userId: form.createdBy,
        title: 'High Engagement Alert',
        message: `"${form.title}" has received 10 responses`,
        type: 'success'
      });
    }

    /* ===============================
       🔔 C. NEGATIVE FEEDBACK ALERT
    =============================== */
    if (sentimentResult.label === 'negative') {
      await Notification.create({
        userId: form.createdBy,
        title: 'Negative Feedback Alert',
        message: `A negative response was submitted for "${form.title}"`,
        type: 'warning'
      });
    }

    // ⭐ ENGAGEMENT MODULE ADDED HERE
    const commentCount =
      (answers || []).reduce((acc, a) => {
        if (typeof a.value === 'string') return acc + 1;
        if (Array.isArray(a.value)) return acc + a.value.length;
        return acc;
      }, 0);

    await updateEngagement(req.user._id, 1, commentCount);

    res.status(201).json({ message: 'Response saved', id: response._id });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error saving response' });
  }
});

// existing "get responses for a form" route is unchanged
router.get('/form/:formId', auth, async (req, res) => {
  try {
    const form = await Form.findById(req.params.formId);
    if (!form) return res.status(404).json({ message: 'Form not found' });

    const isCreator = form.createdBy?.toString() === req.user._id.toString();
    if (!isCreator && req.user.role === 'student') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const responses = await Response.find({ form: req.params.formId })
      .populate('submittedBy', 'name email role');

    res.json(responses);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error fetching responses' });
  }
});

module.exports = router;