const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');

module.exports = function(app, activeSessions) {
  const PASSWORD = process.env.DASHBOARD_PASSWORD || '';
  const SECRET = crypto.createHash('sha256').update(PASSWORD).digest();
  const modeFile = path.join(__dirname, 'data', 'bot-mode.json');
  const attempts = new Map();

  function token() {
    const time = Date.now().toString();
    const sig = crypto.createHmac('sha256', SECRET).update(time).digest('hex');
    return time + '.' + sig;
  }

  function authorized(req) {
    if (!PASSWORD) return false;
    const cookie = (req.headers.cookie || '').split(';').map(x => x.trim()).find(x => x.startsWith('sta_dashboard='));
    if (!cookie) return false;
    const value = decodeURIComponent(cookie.slice(14));
    const [time, sig] = value.split('.');
    if (!time || !sig || Date.now() - Number(time) > 12 * 60 * 60 * 1000) return false;
    const expected = crypto.createHmac('sha256', SECRET).update(time).digest('hex');
    return sig.length === expected.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  }

  function guard(req, res, next) {
    if (!authorized(req)) return res.status(401).json({ error: 'Unauthorized' });
    next();
  }

  app.get('/dashboard', (req, res) => res.sendFile(path.join(__dirname, 'public', 'dashboard.html')));

  app.post('/api/dashboard/login', (req, res) => {
    const ip = req.ip || 'unknown';
    const now = Date.now();
    let a = attempts.get(ip) || { count: 0, start: now };
    if (now - a.start > 5 * 60 * 1000) a = { count: 0, start: now };
    if (a.count >= 5) return res.status(429).json({ error: 'Too many attempts' });
    a.count++;
    attempts.set(ip, a);

    const supplied = Buffer.from(String(req.body?.password || ''));
    const actual = Buffer.from(PASSWORD);
    if (!PASSWORD || supplied.length !== actual.length || !crypto.timingSafeEqual(supplied, actual)) {
      return res.status(401).json({ error: 'Wrong password' });
    }

    attempts.delete(ip);
    res.setHeader('Set-Cookie', `sta_dashboard=${encodeURIComponent(token())}; HttpOnly; SameSite=Strict; Path=/; Max-Age=43200${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`);
    res.json({ success: true });
  });

  app.post('/api/dashboard/logout', (req, res) => {
    res.setHeader('Set-Cookie', 'sta_dashboard=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0');
    res.json({ success: true });
  });

  app.get('/api/dashboard/status', guard, (req, res) => {
    let mode = 'public';
    try { mode = JSON.parse(fs.readFileSync(modeFile, 'utf8')).mode || 'public'; } catch {}
    const mem = process.memoryUsage();
    res.json({
      online: true,
      mode,
      activeSessions: activeSessions.size,
      maxSessions: 10,
      ai: Boolean(process.env.GROQ_API_KEY),
      uptime: Math.floor(process.uptime()),
      memory: Math.round(mem.rss / 1024 / 1024),
      totalMemory: Math.round(os.totalmem() / 1024 / 1024),
      freeMemory: Math.round(os.freemem() / 1024 / 1024),
      cpu: os.loadavg()[0].toFixed(2),
      platform: os.platform()
    });
  });


  app.get('/api/dashboard/connections', guard, (req, res) => {
    const states = [...activeSessions.values()].map(s => s.connectionStatus || 'connecting');
    let status = 'disconnected';

    if (states.length && states.every(s => s === 'connected')) {
      status = 'connected';
    } else if (states.some(s => s === 'connecting' || s === 'reconnecting')) {
      status = 'reconnecting';
    } else if (states.some(s => s === 'connected')) {
      status = 'connected';
    }

    res.json({ status });
  });


  function safeLog(file) {
    try {
      const fd = fs.openSync(file, 'r');
      const size = fs.fstatSync(fd).size;
      const length = Math.min(size, 32768);
      const buffer = Buffer.alloc(length);
      fs.readSync(fd, buffer, 0, length, size - length);
      fs.closeSync(fd);
      return buffer.toString('utf8').split(/\r?\n/).slice(-40).map(line => {
        if (/(creds|session|private.?key|advSecret|authorization|password|api.?key|token|secret|GAME DEBUG|AI REPLY DEBUG|jid|sender|stanzaId|quotedTypes|botId|botIds|"text"|"answer"|@s\.whatsapp\.net|@lid|@g\.us|@newsletter|_chains|chainKey|registrationId|currentRatchet|ephemeralKey|privKey|pubKey|rootKey|remoteIdentityKey|baseKey|messageKeys|pendingPreKey|indexInfo|Buffer)/i.test(line)) return '[PRIVATE ACTIVITY HIDDEN]';
        for (const key of ['GROQ_API_KEY','DASHBOARD_PASSWORD','OWNER_NUMBER','OWNER_NUMBERS']) {
          const value = process.env[key];
          if (value) line = line.split(value).join('[REDACTED]');
        }
        return line
          .replace(/\b\d{10,15}\b/g, '[NUMBER]')
          .replace(/\b[a-f0-9]{24,}\b/gi, '[ID]');
      }).join('\n');
    } catch { return 'No log data available.'; }
  }

  app.get('/api/dashboard/logs', guard, (req, res) => {
    const dir = path.join(os.homedir(), '.pm2', 'logs');
    res.json({
      live: safeLog(path.join(dir, 'sta-lewani-md-out.log')),
      errors: safeLog(path.join(dir, 'sta-lewani-md-error.log'))
    });
  });

  app.post('/api/dashboard/mode', guard, (req, res) => {
    const mode = req.body?.mode;
    if (!['public', 'private', 'inbox'].includes(mode)) {
      return res.status(400).json({ error: 'Invalid mode' });
    }
    fs.writeFileSync(modeFile, JSON.stringify({ mode }, null, 2));
    res.json({ success: true, mode });
  });
};
