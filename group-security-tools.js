const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, 'data', 'group-security.json');
const activity = new Map();

function readData() {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return {};
  }
}

function saveData(data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

function clean(value) {
  return String(value || '').split(':')[0].split('@')[0].toLowerCase();
}

async function handleGroupSecurity(sock, message, context) {
  const { jid, sender, text, command, args, isOwner, isGroup } = context;
  if (!isGroup) return false;

  const commands = ['antispam', 'antiflood', 'antibot', 'antitag', 'lockgroup', 'unlockgroup'];
  const data = readData();
  data[jid] ||= {};

  let metadata;
  const getMetadata = async () => metadata || (metadata = await sock.groupMetadata(jid));

  const isAdmin = async () => {
    const meta = await getMetadata();
    const ids = new Set([clean(sender)]);
    if (String(sender).endsWith('@lid') && sock.signalRepository?.lidMapping?.getPNForLID) {
      try { ids.add(clean(await sock.signalRepository.lidMapping.getPNForLID(sender))); } catch {}
    }
    const member = meta.participants.find(p =>
      ids.has(clean(p.id)) || ids.has(clean(p.lid)) || ids.has(clean(p.phoneNumber))
    );
    return !!member?.admin || isOwner;
  };

  const botIsAdmin = async () => {
    const meta = await getMetadata();
    const ids = new Set([clean(sock.user?.id), clean(sock.user?.lid)]);
    try {
      if (sock.user?.id?.endsWith('@s.whatsapp.net') && sock.signalRepository?.lidMapping?.getLIDForPN)
        ids.add(clean(await sock.signalRepository.lidMapping.getLIDForPN(sock.user.id)));
      if (sock.user?.id?.endsWith('@lid') && sock.signalRepository?.lidMapping?.getPNForLID)
        ids.add(clean(await sock.signalRepository.lidMapping.getPNForLID(sock.user.id)));
    } catch {}
    return meta.participants.some(p =>
      (ids.has(clean(p.id)) || ids.has(clean(p.lid)) || ids.has(clean(p.phoneNumber))) && p.admin
    );
  };

  if (commands.includes(command)) {
    if (!(await isAdmin()))
      return sock.sendMessage(jid, { text: '❌ یوازې د ګروپ اډمین دا تنظیم بدلولی شي.' }, { quoted: message });

    if (command === 'lockgroup' || command === 'unlockgroup') {
      if (!(await botIsAdmin()))
        return sock.sendMessage(jid, { text: '❌ لومړی بوټ د ګروپ اډمین کړه.' }, { quoted: message });

      const lock = command === 'lockgroup';
      await sock.groupSettingUpdate(jid, lock ? 'announcement' : 'not_announcement');
      return sock.sendMessage(jid, {
        text: lock
          ? '╭━━〔 🛡️ STA LEWANI MD 〕━━╮\n│ 🔒 ګروپ یوازې د اډمینانو لپاره بند شو.\n╰━━━━━━━━━━━━━━━━━━╯'
          : '╭━━〔 🛡️ STA LEWANI MD 〕━━╮\n│ 🔓 ګروپ د ټولو غړو لپاره خلاص شو.\n╰━━━━━━━━━━━━━━━━━━╯'
      }, { quoted: message });
    }

    const mode = (args[0] || '').toLowerCase();
    if (!['on', 'off'].includes(mode)) {
      return sock.sendMessage(jid, {
        text: `╭━━〔 🛡️ STA LEWANI MD 〕━━╮\n│ ${command.toUpperCase()}\n│ .${command} on\n│ .${command} off\n╰━━━━━━━━━━━━━━━━━━╯`
      }, { quoted: message });
    }

    data[jid][command] = mode === 'on';
    saveData(data);
    return sock.sendMessage(jid, {
      text: `╭━━〔 🛡️ STA LEWANI MD 〕━━╮\n│ ${command.toUpperCase()}\n│ حالت: ${mode === 'on' ? '✅ فعال' : '⭕ بند'}\n╰━━━━━━━━━━━━━━━━━━╯`
    }, { quoted: message });
  }

  const settings = data[jid];
  if (!Object.values(settings).some(Boolean)) return false;
  if (!text || !sender || message.key.fromMe) return false;

  try {
    const meta = await getMetadata();
    const senderKey = clean(sender);
    const member = meta.participants.find(p =>
      senderKey === clean(p.id) || senderKey === clean(p.lid) || senderKey === clean(p.phoneNumber)
    );
    if (member?.admin || isOwner) return false;

    const botAdmin = await botIsAdmin();
    if (!botAdmin) return false;

    const now = Date.now();
    const key = `${jid}:${senderKey}`;
    const state = activity.get(key) || { times: [], recent: [] };
    state.times = state.times.filter(time => now - time < 10000);
    state.recent = state.recent.filter(item => now - item.time < 30000);

    let reason = '';

    if (settings.antitag) {
      const mentions = message.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
      if (mentions.length > 5) reason = 'د ډېرو غړو منشن کول منع دي.';
    }

    if (!reason && settings.antiflood) {
      state.times.push(now);
      if (state.times.length >= 6) reason = 'په لنډ وخت کې ډېر پیغامونه منع دي.';
    }

    if (!reason && settings.antispam) {
      const normalized = text.trim().toLowerCase();
      const repeats = state.recent.filter(item => item.text === normalized).length;
      state.recent.push({ text: normalized, time: now });
      if (normalized.length > 3 && repeats >= 2) reason = 'د یو شان پیغامونو تکرار منع دی.';
    }

    if (!reason && settings.antibot) {
      const automated = member && (
        member.isBot === true ||
        member.bot === true ||
        member.is_business_bot === true
      );
      if (automated) reason = 'اتومات بوټونه په دې ګروپ کې منع دي.';
    }

    activity.set(key, state);
    if (!reason) return false;

    await sock.sendMessage(jid, { delete: message.key });
    return sock.sendMessage(jid, {
      text: `╭━━〔 🛡️ STA LEWANI MD 〕━━╮\n│ ⚠️ @${String(sender).split('@')[0]}\n│ ${reason}\n╰━━━━━━━━━━━━━━━━━━╯`,
      mentions: [sender]
    });
  } catch (error) {
    console.error('GROUP SECURITY ERROR:', error.message);
    return false;
  }
}

module.exports = { handleGroupSecurity };
