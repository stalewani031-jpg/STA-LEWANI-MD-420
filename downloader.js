const downloaderTranslations = require('./downloader-translations');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFile } = require('child_process');
const { promisify } = require('util');

const run = promisify(execFile);

async function downloadMedia(command, input, sock, jid, lang = 'ps') {
  const t = downloaderTranslations[lang] || downloaderTranslations.ps;
  if (!input) {
    return sock.sendMessage(jid, {
      text: '${t.linkPrompt}'
    });
  }

  const audioCommands = ['play', 'song', 'ytmp3'];
  const isAudio = audioCommands.includes(command);

  if (!isAudio && !/^https?:\/\//i.test(input)) {
    return sock.sendMessage(jid, {
      text: '${t.invalidLink}'
    });
  }

  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'sta-lewani-'));
  const output = path.join(folder, '%(title).80s.%(ext)s');

  try {
    await sock.sendMessage(jid, {
      text: '${t.downloading}'
    });

    const target = isAudio ? 'ytsearch1:' + input : input;
    const args = [
      '--no-playlist',
      '--max-filesize', '50M',
      '--no-warnings',
      '-o', output
    ];

    if (isAudio) {
      args.push('-x', '--audio-format', 'mp3');
    } else {
      args.push('-f', 'best[filesize<50M]/best', '--merge-output-format', 'mp4');
    }

    args.push(target);

    await run('yt-dlp', args, { timeout: 180000 });

    const files = fs.readdirSync(folder);
    if (!files.length) throw new Error('No media file');

    const file = path.join(folder, files[0]);
    const stat = fs.statSync(file);

    if (stat.size > 50 * 1024 * 1024) {
      throw new Error('Media exceeds 50MB');
    }

    await sock.sendMessage(jid, isAudio
      ? {
          audio: fs.readFileSync(file),
          mimetype: 'audio/mpeg',
          fileName: 'STA-LEWANI-MD.mp3'
        }
      : {
          video: fs.readFileSync(file),
          mimetype: 'video/mp4',
          caption: `✅ STA LEWANI MD — ${t.video}`
        }
    );
  } catch (error) {
    console.error('DOWNLOAD ERROR:', error.message);
    await sock.sendMessage(jid, {
      text: '${t.failed}'
    });
  } finally {
    fs.rmSync(folder, { recursive: true, force: true });
  }
}

module.exports = { downloadMedia };
