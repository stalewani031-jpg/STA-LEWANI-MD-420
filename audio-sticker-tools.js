const fs = require('fs');
const os = require('os');
const path = require('path');
const { promisify } = require('util');
const { execFile } = require('child_process');
const { downloadContentFromMessage } = require('@whiskeysockets/baileys');

const run = promisify(execFile);

function unwrap(message = {}) {
  let current = message;
  while (current.ephemeralMessage?.message ||
         current.viewOnceMessage?.message ||
         current.viewOnceMessageV2?.message) {
    current = current.ephemeralMessage?.message ||
      current.viewOnceMessage?.message ||
      current.viewOnceMessageV2?.message;
  }
  return current;
}

async function audioSticker(sock, message) {
  const jid = message.key.remoteJid;
  const content = unwrap(message.message);
  const context = content.extendedTextMessage?.contextInfo || {};
  const quoted = unwrap(context.quotedMessage || {});
  const audio = content.audioMessage || quoted.audioMessage;

  if (!audio) {
    return sock.sendMessage(jid, {
      text: '╭━━〔 🎵 STA LEWANI MD 〕━━╮\n\n🎙️ پر غږیز پیغام Reply وکړه.\n\n`.audiosticker`\n\n╰━━━━━━━━━━━━━━━━━━╯'
    }, { quoted: message });
  }

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sta-audiosticker-'));
  const input = path.join(dir, 'audio.ogg');
  const png = path.join(dir, 'wave.png');
  const output = path.join(dir, 'sticker.webp');

  try {
    const stream = await downloadContentFromMessage(audio, 'audio');
    const chunks = [];
    let size = 0;

    for await (const chunk of stream) {
      size += chunk.length;
      if (size > 20 * 1024 * 1024) throw new Error('غږ له 20MB زیات دی.');
      chunks.push(chunk);
    }

    fs.writeFileSync(input, Buffer.concat(chunks));

    await run('ffmpeg', [
      '-y', '-i', input,
      '-filter_complex',
      'showwaves=s=440x300:mode=cline:rate=25:colors=0xFACC15,format=rgba',
      '-frames:v', '1', png
    ]);

    await run('magick', [
      '-size', '512x512', 'xc:#111827',
      '(', png, '-resize', '440x300', ')',
      '-gravity', 'center', '-composite',
      '-gravity', 'north', '-fill', '#FACC15',
      '-font', 'DejaVu-Sans-Bold', '-pointsize', '30',
      '-annotate', '+0+48', 'STA LEWANI MD',
      '-gravity', 'south', '-fill', 'white',
      '-font', 'DejaVu-Sans', '-pointsize', '22',
      '-annotate', '+0+42', 'AUDIO WAVE',
      '-define', 'webp:lossless=false',
      '-quality', '82', output
    ]);

    const sticker = fs.readFileSync(output);
    if (sticker.length > 500 * 1024) throw new Error('سټیکر ډېر لوی جوړ شو.');

    return await sock.sendMessage(jid, { sticker }, { quoted: message });
  } catch (error) {
    console.error('AUDIO STICKER ERROR:', error.message);
    return sock.sendMessage(jid, {
      text: '❌ د غږ سټیکر جوړ نه شو. بل غږیز پیغام وازمویه.'
    }, { quoted: message });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

module.exports = { audioSticker };
