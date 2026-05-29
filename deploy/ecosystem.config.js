module.exports = {
  apps: [{
    name: 'ripd-api',
    script: 'index.js',
    cwd: '/home/ripd/app/server',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '256M',
    env: {
      NODE_ENV: 'production',
      PORT: 3001,
    }
  }]
};
