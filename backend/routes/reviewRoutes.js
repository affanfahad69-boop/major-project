const express = require('express');
const pool = require('../config/db');
const { verifyToken, allowRoles } = require('../middleware/auth');

const router = express.Router();

// Public: reviews and average rating of a turf
router.get('/:turfId', async (req, res) => {
  try {
    const [reviews] = await pool.query(
      `SELECT r.id, r.rating, r.comment, r.created_at, u.name AS customer_name
       FROM reviews r JOIN users u ON r.user_id = u.id
       WHERE r.turf_id = ? ORDER BY r.created_at DESC`,
      [req.params.turfId]
    );
    const count = reviews.length;
    const average = count ? Math.round((reviews.reduce((s, r) => s + r.rating, 0) / count) * 10) / 10 : 0;
    res.json({ average, count, reviews });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Customer adds or updates their review (only after booking this turf)
router.post('/', verifyToken, allowRoles('customer'), async (req, res) => {
  try {
    const { turf_id, rating, comment } = req.body;
    const stars = Number(rating);
    if (!turf_id || !Number.isInteger(stars) || stars < 1 || stars > 5) {
      return res.status(400).json({ message: 'Please choose a rating from 1 to 5' });
    }
    const [booked] = await pool.query(
      "SELECT id FROM bookings WHERE user_id = ? AND turf_id = ? AND status = 'confirmed' LIMIT 1",
      [req.user.id, turf_id]
    );
    if (booked.length === 0) {
      return res.status(403).json({ message: 'Book this turf first to leave a review' });
    }
    await pool.query(
      `INSERT INTO reviews (turf_id, user_id, rating, comment) VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE rating = VALUES(rating), comment = VALUES(comment)`,
      [turf_id, req.user.id, stars, (comment || '').slice(0, 500)]
    );
    res.status(201).json({ message: 'Thanks for your review!' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;