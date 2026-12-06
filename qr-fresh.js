const {
  default: makeWASocket,
  useMultiFileAuthState,
  Browsers,
  DisconnectReason
} = require('@whiskeysockets/baileys');

const pino = require('pino');
const qrcode = require('qrcode-terminal');
const { handleMessage } = require('./message-handler');

let stopping = false;
let reconnectTimer;

async function start() {
  if (stopping) return;

  const { state, saveCreds } =
    await useMultiFileAuthState('./sessions/qr-fresh');

  const sock = makeWASocket({
    auth: state,
    logger: pino({ level: 'silent' }),
    browser: Browsers.macOS('Desktop'),
    printQRInTerminal: false,
    syncFullHistory: false,
    markOnlineOnConnect: false
  });

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return;

    for (const message of messages) {
      try {
        await handleMessage(sock, message);
      } catch (error) {
        console.error('COMMAND ERROR:', error.message);
      }
    }
  });

  sock.ev.on('connection.update', (update) => {
    if (update.qr) {
      console.log('\nSTA LEWANI MD - QR CODE');
      qrcode.generate(update.qr, { small: true });
      console.log('QR د WhatsApp له Linked Devices څخه Scan کړه.');
    }

    if (update.connection === 'open') {
      console.log('WhatsApp CONNECTED successfully!');
    }

    if (update.connection === 'close' && !stopping) {
      const code = update.lastDisconnect?.error?.output?.statusCode;

      console.log('Connection closed. Code:', code);

      if ([
        DisconnectReason.loggedOut,
        DisconnectReason.forbidden,
        DisconnectReason.badSession,
        DisconnectReason.connectionReplaced
      ].includes(code)) {
        console.log('Session requires manual attention.');
        return;
      }

      console.log('Reconnecting in 3 seconds...');
      reconnectTimer = setTimeout(start, 3000);
    }
  });
}

process.on('SIGINT', () => {
  stopping = true;
  clearTimeout(reconnectTimer);
  console.log('\nQR test stopped.');
  process.exit(0);
});

start().catch(error => {
  console.error('QR ERROR:', error.message);
});
