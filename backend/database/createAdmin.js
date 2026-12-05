require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('../config/db');

const ADMIN_NAME = 'TurfSpot Admin';
const ADMIN_EMAIL = 'admin@turfspot.com';
const ADMIN_PASSWORD = 'Admin@123';

async function createAdmin() {
  try {
    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [ADMIN_EMAIL]);
    if (existing.length > 0) {
      console.log('Admin already exists');
    } else {
      const hashed = await bcrypt.hash(ADMIN_PASSWORD, 10);
      await pool.query(
        'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
        [ADMIN_NAME, ADMIN_EMAIL, hashed, 'admin']
      );
      console.log('Admin created:', ADMIN_EMAIL);
    }
  } catch (err) {
    console.error('Error:', err.message);
  }
  await pool.end();
}

createAdmin();