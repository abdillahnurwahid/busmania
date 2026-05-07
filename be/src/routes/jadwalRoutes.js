import express from 'express';
import { pool } from '../config/db.js';
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { kota_asal, kota_tujuan, tanggal } = req.query;
    let query = `
      SELECT j.*, b.nama_bus, b.no_polisi, b.kapasitas,
             r.kota_asal, r.kota_tujuan, r.jarak_km
      FROM jadwal j
      JOIN bus b ON j.bus_id = b.bus_id
      JOIN rute r ON j.rute_id = r.rute_id
      WHERE 1=1
    `;
    const params = [];
    if (kota_asal) { params.push(kota_asal); query += ` AND LOWER(r.kota_asal) = LOWER($${params.length})`; }
    if (kota_tujuan) { params.push(kota_tujuan); query += ` AND LOWER(r.kota_tujuan) = LOWER($${params.length})`; }
    if (tanggal) { params.push(tanggal); query += ` AND j.tanggal_berangkat = $${params.length}`; }
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;