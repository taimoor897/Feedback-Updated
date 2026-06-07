require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());


const engagementRoutes = require('./routes/engagement');

app.use('/api/engagement', engagementRoutes);
const chatbotRoutes = require('./routes/chatbot');
const leaderboardRoutes = require('./routes/leaderboard');
app.use('/api/leaderboard', leaderboardRoutes);

app.use('/api/chatbot', chatbotRoutes);
const weeklyReportRoutes = require('./routes/weeklyReport');
app.use('/api/weekly-report', weeklyReportRoutes);
const userRoutes = require('./routes/users');
app.use('/api/users', userRoutes);

// Import routes
const authRoutes = require('./routes/auth');
const formRoutes = require('./routes/forms');
const submissionRoutes = require('./routes/submissions');
const problemRoutes = require('./routes/problems');

// NEW ROUTES
const analyticsRoutes = require('./routes/analytics');
const reportRoutes = require('./routes/reports');
const notificationRoutes = require('./routes/notificationRoutes'); // ✅ FIX

// Use routes
app.use('/api/auth', authRoutes);
app.use('/api/forms', formRoutes);
app.use('/api/submissions', submissionRoutes);
app.use('/api/problems', problemRoutes);

// NEW ROUTES
app.use('/api/analytics', analyticsRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/notifications', notificationRoutes);

const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(PORT, () =>
      console.log(`Server started on port ${PORT}`)
    );
  })
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });
