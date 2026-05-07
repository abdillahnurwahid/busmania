import express from 'express';
import { pool } from '../config/db.js';
const router = express.Router();

// POST login admin
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const result = await pool.query(
      'SELECT id_admin, nama, email FROM admin WHERE email=$1 AND password=$2',
      [email, password]
    );
    if (result.rows.length === 0) return res.status(401).json({ error: 'Email atau password salah' });
    res.json({ ...result.rows[0], role: 'admin' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;