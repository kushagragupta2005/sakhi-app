import 'dotenv/config.js';
import express from 'express';
import cors from 'cors';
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
const authToken = process.env.APP_AUTH_TOKEN;
const distPath = path.join(__dirname, 'dist');

app.use(cors());
app.use(express.json());

app.use('/api', (req, res, next) => {
  if (req.path === '/health' || !requireApiAuth) {
    return next();
  }

  const header = req.get('authorization') || '';
  const bearerToken = header.startsWith('Bearer ') ? header.slice(7) : '';
  const requestToken = req.get('x-sakhi-token') || bearerToken;

  if (!authToken || requestToken !== authToken) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized API request'
    });
  }

  return next();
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
    res.status(500).json({
      success: false,
      message: 'Failed to load persisted state',
      error: error.message
    });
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
    return res.status(500).json({
      success: false,
      message: 'Failed to save check-in',
      error: error.message
    });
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
    res.status(500).json({
      success: false,
      message: 'Failed to save risk snapshot',
      error: error.message
    });
  }
});

// SOS endpoint
app.post('/api/sos', async (req, res) => {
  try {
    await sosHandler(req, res);
  } catch (error) {
    console.error('SOS handler error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send SOS',
      error: error.message
    });
  }
});

// AI Safety Assistant endpoint
app.post('/api/ai', async (req, res) => {
  try {
    await aiHandler(req, res);
  } catch (error) {
    console.error('AI handler error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get AI response',
      error: error.message
    });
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
