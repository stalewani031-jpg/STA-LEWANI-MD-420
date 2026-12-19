const fs = require("fs");
const path = require('path');
const crypto = require('crypto');
const pino = require('pino');
const { handleMessage } = require('./message-handler');
const { handleGroupParticipantsUpdate } = require('./welcome-tools');

const {
  default: makeWASocket,
  useMultiFileAuthState,
  Browsers,
  DisconnectReason
} = require('@whiskeysockets/baileys');

const activeSessions = new Map();
const MAX_SESSIONS = 10;

const AUTO_REACTION_CHANNELS = [
  '0029VbC2BV49hXF7hxSRf90L',
  '0029Vb7nnGCATRSlTZaQfu2k'
];

async function setupChannelAutoReactions(sock, session) {
  if (session.channelSetupSocket === sock) return;
  session.channelSetupSocket = sock;

  for (const code of AUTO_REACTION_CHANNELS) {
    try {
      const metadata = await sock.newsletterMetadata('invite', code);
      if (!metadata?.id) continue;

      await sock.newsletterFollow(metadata.id);
      await sock.subscribeNewsletterUpdates(metadata.id);
      session.channelReactionJids.add(metadata.id);
      console.log('CHANNEL READY:', metadata.id);
    } catch (error) {
      console.error('CHANNEL SETUP ERROR:', error.message);
    }
  }
}

function createSocket(number, session) {
  if (session.stopped) return;
  session.connectionStatus = 'connecting';

  const sock = makeWASocket({
    auth: session.state,
    logger: pino({ level: 'error' }),
    printQRInTerminal: false,
    browser: Browsers.macOS('Desktop'),
    markOnlineOnConnect: false,
    syncFullHistory: false
  });

  session.sock = sock;
  const socket = sock;
  sock.ev.on('creds.update', session.saveCreds);

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    console.log('MESSAGE EVENT:', type, (messages || []).map(m => ({
      fromMe: !!m.key?.fromMe,
      jid: m.key?.remoteJid,
      contentType: Object.keys(m.message || {})
    })));
    if (type !== 'notify') return;

    for (const message of messages) {
      try {
        await handleMessage(sock, message);
      } catch (error) {
        console.error('COMMAND ERROR:', error.message);
      }
    }
  });


  sock.ev.on('messages.upsert', async ({ messages }) => {
    for (const message of messages) {
      const jid = message.key?.remoteJid;
      const serverId = message.key?.id;
      if (message.key?.fromMe || !jid || !serverId) continue;
      if (!session.channelReactionJids?.has(jid)) continue;

      const key = `${jid}:${serverId}`;
      if (session.channelReactedMessages.has(key)) continue;
      session.channelReactedMessages.add(key);

      try {
        await sock.newsletterReactMessage(jid, serverId, '❤️');
        console.log('CHANNEL REACTION SENT:', jid, serverId);
      } catch (error) {
        console.error('CHANNEL REACTION ERROR:', error.message);
      }
    }
  });

  sock.ev.on('group-participants.update', async (update) => {
    try {
      await handleGroupParticipantsUpdate(sock, update);
    } catch (error) {
      console.error('WELCOME EVENT ERROR:', error.message);
    }
  });

  sock.ev.on('connection.update', async (update) => {
    if (session.stopped || session.sock !== socket) return;

    if (update.connection === 'open') {
      session.connectionStatus = 'connected';
      session.lastConnectedAt = Date.now();
      session.reconnectAttempts = 0;
      console.log('STA LEWANI MD connected:', number);
      session.channelReactionJids ||= new Set();
      session.channelReactedMessages ||= new Set();
      setupChannelAutoReactions(sock, session).catch(error => {
        console.error('CHANNEL SETUP ERROR:', error.message);
      });

    }

    if (update.qr && !session.codeRequested &&
        !session.state.creds.registered) {
      session.codeRequested = true;

      try {
        await new Promise(resolve => setTimeout(resolve, 1500));

        if (session.stopped || session.sock !== socket) return;

        const code = await sock.requestPairingCode(number);

        if (!session.pairingSettled) {
          session.pairingSettled = true;
          clearTimeout(session.pairingTimer);
          session.resolvePairing(code);
        }
      } catch (error) {
        if (!session.pairingSettled) {
          session.pairingSettled = true;
          clearTimeout(session.pairingTimer);
          session.rejectPairing(error);
        }

        session.stopped = true;
        session.connectionStatus = 'disconnected';
        activeSessions.delete(number);
        sock.end();
      }
    }

    if (update.connection === 'close') {
      if (session.stopped) return;
      session.connectionStatus = 'reconnecting';

      const statusCode =
        update.lastDisconnect?.error?.output?.statusCode;

      console.log('WhatsApp disconnected:', number, statusCode);
      console.error('DISCONNECT DETAILS:', update.lastDisconnect?.error);

      if (
        statusCode === DisconnectReason.loggedOut ||
        statusCode === DisconnectReason.forbidden ||
        statusCode === DisconnectReason.badSession ||
        statusCode === DisconnectReason.connectionReplaced
      ) {
        session.stopped = true;
        session.connectionStatus = 'disconnected';
        activeSessions.delete(number);

        if (!session.pairingSettled) {
          session.pairingSettled = true;
          clearTimeout(session.pairingTimer);
          session.rejectPairing(
            new Error('WhatsApp session is no longer valid.')
          );
        }

        return;
      }

      session.reconnectAttempts++;

      const delay = statusCode === DisconnectReason.restartRequired
        ? 500
        : Math.min(2000 * (2 ** Math.min(session.reconnectAttempts - 1, 5)), 60000);

      clearTimeout(session.reconnectTimer);

      session.reconnectTimer = setTimeout(() => {
        if (!session.stopped) {
          createSocket(number, session);
        }
      }, delay);
    }
  });
}

async function createPairingSession(number) {
  if (activeSessions.has(number)) {
    throw new Error('This number already has an active session.');
  }

  if (activeSessions.size >= MAX_SESSIONS) {
    throw new Error('Server is busy. Try again later.');
  }

  const id = crypto.createHash('sha256')
    .update(number)
    .digest('hex');

  const folder = path.join(__dirname, 'sessions', id);

  const session = {
    sock: null,
    state: null,
    saveCreds: null,
    stopped: false,
    codeRequested: false,
    pairingSettled: false,
    pairingTimer: null,
    reconnectTimer: null,
    reconnectAttempts: 0,
    connectionStatus: 'connecting',
    lastConnectedAt: null,
    resolvePairing: null,
    rejectPairing: null,
    channelReactionJids: new Set(),
    channelReactedMessages: new Set()
  };

  activeSessions.set(number, session);

  try {
    const auth = await useMultiFileAuthState(folder);

    session.state = auth.state;
    session.saveCreds = auth.saveCreds;

    const pairingPromise = new Promise((resolve, reject) => {
      session.resolvePairing = resolve;
      session.rejectPairing = reject;

      session.pairingTimer = setTimeout(() => {
        if (session.pairingSettled) return;

        session.pairingSettled = true;
        session.stopped = true;
        session.connectionStatus = 'disconnected';
        activeSessions.delete(number);

        clearTimeout(session.reconnectTimer);

        if (session.sock) session.sock.end();

        reject(new Error('Pairing request timed out.'));
      }, 45000);
    });

    createSocket(number, session);

    return await pairingPromise;
  } catch (error) {
    session.stopped = true;
    clearTimeout(session.pairingTimer);
    clearTimeout(session.reconnectTimer);

    if (activeSessions.get(number) === session) {
      activeSessions.delete(number);
    }

    if (session.sock) session.sock.end();

    throw error;
  }
}


async function restoreSessions() {
  const root = path.join(__dirname, 'sessions');
  if (!fs.existsSync(root)) return 0;
  let restored = 0;

  for (const name of fs.readdirSync(root)) {
    if (!/^[a-f0-9]{64}$/.test(name) && !['qr-fresh', 'qr-main'].includes(name)) continue;
    if (activeSessions.size >= MAX_SESSIONS) break;

    try {
      const auth = await useMultiFileAuthState(path.join(root, name));
      const creds = auth.state.creds;
      if (!creds.me?.id) continue;

      const number = creds.me.id.split('@')[0].split(':')[0].replace(/\D/g, '');
      if (!/^\d{10,15}$/.test(number) || activeSessions.has(number)) continue;

      const session = {
        sock: null, state: auth.state, saveCreds: auth.saveCreds,
        stopped: false, codeRequested: true, pairingSettled: true,
        pairingTimer: null, reconnectTimer: null, reconnectAttempts: 0,
        connectionStatus: 'connecting', lastConnectedAt: null,
        resolvePairing: null, rejectPairing: null,
    channelReactionJids: new Set(),
    channelReactedMessages: new Set()
      };

      activeSessions.set(number, session);
      createSocket(number, session);
      restored++;
    } catch (error) {
      console.error('SESSION RESTORE ERROR:', error.message);
    }
  }
  return restored;
}

module.exports = { createPairingSession, restoreSessions, activeSessions };
