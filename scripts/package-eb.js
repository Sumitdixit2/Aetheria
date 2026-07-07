import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.join(__dirname, '..');

const zipName = 'deployment.zip';
const zipPath = path.join(projectRoot, zipName);

console.log(`[PACKAGER] Packaging recommendation engine for AWS Elastic Beanstalk...`);

// Remove existing zip if it exists
if (fs.existsSync(zipPath)) {
  fs.unlinkSync(zipPath);
  console.log(`[PACKAGER] Removed existing ${zipName}`);
}

// Define arguments for tar to build a zip archive
const args = [
  '-a', '-c',
  '-f', zipName,
  'Dockerfile',
  '.dockerignore',
  'package.json',
  'package-lock.json',
  'backend',
  'frontend',
  '--exclude=*node_modules*',
  '--exclude=*.env*',
  '--exclude=*.git*',
  '--exclude=*.agents*',
  '--exclude=*.github*',
  '--exclude=*.zip'
];

console.log(`[PACKAGER] Running command: tar ${args.join(' ')}`);

const tarProcess = spawn('tar', args, {
  cwd: projectRoot,
  shell: false,
  stdio: 'inherit'
});

tarProcess.on('close', (code) => {
  if (code === 0) {
    if (fs.existsSync(zipPath)) {
      const stats = fs.statSync(zipPath);
      const sizeInMB = (stats.size / (1024 * 1024)).toFixed(2);
      console.log(`\n[SUCCESS] Deployment package created successfully: ${zipName} (${sizeInMB} MB)`);
      console.log(`[SUCCESS] You can now upload this ZIP file to your AWS Elastic Beanstalk Environment.`);
    } else {
      console.error(`\n[ERROR] Command completed but ${zipName} was not found.`);
      process.exit(1);
    }
  } else {
    console.error(`\n[ERROR] Failed to create deployment package. tar process exited with code ${code}`);
    process.exit(code);
  }
});
