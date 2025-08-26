// Simple script to start the server with debug output
const { spawn } = require('child_process');
const path = require('path');

console.log('Starting server with debug output...');

const server = spawn('node', ['--inspect', 'dist/index.js'], {
  env: {
    ...process.env,
    NODE_ENV: 'development',
    DEBUG: '*'
  },
  stdio: 'inherit'
});

server.on('error', (error) => {
  console.error('Failed to start server:', error);
});

server.on('close', (code) => {
  console.log(`Server process exited with code ${code}`);
});
