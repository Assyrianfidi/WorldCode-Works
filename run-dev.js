// Simple script to run the development server with detailed logging
const { spawn } = require('child_process');
const path = require('path');

console.log('Starting development server...');

// Run the compile script first
const compile = spawn('npm', ['run', 'compile'], {
  stdio: 'inherit',
  shell: true
});

compile.on('close', (code) => {
  if (code !== 0) {
    console.error(`Compilation failed with code ${code}`);
    process.exit(code);
  }
  
  console.log('\nCompilation successful. Starting server...\n');
  
  // Start the server with debug output
  const server = spawn('node', ['--inspect', 'dist/index.js'], {
    env: {
      ...process.env,
      NODE_ENV: 'development',
      DEBUG: '*',
      PORT: process.env.PORT || '5001'
    },
    stdio: 'inherit',
    shell: true
  });

  server.on('error', (error) => {
    console.error('Failed to start server:', error);
    process.exit(1);
  });

  server.on('close', (code) => {
    console.log(`\nServer process exited with code ${code}`);
    process.exit(code || 0);
  });
});
