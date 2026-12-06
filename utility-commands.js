const crypto = require('crypto');

function runUtility(command, args, lang = 'ps') {

  const translations = {
    ps: {
      calcLabel:'🧮 حساب:', resultLabel:'✅ پایله:', timestamp:'⏱️ د یونیکس وخت:', uuid:'🆔 ځانګړی پېژند:',
      calcError:'❌ یوازې د حساب عملیات ولیکه.\nبېلګه: .calc 25*4+10', badResult:'❌ د حساب نتیجه ناسمه ده.',
      badFormula:'❌ د حساب فورمول ناسم دی.', exampleRandom:'بېلګه: .random 1 100',
      random:'🎲 تصادفي شمېره:', dice:'🎲 د طاس نتیجه:', coin:'🪙 د سکې نتیجه:',
      heads:'شیر', tails:'خط', chooseExample:'بېلګه: .choose چای | قهوه | اوبه',
      choice:'🤔 زما انتخاب:', empty:'متن ولیکه.', chars:'توري', words:'ټکي',
      date:'📅 نېټه:', time:'🕒 وخت:', passwordLength:'د پاسورډ اوږدوالی باید له 8 تر 64 وي.\nبېلګه: .password 20',
      randomPassword:'🔐 تصادفي پاسورډ:', base64Bad:'❌ Base64 متن ناسم دی.',
      base64Fail:'❌ Base64 متن نه شو لوستلای.', hash:'SHA-256:',
      question:'یوه پوښتنه ولیکه.', answers:['هو، امکان لري.','نه، امکان نه لري.','شاید.','وروسته بیا وپوښته.','ډېر احتمال لري.','اوس یې وړاندوینه نه شم کولی.']
    },
    fa: {
      calcLabel:'🧮 محاسبه:', resultLabel:'✅ نتیجه:', timestamp:'⏱️ زمان یونیکس:', uuid:'🆔 شناسه یکتا:',
      calcError:'❌ فقط عملیات ریاضی وارد کنید.\nمثال: .calc 25*4+10', badResult:'❌ نتیجه محاسبه نامعتبر است.',
      badFormula:'❌ فرمول محاسبه نادرست است.', exampleRandom:'مثال: .random 1 100',
      random:'🎲 عدد تصادفی:', dice:'🎲 نتیجه تاس:', coin:'🪙 نتیجه سکه:',
      heads:'شیر', tails:'خط', chooseExample:'مثال: .choose چای | قهوه | آب',
      choice:'🤔 انتخاب من:', empty:'متن وارد کنید.', chars:'حروف', words:'کلمات',
      date:'📅 تاریخ:', time:'🕒 زمان:', passwordLength:'طول رمز باید بین ۸ تا ۶۴ باشد.\nمثال: .password 20',
      randomPassword:'🔐 رمز تصادفی:', base64Bad:'❌ متن Base64 نادرست است.',
      base64Fail:'❌ خواندن متن Base64 ممکن نشد.', hash:'SHA-256:',
      question:'یک پرسش بنویسید.', answers:['بله، ممکن است.','نه، ممکن نیست.','شاید.','بعداً دوباره بپرسید.','احتمالش زیاد است.','اکنون نمی‌توانم پیش‌بینی کنم.']
    },
    ur: {
      calcLabel:'🧮 حساب:', resultLabel:'✅ نتیجہ:', timestamp:'⏱️ یونکس ٹائم اسٹیمپ:', uuid:'🆔 منفرد شناخت:',
      calcError:'❌ صرف حساب کے عمل لکھیں۔\nمثال: .calc 25*4+10', badResult:'❌ حساب کا نتیجہ غلط ہے۔',
      badFormula:'❌ حساب کا فارمولا غلط ہے۔', exampleRandom:'مثال: .random 1 100',
      random:'🎲 بے ترتیب نمبر:', dice:'🎲 ڈائس کا نتیجہ:', coin:'🪙 سکے کا نتیجہ:',
      heads:'چت', tails:'پٹ', chooseExample:'مثال: .choose چائے | کافی | پانی',
      choice:'🤔 میرا انتخاب:', empty:'متن لکھیں۔', chars:'حروف', words:'الفاظ',
      date:'📅 تاریخ:', time:'🕒 وقت:', passwordLength:'پاس ورڈ کی لمبائی 8 سے 64 ہونی چاہیے۔\nمثال: .password 20',
      randomPassword:'🔐 بے ترتیب پاس ورڈ:', base64Bad:'❌ Base64 متن غلط ہے۔',
      base64Fail:'❌ Base64 متن پڑھا نہیں جا سکا۔', hash:'SHA-256:',
      question:'ایک سوال لکھیں۔', answers:['ہاں، ممکن ہے۔','نہیں، ممکن نہیں۔','شاید۔','بعد میں دوبارہ پوچھیں۔','بہت امکان ہے۔','ابھی پیش گوئی نہیں کر سکتا۔']
    },
    en: {
      calcLabel:'🧮 Calculation:', resultLabel:'✅ Result:', timestamp:'⏱️ Unix Timestamp:', uuid:'🆔 UUID:',
      calcError:'❌ Enter math operations only.\nExample: .calc 25*4+10', badResult:'❌ The calculation result is invalid.',
      badFormula:'❌ The calculation formula is invalid.', exampleRandom:'Example: .random 1 100',
      random:'🎲 Random number:', dice:'🎲 Dice result:', coin:'🪙 Coin result:',
      heads:'Heads', tails:'Tails', chooseExample:'Example: .choose tea | coffee | water',
      choice:'🤔 My choice:', empty:'Enter some text.', chars:'Characters', words:'Words',
      date:'📅 Date:', time:'🕒 Time:', passwordLength:'Password length must be between 8 and 64.\nExample: .password 20',
      randomPassword:'🔐 Random password:', base64Bad:'❌ Invalid Base64 text.',
      base64Fail:'❌ Could not read Base64 text.', hash:'SHA-256:',
      question:'Enter a question.', answers:['Yes, possibly.','No, impossible.','Maybe.','Ask again later.','Very likely.','I cannot predict that now.']
    }
  };
  const t = translations[lang] || translations.ps;
  const input = args.join(' ').trim();

  switch (command) {
    case 'calc':
    case 'math': {
      if (!input || !/^[0-9+\-*/().%\s]+$/.test(input)) {
        return t.calcError;
      }
      try {
        const result = Function('"use strict"; return (' + input + ')')();
        if (typeof result !== 'number' || !Number.isFinite(result)) {
          return t.badResult;
        }
        return `${t.calcLabel} ${input}\n${t.resultLabel} ${result}`;
      } catch {
        return t.badFormula;
      }
    }

    case 'random': {
      const min = Number(args[0] ?? 1);
      const max = Number(args[1] ?? 100);
      if (!Number.isSafeInteger(min) || !Number.isSafeInteger(max) || max < min || max - min > 1000000000) {
        return t.exampleRandom;
      }
      return `${t.random} ${crypto.randomInt(min, max + 1)}`;
    }

    case 'dice':
      return `${t.dice} ${crypto.randomInt(1, 7)}`;

    case 'coin':
      return `${t.coin} ${crypto.randomInt(0, 2) ? t.heads : t.tails}`;

    case 'choose': {
      const choices = input.split('|').map(x => x.trim()).filter(Boolean);
      if (choices.length < 2) return t.chooseExample;
      return `${t.choice} ${choices[crypto.randomInt(choices.length)]}`;
    }

    case 'reverse':
      return input ? [...input].reverse().join('') : t.empty;

    case 'uppercase':
      return input ? input.toUpperCase() : t.empty;

    case 'lowercase':
      return input ? input.toLowerCase() : t.empty;

    case 'count':
      return `📝 ${t.chars}: ${[...input].length}\n📚 ${t.words}: ${input ? input.trim().split(/\s+/).length : 0}`;

    case 'date':
      return `${t.date} ${new Date().toLocaleDateString(lang === 'ps' ? 'ps-AF' : lang === 'fa' ? 'fa-AF' : lang === 'ur' ? 'ur-PK' : 'en-US')}`;

    case 'time':
      return `${t.time} ${new Date().toLocaleTimeString(lang === 'ps' ? 'ps-AF' : lang === 'fa' ? 'fa-AF' : lang === 'ur' ? 'ur-PK' : 'en-US')}`;

    case 'timestamp':
      return `${t.timestamp} ${Math.floor(Date.now() / 1000)}`;

    case 'uuid':
      return `${t.uuid}\n${crypto.randomUUID()}`;

    case 'password': {
      const length = Number(args[0] || 16);
      if (!Number.isInteger(length) || length < 8 || length > 64) {
        return t.passwordLength;
      }
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*';
      let password = '';
      for (let i = 0; i < length; i++) password += chars[crypto.randomInt(chars.length)];
      return `${t.randomPassword}\n${password}`;
    }

    case 'base64encode':
      return input ? Buffer.from(input, 'utf8').toString('base64') : t.empty;

    case 'base64decode':
      try {
        if (!input || !/^[A-Za-z0-9+/]*={0,2}$/.test(input)) return t.base64Bad;
        return Buffer.from(input, 'base64').toString('utf8');
      } catch {
        return t.base64Fail;
      }

    case 'binary':
      return input ? [...Buffer.from(input, 'utf8')].map(byte => byte.toString(2).padStart(8, '0')).join(' ') : t.empty;

    case 'hex':
      return input ? Buffer.from(input, 'utf8').toString('hex') : t.empty;

    case 'hash':
      return input ? `${t.hash}\n${crypto.createHash('sha256').update(input).digest('hex')}` : t.empty;

    case '8ball': {
      const answers = t.answers;
      return input ? `🎱 ${answers[crypto.randomInt(answers.length)]}` : t.question;
    }

    default:
      return null;
  }
}

module.exports = { runUtility };
