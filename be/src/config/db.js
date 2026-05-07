import pg from 'pg';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// Baca .env manual agar tidak bentrok dengan dotenvx
const envPath = resolve(process.cwd(), '.env');
try {
  const lines = readFileSync(envPath, 'utf8').split('\n');
  for (const line of lines) {
    const [key, ...val] = line.split('=');
    if (key && val.length) process.env[key.trim()] = val.join('=').trim();
  }
} catch {}

const { Pool } = pg;

export const pool = new Pool({
  connectionString: "postgresql://neondb_owner:npg_Ugh7x8EvRYHC@ep-holy-dream-aqqf2ntn.c-8.us-east-1.aws.neon.tech/neondb?sslmode=require",
  ssl: { rejectUnauthorized: false }
});

pool.on('connect', () => {
  console.log('Database terhubung dengan sukses.');
});