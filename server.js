import 'dotenv/config.js';
import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sosHandler from './api/sos.js';
import aiHandler from './api/ai.js';
import { getPublicState, saveCheckIn, saveRiskSnapshot } from './api/store.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT || 3001);
const requireApiAuth = process.env.REQUIRE_API_AUTH === 'true';
const sessionSecret = process.env.SESSION_SECRET;
const distPath = path.join(__dirname, 'dist');
const allowedOrigins = (process.env.SAKHI_ALLOWED_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
const sessionCookieName = 'sakhi_session';
const sessionMaxAgeMs = 24 * 60 * 60 * 1000;
const isProduction = process.env.NODE_ENV === 'production';

app.set('trust proxy', 1);
app.use(cors({
  credentials: true,
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error('Origin not allowed by CORS'));
  }
}));
app.use(express.json());

function parseCookies(header = '') {
  return Object.fromEntries(
    header
      .split(';')
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const index = part.indexOf('=');
        return index === -1
          ? [part, '']
          : [part.slice(0, index), decodeURIComponent(part.slice(index + 1))];
      })
  );
}

function sendServerError(res, message) {
  return res.status(500).json({
    success: false,
    message
  });
}

function signSession(value) {
  if (!sessionSecret) {
    throw new Error('SESSION_SECRET is required to sign sessions');
  }

  return crypto.createHmac('sha256', sessionSecret).update(value).digest('base64url');
}

function createSessionCookie() {
  const value = `${Date.now()}.${crypto.randomUUID()}`;
  return `${value}.${signSession(value)}`;
}

function hasValidSession(req) {
  const cookie = parseCookies(req.get('cookie') || '')[sessionCookieName] || '';
  const parts = cookie.split('.');
  if (parts.length !== 3) return false;

  const [issuedAt, nonce, signature] = parts;
  const value = `${issuedAt}.${nonce}`;
  const expected = signSession(value);
  const issuedMs = Number(issuedAt);
  const signatureBytes = Buffer.from(signature);
  const expectedBytes = Buffer.from(expected);

  return Number.isFinite(issuedMs)
    && Date.now() - issuedMs <= sessionMaxAgeMs
    && signatureBytes.length === expectedBytes.length
    && crypto.timingSafeEqual(signatureBytes, expectedBytes);
}

function setSessionCookie(res) {
  const attrs = [
    `${sessionCookieName}=${encodeURIComponent(createSessionCookie())}`,
    'HttpOnly',
    'SameSite=Strict',
    'Path=/',
    `Max-Age=${Math.floor(sessionMaxAgeMs / 1000)}`
  ];

  if (isProduction || process.env.COOKIE_SECURE === 'true') {
    attrs.push('Secure');
  }

  res.setHeader('Set-Cookie', attrs.join('; '));
}

function ensureSession(req, res, next) {
  if (!sessionSecret) {
    return next();
  }

  if (!hasValidSession(req)) {
    setSessionCookie(res);
  }

  return next();
}

app.use(ensureSession);

if (isProduction && requireApiAuth && !sessionSecret) {
  throw new Error('SESSION_SECRET must be set when REQUIRE_API_AUTH=true in production');
}

app.use('/api', (req, res, next) => {
  if (req.path === '/health' || req.path === '/state' || !requireApiAuth) {
    return next();
  }

  if (!sessionSecret || !hasValidSession(req)) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized API request'
    });
  }

  return next();
});

const sosLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 3,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many SOS requests. Please try again later.'
  }
});

const aiLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many AI requests. Please try again later.'
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'sakhi-api',
    authRequired: requireApiAuth,
    timestamp: new Date().toISOString()
  });
});

app.get('/api/state', async (req, res) => {
  try {
    const state = await getPublicState();
    res.json({
      success: true,
      state
    });
  } catch (error) {
    console.error('State handler error:', error);
    return sendServerError(res, 'Failed to load persisted state');
  }
});

app.post('/api/checkins', async (req, res) => {
  try {
    if (!req.body?.status) {
      return res.status(400).json({
        success: false,
        message: 'Check-in status is required'
      });
    }

    const checkIn = await saveCheckIn(req.body);
    const state = await getPublicState();

    return res.status(201).json({
      success: true,
      checkIn,
      state
    });
  } catch (error) {
    console.error('Check-in handler error:', error);
    return sendServerError(res, 'Failed to save check-in');
  }
});

app.post('/api/risk-snapshots', async (req, res) => {
  try {
    const snapshot = await saveRiskSnapshot(req.body);
    res.status(201).json({
      success: true,
      snapshot
    });
  } catch (error) {
    console.error('Risk snapshot handler error:', error);
    return sendServerError(res, 'Failed to save risk snapshot');
  }
});

// SOS endpoint
app.post('/api/sos', sosLimiter, async (req, res) => {
  try {
    await sosHandler(req, res);
  } catch (error) {
    console.error('SOS handler error:', error);
    return sendServerError(res, 'Failed to send SOS');
  }
});

// AI Safety Assistant endpoint
app.post('/api/ai', aiLimiter, async (req, res) => {
  try {
    await aiHandler(req, res);
  } catch (error) {
    console.error('AI handler error:', error);
    return sendServerError(res, 'Failed to get AI response');
  }
});

if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));

  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    return res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📡 API endpoints available`);
});
