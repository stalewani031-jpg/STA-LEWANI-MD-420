const fs = require('fs');
const os = require('os');
const path = require('path');
const { promisify } = require('util');
const { downloadContentFromMessage } = require('@whiskeysockets/baileys');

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

async function downloadAudio(audio) {
  const stream = await downloadContentFromMessage(audio, 'audio');
  const chunks = [];
  let size = 0;

  for await (const chunk of stream) {
    size += chunk.length;
    if (size > 20 * 1024 * 1024) {
      throw new Error('غږ باید له 20MB کم وي.');
    }
    chunks.push(chunk);
  }

  return Buffer.concat(chunks);
}

async function runVoiceToText(sock, message, groq) {
  if (!groq) {
    return sock.sendMessage(message.key.remoteJid, {
      text: '❌ د AI خدمت اوس فعال نه دی.'
    }, { quoted: message });
  }

  const jid = message.key.remoteJid;
  const content = unwrap(message.message);
  const context = content.extendedTextMessage?.contextInfo ||
    content.imageMessage?.contextInfo || {};

  const quoted = unwrap(context.quotedMessage || {});
  const audio = content.audioMessage || quoted.audioMessage;

  if (!audio) {
    return sock.sendMessage(jid, {
      text: '╭━━〔 🎙️ STA LEWANI MD 〕━━╮\n\nغږیز پیغام Reply کړه یا یې له کمانډ سره واستوه.\n\n`.voicetotext`\n`.transcribe`\n\n╰━━━━━━━━━━━━━━━━━━╯'
    }, { quoted: message });
  }

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sta-voice-'));
  const input = path.join(dir, 'voice.ogg');

  try {
    const buffer = await downloadAudio(audio);
    fs.writeFileSync(input, buffer);

    const result = await groq.audio.transcriptions.create({
      file: fs.createReadStream(input),
      model: 'whisper-large-v3-turbo',
      response_format: 'text'
    });

    const transcript = typeof result === 'string'
      ? result.trim()
      : String(result.text || '').trim();

    if (!transcript) throw new Error('متن ترلاسه نه شو.');

    return await sock.sendMessage(jid, {
      text: `╭━━〔 🎙️ STA LEWANI MD 〕━━╮\n\n📝 *د غږ متن:*\n\n${transcript}\n\n╰━━━━━━〔 ✦ 〕━━━━━━╯`
    }, { quoted: message });
  } catch (error) {
    console.error('VOICE TRANSCRIPTION ERROR:', error.message);
    return sock.sendMessage(jid, {
      text: '❌ غږ په متن بدل نه شو. د انټرنېټ، Groq API او د غږ اندازه وګوره.'
    }, { quoted: message });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

module.exports = { runVoiceToText };
