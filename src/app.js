const express = require('express');
const { port, nodeEnv } = require('./config/env');
const { checkConnection } = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const postRoutes = require('./routes/postRoutes');

const app = express();

app.use(express.json());

app.use('/api/v1/auth', authRoutes);

app.use('/api/v1', postRoutes);


app.get('/health', async (req, res) => {
  const dbStatus = await checkConnection();
  if (!dbStatus) {
    return res.status(500).json({ status: 'error', message: 'DB disconnected' });
  }
  res.status(200).json({ status: 'ok', database: 'connected' });
});

app.use((err, req, res, next) => {
  console.error('[Error]', err); 

  const status = err.status || 500;
  const code = err.code || 'SERVER_ERROR';
  const message = err.message || 'Internal Server Error';

  res.status(status).json({
    status: 'error',
    error: { code, message }
  });
});

if (require.main === module) {
  app.listen(port, '0.0.0.0', async () => {
    console.log(`[Pulse] Server running on http://0.0.0.0:${port}`);
    
    const dbOk = await checkConnection();
    console.log(`[Pulse] Database connection: ${dbOk ? 'SUCCESS' : 'FAILED'}`);
  });
}

module.exports = app;