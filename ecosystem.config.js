module.exports = {
  apps: [{
    name: 'sta-lewani-md',
    script: 'server.js',
    cwd: __dirname,
    instances: 1,
    exec_mode: 'fork',
    autorestart: true,
    watch: false,
    max_memory_restart: '350M',
    restart_delay: 5000,
    exp_backoff_restart_delay: 1000,
    max_restarts: 1000,
    min_uptime: '10s',
    time: true
  }]
};
