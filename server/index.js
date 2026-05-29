const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { initDb } = require('./db');
const ripdRouter = require('./routes/ripd');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '4mb' }));

app.use('/api/ripd', ripdRouter);
app.get('/api/health', (_, res) => res.json({ ok: true, ts: new Date().toISOString() }));

initDb()
  .then(() => app.listen(PORT, () => console.log(`RIPD API → http://localhost:${PORT}`)))
  .catch(err => { console.error('DB init failed:', err); process.exit(1); });
