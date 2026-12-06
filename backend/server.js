require('dotenv').config();
const express = require('express');
const cors = require('cors');
const pool = require('./config/db');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/turfs', require('./routes/turfRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/slots', require('./routes/slotRoutes'));
app.use('/api/bookings', require('./routes/bookingRoutes'));
app.use('/api/complaints', require('./routes/complaintRoutes'));
app.use('/api/reviews', require('./routes/reviewRoutes'));
app.use('/uploads', express.static(require('path').join(__dirname, 'uploads')));
app.use('/api/turf-images', require('./routes/imageRoutes'));
app.get('/', (req, res) => {
  res.json({ message: 'TurfSpot API is running' });
});

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (err) {
    res.status(500).json({ status: 'error', database: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`TurfSpot API running on http://localhost:${PORT}`);
});