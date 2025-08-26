import express from 'express';

console.log('Starting debug server...');

const app = express();
const port = 5000;

app.get('/health', (req, res) => {
  console.log('Health endpoint hit');
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

console.log('About to listen on port', port);

app.listen(port, '127.0.0.1', () => {
  console.log(`Debug server running on http://127.0.0.1:${port}`);
});

console.log('Listen call completed');
