const express = require('express');
const cors = require('cors');
const { PORT, CLIENT_URL, GEMINI_API_KEY } = require('./config/env');
const { initializeDatabase } = require('./database/initDb');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const lifestyleRoutes = require('./routes/lifestyleRoutes');
const bodySystemRoutes = require('./routes/bodySystemRoutes');
const aiRoutes = require('./routes/aiRoutes');
const reportRoutes = require('./routes/reportRoutes');

// Ensure database schema and seed data exist on startup
initializeDatabase();

const app = express();

app.use(
  cors({
    origin: [CLIENT_URL, 'http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    service: 'BODYVERSE API',
    aiMode: GEMINI_API_KEY ? 'gemini+fallback' : 'rule-based-fallback',
    timestamp: new Date().toISOString(),
  });
});

// Mount REST API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/lifestyle', lifestyleRoutes);
app.use('/api/body-systems', bodySystemRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/reports', reportRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`BODYVERSE Backend running at http://localhost:${PORT}`);
    console.log(`AI Engine: ${GEMINI_API_KEY ? 'Gemini API (with rule-based fallback)' : 'Rule-Based Fallback Engine'}`);
  });
}

module.exports = app;
