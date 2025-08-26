const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');
const util = require('util');

const execPromise = util.promisify(exec);

async function runCommand(command, cwd) {
  console.log(`Running: ${command}`);
  try {
    const { stdout, stderr } = await execPromise(command, { cwd });
    if (stdout) console.log(stdout);
    if (stderr) console.error(stderr);
    return { success: true };
  } catch (error) {
    console.error(`Error executing command: ${command}`);
    console.error(error.message);
    return { success: false, error };
  }
}

async function buildClient() {
  const rootDir = __dirname;
  const clientDir = path.join(rootDir, 'client');
  const serverPublicDir = path.join(rootDir, 'server', 'public');
  const distDir = path.join(clientDir, 'dist');

  console.log('Starting client build process...');
  console.log(`Root directory: ${rootDir}`);
  console.log(`Client directory: ${clientDir}`);
  console.log(`Server public directory: ${serverPublicDir}`);
  console.log(`Dist directory: ${distDir}`);

  // Ensure server/public directory exists
  if (!fs.existsSync(serverPublicDir)) {
    console.log(`Creating directory: ${serverPublicDir}`);
    fs.mkdirSync(serverPublicDir, { recursive: true });
  }

  // Install dependencies
  console.log('\n=== Installing dependencies ===');
  const installResult = await runCommand('npm install --legacy-peer-deps', clientDir);
  if (!installResult.success) {
    console.error('Failed to install dependencies');
    return false;
  }

  // Build the client
  console.log('\n=== Building client ===');
  const buildResult = await runCommand('npx vite build', clientDir);
  if (!buildResult.success) {
    console.error('Client build failed');
    return false;
  }

  // Check if build was successful
  if (!fs.existsSync(distDir)) {
    console.error(`Build output directory not found: ${distDir}`);
    return false;
  }

  // List the contents of the dist directory
  console.log('\nBuild output files:');
  const files = fs.readdirSync(distDir);
  files.forEach(file => {
    console.log(`- ${file}`);
  });

  // Copy build output to server/public
  console.log('\n=== Copying build output ===');
  try {
    // Remove existing files in server/public
    if (fs.existsSync(serverPublicDir)) {
      const existingFiles = fs.readdirSync(serverPublicDir);
      if (existingFiles.length > 0) {
        console.log('Removing existing files in server/public...');
        for (const file of existingFiles) {
          const filePath = path.join(serverPublicDir, file);
          const stat = fs.lstatSync(filePath);
          if (stat.isDirectory()) {
            fs.rmdirSync(filePath, { recursive: true });
          } else {
            fs.unlinkSync(filePath);
          }
        }
      }
    }

    // Copy new files
    console.log('Copying files to server/public...');
    const copyResult = await runCommand(`xcopy /E /Y "${distDir}\\*" "${serverPublicDir}\\*"`, rootDir);
    if (!copyResult.success) {
      console.error('Failed to copy build output');
      return false;
    }

    console.log('\nClient build completed successfully!');
    console.log(`Build output copied to: ${serverPublicDir}`);
    return true;
  } catch (error) {
    console.error('Error copying build output:', error.message);
    return false;
  }
}

// Run the build
buildClient().then(success => {
  if (success) {
    console.log('\nBuild process completed successfully!');
  } else {
    console.error('\nBuild process failed!');
    process.exit(1);
  }
});
