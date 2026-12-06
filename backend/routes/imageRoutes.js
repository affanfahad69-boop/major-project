const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const pool = require('../config/db');
const { verifyToken, allowRoles } = require('../middleware/auth');

const router = express.Router();

const uploadDir = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) =>
    cb(null, Date.now() + '-' + Math.round(Math.random() * 1e6) + path.extname(file.originalname).toLowerCase()),
});

const upload = multer({
  storage,
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) cb(null, true);
    else cb(new Error('Only JPG, PNG or WEBP images are allowed'));
  },
});

// Owner uploads a photo for their own turf
router.post('/:turfId', verifyToken, allowRoles('owner'), (req, res) => {
  upload.single('image')(req, res, async (err) => {
    if (err) return res.status(400).json({ message: err.message });
    if (!req.file) return res.status(400).json({ message: 'Please choose an image' });
    try {
      const [turfs] = await pool.query(
        'SELECT id FROM turfs WHERE id = ? AND owner_id = ?',
        [req.params.turfId, req.user.id]
      );
      if (turfs.length === 0) {
        fs.unlink(req.file.path, () => {});
        return res.status(404).json({ message: 'Turf not found' });
      }
      await pool.query(
        'INSERT INTO turf_images (turf_id, image_path) VALUES (?, ?)',
        [req.params.turfId, '/uploads/' + req.file.filename]
      );
      res.status(201).json({ message: 'Photo uploaded' });
    } catch (e) {
      console.error(e);
      res.status(500).json({ message: 'Server error' });
    }
  });
});

// Public: all photos of a turf
router.get('/:turfId', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, image_path FROM turf_images WHERE turf_id = ? ORDER BY id',
      [req.params.turfId]
    );
    res.json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;