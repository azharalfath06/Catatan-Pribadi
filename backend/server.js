require('dotenv').config();
const express = require('express');
const cors = require('cors');
const pool = require('./config/database');
const notesRouter = require('./routes/notes');

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', async (_req, res, next) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', message: 'API dan database terhubung.' });
  } catch (error) {
    next(error);
  }
});

app.use('/api/notes', notesRouter);

app.use((req, res) => {
  res.status(404).json({ message: 'Endpoint tidak ditemukan.' });
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
});

const port = Number(process.env.PORT || 3000);
app.listen(port, '0.0.0.0', () => {
  console.log(`Catatan Pribadi API berjalan di http://localhost:${port}`);
});
