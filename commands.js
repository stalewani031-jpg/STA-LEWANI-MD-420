const categories = {
  AI: [
    '.ai', '.gpt', '.gptmini', '.claude',
    '.qwen', '.llama', '.translateai', '.codeai',
    '.essayai', '.poetryai', '.summaryai',
    '.explainai', '.debugai', '.rewriteai',
    '.grammarcheck', '.askai'
  ],

  DOWNLOAD: [
    '.play', '.song', '.video', '.ytmp3',
    '.ytmp4', '.facebook', '.instagram',
    '.tiktok', '.twitter', '.mediafire'
  ],

  GROUP: [
    '.kick', '.add', '.promote', '.demote',
    '.tagall', '.hidetag', '.groupinfo',
    '.mute', '.unmute', '.antilink'
  ],

  DESIGN: [
    '.logo', '.sticker', '.toimg', '.banner', '.avatar',
    '.circle', '.wanted', '.blur', '.crop', '.resize',
    '.enhance', '.invert', '.mirror', '.gray'
  ],

  AUDIO: [
    '.bass', '.deep', '.nightcore', '.slow',
    '.fast', '.robot', '.volume', '.audiosticker',
    '.voicetotext', '.transcribe'
  ],

  WELCOME: [
    '.welcome', '.goodbye', '.setwelcome', '.setgoodbye'
  ],

  GAMES: [
    '.quiz', '.riddle', '.trivia', '.guess',
    '.wordchain', '.rps', '.tictactoe', '.score'
  ],

  GROUP_SECURITY: [
    '.antispam', '.antiflood', '.antibot',
    '.antitag', '.lockgroup', '.unlockgroup'
  ],

  ADVANCED_AI: [
    '.ask', '.aichat', '.aiexplain', '.aistory',
    '.aicode', '.aiprompt'
  ],

  FUN: [
    '.joke', '.fact', '.quote', '.truth',
    '.dare', '.love', '.ship', '.meme'
  ],

  ENGLISH: [
    '.define', '.meaning', '.synonym', '.antonym',
    '.pronounce', '.spell', '.grammar', '.dictionary'
  ],

  PRAYER: [
    '.dua', '.morningdua', '.eveningdua',
    '.sleepdua', '.wakeupdua', '.fooddua',
    '.traveldua', '.raindua', '.quranicdua',
    '.healingdua', '.protectiondua', '.istighfar',
    '.dhikr', '.tasbih', '.prayerdua',
    '.hajjdua', '.needdua', '.parentsdua'
  ],

  TEXT: [
    '.trim', '.titlecase', '.sentencecase', '.removeextra',
    '.removeemoji', '.wordcount', '.charcount', '.linecount',
    '.sortlines', '.uniquelines', '.repeattext', '.slug',
    '.palindrome', '.isnumber', '.isemail'
  ],

  UTILITY: [
    '.calc', '.math', '.random', '.dice', '.coin',
    '.choose', '.reverse', '.uppercase', '.lowercase',
    '.count', '.date', '.time', '.timestamp', '.uuid',
    '.password', '.base64encode', '.base64decode',
    '.binary', '.hex', '.hash', '.8ball'
  ],

  SECURITY: [
    '.checkurl', '.urlinfo', '.islink', '.isphishing',
    '.passwordcheck', '.passstrength', '.securepass',
    '.hashcheck', '.fileinfo', '.textscan',
    '.spamcheck', '.detectlang', '.extractlinks',
    '.extractemails', '.safesearch'
  ],

  SYSTEM: [
    '.ping', '.alive', '.runtime', '.sysinfo', '.cpu',
    '.memory', '.free', '.disk', '.hostname', '.platform',
    '.nodeversion', '.npmversion', '.botversion', '.dateinfo',
    '.timezone', '.uptime', '.process', '.ramusage',
    '.cpucount', '.architecture', '.endianness', '.homedir',
    '.fileexists', '.dnslookup', '.urlparse'
  ],

  OWNER: [
    '.owner', '.restart', '.shutdown',
    '.broadcast', '.setprefix', '.mode',
    '.public', '.private', '.status'
  ]
};

module.exports = categories;
