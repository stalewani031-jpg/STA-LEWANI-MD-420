const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, 'data', 'welcome.json');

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

function getLanguage(jid) {
  try {
    const config = JSON.parse(fs.readFileSync(
      path.join(__dirname, 'data', 'bot-language.json'), 'utf8'
    ));
    return config.language || 'ps';
  } catch {
    return 'ps';
  }
}

const messages = {
  ps: {
    welcome: [
      '🌹 ګرانه {user}، زموږ د ملګرتیا کورنۍ ته ښه راغلاست!',
      '🏡 ته اوس د «{group}» د کورنۍ غړی یې. دلته مینه، درناوی او ملګرتیا ده!',
      '😂 د ملګرتیا ټوکه: ملګری هغه څوک دی چې ستا چای هم وڅښي او بیا ووایي: وروره، بوره دې کمه وه!',
      '💖 هیله ده له ټولو سره ښکلې ملګرتیا ولرې!'
    ],
    goodbye: [
      '👋 ګرانه {user}، په مخه دې ښه!',
      '💔 د «{group}» ملګري به دې یادوي.',
      '😂 ټوکه: ملګری چې لاړ شي، چای بې‌خونده شي!',
      '🌹 بیا دې د راتګ په هیله!'
    ]
  },
  fa: {
    welcome: [
      '🌹 {user} عزیز، به جمع دوستان ما خوش آمدی!',
      '🏡 حالا عضو خانواده «{group}» هستی؛ اینجا پر از محبت و دوستی است.',
      '😂 شوخی دوستانه: دوست واقعی کسی است که چایت را بخورد و بگوید قندش کم بود!',
      '💖 امیدواریم دوستی زیبایی با همه داشته باشی!'
    ],
    goodbye: [
      '👋 {user} عزیز، خداحافظ!',
      '💔 دوستان «{group}» دلتنگت می‌شوند.',
      '😂 شوخی: وقتی دوست می‌رود، چای هم بی‌مزه می‌شود!',
      '🌹 به امید دیدار دوباره!'
    ]
  },
  ur: {
    welcome: [
      '🌹 عزیز {user}، ہماری دوستی کی محفل میں خوش آمدید!',
      '🏡 اب آپ «{group}» خاندان کا حصہ ہیں۔ یہاں محبت اور عزت ہے!',
      '😂 دوستی کا لطیفہ: سچا دوست وہ ہے جو تمہاری چائے پی کر کہے، چینی کم تھی!',
      '💖 سب کے ساتھ خوبصورت دوستی کی امید ہے!'
    ],
    goodbye: [
      '👋 عزیز {user}، خدا حافظ!',
      '💔 «{group}» کے دوست آپ کو یاد کریں گے۔',
      '😂 لطیفہ: دوست چلا جائے تو چائے بھی بے مزہ لگتی ہے!',
      '🌹 پھر ملاقات ہوگی!'
    ]
  },
  en: {
    welcome: [
      '🌹 Dear {user}, welcome to our friendship family!',
      '🏡 You are now part of the {group} family. Friendship starts here!',
      '😂 Friendship joke: A real friend drinks your tea and still says it needed more sugar!',
      '💖 We hope you make wonderful friends here!'
    ],
    goodbye: [
      '👋 Dear {user}, goodbye!',
      '💔 The friends in {group} will miss you.',
      '😂 Joke: When a friend leaves, even the tea loses its taste!',
      '🌹 Hope to see you again!'
    ]
  }
};

const commandMessages = {
  ps: {
    usage: 'د کارولو طریقه: .welcome on/off یا .goodbye on/off',
    savedOn: 'فعال شو',
    savedOff: 'بند شو',
    template: '✍️ د پیغام متن ولیکئ.\n{user} = د غړي نوم | {group} = د ګروپ نوم',
    saved: 'پیغام په بریالیتوب خوندي شو.',
    example: 'بېلګه'
  },
  fa: {
    usage: 'روش استفاده: .welcome on/off یا .goodbye on/off',
    savedOn: 'فعال شد',
    savedOff: 'غیرفعال شد',
    template: '✍️ متن پیام را بنویسید.\n{user} = نام عضو | {group} = نام گروه',
    saved: 'پیام با موفقیت ذخیره شد.',
    example: 'نمونه'
  },
  ur: {
    usage: 'استعمال: .welcome on/off یا .goodbye on/off',
    savedOn: 'فعال ہوگیا',
    savedOff: 'بند ہوگیا',
    template: '✍️ پیغام لکھیں۔\n{user} = ممبر کا نام | {group} = گروپ کا نام',
    saved: 'پیغام کامیابی سے محفوظ ہوگیا۔',
    example: 'مثال'
  },
  en: {
    usage: 'Usage: .welcome on/off or .goodbye on/off',
    savedOn: 'enabled',
    savedOff: 'disabled',
    template: '✍️ Enter the message.\n{user} = member name | {group} = group name',
    saved: 'Message saved successfully.',
    example: 'Example'
  }
};

function handleWelcomeCommand(command, args, jid) {
  const lang = getLanguage(jid);
  const t = commandMessages[lang] || commandMessages.ps;
  const data = readData();
  const group = data[jid] || {};
  const key = command === 'welcome' || command === 'setwelcome'
    ? 'welcome' : 'goodbye';

  if (command === 'welcome' || command === 'goodbye') {
    const value = (args[0] || '').toLowerCase();
    if (!['on', 'off'].includes(value)) {
      return `❌ ${t.usage}`;
    }
    group[key + 'Enabled'] = value === 'on';
    data[jid] = group;
    saveData(data);
    return `✅ ${key.toUpperCase()} ${value === 'on' ? t.savedOn : t.savedOff} | STA LEWANI MD`;
  }

  const template = args.join(' ').trim();
  if (!template) {
    return `${t.template}\n${t.example}: .${command} <message>`;
  }

  group[key + 'Message'] = template;
  data[jid] = group;
  saveData(data);
  return `✅ ${key.toUpperCase()}: ${t.saved}`;
}

async function handleGroupParticipantsUpdate(sock, update) {
  if (!update.id?.endsWith('@g.us')) return;
  const data = readData();
  const group = data[update.id] || {};
  const isJoin = update.action === 'add';
  const isLeave = update.action === 'remove';
  if (!isJoin && !isLeave) return;

  const key = isJoin ? 'welcome' : 'goodbye';
  if (!group[key + 'Enabled']) return;

  const lang = getLanguage(update.id);
  const pack = messages[lang] || messages.ps;
  let metadata;

  try {
    metadata = await sock.groupMetadata(update.id);
  } catch {
    metadata = { subject: 'STA LEWANI MD Group', participants: [] };
  }

  const groupName = metadata.subject || 'STA LEWANI MD';
  const template = group[key + 'Message'];

  for (const participant of update.participants || []) {
    const jid = typeof participant === 'string' ? participant : participant.id;
    if (!jid) continue;

    const member = (metadata.participants || []).find(p =>
      p.id === jid || p.phoneNumber === jid || p.lid === jid
    );

    const contact = sock.store?.contacts?.[jid] || {};
    const userName = member?.name || member?.notify ||
      contact.name || contact.notify || contact.verifiedName ||
      jid.split('@')[0];

    const lines = template
      ? [template.replace(/\{user\}/g, '@' + jid.split('@')[0])
          .replace(/\{group\}/g, groupName)]
      : pack[key].map(line => line
          .replace(/\{user\}/g, '@' + jid.split('@')[0])
          .replace(/\{group\}/g, groupName));

    if (template) {
      lines.unshift(`👤 ${userName} | 🏡 ${groupName}`);
    } else {
      lines[0] = `👤 ${userName}، ${lines[0]}`;
    }

    await sock.sendMessage(update.id, {
      text: `╭━━〔 👑 STA LEWANI MD 👑 〕━━╮\n\n${lines.join('\n\n')}\n\n╰━━━━━━〔 ❤️ 〕━━━━━━╯`,
      mentions: [jid]
    });
  }
}

module.exports = { handleWelcomeCommand, handleGroupParticipantsUpdate };
