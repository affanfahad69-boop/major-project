const express = require('express');
const pool = require('../config/db');
const { verifyToken, allowRoles } = require('../middleware/auth');

const router = express.Router();

// Customer sends a complaint
router.post('/', verifyToken, allowRoles('customer'), async (req, res) => {
  try {
    const { subject, message, turf_id } = req.body;
    if (!subject || !message) {
      return res.status(400).json({ message: 'Subject and message are required' });
    }
    await pool.query(
      'INSERT INTO complaints (user_id, turf_id, subject, message) VALUES (?, ?, ?, ?)',
      [req.user.id, turf_id || null, subject, message]
    );
    res.status(201).json({ message: 'Complaint sent to admin' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Customer sees own complaints
router.get('/mine', verifyToken, allowRoles('customer'), async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT c.id, c.subject, c.message, c.status, c.created_at, t.name AS turf_name
       FROM complaints c LEFT JOIN turfs t ON c.turf_id = t.id
       WHERE c.user_id = ? ORDER BY c.created_at DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin sees all complaints
router.get('/', verifyToken, allowRoles('admin'), async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT c.id, c.subject, c.message, c.status, c.created_at,
              u.name AS customer_name, u.email AS customer_email, t.name AS turf_name
       FROM complaints c
       JOIN users u ON c.user_id = u.id
       LEFT JOIN turfs t ON c.turf_id = t.id
       ORDER BY c.status ASC, c.created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin marks a complaint as resolved
router.put('/:id/resolve', verifyToken, allowRoles('admin'), async (req, res) => {
  try {
    const [result] = await pool.query(
      "UPDATE complaints SET status = 'resolved' WHERE id = ?",
      [req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Complaint not found' });
    }
    res.json({ message: 'Complaint resolved' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;