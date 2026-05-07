import express from 'express';
import { pool } from '../config/db.js';
const router = express.Router();

// GET semua user (untuk admin)
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT id_user, nama, email, no_hp FROM user_akun');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST login user
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const result = await pool.query(
      'SELECT id_user, nama, email, no_hp FROM user_akun WHERE email=$1 AND password=$2',
      [email, password]
    );
    if (result.rows.length === 0) return res.status(401).json({ error: 'Email atau password salah' });
    res.json({ ...result.rows[0], role: 'user' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST register user
router.post('/register', async (req, res) => {
  const { nama, email, password, no_hp } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO user_akun (nama, email, password, no_hp) VALUES ($1,$2,$3,$4) RETURNING id_user, nama, email, no_hp',
      [nama, email, password, no_hp]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;