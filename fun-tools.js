const funTranslations = require('./fun-translations');

const jokes = [
  'استاد: ولې ناوخته راغلې؟ زده کوونکی: خوب مې لید چې ښوونځي ته راغلی یم، نو بیا مې ځان ته وویل چې ولې بیا راځم؟ 😂',
  'ملګری: څنګه دې حافظه ده؟ بل: ښه ده، خو هېر مې دي چې څومره ښه ده! 😂',
  'مور: کتاب دې ولوله! زوی: مورې، کتاب مې خلاص کړ، اوس یې لوستل هم وکړم؟ 😄'
];

const facts = [
  'د انسان زړه په یوه ورځ کې شاوخوا ۱۰۰ زره ځله درزېږي.',
  'د شاتو مچۍ د نڅا په وسیله نورو مچیو ته د خوړو ځای ښيي.',
  'اکتوپس درې زړونه لري.',
  'لمر د ځمکې په پرتله ډېر لوی دی.'
];

const quotes = [
  'بریا د هڅې، صبر او دوام پایله ده. 🌟',
  'علم هغه خزانه ده چې هېڅوک یې درڅخه نشي اخیستلای. 📚',
  'له تېروتنو زده کړه وکړه، مه ترې ناهیلی کېږه. 💪'
];

const truths = [
  'ستا تر ټولو لوی خوب څه دی؟',
  'کوم عادت غواړې بدل کړې؟',
  'تر ټولو مهمه زده کړه دې په ژوند کې څه ده؟'
];

const dares = [
  'یو ملګري ته د هغه یوه ښه ځانګړنه ووایه. 😊',
  'د خپلې خوښې یوه سندره ولیکه. 🎵',
  'د نن ورځې لپاره یو مثبت هدف وټاکه. 🎯'
];

function pick(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function runFunTool(command, args = [], lang = 'ps') {
  const language = ['ps', 'fa', 'ur', 'en'].includes(lang) ? lang : 'ps';
  const t = funTranslations[language] || funTranslations.ps;
  const input = args.join(' ').trim();

  switch (command.replace(/^\./, '').toLowerCase()) {
    case 'joke':
      return '😂 ' + t.jokeTitle + ':\n' + pick(t.joke);
    case 'fact':
      return '🧠 ' + t.factTitle + ':\n' + pick(t.fact);
    case 'quote':
      return '💬 ' + t.quoteTitle + ':\n' + pick(t.quote);
    case 'truth':
      return '🎯 ' + t.truthTitle + ':\n' + pick(t.truth);
    case 'dare':
      return '🔥 ' + t.dareTitle + ':\n' + pick(t.dare);
    case 'love': {
      const name = input || t.defaultName;
      return `❤️ ${name}، ${t.love}`;
    }
    case 'ship': {
      const names = input.split(/[|،,]/).map(x => x.trim()).filter(Boolean);
      if (names.length !== 2) return t.shipUsage;
      const score = Math.floor(Math.random() * 101);
      return `💞 ${names[0]} ❤️ ${names[1]}\n${t.shipTitle}: ${score}%\n${t.shipNote}`;
    }
    case 'meme':
      return '😂 ' + t.meme;
    default:
      return null;
  }
}
module.exports = { runFunTool };
