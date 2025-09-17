// This file has been replaced with FastAPI backend
// The FastAPI backend is now the primary server

import { spawn } from 'child_process';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

console.log('Starting FastAPI backend server...');

// Start the FastAPI server
const pythonScript = path.join(__dirname, '..', 'start_fastapi.py');
const fastapi = spawn('python', [pythonScript], {
  stdio: 'inherit',
  env: { ...process.env }
});

fastapi.on('error', (err) => {
  console.error('Failed to start FastAPI server:', err);
  process.exit(1);
});

fastapi.on('close', (code) => {
  console.log(`FastAPI server exited with code ${code}`);
  process.exit(code || 0);
});

// Handle process termination
process.on('SIGINT', () => {
  fastapi.kill('SIGINT');
  process.exit(0);
});

process.on('SIGTERM', () => {
  fastapi.kill('SIGTERM');
  process.exit(0);
});