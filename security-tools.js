const crypto = require('crypto');
const path = require('path');

function runSecurityTool(command, args = [], lang = 'ps') {

  const all = {
    ps: {
      empty:'❌ متن ولیکه.', hashLabel:'🔏 د SHA-256 هش:', url:'❌ سم HTTP/HTTPS لینک ولیکه.', protocol:'❌ د لینک پروتوکول د منلو وړ نه دی.',
      link:'✅ دا یو HTTP/HTTPS لینک دی.', suspicious:'⚠️ په لینک کې مشکوکې نښې شته؛ مه یې پرانیزه.',
      clean:'ℹ️ ښکاره مشکوکه نښه ونه موندل شوه؛ دا د خوندیتوب ضمانت نه دی.',
      password:'❌ پټنوم ولیکه.', safe:'یادونه: دا سیمه‌ییزه ارزونه ده، د انټرنېټ شهرت نه ارزوي.',
      weak:['ډېر کمزوری','کمزوری','منځنی','ښه','قوي','ډېر قوي','غوره'],
      warning:'یادونه: خپل اصلي پټنوم په عام ګروپ کې مه لېږه.',
      secureExample:'بېلګه: .securepass 20 (له ۸ تر ۶۴ تورو)',
      newPassword:'🔐 نوی تصادفي پټنوم:', fileExample:'بېلګه: .fileinfo photo.jpg',
      fileName:'📁 نوم:', extension:'📄 پراختیا:', fileNote:'یادونه: یوازې د نوم معلومات ښيي، فایل نه لولي.',
      scan:['لینکونه','ایمیلونه','د پیسو مشکوکې ژمنې','د پټنوم غوښتنه'],
      found:'🔎 موندل شوې نښې:', noFindings:'✅ په ټاکلو نمونو کې مشکوکه نښه ونه موندل شوه.',
      spam:'📨 د سپام ارزونه:', spamHigh:'⚠️ متن د سپام ځینې نښې لري.', spamLow:'✅ د سپام لږې نښې لیدل شوې.',
      detectArabic:'🌐 عربي لیکدود: پښتو، دري، اردو یا عربي کېدای شي.',
      detectLatin:'🌐 لاتیني لیکدود: انګلیسي یا بله لاتیني ژبه کېدای شي.',
      detectUnknown:'🌐 ژبه په ډاډ سره ونه پېژندل شوه.',
      noLink:'❌ لینک ونه موندل شو.', noEmail:'❌ ایمیل ونه موندل شو.',
      safeInput:'❌ متن یا لینک ولیکه.', risky:'⚠️ د فریب یا حساب غلا احتمالي نښې شته. OTP او پټنوم مه شریکوه.',
      notRisky:'ℹ️ په ټاکلو نمونو کې ښکاره خطر ونه موندل شو؛ بشپړ امنیت نه تضمینوي.',
      linkInfo:'🔗 د لینک معلومات', host:'کوربه', yes:'هو', no:'نه',
      suspiciousSigns:'مشکوکې نښې', passwordRating:'🔐 د پټنوم ارزونه', score:'نمرې', none:'نشته'
    },
    fa: {
      empty:'❌ لطفاً متن وارد کنید.', hashLabel:'🔏 هش SHA-256:', url:'❌ یک لینک معتبر HTTP/HTTPS وارد کنید.', protocol:'❌ پروتکل لینک قابل قبول نیست.',
      link:'✅ این یک لینک HTTP/HTTPS است.', suspicious:'⚠️ نشانه‌های مشکوکی در لینک وجود دارد؛ آن را باز نکنید.',
      clean:'ℹ️ نشانه مشکوک آشکاری پیدا نشد؛ این تضمین امنیت نیست.',
      password:'❌ لطفاً رمز عبور را وارد کنید.', safe:'یادداشت: این بررسی محلی است، نه بررسی اعتبار اینترنتی.',
      weak:['بسیار ضعیف','ضعیف','متوسط','خوب','قوی','بسیار قوی','عالی'],
      warning:'یادداشت: رمز اصلی خود را در گروه عمومی نفرستید.',
      secureExample:'مثال: .securepass 20 (از ۸ تا ۶۴ حرف)',
      newPassword:'🔐 رمز عبور تصادفی جدید:', fileExample:'مثال: .fileinfo photo.jpg',
      fileName:'📁 نام:', extension:'📄 پسوند:', fileNote:'یادداشت: فقط اطلاعات نام را نشان می‌دهد، فایل را نمی‌خواند.',
      scan:['پیوندها','ایمیل‌ها','وعده‌های مشکوک پول','درخواست رمز عبور'],
      found:'🔎 نشانه‌های پیدا شده:', noFindings:'✅ در الگوهای بررسی‌شده نشانه مشکوکی پیدا نشد.',
      spam:'📨 ارزیابی هرزنامه:', spamHigh:'⚠️ متن نشانه‌هایی از هرزنامه دارد.', spamLow:'✅ نشانه‌های هرزنامه کم است.',
      detectArabic:'🌐 خط عربی: ممکن است پشتو، دری، اردو یا عربی باشد.',
      detectLatin:'🌐 خط لاتین: ممکن است انگلیسی یا زبان لاتین دیگری باشد.',
      detectUnknown:'🌐 زبان با اطمینان شناسایی نشد.',
      noLink:'❌ پیوند پیدا نشد.', noEmail:'❌ ایمیل پیدا نشد.',
      safeInput:'❌ متن یا پیوند وارد کنید.', risky:'⚠️ نشانه‌های احتمالی فریب یا سرقت حساب وجود دارد. OTP و رمز را شریک نکنید.',
      notRisky:'ℹ️ در الگوهای بررسی‌شده خطر آشکاری پیدا نشد؛ امنیت کامل تضمین نمی‌شود.',
      linkInfo:'🔗 اطلاعات پیوند', host:'میزبان', yes:'بله', no:'خیر',
      suspiciousSigns:'نشانه‌های مشکوک', passwordRating:'🔐 ارزیابی رمز عبور', score:'امتیاز', none:'ندارد'
    },
    ur: {
      empty:'❌ براہ کرم متن لکھیں۔', hashLabel:'🔏 SHA-256 ہیش:', url:'❌ درست HTTP/HTTPS لنک لکھیں۔', protocol:'❌ لنک کا پروٹوکول قابل قبول نہیں۔',
      link:'✅ یہ HTTP/HTTPS لنک ہے۔', suspicious:'⚠️ لنک میں مشکوک نشانیاں ہیں؛ اسے نہ کھولیں۔',
      clean:'ℹ️ کوئی واضح مشکوک نشانی نہیں ملی؛ یہ حفاظت کی ضمانت نہیں۔',
      password:'❌ براہ کرم پاس ورڈ لکھیں۔', safe:'نوٹ: یہ مقامی جانچ ہے، انٹرنیٹ شہرت کی جانچ نہیں۔',
      weak:['بہت کمزور','کمزور','درمیانہ','اچھا','مضبوط','بہت مضبوط','بہترین'],
      warning:'نوٹ: اپنا اصل پاس ورڈ عوامی گروپ میں نہ بھیجیں۔',
      secureExample:'مثال: .securepass 20 (۸ سے ۶۴ حروف)',
      newPassword:'🔐 نیا بے ترتیب پاس ورڈ:', fileExample:'مثال: .fileinfo photo.jpg',
      fileName:'📁 نام:', extension:'📄 ایکسٹینشن:', fileNote:'نوٹ: صرف نام کی معلومات دکھاتا ہے، فائل نہیں پڑھتا۔',
      scan:['لنکس','ای میلز','رقم کے مشکوک وعدے','پاس ورڈ کی درخواست'],
      found:'🔎 ملنے والی نشانیاں:', noFindings:'✅ منتخب نمونوں میں کوئی مشکوک نشانی نہیں ملی۔',
      spam:'📨 اسپیم کی جانچ:', spamHigh:'⚠️ متن میں اسپیم کی کچھ نشانیاں ہیں۔', spamLow:'✅ اسپیم کی نشانیاں کم ہیں۔',
      detectArabic:'🌐 عربی رسم الخط: پشتو، دری، اردو یا عربی ہو سکتی ہے۔',
      detectLatin:'🌐 لاطینی رسم الخط: انگریزی یا کوئی اور لاطینی زبان ہو سکتی ہے۔',
      detectUnknown:'🌐 زبان کی یقینی شناخت نہیں ہو سکی۔',
      noLink:'❌ لنک نہیں ملا۔', noEmail:'❌ ای میل نہیں ملی۔',
      safeInput:'❌ متن یا لنک لکھیں۔', risky:'⚠️ دھوکے یا اکاؤنٹ چوری کے ممکنہ آثار ہیں۔ OTP اور پاس ورڈ شیئر نہ کریں۔',
      notRisky:'ℹ️ منتخب نمونوں میں واضح خطرہ نہیں ملا؛ مکمل حفاظت کی ضمانت نہیں۔',
      linkInfo:'🔗 لنک کی معلومات', host:'میزبان', yes:'ہاں', no:'نہیں',
      suspiciousSigns:'مشکوک نشانیاں', passwordRating:'🔐 پاس ورڈ کی جانچ', score:'اسکور', none:'موجود نہیں'
    },
    en: {
      empty:'❌ Please enter some text.', hashLabel:'🔏 SHA-256 hash:', url:'❌ Enter a valid HTTP/HTTPS link.', protocol:'❌ The link protocol is not accepted.',
      link:'✅ This is an HTTP/HTTPS link.', suspicious:'⚠️ Suspicious signs were found in the link; do not open it.',
      clean:'ℹ️ No obvious suspicious sign was found; this does not guarantee safety.',
      password:'❌ Please enter a password.', safe:'Note: This is a local check, not an internet reputation check.',
      weak:['Very weak','Weak','Fair','Good','Strong','Very strong','Excellent'],
      warning:'Note: Never send your real password in a public group.',
      secureExample:'Example: .securepass 20 (8 to 64 characters)',
      newPassword:'🔐 New random password:', fileExample:'Example: .fileinfo photo.jpg',
      fileName:'📁 Name:', extension:'📄 Extension:', fileNote:'Note: Shows filename information only; it does not read the file.',
      scan:['Links','Emails','Suspicious money promises','Password requests'],
      found:'🔎 Detected signs:', noFindings:'✅ No suspicious sign found in the selected patterns.',
      spam:'📨 Spam assessment:', spamHigh:'⚠️ The text has some spam indicators.', spamLow:'✅ Few spam indicators were found.',
      detectArabic:'🌐 Arabic script: Could be Pashto, Dari, Urdu, or Arabic.',
      detectLatin:'🌐 Latin script: Could be English or another Latin-script language.',
      detectUnknown:'🌐 The language could not be identified confidently.',
      noLink:'❌ No link found.', noEmail:'❌ No email found.',
      safeInput:'❌ Enter text or a link.', risky:'⚠️ Possible scam or account-theft indicators found. Never share OTPs or passwords.',
      notRisky:'ℹ️ No obvious risk found in selected patterns; this does not guarantee safety.',
      linkInfo:'🔗 Link information', host:'Host', yes:'Yes', no:'No',
      suspiciousSigns:'Suspicious signs', passwordRating:'🔐 Password assessment', score:'Score', none:'None'
    }
  };
  const t = all[lang] || all.ps;
  const x = t;

  const input = args.join(' ').trim();

  const checkUrl = (value) => {
    try {
      const u = new URL(value);
      const host = u.hostname.toLowerCase();
      const suspicious = [
        /@/, /xn--/, /\.(zip|mov)$/i,
        /login.*verify|verify.*login/i
      ].some((r) => r.test(value));

      return {
        valid: ['http:', 'https:'].includes(u.protocol),
        secure: u.protocol === 'https:',
        host,
        suspicious
      };
    } catch {
      return null;
    }
  };

  const passwordScore = (value) => {
    let score = 0;
    if (value.length >= 8) score++;
    if (value.length >= 12) score++;
    if (/[a-z]/.test(value)) score++;
    if (/[A-Z]/.test(value)) score++;
    if (/\d/.test(value)) score++;
    if (/[^a-zA-Z0-9]/.test(value)) score++;
    return score;
  };

  switch (command) {
    case 'checkurl':
    case 'urlinfo':
    case 'islink':
    case 'isphishing': {
      const match = input.match(/https?:\/\/[^\s]+/i);
      const url = match ? checkUrl(match[0]) : null;

      if (!url) return t.url;
      if (!url.valid) return t.protocol;

      if (command === 'islink')
        return t.link;

      if (command === 'isphishing')
        return url.suspicious
          ? t.suspicious
          : t.clean;

      return [
        x.linkInfo,
        `🌐 ${x.host}: ${url.host}`,
        `🔒 HTTPS: ${url.secure ? x.yes : x.no}`,
        `⚠️ ${x.suspiciousSigns}: ${url.suspicious ? x.yes : x.no}`,
        t.safe
      ].join('\n');
    }

    case 'passwordcheck':
    case 'passstrength': {
      if (!input) return t.password;
      const score = passwordScore(input);
      const labels = x.weak;
      return `${x.passwordRating}: ${labels[score]}\n📊 ${x.score}: ${score}/6\n${x.warning}`;
    }

    case 'securepass': {
      const n = Number(args[0] || 16);
      if (!Number.isInteger(n) || n < 8 || n > 64)
        return x.secureExample;
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*';
      const bytes = crypto.randomBytes(n);
      return x.newPassword + '\n' +
        Array.from(bytes, b => chars[b % chars.length]).join('');
    }

    case 'hashcheck':
      if (!input) return t.empty;
      return `${x.hashLabel}\n${crypto.createHash('sha256').update(input).digest('hex')}`;

    case 'fileinfo': {
      if (!input) return x.fileExample;
      const ext = path.extname(input).toLowerCase() || x.none;
      return `${x.fileName} ${path.basename(input)}\n${x.extension} ${ext}\n${x.fileNote}`;
    }

    case 'textscan': {
      if (!input) return t.empty;
      const checks = [
        [x.scan[0], /https?:\/\//i],
        [x.scan[1], /[^\s@]+@[^\s@]+\.[^\s@]+/],
        [x.scan[2], /free money|guaranteed profit|وړیا پیسې|تضمین شوې ګټه/i],
        [x.scan[3], /password|پټنوم|رمز عبور/i]
      ];
      const found = checks.filter(([, r]) => r.test(input)).map(([name]) => name);
      return found.length
        ? `${x.found}\n${found.map(x => '• ' + x).join('\n')}`
        : x.noFindings;
    }

    case 'spamcheck': {
      if (!input) return t.empty;
      const links = (input.match(/https?:\/\//gi) || []).length;
      const repeated = /(.)\1{7,}/u.test(input);
      const upper = (input.match(/[A-Z]/g) || []).length;
      const caps = upper > input.length * 0.6;
      const score = Number(links > 2) + Number(repeated) + Number(caps);
      return `${x.spam} ${score}/3\n${score >= 2 ? x.spamHigh : x.spamLow}`;
    }

    case 'detectlang': {
      if (!input) return t.empty;
      const has = (r) => r.test(input);
      if (has(/[\u0600-\u06FF]/)) return x.detectArabic;
      if (has(/[A-Za-z]/)) return x.detectLatin;
      return x.detectUnknown;
    }

    case 'extractlinks':
      return (input.match(/https?:\/\/[^\s<>()]+/gi) || []).join('\n') || x.noLink;

    case 'extractemails':
      return (input.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) || []).join('\n') || x.noEmail;

    case 'safesearch': {
      if (!input) return x.safeInput;
      const risky = /steal password|account hacked|send otp|غلا.*پټنوم|OTP.*راولېږه/i.test(input);
      return risky
        ? x.risky
        : x.notRisky;
    }

    default:
      return null;
  }
}

module.exports = { runSecurityTool };
