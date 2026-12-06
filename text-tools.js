function runTextTool(command, args = [], lang = 'ps') {
  const messages = {
    ps: {
      empty: '❌ متن ولیکه.',
      words: '📝 د کلمو شمېر:',
      chars: '🔤 د تورو شمېر:',
      lines: '📄 د کرښو شمېر:',
      repeat: 'بېلګه: .repeattext 3 سلام',
      yes: '✅ دا متن له دواړو خواوو یو شان لوستل کېږي.',
      no: '❌ دا متن له دواړو خواوو یو شان نه لوستل کېږي.',
      numberYes: '✅ دا یوه شمېره ده.',
      numberNo: '❌ دا شمېره نه ده.',
      emailYes: '✅ د ایمیل بڼه سمه ده.',
      emailNo: '❌ د ایمیل بڼه ناسمه ده.'
    },
    fa: {
      empty: '❌ لطفاً متن وارد کنید.',
      words: '📝 تعداد کلمات:',
      chars: '🔤 تعداد حروف:',
      lines: '📄 تعداد خطوط:',
      repeat: 'مثال: .repeattext 3 سلام',
      yes: '✅ این متن پالین‌دروم است.',
      no: '❌ این متن پالین‌دروم نیست.',
      numberYes: '✅ این یک عدد است.',
      numberNo: '❌ این عدد نیست.',
      emailYes: '✅ قالب ایمیل درست است.',
      emailNo: '❌ قالب ایمیل نادرست است.'
    },
    ur: {
      empty: '❌ براہ کرم متن لکھیں۔',
      words: '📝 الفاظ کی تعداد:',
      chars: '🔤 حروف کی تعداد:',
      lines: '📄 سطروں کی تعداد:',
      repeat: 'مثال: .repeattext 3 سلام',
      yes: '✅ یہ متن پالِنڈروم ہے۔',
      no: '❌ یہ متن پالِنڈروم نہیں ہے۔',
      numberYes: '✅ یہ ایک عدد ہے۔',
      numberNo: '❌ یہ عدد نہیں ہے۔',
      emailYes: '✅ ای میل کی شکل درست ہے۔',
      emailNo: '❌ ای میل کی شکل غلط ہے۔'
    },
    en: {
      empty: '❌ Please enter some text.',
      words: '📝 Word count:',
      chars: '🔤 Character count:',
      lines: '📄 Line count:',
      repeat: 'Example: .repeattext 3 hello',
      yes: '✅ This text is a palindrome.',
      no: '❌ This text is not a palindrome.',
      numberYes: '✅ This is a number.',
      numberNo: '❌ This is not a number.',
      emailYes: '✅ The email format is valid.',
      emailNo: '❌ The email format is invalid.'
    }
  };
  const t = messages[lang] || messages.ps;
  const input = args.join(' ');
  if (!input && !['help'].includes(command)) return t.empty;

  switch (command) {
    case 'trim':
      return input.trim();

    case 'titlecase':
      return input.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());

    case 'sentencecase':
      return input.toLowerCase().replace(/(^\s*\w|[.!?]\s*\w)/gu, c => c.toUpperCase());

    case 'removeextra':
      return input.replace(/\s+/g, ' ').trim();

    case 'removeemoji':
      return input.replace(/\p{Extended_Pictographic}/gu, '');

    case 'wordcount':
      return `${t.words} ${input.trim().split(/\s+/u).filter(Boolean).length}`;

    case 'charcount':
      return `${t.chars} ${[...input].length}`;

    case 'linecount':
      return `${t.lines} ${input.split(/\r?\n/).length}`;

    case 'sortlines':
      return input.split(/\r?\n/).sort((a, b) => a.localeCompare(b)).join('\n');

    case 'uniquelines':
      return [...new Set(input.split(/\r?\n/))].join('\n');

    case 'repeattext': {
      const n = Number(args[0]);
      const text = args.slice(1).join(' ');
      if (!Number.isInteger(n) || n < 1 || n > 20 || !text)
        return t.repeat;
      return Array(n).fill(text).join('\n');
    }

    case 'slug':
      return input.toLowerCase().trim()
        .replace(/[^\p{L}\p{N}\s-]/gu, '')
        .replace(/\s+/g, '-');

    case 'palindrome': {
      const clean = input.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
      return clean === [...clean].reverse().join('')
        ? t.yes
        : t.no;
    }

    case 'isnumber':
      return Number.isFinite(Number(input.trim()))
        ? t.numberYes
        : t.numberNo;

    case 'isemail':
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.trim())
        ? t.emailYes
        : t.emailNo;

    default:
      return null;
  }
}

module.exports = { runTextTool };
