const express = require('express');
const pool = require('../config/db');
const { verifyToken, allowRoles } = require('../middleware/auth');

const router = express.Router();

const METHODS = ['upi', 'card', 'cash'];

// Customer books a slot and pays (double booking is prevented here)
router.post('/', verifyToken, allowRoles('customer'), async (req, res) => {
  const { slot_id, payment_method } = req.body;
  if (!slot_id) {
    return res.status(400).json({ message: 'slot_id is required' });
  }
  if (!METHODS.includes(payment_method)) {
    return res.status(400).json({ message: 'Please choose a payment method' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // FOR UPDATE locks this slot row, so two customers cannot book it at the same time
    const [rows] = await conn.query(
      `SELECT s.*, t.status AS turf_status
       FROM slots s JOIN turfs t ON s.turf_id = t.id
       WHERE s.id = ? FOR UPDATE`,
      [slot_id]
    );
    if (rows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ message: 'Slot not found' });
    }
    const slot = rows[0];
    if (slot.turf_status !== 'approved') {
      await conn.rollback();
      return res.status(400).json({ message: 'This turf is not available' });
    }
    if (slot.status !== 'available') {
      await conn.rollback();
      return res.status(409).json({ message: 'Sorry, this slot is already booked' });
    }

    const [result] = await conn.query(
      'INSERT INTO bookings (user_id, turf_id, slot_id, amount) VALUES (?, ?, ?, ?)',
      [req.user.id, slot.turf_id, slot.id, slot.price]
    );
    await conn.query("UPDATE slots SET status = 'booked' WHERE id = ?", [slot.id]);

    // Demo payment: UPI and card are marked paid, cash stays pending until the venue
    const paid = payment_method !== 'cash';
    const transactionId = 'TXN' + Date.now() + Math.floor(Math.random() * 1000);
    await conn.query(
      'INSERT INTO payments (booking_id, amount, method, status, transaction_id) VALUES (?, ?, ?, ?, ?)',
      [result.insertId, slot.price, payment_method, paid ? 'paid' : 'pending', transactionId]
    );

    await conn.commit();
    res.status(201).json({
      message: paid ? 'Payment successful. Booking confirmed!' : 'Booking confirmed. Pay at the venue.',
      bookingId: result.insertId,
      transactionId,
    });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  } finally {
    conn.release();
  }
});

// Customer's booking history
router.get('/mine', verifyToken, allowRoles('customer'), async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT b.id, b.amount, b.status, b.created_at, t.name AS turf_name,
              s.slot_date, s.start_time, s.end_time,
              p.method AS payment_method, p.status AS payment_status, p.transaction_id
       FROM bookings b
       JOIN turfs t ON b.turf_id = t.id
       JOIN slots s ON b.slot_id = s.id
       LEFT JOIN payments p ON p.booking_id = b.id
       WHERE b.user_id = ? ORDER BY b.created_at DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Owner sees bookings of their turfs
router.get('/owner', verifyToken, allowRoles('owner'), async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT b.id, b.amount, b.status, b.created_at, t.name AS turf_name,
              u.name AS customer_name, u.phone AS customer_phone,
              s.slot_date, s.start_time, s.end_time,
              p.method AS payment_method, p.status AS payment_status
       FROM bookings b
       JOIN turfs t ON b.turf_id = t.id
       JOIN users u ON b.user_id = u.id
       JOIN slots s ON b.slot_id = s.id
       LEFT JOIN payments p ON p.booking_id = b.id
       WHERE t.owner_id = ? ORDER BY s.slot_date DESC, s.start_time`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Customer cancels a booking; the slot becomes available and a paid amount is refunded
router.put('/:id/cancel', verifyToken, allowRoles('customer'), async (req, res) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.query(
      "SELECT * FROM bookings WHERE id = ? AND user_id = ? AND status = 'confirmed' FOR UPDATE",
      [req.params.id, req.user.id]
    );
    if (rows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ message: 'Booking not found' });
    }
    await conn.query("UPDATE bookings SET status = 'cancelled' WHERE id = ?", [rows[0].id]);
    await conn.query("UPDATE slots SET status = 'available' WHERE id = ?", [rows[0].slot_id]);
    await conn.query("UPDATE payments SET status = 'refunded' WHERE booking_id = ? AND status = 'paid'", [rows[0].id]);
    await conn.commit();
    res.json({ message: 'Booking cancelled. Any paid amount is marked as refunded.' });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  } finally {
    conn.release();
  }
});
// Owner earnings per turf
router.get('/owner/earnings', verifyToken, allowRoles('owner'), async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT t.id, t.name,
              COUNT(CASE WHEN b.status = 'confirmed' THEN b.id END) AS bookings,
              COALESCE(SUM(CASE WHEN p.status = 'paid' THEN p.amount END), 0) AS paid,
              COALESCE(SUM(CASE WHEN p.status = 'pending' THEN p.amount END), 0) AS pending,
              COALESCE(SUM(CASE WHEN p.status = 'refunded' THEN p.amount END), 0) AS refunded
       FROM turfs t
       LEFT JOIN bookings b ON b.turf_id = t.id
       LEFT JOIN payments p ON p.booking_id = b.id
       WHERE t.owner_id = ?
       GROUP BY t.id, t.name`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});
module.exports = router;