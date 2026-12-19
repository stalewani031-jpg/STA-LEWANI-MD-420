require('dotenv').config();
const express = require('express');
const path = require('path');
const { createPairingSession, restoreSessions, activeSessions } = require('./pairing');

const app = express();
app.set('trust proxy', 1);
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));

require('./dashboard')(app, activeSessions);

const ipRequests = new Map();
const numberRequests = new Map();

const IP_LIMIT = 5;
const IP_WINDOW = 15 * 60 * 1000;
const NUMBER_WAIT = 2 * 60 * 1000;

app.get('/health', (req, res) => {
  res.json({
    status: 'online',
    name: 'STA LEWANI MD PUBLIC'
  });
});

app.get('/api/status', (req, res) => {
  const sessions = [...activeSessions.values()];
  const connected = sessions.filter(session => session.connectionStatus === 'connected').length;

  res.json({
    status: 'online',
    name: 'STA LEWANI MD',
    uptime: Math.floor(process.uptime()),
    timestamp: Date.now()
  });
});

app.post('/pair', async (req, res) => {
  const number = String(req.body?.number || '').replace(/\D/g, '');
  const server = req.body?.server;

  if (server !== 'main') {
    return res.status(400).json({ error: 'Invalid server selected.' });
  }

  if (!/^\d{10,15}$/.test(number)) {
    return res.status(400).json({ error: 'Invalid WhatsApp number.' });
  }

  const now = Date.now();
  const ip = req.ip || 'unknown';
  const previous = ipRequests.get(ip);

  if (previous && now - previous.start < IP_WINDOW && previous.count >= IP_LIMIT) {
    return res.status(429).json({ error: 'Too many requests. Try again later.' });
  }

  if (!previous || now - previous.start >= IP_WINDOW) {
    ipRequests.set(ip, { start: now, count: 1 });
  } else {
    previous.count++;
  }

  const lastRequest = numberRequests.get(number) || 0;

  if (now - lastRequest < NUMBER_WAIT) {
    return res.status(429).json({ error: 'Please wait before requesting another code.' });
  }

  numberRequests.set(number, now);

  try {
    const code = await createPairingSession(number);
    res.json({ code });
  } catch (error) {
    numberRequests.delete(number);
    res.status(503).json({ error: error.message || 'Pairing failed. Try again later.' });
  }
});

restoreSessions()
  .then(count => {
    console.log('RESTORED SESSIONS:', count);
    app.listen(PORT, '0.0.0.0', () => {
      console.log('STA LEWANI MD PUBLIC running on port ' + PORT);
    });
  })
  .catch(error => {
    console.error('SESSION RESTORE FAILED:', error.message);
  });
