const fs = require('fs');
const path = require('path');
const os = require('os');
const { promisify } = require('util');
const { execFile } = require('child_process');
const { downloadContentFromMessage } = require('@whiskeysockets/baileys');

const run = promisify(execFile);
const tempRoot = path.join(__dirname, 'tmp');

function escapeText(value = '') {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

async function downloadMedia(node, type) {
  const stream = await downloadContentFromMessage(node, type);
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  const buffer = Buffer.concat(chunks);
  if (!buffer.length || buffer.length > 20 * 1024 * 1024) {
    throw new Error('د میډیا اندازه ناسمه ده یا له 20MB زیاته ده.');
  }
  return buffer;
}

async function imageCommand(sock, message, jid, content, command, args = []) {
  const context =
    content.extendedTextMessage?.contextInfo ||
    content.imageMessage?.contextInfo ||
    content.videoMessage?.contextInfo ||
    content.stickerMessage?.contextInfo ||
    {};

  const quoted = context.quotedMessage || {};
  const mediaContent = Object.keys(quoted).length ? quoted : content;
  const mediaType = mediaContent.imageMessage ? 'image'
    : mediaContent.videoMessage ? 'video'
    : mediaContent.stickerMessage ? 'sticker'
    : null;

  const workDir = path.join(tempRoot, `design-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
  fs.mkdirSync(workDir, { recursive: true });

  const input = path.join(workDir, 'input');
  const output = path.join(workDir, 'output.webp');

  try {
    if (['logo', 'banner', 'avatar'].includes(command)) {
      const title = escapeText(args.join(' ').trim() || 'STA LEWANI MD');
      const isBanner = command === 'banner';
      const size = isBanner ? '1280x720' : '1000x1000';
      const fontSize = isBanner ? 78 : 90;
      const textFile = path.join(workDir, 'text.png');

      await run('magick', [
        '-background', 'none',
        '-fill', 'white',
        '-font', 'Noto Naskh Arabic',
        '-pointsize', String(fontSize),
        `pango:<span weight="bold">${title}</span>`,
        textFile
      ]);

      const base = command === 'avatar'
        ? ['-size', size, 'xc:#111827', '-fill', '#2563eb', '-draw', 'circle 500,500 500,80']
        : ['-size', size, 'gradient:#111827-#312e81'];

      await run('magick', [
        ...base,
        textFile, '-gravity', 'center', '-composite',
        '-gravity', 'south', '-fill', '#facc15',
        '-font', 'DejaVu-Sans', '-pointsize', '28',
        '-annotate', '+0+45', 'STA LEWANI MD',
        output
      ]);
    } else {
      if (!mediaType) {
        return sock.sendMessage(jid, {
          text: '❌ د دې کمانډ لپاره پر انځور یا سټیکر Reply وکړه، یا انځور ورسره ولېږه.'
        }, { quoted: message });
      }

      const node = mediaContent[`${mediaType}Message`];
      const buffer = await downloadMedia(node, mediaType);
      fs.writeFileSync(input, buffer);

      if (command === 'sticker') {
        await run('magick', [input, '-auto-orient', '-thumbnail', '512x512', '-background', 'none', '-gravity', 'center', '-extent', '512x512', '-quality', '85', output]);
      } else if (command === 'toimg') {
        const png = path.join(workDir, 'output.png');
        await run('magick', [input, '-background', 'none', '-alpha', 'on', png]);
        const image = fs.readFileSync(png);
        return sock.sendMessage(jid, { image, caption: '✅ سټیکر په انځور بدل شو.' }, { quoted: message });
      } else {
        const filters = {
          circle: ['-gravity', 'center', '-resize', '512x512^', '-extent', '512x512', '(', '+clone', '-threshold', '-1', '-negate', '-fill', 'white', '-draw', 'circle 256,256 256,10', ')', '-compose', 'CopyOpacity', '-composite'],
          blur: ['-blur', '0x8'],
          crop: ['-gravity', 'center', '-crop', '80%x80%+0+0', '+repage'],
          resize: ['-resize', '512x512'],
          enhance: ['-auto-level', '-sharpen', '0x1'],
          invert: ['-negate'],
          mirror: ['-flop'],
          gray: ['-colorspace', 'Gray'],
          wanted: ['-resize', '500x500', '-gravity', 'south', '-background', '#f5deb3', '-splice', '0x180', '-fill', '#5b2110', '-font', 'DejaVu-Sans-Bold', '-pointsize', '38', '-annotate', '+0+35', 'WANTED', '-pointsize', '22', '-annotate', '+0+90', 'STA LEWANI MD']
        };
        const filter = filters[command];
        if (!filter) return null;
        await run('magick', [input, '-auto-orient', ...filter, output]);
      }
    }

    const result = fs.readFileSync(output);
    if (command === 'sticker') {
      return sock.sendMessage(jid, { sticker: result }, { quoted: message });
    }
    return sock.sendMessage(jid, {
      image: result,
      caption: `✅ ${command.toUpperCase()} جوړ شو.`
    }, { quoted: message });
  } catch (error) {
    console.error('DESIGN TOOL ERROR:', command, error.message);
    return sock.sendMessage(jid, {
      text: `❌ د ${command} کمانډ کې ستونزه راغله: ${error.message}`
    }, { quoted: message });
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true });
  }
}

const designCommands = [
  'logo', 'banner', 'avatar', 'sticker', 'toimg',
  'circle', 'wanted', 'blur', 'crop', 'resize',
  'enhance', 'invert', 'mirror', 'gray'
];

module.exports = { imageCommand, designCommands };
