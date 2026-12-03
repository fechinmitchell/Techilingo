require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { requireAuth } = require('./auth');

const app = express();
const PORT = process.env.PORT || 4000;

const allowedOrigins = (process.env.FRONTEND_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin(origin, cb) {
      // Allow same-origin tools (curl, health checks) and listed frontends.
      if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
      return cb(new Error(`Origin ${origin} not allowed by CORS`));
    },
  })
);
app.use(express.json({ limit: '100kb' }));

// Public: used by the frontend to wake the server after a Render cold start.
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, time: new Date().toISOString() });
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/questions', requireAuth, require('./routes/questions'));
app.use('/api/feedback', requireAuth, require('./routes/feedback'));

app.use((req, res) => res.status(404).json({ error: 'Not found' }));

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Server error' });
});

app.listen(PORT, () => {
  console.log(`Techilingo API listening on port ${PORT}`);
  const missing = ['APP_EMAIL', 'APP_PASSWORD', 'JWT_SECRET'].filter((k) => !process.env[k]);
  if (missing.length) console.warn(`Warning: missing env vars: ${missing.join(', ')}`);
});
