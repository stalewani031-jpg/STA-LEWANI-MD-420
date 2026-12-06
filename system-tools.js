const systemTranslations = require('./system-translations');
const os = require('os');
const fs = require('fs');
const path = require('path');
const dns = require('dns').promises;
const crypto = require('crypto');
const { performance } = require('perf_hooks');

const startedAt = Date.now();

const commands = [
  'ping', 'alive', 'runtime', 'sysinfo', 'cpu', 'memory',
  'free', 'disk', 'hostname', 'platform', 'nodeversion',
  'npmversion', 'botversion', 'dateinfo', 'timezone',
  'uptime', 'process', 'ramusage', 'cpucount', 'architecture',
  'endianness', 'homedir', 'fileexists', 'dnslookup', 'urlparse'
];

function formatBytes(bytes, t = systemTranslations.ps) {
  if (!Number.isFinite(bytes)) return t.unknown;
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let value = bytes;
  let index = 0;
  while (value >= 1024 && index < units.length - 1) {
    value /= 1024;
    index++;
  }
  return `${value.toFixed(2)} ${units[index]}`;
}

function getCpuInfo() {
  try {
    const info = fs.readFileSync('/proc/cpuinfo', 'utf8');
    const models = [...info.matchAll(/^(?:model name|Hardware|Processor)\s*:\s*(.+)$/gmi)]
      .map(match => match[1].trim()).filter(Boolean);
    const processors = [...info.matchAll(/^processor\s*:\s*\d+/gmi)];
    const speeds = [...info.matchAll(/^cpu MHz\s*:\s*([\d.]+)/gmi)]
      .map(match => Number(match[1])).filter(Number.isFinite);
    return {
      model: models[0] && !/^\d+$/.test(models[0]) ? models[0] : 'نامعلوم',
      cores: processors.length || os.cpus()?.length || 0,
      speed: speeds.length ? Math.round(speeds.reduce((a, b) => a + b, 0) / speeds.length) : 0
    };
  } catch {
    const cpus = os.cpus() || [];
    return {
      model: cpus[0]?.model || 'نامعلوم',
      cores: cpus.length,
      speed: cpus[0]?.speed || 0
    };
  }
}

function formatDuration(ms, t = systemTranslations.ps) {
  const seconds = Math.floor(ms / 1000);
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const rest = seconds % 60;
  return `${days} ${t.days} ${hours} ${t.hours} ${minutes} ${t.minutes} ${rest} ${t.seconds}`;
}

async function runSystemToolInternal(command, args = [], lang = 'ps') {
  const language = ['ps', 'fa', 'ur', 'en'].includes(lang) ? lang : 'ps';
  const t = systemTranslations[language] || systemTranslations.ps;
  const memory = process.memoryUsage();
  const cpus = os.cpus() || [];
  const cpuInfo = getCpuInfo();
  const totalMem = os.totalmem();
  const freeMem = os.freemem();

  switch (command) {
    case 'ping':
      return `🏓 ${t.pong}\n⏱️ ${Math.max(0, Date.now() - startedAt)} ms`;

    case 'alive':
      return `✅ ${t.alive}`;

    case 'runtime':
    case 'uptime':
      return `⏳ ${t.runtime}: ${formatDuration(Date.now() - startedAt, t)}\n📱 ${t.systemUptime}: ${formatDuration(os.uptime() * 1000, t)}`;

    case 'sysinfo':
      return `🖥️ ${t.sysinfo}\n${t.system}: ${os.type()}\n${t.platform}: ${os.platform()}\n${t.architecture}: ${os.arch()}\n${t.cores}: ${cpuInfo.cores}\n${t.totalMemory}: ${formatBytes(totalMem, t)}\n${t.freeMemory}: ${formatBytes(freeMem, t)}`;

    case 'cpu':
      return `⚙️ ${t.cpu}\n${t.model}: ${cpuInfo.model}\n${t.cores}: ${cpuInfo.cores}\n${t.speed}: ${cpuInfo.speed} MHz`;

    case 'memory':
    case 'free':
      return `🧠 ${t.ram}\n${t.totalMemory}: ${formatBytes(totalMem, t)}\n${t.freeMemory}: ${formatBytes(freeMem, t)}\n${t.usedMemory}: ${formatBytes(totalMem - freeMem, t)}\n${t.botRam}: ${formatBytes(memory.rss, t)}`;

    case 'ramusage':
      return `📊 ${t.nodeMemory}\nRSS: ${formatBytes(memory.rss, t)}\n${t.heapUsed}: ${formatBytes(memory.heapUsed, t)}\n${t.heapTotal}: ${formatBytes(memory.heapTotal, t)}\n${t.external}: ${formatBytes(memory.external, t)}`;

    case 'disk':
      return `💾 ${t.disk}\n${t.diskNotice}\n${t.home}: ${os.homedir()}`;

    case 'hostname':
      return `🖥️ ${t.hostname}: ${os.hostname()}`;

    case 'platform':
      return `📱 ${t.platform}: ${os.platform()}\n${t.system}: ${os.type()}\nRelease: ${os.release()}`;

    case 'nodeversion':
      return `🟢 ${t.node}: ${process.version}`;

    case 'npmversion':
      return `📦 ${t.npmNotice}\n${t.node}: ${process.version}`;

    case 'botversion': {
      try {
        const pkg = require('./package.json');
        return `🤖 ${pkg.name}\n${t.version}: ${pkg.version || '1.0.0'}`;
      } catch {
        return t.botVersionError;
      }
    }

    case 'dateinfo': {
      const now = new Date();
      return `📅 ${t.date}: ${now.toLocaleDateString()}\n🕒 ${t.time}: ${now.toLocaleTimeString()}\nISO: ${now.toISOString()}`;
    }

    case 'timezone':
      return `🌍 ${t.timezone}: ${Intl.DateTimeFormat().resolvedOptions().timeZone}\n${t.utcOffset}: ${new Date().getTimezoneOffset()} minutes`;

    case 'process':
      return `⚙️ ${t.process}\nPID: ${process.pid}\nNode: ${process.version}\n${t.platform}: ${process.platform}\n${t.uptime}: ${formatDuration(process.uptime() * 1000, t)}`;

    case 'cpucount':
      return `🧮 ${t.cores}: ${cpus.length}`;

    case 'architecture':
      return `🏗️ ${t.architecture}: ${os.arch()}`;

    case 'endianness':
      return `🔢 ${t.endianness}: ${os.endianness()}`;

    case 'homedir':
      return `🏠 ${t.home}: ${os.homedir()}`;

    case 'fileexists': {
      const name = (args[0] || '').trim();
      if (!/^[a-zA-Z0-9._-]{1,80}$/.test(name) || name === '.' || name === '..') {
        return '❌ ' + t.filePrompt;
      }
      const target = path.join(__dirname, 'data', name);
      try {
        const stat = fs.statSync(target);
        return `📄 ${t.fileExists}: ${name}\n${t.type}: ${stat.isFile() ? t.file : stat.isDirectory() ? t.folder : t.other}\nSize: ${formatBytes(stat.size, t)}`;
      } catch {
        return `❌ ${name}: ${t.fileMissing}`;
      }
    }

    case 'dnslookup': {
      const domain = (args[0] || '').trim().toLowerCase();
      if (!/^(?=.{1,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(domain)) {
        return '❌ ' + t.domainPrompt;
      }
      try {
        const records = await dns.lookup(domain, { all: true });
        return `🌐 ${t.dns}: ${domain}\n${records.map(r => `${r.family === 6 ? 'IPv6' : 'IPv4'}: ${r.address}`).join('\n')}`;
      } catch {
        return `❌ ${domain}: ${t.dnsMissing}`;
      }
    }

    case 'urlparse': {
      const value = (args[0] || '').trim();
      if (!value || value.length > 2048) return '❌ ' + t.urlPrompt;
      try {
        const url = new URL(value);
        if (!['http:', 'https:'].includes(url.protocol)) return '❌ ' + t.httpOnly;
        return `🔗 ${t.urlInfo}\n${t.protocol}: ${url.protocol}\n${t.host}: ${url.hostname}\n${t.port}: ${url.port || t.default}\n${t.path}: ${url.pathname}\n${t.query}: ${url.search ? t.yes : t.no}`;
      } catch {
        return '❌ ' + t.invalidUrl;
      }
    }

    default:
      return null;
  }
}

function brandedDesign(content, lang = 'ps') {
  const t = systemTranslations[lang] || systemTranslations.ps;
  return [
    '╭━━━〔 ✦ 𝐒𝐓𝐀 𝐋𝐄𝐖𝐀𝐍𝐈 𝐌𝐃 ✦ 〕━━━╮',
    '┃       ⚡ ' + t.systemCenter,
    '┣━━━━━━━━━━━━━━━━━━━━',
    ...String(content).split('\n').map(line => `┃  ${line}`),
    '╰━━━━━━━━━━━━━━━━━━━━╯',
    '       💎 ' + t.poweredBy
  ].join('\n');
}

async function runSystemTool(command, args = [], lang = 'ps') {
  const result = await runSystemToolInternal(command, args, lang);
  return result === null ? null : brandedDesign(result, lang);
}

module.exports = { commands, runSystemTool };
