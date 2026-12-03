const express = require('express');
const { checkCredentials, signToken, requireAuth } = require('../auth');

const router = express.Router();

// Very small in-memory throttle: 10 failed attempts per IP per 15 minutes.
const failures = new Map();
const WINDOW_MS = 15 * 60 * 1000;

function tooManyFailures(ip) {
  const now = Date.now();
  const list = (failures.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  failures.set(ip, list);
  return list.length >= 10;
}

router.post('/login', (req, res, next) => {
  try {
    const ip = req.ip;
    if (tooManyFailures(ip)) {
      return res.status(429).json({ error: 'Too many attempts. Try again in 15 minutes.' });
    }
    const { email, password } = req.body || {};
    if (!checkCredentials(email, password)) {
      failures.get(ip).push(Date.now());
      return res.status(401).json({ error: 'Wrong email or password' });
    }
    failures.delete(ip);
    const normalised = String(email).trim().toLowerCase();
    return res.json({ token: signToken(normalised), email: normalised });
  } catch (err) {
    return next(err);
  }
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ email: req.user.sub });
});

module.exports = router;
