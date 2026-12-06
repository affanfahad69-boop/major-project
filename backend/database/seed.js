require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('../config/db');

const pad = (n) => String(n).padStart(2, '0');

const turfs = [
  ['Green Arena', 'Football', 'Vadakara', 'Near Bus Stand', 'Floodlights, Parking, Changing room', '5-a-side artificial turf', 1200],
  ['Striker Park', 'Football', 'Kozhikode', 'Mavoor Road', 'Floodlights, Water, Parking', '7-a-side turf with night lights', 1500],
  ['Pitch Point', 'Cricket', 'Vadakara', 'Mahe Road', 'Nets, Floodlights, Seating', 'Box cricket arena', 1000],
  ['Boundary Box', 'Cricket', 'Kozhikode', 'Beach Road', 'Nets, Parking', 'Practice nets and match pitch', 900],
  ['Smash Court', 'Badminton', 'Vadakara', 'Town Center', 'Wooden floor, AC, Locker', 'Indoor badminton court', 600],
  ['Shuttle Zone', 'Badminton', 'Kozhikode', 'Palayam', 'Wooden floor, Parking', 'Two indoor courts', 500],
];

async function getOrCreateUser(name, email, password, role) {
  const [rows] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
  if (rows.length > 0) return rows[0].id;
  const hashed = await bcrypt.hash(password, 10);
  const [r] = await pool.query(
    'INSERT INTO users (name, email, phone, password, role) VALUES (?, ?, ?, ?, ?)',
    [name, email, '9000000000', hashed, role]
  );
  return r.insertId;
}

async function seed() {
  try {
    const ownerId = await getOrCreateUser('Demo Owner', 'owner@turfspot.com', 'Owner@123', 'owner');
    await getOrCreateUser('Demo Customer', 'customer@turfspot.com', 'Customer@123', 'customer');

    let slotCount = 0;
    for (const [name, sport, city, address, facilities, description, price] of turfs) {
      let [rows] = await pool.query('SELECT id FROM turfs WHERE name = ? AND owner_id = ?', [name, ownerId]);
      let turfId;
      if (rows.length > 0) {
        turfId = rows[0].id;
      } else {
        const [r] = await pool.query(
          `INSERT INTO turfs (owner_id, name, sport, city, address, facilities, description, price_per_hour, status)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'approved')`,
          [ownerId, name, sport, city, address, facilities, description, price]
        );
        turfId = r.insertId;
      }

      for (let d = 0; d < 7; d++) {
        const date = new Date();
        date.setDate(date.getDate() + d);
        const slotDate = date.toLocaleDateString('en-CA');
        for (let h = 6; h < 22; h++) {
          const [r] = await pool.query(
            `INSERT IGNORE INTO slots (turf_id, slot_date, start_time, end_time, price)
             VALUES (?, ?, ?, ?, ?)`,
            [turfId, slotDate, `${pad(h)}:00:00`, `${pad(h + 1)}:00:00`, price]
          );
          slotCount += r.affectedRows;
        }
      }
    }
    console.log(`Sample data ready. New slots created: ${slotCount}`);
    console.log('Owner:    owner@turfspot.com / Owner@123');
    console.log('Customer: customer@turfspot.com / Customer@123');
  } catch (err) {
    console.error('Error:', err.message);
  }
  await pool.end();
}

seed();