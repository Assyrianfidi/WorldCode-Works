const express = require('express');

console.log('Starting simple server...');

try {
  const app = express();
  const port = 5000;

  app.get('/health', (req, res) => {
    console.log('Health endpoint accessed');
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  const server = app.listen(port, '127.0.0.1', () => {
    console.log(`Server running on http://127.0.0.1:${port}`);
    console.log('Server is ready to accept connections');
  });

  server.on('error', (err) => {
    console.error('Server error:', err);
  });

  process.on('uncaughtException', (err) => {
    console.error('Uncaught exception:', err);
  });

  process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled rejection at:', promise, 'reason:', reason);
  });

} catch (error) {
  console.error('Failed to start server:', error);
}
