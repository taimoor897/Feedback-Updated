const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');

const Form = require('../models/Form');
const Response = require('../models/Response');
const Engagement = require('../models/Engagement');

// 🤖 SMART DATABASE CHATBOT
router.post('/ask', auth, async (req, res) => {
  try {
    const { message } = req.body;

    // safer normalization
    const text = message ? message.toLowerCase() : "";

    let reply = "Sorry, I didn't understand that.";

    // =========================
    // 👋 BASIC HELP (UNCHANGED)
    // =========================
    if (text.includes("hello") || text.includes("hi")) {
      reply = "Hello! I am your AI Feedback Assistant 🤖";
    }

    else if (text.includes("help")) {
      reply = "You can ask me about forms, engagement, responses, or feedback insights.";
    }

    // =========================
    // 📊 FORMS INFO (IMPROVED)
    // =========================
    else if (text.includes("how many forms")) {
      const count = await Form.countDocuments();

      reply = `There are ${count} forms in the system.`;
    }

    // =========================
    // 📩 RESPONSES INFO (IMPROVED)
    // =========================
    else if (text.includes("responses")) {
      const count = await Response.countDocuments();

      // extra insight added
      const latest = await Response.findOne().sort({ createdAt: -1 });

      reply = `Total responses collected: ${count}` +
        (latest ? ` | Latest response received recently.` : "");
    }

    // =========================
    // 🧠 ENGAGEMENT INFO (IMPROVED SAFETY)
    // =========================
    else if (text.includes("my engagement")) {
      const data = await Engagement.findOne({ student: req.user._id });

      if (!data) {
        reply = "No engagement data found yet.";
      } else {
        reply = `Your engagement score is ${data.score} (${data.level}).`;
      }
    }

    // =========================
    // 📉 NEGATIVE FEEDBACK (IMPROVED QUERY)
    // =========================
    else if (text.includes("negative feedback")) {

      // safer query (avoids missing field issues)
      const negCount = await Response.countDocuments({
        "sentiment.label": { $in: ["negative"] }
      });

      const total = await Response.countDocuments();

      const percent = total > 0
        ? Math.round((negCount / total) * 100)
        : 0;

      reply = `There are ${negCount} negative feedback responses (${percent}% of total).`;
    }

    // =========================
    // 📊 GENERAL INSIGHT (IMPROVED)
    // =========================
    else if (text.includes("summary")) {
      const totalResponses = await Response.countDocuments();
      const totalForms = await Form.countDocuments();
      const totalStudents = await Engagement.countDocuments();

      reply = `System Overview:
- Forms: ${totalForms}
- Responses: ${totalResponses}
- Active Students (tracked): ${totalStudents}`;
    }

    // =========================
    // ⭐ NEW: SYSTEM HEALTH INSIGHT
    // =========================
    else if (text.includes("system status")) {
      const responses = await Response.countDocuments();
      const forms = await Form.countDocuments();

      const health =
        responses > 50 ? "Strong usage 📈"
        : responses > 10 ? "Moderate usage 📊"
        : "Low usage ⚠️";

      reply = `System Status: ${health} | Forms: ${forms} | Responses: ${responses}`;
    }

    // =========================
    // ⭐ NEW: MOST ACTIVE FORM
    // =========================
    else if (text.includes("most active form")) {
      const forms = await Response.aggregate([
        {
          $group: {
            _id: "$form",
            count: { $sum: 1 }
          }
        },
        { $sort: { count: -1 } },
        { $limit: 1 }
      ]);

      if (!forms.length) {
        reply = "No response data available yet.";
      } else {
        reply = `Most active form has ${forms[0].count} responses.`;
      }
    }

    res.json({ reply });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Chatbot error" });
  }
});

module.exports = router;