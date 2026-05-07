import express from 'express';
import { pool } from '../config/db.js';
const router = express.Router();

router.get('/user/:user_id', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT p.*, j.tanggal_berangkat, j.jam_berangkat, j.harga,
              r.kota_asal, r.kota_tujuan, b.nama_bus
       FROM pemesanan p
       JOIN jadwal j ON p.jadwal_id = j.id_jadwal
       JOIN rute r ON j.rute_id = r.rute_id
       JOIN bus b ON j.bus_id = b.bus_id
       WHERE p.user_id = $1`,
      [req.params.user_id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  const { user_id, jadwal_id, jumlah_kursi, total_harga } = req.body;
  const kode_booking = 'BM-' + Date.now();
  try {
    const result = await pool.query(
      `INSERT INTO pemesanan (user_id, jadwal_id, kode_booking, jumlah_kursi, total_harga, status_pemesanan)
       VALUES ($1, $2, $3, $4, $5, 'Menunggu Pembayaran') RETURNING *`,
      [user_id, jadwal_id, kode_booking, jumlah_kursi, total_harga]
    );
    await pool.query(
      `UPDATE jadwal SET kursi_tersedia = kursi_tersedia - $1 WHERE id_jadwal = $2`,
      [jumlah_kursi, jadwal_id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;