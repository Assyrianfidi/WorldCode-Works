const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

console.log('Installing client dependencies...');
try {
  execSync('npm install --legacy-peer-deps', { stdio: 'inherit' });
  
  console.log('Building client...');
  execSync('npx vite build', { stdio: 'inherit' });
  
  // Ensure the public directory exists
  const publicDir = path.join(__dirname, '../server/public');
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
  }
  
  console.log('Build completed successfully!');
} catch (error) {
  console.error('Build failed:', error);
  process.exit(1);
}
