require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// -----------------------------
// ✅ MongoDB connection
// -----------------------------
if (!process.env.MONGO_URI) {
  console.error("❌ MONGO_URI is missing in .env");
  process.exit(1);
}

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ Connected to MongoDB Atlas"))
  .catch(err => console.error("❌ MongoDB Error:", err));

// -----------------------------
// ✅ Define schema + model
// -----------------------------
const UserLogSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  ip: { type: String }
});

const UserLog = mongoose.model('UserLog', UserLogSchema);

// -----------------------------
// ✅ Health check
// -----------------------------
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'CodeBuddy Backend'
  });
});

// -----------------------------
// ✅ Log visit
// -----------------------------
app.post('/log-visit', async (req, res) => {
  try {
    const { userId, timestamp } = req.body;

    if (!userId) {
      return res.status(400).json({ success: false, error: 'userId is required' });
    }

    const log = new UserLog({
      userId,
      timestamp: timestamp || new Date(),
      ip: req.headers['x-forwarded-for'] || req.socket.remoteAddress
    });

    await log.save();
    res.json({ success: true, message: 'Visit logged' });
  } catch (err) {
    console.error('Error logging visit:', err);
    res.status(500).json({ success: false, error: 'Failed to log visit' });
  }
});

// -----------------------------
// ✅ Get logs for dashboard
// -----------------------------
app.get('/get-logs', async (req, res) => {
  try {
    const logs = await UserLog.find().sort({ timestamp: -1 }).limit(100);
    res.json({ success: true, logs });
  } catch (err) {
    console.error('Error fetching logs:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch logs' });
  }
});

// -----------------------------
// ✅ Serve Dashboard
// -----------------------------
app.get('/dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'server', 'dashboard.html'));
});

// -----------------------------
// ✅ AI Routes (keep them)
// -----------------------------
const hintService = require('./server/services/hintService');
const explanationService = require('./server/services/explanationService');

// AI Hint
app.post('/api/hint', async (req, res) => {
  try {
    const { problem, settings } = req.body;
    if (!problem || !problem.title) {
      return res.status(400).json({ success: false, error: 'Problem data is required' });
    }
    const hint = await hintService.generateHint(problem, settings);
    res.json({ success: true, hint, timestamp: new Date().toISOString() });
  } catch (error) {
    console.error('Error generating hint:', error);
    res.status(500).json({ success: false, error: 'Failed to generate hint. Please try again.' });
  }
});

// AI Explanation
app.post('/api/explain', async (req, res) => {
  try {
    const { problem } = req.body;
    if (!problem || !problem.title) {
      return res.status(400).json({ success: false, error: 'Problem data is required' });
    }
    const explanation = await explanationService.generateExplanation(problem);
    res.json({ success: true, explanation, timestamp: new Date().toISOString() });
  } catch (error) {
    console.error('Error generating explanation:', error);
    res.status(500).json({ success: false, error: 'Failed to generate explanation. Please try again.' });
  }
});

// Test Gemini connection
app.get('/test-gemini', async (req, res) => {
  const aiService = require('./server/services/aiService');
  const result = await aiService.testConnection();
  res.json(result);
});

// -----------------------------
// Error handler & 404
// -----------------------------
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, error: 'Something went wrong!' });
});

app.use('*', (req, res) => {
  res.status(404).json({ success: false, error: 'Endpoint not found' });
});

// -----------------------------
// Start server
// -----------------------------
app.listen(PORT, () => {
  console.log(`🚀 CodeBuddy Backend running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`📊 Dashboard: http://localhost:${PORT}/dashboard`);
});
