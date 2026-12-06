const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, 'data', 'games.json');
let data = {};
try { data = JSON.parse(fs.readFileSync(file, 'utf8')); } catch {}

function save() {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

const bank = {
  ps: [
    ['د افغانستان پلازمېنه کوم ښار دی؟', 'کابل'],
    ['په یوه اونۍ کې څو ورځې دي؟', '۷'],
    ['د ځمکې طبیعي سپوږمکۍ څه نومېږي؟', 'سپوږمۍ']
  ],
  fa: [
    ['پایتخت افغانستان کدام شهر است؟', 'کابل'],
    ['یک هفته چند روز دارد؟', '۷'],
    ['قمر طبیعی زمین چه نام دارد؟', 'ماه']
  ],
  ur: [
    ['افغانستان کا دارالحکومت کون سا شہر ہے؟', 'کابل'],
    ['ایک ہفتے میں کتنے دن ہوتے ہیں؟', '۷'],
    ['زمین کے قدرتی سیارچے کا نام کیا ہے؟', 'چاند']
  ],
  en: [
    ['What is the capital of Afghanistan?', 'kabul'],
    ['How many days are in a week?', '7'],
    ['What is Earth’s natural satellite?', 'moon']
  ]
};

const riddles = {
  ps: [['هغه څه دي چې غاښونه لري خو نه چیچي؟', 'ږمنځ']],
  fa: [['چه چیزی دندان دارد اما گاز نمی‌گیرد؟', 'شانه']],
  ur: [['وہ کیا ہے جس کے دانت ہیں مگر کاٹتا نہیں؟', 'کنگھی']],
  en: [['What has teeth but cannot bite?', 'comb']]
};

const words = {
  ps: 'مڼه،کتاب،باران،نارنج،ګل،لمر،رڼا،اوبه',
  fa: 'سیب،کتاب،باران،گل،آب،ماه',
  ur: 'سیب،کتاب،بارش،پھول،پانی،چاند',
  en: 'apple,book,river,rose,elephant,tree'
};

const labels = {
  ps: { title: '🎮 STA LEWANI MD لوبې', correct: '✅ سم ځواب! +10 نمرې', wrong: '❌ ناسم ځواب، بیا هڅه وکړه.', start: '🎯 لوبه پیل شوه!', score: '🏆 ستا نمرې:' },
  fa: { title: '🎮 بازی‌های STA LEWANI MD', correct: '✅ پاسخ درست! +10 امتیاز', wrong: '❌ پاسخ نادرست، دوباره تلاش کن.', start: '🎯 بازی آغاز شد!', score: '🏆 امتیاز شما:' },
  ur: { title: '🎮 STA LEWANI MD گیمز', correct: '✅ درست جواب! +10 پوائنٹس', wrong: '❌ غلط جواب، دوبارہ کوشش کریں۔', start: '🎯 کھیل شروع ہوگیا!', score: '🏆 آپ کے پوائنٹس:' },
  en: { title: '🎮 STA LEWANI MD GAMES', correct: '✅ Correct! +10 points', wrong: '❌ Wrong answer. Try again.', start: '🎯 Game started!', score: '🏆 Your score:' }
};

const gameMessages = {
  ps: { quiz: '🧠 پوښتنې', riddle: '🧩 معما', answer: '✍️ خپل ځواب ولیکه.', guess: 'له ۱ تر ۱۰ پورې یو عدد اټکل کړه.', chain: '🔤 د کلمو زنځیر!', firstWord: 'لومړۍ کلمه:', nextWord: 'اوس داسې کلمه ولیکه چې له دې توري پیل شي:', rps: 'د انتخاب لپاره ولیکه:', ttt: '🎮 د Tic-Tac-Toe لوبه پیل شوه!', move: 'د حرکت لپاره: .ttt 1 تر .ttt 9', firstGame: 'لومړی .tictactoe ولیکه.', otherTurn: '⏳ اوس د بل لوبغاړي وار دی.', invalidCell: '❌ له ۱ تر ۹ خالي ځای انتخاب کړه.', won: '🏆 ته وګټله! +10', lost: '🤖 بوټ وګټله!', draw: '🤝 مساوي لوبه!', yourTurn: '🎯 ستا وار دی:', goodWord: '✅ ښه کلمه! +5', chainInvalid: '❌ کلمه باید په وروستي توري پیل شي.', you: 'ته:', bot: 'بوټ:', tie: '🤝 مساوي!' },
  fa: { quiz: '🧠 پرسش', riddle: '🧩 معما', answer: '✍️ پاسخ را در پیام بنویس.', guess: 'یک عدد از ۱ تا ۱۰ حدس بزن.', chain: '🔤 زنجیره کلمات!', firstWord: 'کلمه نخست:', nextWord: 'اکنون کلمه‌ای بنویس که با این حرف آغاز شود:', rps: 'برای انتخاب بنویس:', ttt: '🎮 بازی دوز آغاز شد!', move: 'برای حرکت: .ttt از ۱ تا ۹', firstGame: 'ابتدا .tictactoe را بنویس.', otherTurn: '⏳ اکنون نوبت بازیکن دیگر است.', invalidCell: '❌ یک خانه خالی از ۱ تا ۹ انتخاب کن.', won: '🏆 تو برنده شدی! +10', lost: '🤖 ربات برنده شد!', draw: '🤝 بازی مساوی شد!', yourTurn: '🎯 نوبت توست:', goodWord: '✅ کلمه خوب! +5', chainInvalid: '❌ کلمه باید با آخرین حرف آغاز شود.', you: 'تو:', bot: 'ربات:', tie: '🤝 مساوی!' },
  ur: { quiz: '🧠 سوالات', riddle: '🧩 پہیلی', answer: '✍️ جواب پیغام میں لکھیں۔', guess: '۱ سے ۱۰ تک ایک عدد کا اندازہ لگائیں۔', chain: '🔤 الفاظ کا سلسلہ!', firstWord: 'پہلا لفظ:', nextWord: 'اب ایسا لفظ لکھیں جو اس حرف سے شروع ہو:', rps: 'انتخاب کے لیے لکھیں:', ttt: '🎮 ٹک ٹیک ٹو کھیل شروع ہوگیا!', move: 'چال کے لیے: .ttt 1 سے .ttt 9', firstGame: 'پہلے .tictactoe لکھیں۔', otherTurn: '⏳ اب دوسرے کھلاڑی کی باری ہے۔', invalidCell: '❌ ۱ سے ۹ تک خالی جگہ منتخب کریں۔', won: '🏆 آپ جیت گئے! +10', lost: '🤖 بوٹ جیت گیا!', draw: '🤝 کھیل برابر ہوگیا!', yourTurn: '🎯 آپ کی باری ہے:', goodWord: '✅ اچھا لفظ! +5', chainInvalid: '❌ لفظ آخری حرف سے شروع ہونا چاہیے۔', you: 'آپ:', bot: 'بوٹ:', tie: '🤝 برابر!' },
  en: { quiz: '🧠 Quiz', riddle: '🧩 Riddle', answer: '✍️ Write your answer in a message.', guess: 'Guess a number from 1 to 10.', chain: '🔤 Word chain!', firstWord: 'First word:', nextWord: 'Now write a word beginning with this letter:', rps: 'Choose by typing:', ttt: '🎮 Tic-Tac-Toe started!', move: 'Make a move: .ttt 1 to .ttt 9', firstGame: 'Type .tictactoe first.', otherTurn: '⏳ It is the other player’s turn.', invalidCell: '❌ Choose an empty cell from 1 to 9.', won: '🏆 You won! +10', lost: '🤖 The bot won!', draw: '🤝 It is a draw!', yourTurn: '🎯 Your turn:', goodWord: '✅ Good word! +5', chainInvalid: '❌ The word must start with the last letter.', you: 'You:', bot: 'Bot:', tie: '🤝 Tie!' }
};

async function handleGames(sock, message, ctx) {
  const { jid, sender, text, command, args, lang = 'ps' } = ctx;
  const language = ['ps', 'fa', 'ur', 'en'].includes(lang) ? lang : 'ps';
  const t = labels[language];
  const m = gameMessages[language] || gameMessages.ps;
  const key = jid;
  const cmd = command || '';
  const normalizeAnswer = value => String(value || '').trim().toLowerCase()
    .replace(/[۰-۹]/g, digit => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
    .replace(/[٠-٩]/g, digit => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))
    .replace(/[؟?!.,،؛]/g, '')
    .replace(/\s+/g, ' ');
  const answer = normalizeAnswer(text);
  console.log('[GAME DEBUG]', JSON.stringify({ jid, sender, text, answer, game: data.games[key] }));

  if (!data.scores) data.scores = {};
  if (!data.games) data.games = {};
  if (!data.scores[sender]) data.scores[sender] = 0;

  const send = value => sock.sendMessage(jid, { text: `╭━━〔 STA LEWANI MD 〕━━╮\n${value}\n╰━━━━━━━━━━━━━━━━╯` });

  if (cmd === 'score') {
    return send(`${t.score} ${data.scores[sender]} 🏆`);
  }

  if (['quiz', 'trivia', 'riddle'].includes(cmd)) {
    const list = cmd === 'riddle' ? (riddles[language] || riddles.ps) : (bank[language] || bank.ps);
    const item = list[Math.floor(Math.random() * list.length)];
    data.games[key] = { type: cmd, player: sender, answer: item[1].toLowerCase() };
    save();
    return send(`${t.title}\n\n${cmd === 'riddle' ? m.riddle : m.quiz}\n\n❓ ${item[0]}\n\n✍️ ځواب په پیغام کې ولیکه.`);
  }

  if (cmd === 'guess') {
    const number = Math.floor(Math.random() * 10) + 1;
    data.games[key] = { type: 'guess', player: sender, answer: String(number) };
    save();
    return send(`${t.start}\n🔢 ${m.guess}`);
  }

  if (cmd === 'wordchain') {
    const list = words[language].split(',');
    const word = list[Math.floor(Math.random() * list.length)];
    data.games[key] = { type: 'wordchain', player: sender, last: word.slice(-1) };
    save();
    return send(`${m.chain}\n${m.firstWord} *${word}*\n${m.nextWord} *${word.slice(-1)}*`);
  }

  if (cmd === 'rps') {
    return send(`✊ ✋ ✌️\n${m.rps}\n.rps rock\n.rps paper\n.rps scissors`);
  }

  if (cmd === 'rps' && args[0]) return;

  if (cmd === 'tictactoe') {
    data.games[key] = { type: 'ttt', player: sender, board: Array(9).fill('⬜'), turn: sender };
    save();
    return send(`${m.ttt}\n\n⬜1️⃣ | ⬜2️⃣ | ⬜3️⃣\n⬜4️⃣ | ⬜5️⃣ | ⬜6️⃣\n⬜7️⃣ | ⬜8️⃣ | ⬜9️⃣\n\n${m.move}`);
  }

  if (cmd === 'ttt') {
    const game = data.games[key];
    const pos = Number(args[0]) - 1;
    if (!game || game.type !== 'ttt') return send('لومړی .tictactoe ولیکه.');
    if (game.turn !== sender) return send('⏳ اوس د بل لوبغاړي وار دی.');
    if (!Number.isInteger(pos) || pos < 0 || pos > 8 || game.board[pos] !== '⬜') return send('❌ له ۱ تر ۹ پورې تش ځای وټاکه.');
    game.board[pos] = '❌';
    game.turn = 'BOT';
    const empty = game.board.map((v, i) => v === '⬜' ? i : -1).filter(i => i >= 0);
    if (empty.length) game.board[empty[Math.floor(Math.random() * empty.length)]] = '⭕';
    game.turn = sender;
    const b = game.board;
    const lines = [[0,1,2],[3,4,5],[6,7,8]];
    const won = lines.some(row => row.every(i => b[i] === '❌')) ||
      [[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]].some(row => row.every(i => b[i] === '❌'));
    const lost = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]].some(row => row.every(i => b[i] === '⭕'));
    const board = `${b[0]} | ${b[1]} | ${b[2]}\n${b[3]} | ${b[4]} | ${b[5]}\n${b[6]} | ${b[7]} | ${b[8]}`;
    if (won || lost || !empty.length) {
      if (won) data.scores[sender] += 10;
      delete data.games[key];
      save();
      return send(`${board}\n\n${won ? m.won : lost ? m.lost : m.draw}`);
    }
    save();
    return send(`${board}\n\n${m.yourTurn} .ttt 1-9`);
  }

  const game = data.games[key];
  if (!game || game.player !== sender || cmd) return false;

  if (game.type === 'wordchain') {
    if (text.trim().toLowerCase().startsWith(game.last.toLowerCase())) {
      data.scores[sender] += 5;
      const next = text.trim().slice(-1);
      game.last = next;
      save();
      return send(`${m.goodWord}\n${m.nextWord} *${next}*`);
    }
    return send('❌ کلمه باید د وروستي توري نه پیل شي.');
  }

  if (answer === normalizeAnswer(game.answer) || (game.type === 'guess' && Number(answer) === Number(game.answer))) {
    data.scores[sender] += 10;
    delete data.games[key];
    save();
    return send(`${t.correct}\n${t.score} ${data.scores[sender]}`);
  }

  return send(t.wrong);
}

const rpsTexts = {
  ps: { rock: 'ډبره', paper: 'کاغذ', scissors: 'قیچي', you: 'ته', bot: 'بوټ', tie: '🤝 مساوي!', won: '🏆 ته وګټله!', lost: '🤖 بوټ وګټله!' },
  fa: { rock: 'سنگ', paper: 'کاغذ', scissors: 'قیچی', you: 'شما', bot: 'ربات', tie: '🤝 مساوی!', won: '🏆 شما برنده شدید!', lost: '🤖 ربات برنده شد!' },
  ur: { rock: 'پتھر', paper: 'کاغذ', scissors: 'قینچی', you: 'آپ', bot: 'بوٹ', tie: '🤝 برابر!', won: '🏆 آپ جیت گئے!', lost: '🤖 بوٹ جیت گیا!' },
  en: { rock: 'Rock', paper: 'Paper', scissors: 'Scissors', you: 'You', bot: 'Bot', tie: '🤝 Draw!', won: '🏆 You won!', lost: '🤖 The bot won!' }
};

async function runGameCommand(sock, message, ctx) {
  const { command, args = [], lang = 'ps' } = ctx;
  const language = ['ps', 'fa', 'ur', 'en'].includes(lang) ? lang : 'ps';
  const r = rpsTexts[language] || rpsTexts.ps;
  if (command === 'rps') {
    const choices = ['rock', 'paper', 'scissors'];
    const aliases = { rock: 'rock', paper: 'paper', scissors: 'scissors', ډبره: 'rock', کاغذ: 'paper', قیچي: 'scissors' };
    const player = aliases[(args[0] || '').toLowerCase()];
    if (!player) return sock.sendMessage(ctx.jid, { text: `✊ .rps rock\n✋ .rps paper\n✌️ .rps scissors\n${r.rps || ''}` });
    const bot = choices[Math.floor(Math.random() * 3)];
    const win = player === bot ? r.tie :
      (player === 'rock' && bot === 'scissors') || (player === 'paper' && bot === 'rock') || (player === 'scissors' && bot === 'paper') ? r.won : r.lost;
    return sock.sendMessage(ctx.jid, { text: `🎮 STA LEWANI MD\n${r.you}: ${r[player]}\n${r.bot}: ${r[bot]}\n${win}` });
  }
  return handleGames(sock, message, ctx);
}

module.exports = { handleGames, runGameCommand };
