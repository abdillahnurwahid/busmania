const API_URL = 'http://localhost:3000';

// Helper functions (tetap sama, tidak perlu diubah)
function rupiah(n){ return new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(Number(n||0)); }
function byId(arr, key, val){ return arr.find(x => String(x[key]) === String(val)); }
function routeName(rute){ return rute ? `${rute.kota_asal} → ${rute.kota_tujuan}` : "-"; }

// API functions
async function apiGet(endpoint) {
  const res = await fetch(API_URL + endpoint);
  return res.json();
}

async function apiPost(endpoint, body) {
  const res = await fetch(API_URL + endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  return res.json();
}

// Fungsi pengganti getDB() — ambil semua data dari API
async function getDB() {
  const [jadwal, user, admin] = await Promise.all([
    apiGet('/api/jadwal'),
    apiGet('/api/user'),
    apiGet('/api/admin'),
  ]);
  return { jadwal, user, admin };
}

// Auth helpers pakai sessionStorage (bukan localStorage lagi untuk data)
function getSession(){ return JSON.parse(sessionStorage.getItem('busmania_session') || 'null'); }
function setSession(data){ sessionStorage.setItem('busmania_session', JSON.stringify(data)); }
function clearSession(){ sessionStorage.removeItem('busmania_session'); }

function byId(arr, key, val){ 
  return arr.find(x => String(x[key]) === String(val)); 
}

function getJadwalDetail(db, id){
  const j = byId(db.jadwal, "id_jadwal", id);
  if(!j) return null;
  return {
    jadwal: j,
    bus: byId(db.bus, "bus_id", j.bus_id),
    rute: byId(db.rute, "rute_id", j.rute_id)
  };
}
