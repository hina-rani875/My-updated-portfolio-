require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const rateLimit = require('express-rate-limit');
const path = require('path');

const app = express();
app.set('trust proxy', 1); // needed behind Vercel's proxy (rate limiting)

// CLIENT_URL can hold several links separated by commas, e.g. http://localhost:5173,https://my-site.vercel.app
const origins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((s) => s.trim().replace(/\/$/, ''))
  .filter(Boolean);
app.use(cors({ origin: origins.length ? origins : '*' }));
app.use(express.json({ limit: '1mb' }));

// Works without the database, so you can test the deployment first.
app.get('/', (req, res) => res.json({ ok: true, message: 'Hina portfolio API is running' }));
app.get('/api/health', (req, res) => res.json({ ok: true, db: mongoose.connection.readyState === 1 ? 'connected' : 'not connected yet' }));

// One cached connection, reused between requests (works locally and on Vercel).
let connecting = null;
async function connectDB() {
  if (mongoose.connection.readyState === 1) return;
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is not set');
  if (!connecting) {
    connecting = mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000 }).catch((e) => { connecting = null; throw e; });
  }
  await connecting;
}
app.use('/api', async (req, res, next) => {
  try { await connectDB(); next(); }
  catch (e) { console.error('MongoDB connection failed:', e.message); res.status(500).json({ message: 'Database connection failed' }); }
});

app.use('/api/contact', rateLimit({ windowMs: 15 * 60 * 1000, max: 10 }));
app.use('/api/projects', require('./routes/projects'));
app.use('/api/contact', require('./routes/contact'));
app.use('/api/profile', require('./routes/profile'));
app.get('/api/cv', (req, res) => {
  res.download(path.join(__dirname, 'public', 'Hina-Rani-CV.pdf'), 'Hina-Rani-CV.pdf', (err) => {
    if (err && !res.headersSent) res.status(404).json({ message: 'CV file not found' });
  });
});

// Local run: node server.js. On Vercel the platform calls the exported app instead.
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;
  connectDB()
    .then(() => { console.log('MongoDB connected'); app.listen(PORT, () => console.log(`API running on port ${PORT}`)); })
    .catch((e) => { console.error('MongoDB connection failed:', e.message); process.exit(1); });
}

module.exports = app;
