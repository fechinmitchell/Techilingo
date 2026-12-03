const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const TOKEN_TTL = '30d';

function secret() {
  const s = process.env.JWT_SECRET;
  if (!s) throw Object.assign(new Error('Server is missing JWT_SECRET'), { status: 500 });
  return s;
}

// Constant-time string comparison so the password check doesn't leak timing.
function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

function checkCredentials(email, password) {
  const expectedEmail = (process.env.APP_EMAIL || '').trim().toLowerCase();
  const expectedPassword = process.env.APP_PASSWORD || '';
  if (!expectedEmail || !expectedPassword) {
    throw Object.assign(new Error('Server is missing APP_EMAIL or APP_PASSWORD'), { status: 500 });
  }
  const emailOk = safeEqual(String(email || '').trim().toLowerCase(), expectedEmail);
  const passOk = safeEqual(password || '', expectedPassword);
  return emailOk && passOk;
}

function signToken(email) {
  return jwt.sign({ sub: email }, secret(), { expiresIn: TOKEN_TTL });
}

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Not logged in' });
  try {
    req.user = jwt.verify(token, secret());
    return next();
  } catch {
    return res.status(401).json({ error: 'Session expired, please log in again' });
  }
}

module.exports = { checkCredentials, signToken, requireAuth };
