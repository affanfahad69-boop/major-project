const express = require('express');
const pool = require('../config/db');
const { verifyToken, allowRoles } = require('../middleware/auth');

const router = express.Router();

// All routes here are for admin only
router.use(verifyToken, allowRoles('admin'));

// List all turfs (optional ?status=pending)
router.get('/turfs', async (req, res) => {
  try {
    let sql = `SELECT t.*, u.name AS owner_name, u.email AS owner_email
               FROM turfs t JOIN users u ON t.owner_id = u.id`;
    const params = [];
    if (req.query.status) {
      sql += ' WHERE t.status = ?';
      params.push(req.query.status);
    }
    sql += ' ORDER BY t.created_at DESC';
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Approve or reject a turf
router.put('/turfs/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    const [result] = await pool.query('UPDATE turfs SET status = ? WHERE id = ?', [status, req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Turf not found' });
    }
    res.json({ message: `Turf ${status}` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// List users (optional ?role=customer or ?role=owner)
router.get('/users', async (req, res) => {
  try {
    let sql = 'SELECT id, name, email, phone, role, status, created_at FROM users';
    const params = [];
    if (req.query.role) {
      sql += ' WHERE role = ?';
      params.push(req.query.role);
    }
    sql += ' ORDER BY created_at DESC';
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Block or unblock a user (admins cannot be blocked)
router.put('/users/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    if (!['active', 'blocked'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    const [result] = await pool.query(
      "UPDATE users SET status = ? WHERE id = ? AND role != 'admin'",
      [status, req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ message: `User ${status}` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});
// All bookings on the platform
router.get('/bookings', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT b.id, b.amount, b.status, b.created_at, t.name AS turf_name,
              u.name AS customer_name, s.slot_date, s.start_time, s.end_time
       FROM bookings b
       JOIN turfs t ON b.turf_id = t.id
       JOIN users u ON b.user_id = u.id
       JOIN slots s ON b.slot_id = s.id
       ORDER BY b.created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});
// All payments with totals
router.get('/payments', async (req, res) => {
  try {
    const [payments] = await pool.query(
      `SELECT p.id, p.amount, p.method, p.status, p.transaction_id, p.created_at,
              u.name AS customer_name, t.name AS turf_name
       FROM payments p
       JOIN bookings b ON p.booking_id = b.id
       JOIN users u ON b.user_id = u.id
       JOIN turfs t ON b.turf_id = t.id
       ORDER BY p.created_at DESC`
    );
    const [[totals]] = await pool.query(
      `SELECT
         COALESCE(SUM(CASE WHEN status = 'paid' THEN amount END), 0) AS paid,
         COALESCE(SUM(CASE WHEN status = 'pending' THEN amount END), 0) AS pending,
         COALESCE(SUM(CASE WHEN status = 'refunded' THEN amount END), 0) AS refunded
       FROM payments`
    );
    res.json({ payments, totals });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});
module.exports = router;