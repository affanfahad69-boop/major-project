const express = require('express');
const pool = require('../config/db');
const { verifyToken, allowRoles } = require('../middleware/auth');

const router = express.Router();

// Owner adds a turf (starts as "pending" until admin approves)
router.post('/', verifyToken, allowRoles('owner'), async (req, res) => {
  try {
    const { name, sport, city, address, description, facilities, price_per_hour } = req.body;
    if (!name || !sport || !city || !price_per_hour) {
      return res.status(400).json({ message: 'Name, sport, city and price are required' });
    }
    const [result] = await pool.query(
      `INSERT INTO turfs (owner_id, name, sport, city, address, description, facilities, price_per_hour)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, name, sport, city, address || null, description || null, facilities || null, price_per_hour]
    );
    res.status(201).json({ message: 'Turf added. Waiting for admin approval.', turfId: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Owner sees their own turfs
router.get('/mine', verifyToken, allowRoles('owner'), async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM turfs WHERE owner_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Owner edits their turf
router.put('/:id', verifyToken, allowRoles('owner'), async (req, res) => {
  try {
    const { name, sport, city, address, description, facilities, price_per_hour } = req.body;
    const [result] = await pool.query(
      `UPDATE turfs SET name=?, sport=?, city=?, address=?, description=?, facilities=?, price_per_hour=?
       WHERE id=? AND owner_id=?`,
      [name, sport, city, address, description, facilities, price_per_hour, req.params.id, req.user.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Turf not found' });
    }
    res.json({ message: 'Turf updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Public: list approved turfs (optional filters ?city=...&sport=...)
    
router.get('/', async (req, res) => {
  try {
        let sql = "SELECT t.*, (SELECT image_path FROM turf_images WHERE turf_id = t.id ORDER BY id LIMIT 1) AS image, (SELECT ROUND(AVG(rating), 1) FROM reviews WHERE turf_id = t.id) AS rating, (SELECT COUNT(*) FROM reviews WHERE turf_id = t.id) AS review_count FROM turfs t WHERE t.status = 'approved'";
    const params = [];
    if (req.query.city) {
      sql += ' AND city LIKE ?';
      params.push(`%${req.query.city}%`);
    }
    if (req.query.sport) {
      sql += ' AND sport = ?';
      params.push(req.query.sport);
    }
    sql += ' ORDER BY created_at DESC';
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Public: one approved turf
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM turfs WHERE id = ? AND status = 'approved'",
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Turf not found' });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;