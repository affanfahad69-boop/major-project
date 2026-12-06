const express = require('express');
const pool = require('../config/db');
const { verifyToken, allowRoles } = require('../middleware/auth');

const router = express.Router();

const pad = (n) => String(n).padStart(2, '0');

// Owner generates hourly slots for one date, e.g. 6 to 22 = 6:00 AM to 10:00 PM
router.post('/generate', verifyToken, allowRoles('owner'), async (req, res) => {
  try {
    const { turf_id, slot_date, start_hour, end_hour } = req.body;
    const start = Number(start_hour);
    const end = Number(end_hour);
    if (!turf_id || !slot_date || !Number.isInteger(start) || !Number.isInteger(end) ||
        start < 0 || end > 24 || start >= end) {
      return res.status(400).json({ message: 'turf_id, slot_date, start_hour and end_hour are required' });
    }

    const [turfs] = await pool.query(
      'SELECT price_per_hour FROM turfs WHERE id = ? AND owner_id = ?',
      [turf_id, req.user.id]
    );
    if (turfs.length === 0) {
      return res.status(404).json({ message: 'Turf not found' });
    }

    let created = 0;
    for (let h = start; h < end; h++) {
      const [result] = await pool.query(
        `INSERT IGNORE INTO slots (turf_id, slot_date, start_time, end_time, price)
         VALUES (?, ?, ?, ?, ?)`,
        [turf_id, slot_date, `${pad(h)}:00:00`, `${pad(h + 1)}:00:00`, turfs[0].price_per_hour]
      );
      created += result.affectedRows;
    }
    res.status(201).json({ message: `${created} slots created` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Public: slots of an approved turf for one date
router.get('/', async (req, res) => {
  try {
    const { turf_id, date } = req.query;
    if (!turf_id || !date) {
      return res.status(400).json({ message: 'turf_id and date are required' });
    }
    const [rows] = await pool.query(
      `SELECT s.id, s.turf_id, s.slot_date, s.start_time, s.end_time, s.price, s.status
       FROM slots s JOIN turfs t ON s.turf_id = t.id
       WHERE s.turf_id = ? AND s.slot_date = ? AND t.status = 'approved'
       ORDER BY s.start_time`,
      [turf_id, date]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});
// Owner: all slots (any status) of own turf for one date
router.get('/owner', verifyToken, allowRoles('owner'), async (req, res) => {
  try {
    const { turf_id, date } = req.query;
    const [rows] = await pool.query(
      `SELECT s.* FROM slots s JOIN turfs t ON s.turf_id = t.id
       WHERE s.turf_id = ? AND s.slot_date = ? AND t.owner_id = ?
       ORDER BY s.start_time`,
      [turf_id, date, req.user.id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Owner: block or unblock a slot (booked slots cannot be changed)
router.put('/:id/block', verifyToken, allowRoles('owner'), async (req, res) => {
  try {
    const block = req.body.blocked === true;
    const [result] = await pool.query(
      `UPDATE slots s JOIN turfs t ON s.turf_id = t.id
       SET s.status = ?
       WHERE s.id = ? AND t.owner_id = ? AND s.status = ?`,
      [block ? 'blocked' : 'available', req.params.id, req.user.id, block ? 'available' : 'blocked']
    );
    if (result.affectedRows === 0) {
      return res.status(400).json({ message: 'This slot cannot be changed' });
    }
    res.json({ message: block ? 'Slot blocked' : 'Slot unblocked' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Owner: change the price of a free slot
router.put('/:id/price', verifyToken, allowRoles('owner'), async (req, res) => {
  try {
    const price = Number(req.body.price);
    if (!(price > 0)) {
      return res.status(400).json({ message: 'Enter a valid price' });
    }
    const [result] = await pool.query(
      `UPDATE slots s JOIN turfs t ON s.turf_id = t.id
       SET s.price = ?
       WHERE s.id = ? AND t.owner_id = ? AND s.status = 'available'`,
      [price, req.params.id, req.user.id]
    );
    if (result.affectedRows === 0) {
      return res.status(400).json({ message: 'Only free slots can be changed' });
    }
    res.json({ message: 'Price updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Owner: delete a slot that is not booked
router.delete('/:id', verifyToken, allowRoles('owner'), async (req, res) => {
  try {
    const [result] = await pool.query(
      `DELETE s FROM slots s JOIN turfs t ON s.turf_id = t.id
       WHERE s.id = ? AND t.owner_id = ? AND s.status IN ('available','blocked')`,
      [req.params.id, req.user.id]
    );
    if (result.affectedRows === 0) {
      return res.status(400).json({ message: 'Booked slots cannot be deleted' });
    }
    res.json({ message: 'Slot deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});
module.exports = router;