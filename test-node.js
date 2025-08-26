// Simple script to test Node.js environment
console.log('Node.js version:', process.version);
console.log('Platform:', process.platform);
console.log('Architecture:', process.arch);
console.log('Current directory:', process.cwd());
console.log('Environment variables:');
console.log('  - NODE_ENV:', process.env.NODE_ENV);
console.log('  - PATH:', process.env.PATH ? 'PATH is set' : 'PATH is not set');

// Test file system access
const fs = require('fs');
try {
  const files = fs.readdirSync('.');
  console.log('\nFiles in current directory:');
  files.slice(0, 10).forEach(file => console.log('  -', file));
  if (files.length > 10) console.log(`  ... and ${files.length - 10} more`);
} catch (err) {
  console.error('Error reading directory:', err);
}
