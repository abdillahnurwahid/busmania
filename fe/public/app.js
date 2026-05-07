
const page = document.body.dataset.page;
const content = document.getElementById("content");

const PUBLIC_PAGES = ["login-user-admin", "daftar-user"];
const ADMIN_PAGES = ["dashboard-admin", "operasional-admin", "transaksi-admin", "laporan-admin", "tambah-jadwal", "detail-jadwal", "edit-jadwal"];
const currentUser = JSON.parse(sessionStorage.getItem("busmania_current_user") || localStorage.getItem("busmania_current_user") || "null");

// db akan diisi async, halaman yang butuh db harus await
let db = { jadwal: [], user: [], admin: [], rute: [], bus: [], pemesanan: [], tiket: [], kursi: [], pembayaran: [] };

if (!PUBLIC_PAGES.includes(page) && !currentUser) {
  window.location.replace("login-user-admin.html");
}
if (ADMIN_PAGES.includes(page) && currentUser?.role !== "Admin") {
  alert("Akses ditolak. Admin Flow hanya untuk akun Admin.");
  window.location.replace("dashboard.html");
}

// Step flow guard:
// - pesan-tiket.html wajib dari Cari Tiket dan harus punya ?jadwal=...
// - bayar.html wajib dari Pesan Tiket dan harus punya ?pemesanan=...
// - berhasil-bayar.html wajib dari Bayar dan harus punya pembayaran berhasil.
const stepParams = new URLSearchParams(location.search);
if (page === "pesan-tiket" && !stepParams.get("jadwal")) {
  alert("Pilih jadwal terlebih dahulu dari halaman Cari Tiket.");
  window.location.replace("cari-tiket.html");
}
if (page === "bayar" && !stepParams.get("pemesanan")) {
  alert("Pilih kursi dan buat pemesanan terlebih dahulu.");
  window.location.replace("cari-tiket.html");
}
if (page === "berhasil-bayar") {
  const dbCheck = getDB();
  const pid = stepParams.get("pemesanan");
  const paid = pid && dbCheck.pembayaran.some(x => String(x.pemesanan_id) === String(pid) && x.status_pembayaran === "Berhasil");
  if (!paid) {
    alert("Konfirmasi pembayaran terlebih dahulu.");
    window.location.replace(pid ? `bayar.html?pemesanan=${pid}` : "cari-tiket.html");
  }
}

if (page === "detail-tiket-saya" && !stepParams.get("pemesanan")) {
  alert("Buka detail tiket dari halaman Tiket Saya terlebih dahulu.");
  window.location.replace("tiket-saya.html");
}


const menusUser = [
  ["dashboard.html","Dashboard","dashboard"],
  ["cari-tiket.html","Cari Tiket","cari-tiket"],
  ["tiket-saya.html","Tiket Saya","tiket-saya"],
];
const menusAdmin = [
  ["dashboard-admin.html","Dashboard Admin","dashboard-admin"],
  ["operasional-admin.html","Operasional Admin","operasional-admin"],
  ["tambah-jadwal.html","Tambah Jadwal","tambah-jadwal"],
  ["transaksi-admin.html","Transaksi Admin","transaksi-admin"],
  ["laporan-admin.html","Laporan Admin","laporan-admin"]
];

const isAuthPage = PUBLIC_PAGES.includes(page) || page === "dashboard";

if (!isAuthPage) {
  if (ADMIN_PAGES.includes(page)) {
    const operasionalActive = ["operasional-admin", "detail-jadwal", "tambah-jadwal", "edit-jadwal"].includes(page);
    document.getElementById("sidebar").innerHTML = `
      <div class="admin-sidebar">
        <div class="admin-brand-box">
          <div class="admin-logo">${iconSvg("bus")}</div>
          <div>
            <h2>BusMania</h2>
            <span>ADMIN SISTEM</span>
          </div>
        </div>
        <nav class="admin-side-menu">
          <a class="${page==="dashboard-admin"?"active":""}" href="dashboard-admin.html">${iconSvg("grid")}<span>Dashboard</span></a>
          <a class="${operasionalActive?"active":""}" href="operasional-admin.html">${iconSvg("busSmall")}<span>Operasional</span></a>
          <a class="${page==="transaksi-admin"?"active":""}" href="transaksi-admin.html">${iconSvg("receipt")}<span>Transaksi</span></a>
          <a class="${page==="laporan-admin"?"active":""}" href="laporan-admin.html">${iconSvg("chart")}<span>Laporan</span></a>
        </nav>
        <a class="admin-sidebar-logout" href="profil-user.html">${iconSvg("logout")}<span>Keluar</span></a>
      </div>
    `;

    if (page === "detail-jadwal") {
      const detailId = (new URLSearchParams(location.search).get("id") || "SCH-1002").replace(/^#/, "");
      document.getElementById("topbar").innerHTML = `
        <div class="detail-topbar">
          <a class="detail-back" href="operasional-admin.html" aria-label="Kembali">${iconSvg("arrowLeft")}</a>
          <div class="detail-title-wrap"><strong>Detail Jadwal #${detailId}</strong><span>Aktif</span></div>
          <a class="admin-user-top" href="profil-user.html">
            <div><b>${currentUser?.nama || "ini nama admin"}</b><span>Admin</span></div>
            <i>${iconSvg("user")}</i>
          </a>
        </div>
      `;
    } else {
      document.getElementById("topbar").innerHTML = `
        <div class="admin-topbar-new">
          <div class="admin-search-input">${iconSvg("search")} <input placeholder="Cari rute, armada, atau tiket..."></div>
          <a class="admin-user-top" href="profil-user.html">
            <div><b>${currentUser?.nama || "ini nama admin"}</b><span>Admin</span></div>
            <i>${iconSvg("user")}</i>
          </a>
        </div>
      `;
    }
  } else {
    document.getElementById("sidebar").innerHTML = `
      <div class="brand">BusMania</div>
      <div class="nav-label">User Flow</div>
      ${menusUser.map(([href,label,p]) => `<a class="nav-link ${page===p?"active":""}" href="${href}"><span>${label}</span><b>›</b></a>`).join("")}
    `;

    const title = menusUser.find(x=>x[2]===page)?.[1] || "Dashboard";
    document.getElementById("topbar").innerHTML = `
      <div class="top-title">
        <h1>${title}</h1>
        <p>Alur disesuaikan dengan ERD: User/Admin → Bus/Rute/Jadwal/Kursi → Pemesanan → Pembayaran → Tiket.</p>
      </div>
      <a class="user-pill" href="profil-user.html" title="Lihat Profil"><span class="avatar">👤</span><span>${currentUser?.nama || "User"}</span></a>
    `;
  }
}

function iconSvg(name){
  const common = 'width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  const fillCommon = 'width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"';

  const icons = {
    bus: `<svg ${common}><rect x="5" y="3" width="14" height="16" rx="3"></rect><path d="M8 7h8M8 12h8M8 19v2M16 19v2"></path><circle cx="8.5" cy="15.5" r="1"></circle><circle cx="15.5" cy="15.5" r="1"></circle></svg>`,
    busSmall: `<svg ${common}><rect x="4" y="4" width="16" height="14" rx="3"></rect><path d="M7 8h10M7 12h10M7 18v2M17 18v2"></path><circle cx="8" cy="15" r="1"></circle><circle cx="16" cy="15" r="1"></circle></svg>`,
    grid: `<svg ${common}><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect></svg>`,
    receipt: `<svg ${common}><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3z"></path><path d="M9 7h6M9 11h6M9 15h4"></path></svg>`,
    chart: `<svg ${common}><rect x="3" y="4" width="18" height="16"></rect><path d="M7 16v-4M12 16V8M17 16v-6"></path></svg>`,
    logout: `<svg ${common}><path d="M10 17l5-5-5-5"></path><path d="M15 12H3"></path><path d="M21 3v18"></path></svg>`,
    user: `<svg ${fillCommon}><path d="M12 12c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5Zm0 2c-4.42 0-8 2.18-8 4.86V22h16v-3.14C20 16.18 16.42 14 12 14Z"></path></svg>`,
    search: `<svg ${common}><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.8-3.8"></path></svg>`,
    arrowLeft: `<svg ${common}><path d="M19 12H5"></path><path d="M12 19l-7-7 7-7"></path></svg>`,
    clock: `<svg ${common}><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path></svg>`,
    map: `<svg ${common}><path d="M9 18l-6 3V6l6-3 6 3 6-3v15l-6 3-6-3z"></path><path d="M9 3v15M15 6v15"></path></svg>`,
    money: `<svg ${common}><rect x="3" y="6" width="18" height="12" rx="2"></rect><circle cx="12" cy="12" r="2"></circle><path d="M7 10v4M17 10v4"></path></svg>`,
    location: `<svg ${common}><path d="M12 21s7-5.2 7-12a7 7 0 0 0-14 0c0 6.8 7 12 7 12z"></path><circle cx="12" cy="9" r="2.5"></circle></svg>`,
    calendar: `<svg ${common}><rect x="3" y="4" width="18" height="18" rx="3"></rect><path d="M8 2v4M16 2v4M3 10h18"></path></svg>`,
    flag: `<svg ${common}><path d="M5 21V4"></path><path d="M5 4h11l-1.4 4L16 12H5"></path></svg>`,
    sun: `<svg ${common}><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"></path></svg>`,
    moon: `<svg ${common}><path d="M21 12.8A8.5 8.5 0 1 1 11.2 3 6.6 6.6 0 0 0 21 12.8z"></path></svg>`,
    send: `<svg ${common}><path d="M22 2L11 13"></path><path d="M22 2l-7 20-4-9-9-4 20-7z"></path></svg>`,
    snow: `<svg ${common}><path d="M12 2v20M4.93 4.93l14.14 14.14M2 12h20M4.93 19.07L19.07 4.93"></path></svg>`,
    wifi: `<svg ${common}><path d="M5 12.55a11 11 0 0 1 14.08 0M8.5 16a6 6 0 0 1 7 0M12 20h.01"></path></svg>`,
    toilet: `<svg ${common}><circle cx="8" cy="5" r="2"></circle><path d="M8 8v8M5 11h6M16 4v16M19 9v11"></path></svg>`,
    bed: `<svg ${common}><path d="M3 7v11M21 12v6M3 13h18M7 13V9h6a4 4 0 0 1 4 4"></path></svg>`,
    fork: `<svg ${common}><path d="M7 2v8M4 2v8M10 2v8M4 10h6M7 10v12M17 2v20M14 2h6v8h-6z"></path></svg>`,
    save: `<svg ${common}><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><path d="M17 21v-8H7v8M7 3v5h8"></path></svg>`,
    edit: `<svg ${common}><path d="M12 20h9"></path><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"></path></svg>`,
    wheel: `<svg ${common}><path d="M8 17a4 4 0 0 1 8 0"></path><path d="M10 10h4l2 5H8l2-5z"></path><path d="M7 17h10"></path></svg>`,
    door: `<svg ${common}><path d="M6 21V3h12v18"></path><path d="M10 12h.01"></path></svg>`,
    chevronDown: `<svg ${common}><path d="M6 9l6 6 6-6"></path></svg>`,
    close: `<svg ${common}><path d="M18 6L6 18M6 6l12 12"></path></svg>`
  };

  return icons[name] || '';
}

function toast(msg){
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(()=>t.classList.remove("show"), 2200);
}
function qs(name){ return new URLSearchParams(location.search).get(name); }
const fullDate = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
};
const getRequestedPassengers = () => {
  const fromQuery = Number(qs("penumpang"));
  const fromStorage = Number(localStorage.getItem("busmania_penumpang") || 1);
  if (Number.isFinite(fromQuery) && fromQuery > 0) return Math.max(1, fromQuery);
  if (Number.isFinite(fromStorage) && fromStorage > 0) return Math.max(1, fromStorage);
  return 1;
};

const prettyDate = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("id-ID", { weekday:"short", day:"numeric", month:"short", year:"numeric" });
};
const minutesToClock = (minutes) => {
  const h = String(Math.floor(minutes / 60) % 24).padStart(2, '0');
  const m = String(minutes % 60).padStart(2, '0');
  return `${h}:${m}`;
};
const addDuration = (clock, km = 0) => {
  const [h,m] = String(clock || '00:00').split(':').map(Number);
  const depart = ((h || 0) * 60) + (m || 0);
  const durationMin = Math.max(75, Math.round((Number(km || 120) / 68) * 60));
  return { arrival: minutesToClock(depart + durationMin), durationMin };
};
const formatDuration = (mins) => {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}j ${String(m).padStart(2,'0')}m`;
};
function setHTML(html){ content.innerHTML = html; }

function statCards(){
  return `
  <div class="grid grid-3">
    <div class="card stat"><div><b>User</b><p class="meta">Akun pemesan</p></div><strong>${db.user.length}</strong></div>
    <div class="card stat"><div><b>Jadwal</b><p class="meta">Rute + bus + tanggal</p></div><strong>${db.jadwal.length}</strong></div>
    <div class="card stat"><div><b>Pemesanan</b><p class="meta">Booking tiket</p></div><strong>${db.pemesanan.length}</strong></div>
  </div>`;
}

function renderDashboard(){
  const popular = db.jadwal.slice(0, 3).map((j, idx) => {
    const d = getJadwalDetail(db, j.id_jadwal);
    const imgs = ["assets/jkt-bdg.png", "assets/sby-mlg.png", "assets/bali-sby.png"];
    return { j, d, img: imgs[idx] || imgs[0] };
  });

  setHTML(`
    <div class="landing-page">
      <nav class="landing-nav">
        <div class="landing-brand">BusMania</div>
        <div class="landing-menu">
          <a class="active" href="dashboard.html">Cari Tiket</a>
          <a href="cari-tiket.html">Rute</a>
          <a href="#info">Informasi</a>
        </div>
        <div class="landing-actions">
          <a class="link-btn" href="profil-user.html">${currentUser?.nama || "Akun"}</a>
          <a class="solid-small" href="cari-tiket.html">Daftar Rute</a>
        </div>
      </nav>

      <section class="hero-booking">
        <div class="hero-content">
          <h1>TEMPAT PEMESANAN BUS NOMOR 1 DI INDONESIA</h1>

          <div class="search-panel">
            <div class="search-fields">
              <label>
                <span>Dari</span>
                <div class="fake-input">
                  <span>📍</span>
                  <select id="dashAsal">
                    ${[...new Set(db.rute.map(r => r.kota_asal))].map(x => `<option>${x}</option>`).join("")}
                  </select>
                </div>
              </label>

              <label>
                <span>Ke</span>
                <div class="fake-input">
                  <span>📍</span>
                  <select id="dashTujuan">
                    ${[...new Set(db.rute.map(r => r.kota_tujuan))].map(x => `<option>${x}</option>`).join("")}
                  </select>
                </div>
              </label>

              <label>
                <span>Tanggal</span>
                <div class="fake-input">
                  <span>🗓️</span>
                  <input id="dashTanggal" type="date">
                </div>
              </label>

              <label>
                <span>Penumpang</span>
                <div class="fake-input">
                  <span>👤</span>
                  <select id="dashPenumpang">
                    <option>1 Penumpang</option>
                    <option>2 Penumpang</option>
                    <option>3 Penumpang</option>
                    <option>4 Penumpang</option>
                  </select>
                </div>
              </label>
            </div>

            <button class="search-cta" onclick="dashboardCariTiket()">🔍 Cari Tiket</button>
          </div>
        </div>
      </section>

      <section class="popular-section">
        <div class="section-head">
          <div>
            <h2>Rute Terpopuler</h2>
            <p>Pilihan rute yang paling sering dipesan oleh traveler.</p>
          </div>
          <a href="cari-tiket.html">Lihat Semua Rute →</a>
        </div>

        <div class="popular-grid">
          ${popular[0] ? `
            <a class="route-hero-card" href="pesan-tiket.html?jadwal=${popular[0].j.id_jadwal}">
              <img src="${popular[0].img}" alt="Rute populer">
              <div class="route-gradient"></div>
              <div class="route-copy">
                <span>FAVORITE</span>
                <h3>${popular[0].d.rute.kota_asal} — ${popular[0].d.rute.kota_tujuan}</h3>
                <p>◷ Mulai dari 3 jam &nbsp;&nbsp; 💳 ${rupiah(popular[0].j.harga)}</p>
              </div>
            </a>
          ` : ""}

          <div class="route-side-list">
            ${popular.slice(1).map(item => `
              <a class="route-small-card" href="pesan-tiket.html?jadwal=${item.j.id_jadwal}">
                <img src="${item.img}" alt="Rute populer">
                <div class="route-gradient"></div>
                <div class="route-copy">
                  <h3>${item.d.rute.kota_asal} — ${item.d.rute.kota_tujuan}</h3>
                  <p>${rupiah(item.j.harga)}</p>
                </div>
              </a>
            `).join("")}
          </div>
        </div>
      </section>

      <section id="info" class="benefit-strip">
        <div class="benefit-item">
          <div>🎫</div>
          <h3>Aman & Terpercaya</h3>
          <p>Sistem pemesanan mengikuti alur ERD dan data transaksi tersimpan rapi.</p>
        </div>
        <div class="benefit-item">
          <div>🛡️</div>
          <h3>E-Tiket Instan</h3>
          <p>Tiket dibuat setelah pembayaran berhasil dan mengambil relasi kursi.</p>
        </div>
        <div class="benefit-item">
          <div>🎧</div>
          <h3>Bantuan 24/7</h3>
          <p>User dapat memantau pemesanan melalui halaman Tiket Saya.</p>
        </div>
        <div class="benefit-item">
          <div>％</div>
          <h3>Harga Terbaik</h3>
          <p>Harga berasal dari tabel jadwal yang dikelola admin.</p>
        </div>
      </section>

      <footer class="landing-footer">
        <div>
          <h3>BusMania</h3>
          <p>© 2026 BusMania. Kepercayaan dalam Perjalanan.</p>
        </div>
        <div>
          <a href="#">Syarat & Ketentuan</a>
          <a href="#">Kebijakan Privasi</a>
          <a href="#">Hubungi Kami</a>
        </div>
      </footer>
    </div>
  `);
}

window.dashboardCariTiket = function(){
  const asal = document.getElementById("dashAsal").value;
  const tujuan = document.getElementById("dashTujuan").value;
  const tanggal = document.getElementById("dashTanggal").value;
  const penumpang = Number((document.getElementById("dashPenumpang").value || '1').split(' ')[0]) || 1;
  localStorage.setItem('busmania_penumpang', String(penumpang));
  const params = new URLSearchParams({ asal, tujuan, tanggal, penumpang: String(penumpang) });
  location.href = `cari-tiket.html?${params.toString()}`;
}

function renderCariTiket(){
  const asalQuery = qs("asal") || "Jakarta";
  const tujuanQuery = qs("tujuan") || "Surabaya";
  const tanggalQuery = qs("tanggal") || "2026-05-27";
  const penumpang = getRequestedPassengers();
  localStorage.setItem("busmania_penumpang", String(penumpang));

  const asalOptions = [...new Set(db.rute.map(r => r.kota_asal))];
  const tujuanOptions = [...new Set(db.rute.map(r => r.kota_tujuan))];

  setHTML(`
    <div class="search-page-wrap search-reference-page">
      <header class="search-topnav">
        <a href="dashboard.html" class="brand">BusMania</a>
        <nav class="search-topnav__menu">
          <a class="active" href="cari-tiket.html">Cari Tiket</a>
          <a href="tiket-saya.html">Tiket Saya</a>
          <a href="#">Bantuan</a>
        </nav>
        <div class="search-auth-nav">
          <a href="login-user-admin.html">Masuk</a>
          <a class="auth-register" href="daftar-user.html">Daftar</a>
        </div>
      </header>

      <div class="search-shell">
        <aside class="card search-filter-panel">
          <div class="search-filter-head">
            <span>Filter</span>
            <button type="button" onclick="clearCariFilters()">Hapus Semua</button>
          </div>

          <div class="filter-group filter-group-first">
            <span>Waktu Keberangkatan</span>
            <div class="time-grid">
              <label class="time-chip"><input type="checkbox" value="pagi" class="cfTime" onchange="applyCariFilters()"><i>${iconSvg("sun")}</i><small>Pagi</small><b>06:00 - 12:00</b></label>
              <label class="time-chip"><input type="checkbox" value="siang" class="cfTime" onchange="applyCariFilters()"><i>${iconSvg("sun")}</i><small>Siang</small><b>12:00 - 18:00</b></label>
              <label class="time-chip"><input type="checkbox" value="malam" class="cfTime" onchange="applyCariFilters()"><i>${iconSvg("moon")}</i><small>Malam</small><b>18:00 - 00:00</b></label>
              <label class="time-chip"><input type="checkbox" value="dini" class="cfTime" onchange="applyCariFilters()"><i>${iconSvg("clock")}</i><small>Dini Hari</small><b>00:00 - 06:00</b></label>
            </div>
          </div>

          <div class="filter-group price-filter-group">
            <span>Harga (IDR)</span>
            <div class="price-selected">
              <strong id="cfHargaMinLabel">Rp 50rb</strong>
              <strong id="cfHargaMaxLabel">Rp 1jt+</strong>
            </div>
            <div class="price-range-controls" style="--min:0%;--max:100%;">
              <div class="price-active-track" aria-hidden="true"></div>
              <input id="cfHargaMin" type="range" min="50000" max="1000000" step="25000" value="50000" oninput="syncHargaRange('min')" aria-label="Harga minimum">
              <input id="cfHargaMax" type="range" min="50000" max="1000000" step="25000" value="1000000" oninput="syncHargaRange('max')" aria-label="Harga maksimum">
            </div>
            <div class="price-range"><span>Rp 50rb</span><span>Rp 1jt+</span></div>
          </div>

          <div class="filter-group">
            <span>Fasilitas</span>
            <label class="check-row"><input type="checkbox" value="AC" class="cfFacility" onchange="applyCariFilters()" checked><span>AC</span></label>
            <label class="check-row"><input type="checkbox" value="WIFI" class="cfFacility" onchange="applyCariFilters()"><span>WiFi</span></label>
            <label class="check-row"><input type="checkbox" value="TOILET" class="cfFacility" onchange="applyCariFilters()" checked><span>Toilet</span></label>
            <label class="check-row"><input type="checkbox" value="MEAL" class="cfFacility" onchange="applyCariFilters()"><span>Snack & Air Mineral</span></label>
            <label class="check-row"><input type="checkbox" value="FULL RECLINING" class="cfFacility" onchange="applyCariFilters()"><span>Reclining Seat</span></label>
          </div>

          <div class="filter-group">
            <span>Operator Bus</span>
            ${["LajuBus","Pahala Kencana","Rosalia Indah","Sinar Jaya"].map((op,idx) => `<label class="check-row"><input type="checkbox" value="${op}" class="cfOperator" onchange="applyCariFilters()" ${idx===0?'checked':''}><span>${op}</span></label>`).join("")}
          </div>

          <div class="filter-group">
            <span>Titik Jemput</span>
            ${["Pulo Gebang","Kampung Rambutan","Kalideres"].map(p => `<label class="check-row"><input type="checkbox" value="${p}" class="cfPickup" onchange="applyCariFilters()"><span>${p}</span></label>`).join("")}
          </div>
        </aside>

        <section class="search-main-panel">
          <div class="card search-query-card">
            <label class="query-block query-card-field">
              <div class="query-icon">${iconSvg("location")}</div>
              <div>
                <small>ASAL</small>
                <select id="cfAsal" class="query-control" onchange="applyCariFilters(); updateCariQueryUrl()">
                  <option value="">Semua asal</option>
                  ${asalOptions.map(x => `<option value="${x}" ${x===asalQuery?"selected":""}>${terminalLabel(x, "asal")}</option>`).join("")}
                </select>
              </div>
            </label>
            <div class="query-arrow">→</div>
            <label class="query-block query-card-field">
              <div class="query-icon">${iconSvg("flag")}</div>
              <div>
                <small>TUJUAN</small>
                <select id="cfTujuan" class="query-control" onchange="applyCariFilters(); updateCariQueryUrl()">
                  <option value="">Semua tujuan</option>
                  ${tujuanOptions.map(x => `<option value="${x}" ${x===tujuanQuery?"selected":""}>${terminalLabel(x, "tujuan")}</option>`).join("")}
                </select>
              </div>
            </label>
            <label class="query-block query-card-field">
              <div class="query-icon">${iconSvg("calendar")}</div>
              <div>
                <small>TANGGAL</small>
                <input id="cfTanggal" class="query-control" type="date" value="${tanggalQuery}" onchange="applyCariFilters(); updateCariQueryUrl()">
              </div>
            </label>
            <button type="button" class="edit-search-btn" onclick="submitCariSearch()"><span>Ubah<br>Pencarian</span>${iconSvg("edit")}</button>

            <div class="hidden-filter-controls" aria-hidden="true">
              <select id="cfPenumpang"><option value="${penumpang}" selected>${penumpang}</option></select>
            </div>
          </div>

          <div class="search-result-head">
            <p id="cfSummaryTitle">Menampilkan 128 jadwal tersedia untuk “LajuBus”</p>
            <div class="search-sort">Urutkan:
              <select id="cfSort" onchange="applyCariFilters()">
                <option value="hargaAsc">Harga Terendah</option>
                <option value="hargaDesc">Harga Tertinggi</option>
                <option value="jamAsc">Jam Terawal</option>
              </select>
            </div>
          </div>

          <div id="searchResults"></div>

          <div class="search-pagination">
            <button type="button">‹</button>
            <span class="active">1</span>
            <span>2</span>
            <span>3</span>
            <span>…</span>
            <span>12</span>
            <button type="button">›</button>
          </div>
        </section>
      </div>

      <footer class="search-footer">
        <p>BusMania adalah jasa pemesanan tiket bus secara online terbesar di Indonesia. Telah dipercaya lebih dari 500 ribu pelanggan, BusMania menawarkan pemesanan tiket bus untuk rute seluruh Indonesia.</p>
        <div class="search-footer__bar">
          <div>
            <b>BusMania</b>
            <span>© 2026 BusMania. Kepercayaan dalam Perjalanan.</span>
          </div>
          <div>
            <a href="#">Syarat & Ketentuan</a>
            <a href="#">Kebijakan Privasi</a>
            <a href="#">Hubungi Kami</a>
          </div>
        </div>
      </footer>
    </div>
  `);

  syncHargaRange();
  applyCariFilters();
}

function terminalLabel(kota, type){
  const map = {
    Jakarta: type === "asal" ? "Jakarta (Pulo Gebang)" : "Jakarta",
    Surabaya: type === "tujuan" ? "Surabaya (Bungurasih)" : "Surabaya",
    Bandung: "Bandung",
    Malang: "Malang",
    Bali: "Bali"
  };
  return map[kota] || kota || (type === "asal" ? "Semua asal" : "Semua tujuan");
}

function searchDisplayDate(value){
  if (value === "2026-05-27") return "Sen, 27 Mei 2026";
  return prettyDate(value);
}

function formatFilterPrice(value){
  const n = Number(value || 0);
  if (n >= 1000000) return "Rp 1jt+";
  if (n >= 1000) {
    const rb = n / 1000;
    return `Rp ${Number.isInteger(rb) ? rb : rb.toFixed(0)}rb`;
  }
  return rupiah(n);
}

function cityCode(value){
  const map = { Jakarta:"JKT", Surabaya:"SBY", Bandung:"BDG", Malang:"MLG", Bali:"DPS" };
  return map[value] || String(value || "-").slice(0,3).toUpperCase();
}

function syncCariTimeChips(){
  document.querySelectorAll(".time-chip").forEach(label => {
    const input = label.querySelector(".cfTime");
    label.classList.toggle("is-active", Boolean(input?.checked));
  });
}

function updateCariPriceTrack(){
  const minEl = document.getElementById("cfHargaMin");
  const maxEl = document.getElementById("cfHargaMax");
  const controls = document.querySelector(".price-range-controls");
  if (!minEl || !maxEl || !controls) return;

  const minLimit = Number(minEl.min || 50000);
  const maxLimit = Number(minEl.max || 1000000);
  const min = Number(minEl.value || minLimit);
  const max = Number(maxEl.value || maxLimit);
  const left = ((min - minLimit) / (maxLimit - minLimit)) * 100;
  const right = ((max - minLimit) / (maxLimit - minLimit)) * 100;

  controls.style.setProperty("--min", `${Math.max(0, Math.min(100, left))}%`);
  controls.style.setProperty("--max", `${Math.max(0, Math.min(100, right))}%`);

  const minLabel = document.getElementById("cfHargaMinLabel");
  const maxLabel = document.getElementById("cfHargaMaxLabel");
  if (minLabel) minLabel.textContent = formatFilterPrice(min);
  if (maxLabel) maxLabel.textContent = formatFilterPrice(max);
}

window.updateCariQueryUrl = function(){
  const params = new URLSearchParams();
  const asal = document.getElementById("cfAsal")?.value;
  const tujuan = document.getElementById("cfTujuan")?.value;
  const tanggal = document.getElementById("cfTanggal")?.value;
  const penumpang = document.getElementById("cfPenumpang")?.value || getRequestedPassengers();
  if (asal) params.set("asal", asal);
  if (tujuan) params.set("tujuan", tujuan);
  if (tanggal) params.set("tanggal", tanggal);
  if (penumpang) params.set("penumpang", String(penumpang));
  const suffix = params.toString() ? `?${params.toString()}` : "";
  history.replaceState(null, "", `cari-tiket.html${suffix}`);
}

window.submitCariSearch = function(){
  applyCariFilters();
  updateCariQueryUrl();
  toast("Pencarian diperbarui.");
}

window.applyCariFilters = function(){
  const asal = document.getElementById("cfAsal")?.value || "Jakarta";
  const tujuan = document.getElementById("cfTujuan")?.value || "Surabaya";
  const tanggal = document.getElementById("cfTanggal")?.value || "2026-05-27";
  const penumpang = Number(document.getElementById("cfPenumpang")?.value || getRequestedPassengers());
  const sort = document.getElementById("cfSort")?.value || "hargaAsc";
  const activeTimes = [...document.querySelectorAll(".cfTime:checked")].map(x => x.value);
  const activeOperators = [...document.querySelectorAll(".cfOperator:checked")].map(x => x.value);
  const activeFacilities = [...document.querySelectorAll(".cfFacility:checked")].map(x => x.value);
  const minHarga = Number(document.getElementById("cfHargaMin")?.value || 50000);
  const maxHarga = Number(document.getElementById("cfHargaMax")?.value || 1000000);
  localStorage.setItem("busmania_penumpang", String(penumpang));
  syncCariTimeChips();
  updateCariPriceTrack();

  const visualTickets = [
    {id_jadwal:1, operator:"LajuBus", kelas:"Executive Plus", depart:"07:00", arrive:"18:30", durasi:"11j 30m", price:315000, old:350000, seats:4, slot:"pagi", tags:["AC","TOILET","WIFI"], thumb:"logo"},
    {id_jadwal:1, operator:"LajuBus", kelas:"Double Decker", depart:"15:30", arrive:"02:15", durasi:"10j 45m", price:450000, old:null, seats:12, slot:"siang", tags:["AC","LEG REST","MEAL"], thumb:"photo"},
    {id_jadwal:1, operator:"LajuBus", kelas:"Sleeper Class", depart:"20:00", arrive:"06:00", durasi:"10j 00m", price:625000, old:null, seats:8, slot:"malam", tags:["FULL RECLINING","PERSONAL SCREEN"], thumb:"photo"},
    {id_jadwal:1, operator:"LajuBus", kelas:"Executive", depart:"10:00", arrive:"21:00", durasi:"11j 00m", price:300000, old:null, seats:15, slot:"pagi", tags:["AC","TOILET"], thumb:"logo"},
    {id_jadwal:1, operator:"LajuBus", kelas:"Suite Class", depart:"21:30", arrive:"07:00", durasi:"09j 30m", price:550000, old:null, seats:2, slot:"malam", tags:["FULL RECLINING","WIFI"], thumb:"photo"},
    {id_jadwal:1, operator:"LajuBus", kelas:"Super Executive", depart:"18:00", arrive:"05:45", durasi:"11j 45m", price:380000, old:null, seats:10, slot:"malam", tags:["AC","MEAL"], thumb:"photo"}
  ];

  let items = visualTickets.filter(item => {
    /* Fasilitas tetap memakai pola visual referensi: checkbox tampil dan bisa dicentang,
       sedangkan daftar utama tidak dipersempit supaya susunan kartu tetap lengkap. */
    const facilityMatch = true || !activeFacilities.length || activeFacilities.some(f => item.tags.includes(f));
    return (!activeTimes.length || activeTimes.includes(item.slot))
      && (!activeOperators.length || activeOperators.includes(item.operator))
      && facilityMatch
      && item.price >= minHarga
      && item.price <= maxHarga;
  });

  items.sort((a,b) => {
    if (sort === "hargaDesc") return b.price - a.price;
    if (sort === "jamAsc") return String(a.depart).localeCompare(String(b.depart));
    return a.price - b.price;
  });

  const result = document.getElementById("searchResults");
  const title = document.getElementById("cfSummaryTitle");
  if (!result || !title) return;

  const totalText = items.length ? 128 : 0;
  const operatorText = activeOperators.length === 1 ? activeOperators[0] : "semua operator";
  title.textContent = `Menampilkan ${totalText} jadwal tersedia untuk “${operatorText}”`;

  const asalCode = cityCode(asal);
  const tujuanCode = cityCode(tujuan);

  result.innerHTML = items.map(item => {
    const canPick = item.seats >= penumpang;
    const lowStock = item.seats <= 4;
    const oldPrice = item.old ? `<small>${rupiah(item.old).replace('Rp', 'IDR ')}</small>` : `<small class="empty-old-price"></small>`;
    const thumb = item.thumb === "logo"
      ? `<div class="search-bus__thumb logo-thumb">${iconSvg("busSmall")}<em>LajuBus</em></div>`
      : `<div class="search-bus__thumb photo-thumb">${iconSvg("bus")}</div>`;
    const bookingQuery = new URLSearchParams({
      jadwal: String(item.id_jadwal),
      penumpang: String(penumpang),
      asal,
      tujuan,
      tanggal
    }).toString();

    return `
      <article class="search-card ${canPick ? '' : 'disabled'}">
        <div class="search-card__top">
          <div class="search-bus">
            ${thumb}
            <div>
              <h3>${item.operator}</h3>
              <p>${item.kelas}</p>
              <div class="search-tags">${item.tags.map(f => `<span>${f}</span>`).join('')}</div>
            </div>
          </div>

          <div class="search-time">
            <strong>${item.depart}</strong>
            <span>${asalCode}</span>
          </div>

          <div class="search-journey">
            <span>${item.durasi}</span>
            <div class="search-line"><i></i><b></b><i></i></div>
            <small>LANGSUNG</small>
          </div>

          <div class="search-time">
            <strong>${item.arrive}</strong>
            <span>${tujuanCode}</span>
          </div>

          <div class="search-price-action">
            <div class="search-price">
              ${oldPrice}
              <strong>${rupiah(item.price).replace('Rp', 'IDR ')}</strong>
              <span>Harga per orang</span>
            </div>
            <div class="search-action">
              <button class="btn" ${canPick ? `onclick="location.href='pesan-tiket.html?${bookingQuery}'"` : 'disabled'}>${canPick ? 'Pilih Kursi' : 'Tidak Tersedia'}</button>
            </div>
          </div>
        </div>

        <div class="search-card__bottom">
          <div class="search-links">
            <a href="#">Detail Rute</a>
            <a href="#">Detail Bus</a>
          </div>
          <div class="search-availability ${lowStock ? 'low' : ''}">${lowStock ? `⚡ Sisa ${item.seats} Kursi!` : `▦ ${item.seats} Kursi tersedia`}</div>
        </div>
      </article>
    `;
  }).join('') || `<div class="card empty-result"><h3>Tidak ada jadwal cocok.</h3><p class="meta">Coba ubah filter atau pencarian.</p></div>`;
}

window.syncHargaRange = function(type){
  const minEl = document.getElementById("cfHargaMin");
  const maxEl = document.getElementById("cfHargaMax");
  if (!minEl || !maxEl) return;

  const gap = Number(minEl.step || 25000);
  const minLimit = Number(minEl.min || 50000);
  const maxLimit = Number(minEl.max || 1000000);
  let min = Number(minEl.value || minLimit);
  let max = Number(maxEl.value || maxLimit);

  if (type === 'min' && min > max - gap) min = Math.max(minLimit, max - gap);
  if (type === 'max' && max < min + gap) max = Math.min(maxLimit, min + gap);

  minEl.value = String(min);
  maxEl.value = String(max);
  updateCariPriceTrack();
  applyCariFilters();
}

window.clearCariFilters = function(){
  const asal = document.getElementById("cfAsal");
  const tujuan = document.getElementById("cfTujuan");
  const tanggal = document.getElementById("cfTanggal");
  if (asal) asal.value = "Jakarta";
  if (tujuan) tujuan.value = "Surabaya";
  if (tanggal) tanggal.value = "2026-05-27";

  const penumpang = document.getElementById("cfPenumpang");
  if (penumpang) penumpang.value = "1";
  const minHarga = document.getElementById("cfHargaMin");
  const maxHarga = document.getElementById("cfHargaMax");
  if (minHarga) minHarga.value = "50000";
  if (maxHarga) maxHarga.value = "1000000";
  document.querySelectorAll(".cfTime").forEach(x => x.checked = false);
  document.querySelectorAll(".cfOperator").forEach((x, idx) => x.checked = idx === 0);
  const sort = document.getElementById("cfSort");
  if (sort) sort.value = "hargaAsc";
  localStorage.setItem("busmania_penumpang", "1");
  syncCariTimeChips();
  updateCariPriceTrack();
  applyCariFilters();
  updateCariQueryUrl();
}

function formatSeatLabel(noKursi){
  const m = String(noKursi || '').match(/^([A-Z]+)(\d+)$/);
  return m ? `${m[2]}${m[1]}` : String(noKursi || '-');
}

function renderPesanTiket(){
  const id = qs("jadwal") || db.jadwal[0]?.id_jadwal;
  const detail = getJadwalDetail(db,id);
  if(!detail){ setHTML(`<div class="card">Jadwal tidak ditemukan. <a class="btn" href="cari-tiket.html">Cari Tiket</a></div>`); return; }
  const {jadwal:j,bus,rute} = detail;
  const requestedPassengers = getRequestedPassengers();
  const bookedSeatIds = db.tiket.map(t=>t.id_kursi);
  const { arrival } = addDuration(j.jam_berangkat, rute.jarak_km);
  selectedSeats = [];

  const seatData = db.kursi
    .filter(k=>k.id_bus===bus.bus_id)
    .map(k => {
      const match = String(k.no_kursi).match(/^([A-Z]+)(\d+)$/);
      return {
        ...k,
        row: match ? match[1] : 'A',
        num: match ? Number(match[2]) : 1,
        booked: bookedSeatIds.includes(k.id_kursi)
      };
    });

  const grouped = {};
  seatData.forEach(seat => {
    grouped[seat.row] = grouped[seat.row] || [];
    grouped[seat.row].push(seat);
  });

  const renderSeat = (seat) => {
    if (!seat) return `<span class="bus-seat empty"></span>`;
    return `<button class="seat bus-seat ${seat.booked?"booked":""}" ${seat.booked?"disabled":""} data-seat="${seat.id_kursi}" onclick="toggleSeat(this)">${formatSeatLabel(seat.no_kursi)}</button>`;
  };

  const seatRows = Object.keys(grouped).sort().map(rowKey => {
    const row = grouped[rowKey].sort((a,b)=>a.num-b.num);
    const seatByNum = Object.fromEntries(row.map(item => [item.num, item]));
    return `
      <div class="bus-seat-row">
        ${renderSeat(seatByNum[1])}
        ${renderSeat(seatByNum[2])}
        <div class="bus-aisle"></div>
        ${renderSeat(seatByNum[3])}
        ${renderSeat(seatByNum[4])}
      </div>
    `;
  }).join('');

  setHTML(`
    <div class="booking-page">
      <nav class="booking-topnav">
        <a class="booking-brand" href="dashboard.html">BusMania</a>
        <div class="booking-menu">
          <a class="active" href="cari-tiket.html">Cari Tiket</a>
          <a href="tiket-saya.html">Tiket Saya</a>
          <a href="#">Bantuan</a>
        </div>
        <a class="booking-user" href="profil-user.html"><span class="avatar">👤</span><span>${currentUser?.nama || 'Anak Undip'}</span></a>
      </nav>

      <div class="booking-stage">
        <div class="payment-stepper booking-stepper">
          <div class="step active"><span>1</span><b>Pilih Kursi</b></div>
          <div class="line"></div>
          <div class="step"><span>2</span><b>Pembayaran</b></div>
          <div class="line"></div>
          <div class="step"><span>3</span><b>Selesai</b></div>
        </div>

        <div class="booking-layout">
          <section class="card booking-seat-card">
            <div class="booking-card-head">
              <h3>Denah Kursi Bus</h3>
              <div class="seat-legend">
                <span><i class="legend-box available"></i>Tersedia</span>
                <span><i class="legend-box selected"></i>Dipilih</span>
                <span><i class="legend-box booked"></i>Terisi</span>
              </div>
            </div>
            <div class="booking-hint">Pilih maksimal <b>${requestedPassengers}</b> kursi sesuai jumlah penumpang.</div>

            <div class="bus-layout">
              <div class="bus-door top">🚪 Pintu Masuk</div>
              <div class="bus-driver-row">
                <div></div>
                <div class="driver-box">💺<small>SUPIR</small></div>
                <div class="driver-box">💺<small>SUPIR</small></div>
              </div>
              <div class="bus-divider"></div>
              <div class="bus-seat-grid">${seatRows}</div>
              <div class="bus-door bottom">🚪 Pintu Masuk</div>
            </div>
            <input type="hidden" id="jadwalId" value="${j.id_jadwal}">
            <input type="hidden" id="harga" value="${j.harga}">
          </section>

          <aside class="booking-side-col">
            <section class="card booking-info-card">
              <h3>Ringkasan Perjalanan</h3>
              <div class="trip-points">
                <div class="trip-point start">
                  <span></span>
                  <div><b>Berangkat</b><strong>${rute.kota_asal} (Pulo Gebang)</strong><small>${prettyDate(j.tanggal_berangkat)} • ${j.jam_berangkat} WIB</small></div>
                </div>
                <div class="trip-point end">
                  <span></span>
                  <div><b>Tujuan</b><strong>${rute.kota_tujuan} (Bungurasih)</strong><small>${prettyDate(j.tanggal_berangkat)} • ${arrival} WIB</small></div>
                </div>
              </div>
              <div class="trip-meta-grid">
                <div><span>Bus Operator</span><strong>${bus.nama_bus}</strong></div>
                <div><span>Nomor Bus</span><strong>${bus.no_polisi}</strong></div>
              </div>
            </section>

            <section class="card booking-price-card">
              <h4>DETAIL KURSI & HARGA</h4>
              <div class="booking-price-row"><span>Kursi Terpilih</span><b id="selectedSeatBadge">-</b></div>
              <div class="booking-price-row"><span>Jumlah Kursi</span><b id="selectedSeatCount">0 dari ${requestedPassengers}</b></div>
              <div class="booking-price-row"><span>Harga Tiket</span><b id="summaryHargaTiket">${rupiah(0)}</b></div>
              <div class="booking-price-row"><span>Biaya Layanan</span><b id="summaryBiayaLayanan">${rupiah(5000)}</b></div>
              <div class="booking-price-row total"><span>Total Pembayaran</span><b id="summaryTotal">${rupiah(5000)}</b></div>
              <button class="btn" id="bookingContinueBtn" onclick="createBooking()" disabled>Lanjut ke Pembayaran</button>
              <p class="booking-terms">Dengan melanjutkan, Anda menyetujui <a href="#">Syarat & Ketentuan</a> yang berlaku.</p>
            </section>
          </aside>
        </div>

        <footer class="booking-footer">
          <p>BusMania adalah jasa pemesanan tiket bis secara online terbesar di Indonesia. Telah dipercaya lebih dari 500 ribu pelanggan. BusMania menawarkan pemesanan tiket bis untuk rute seluruh Indonesia.</p>
          <div class="booking-footer-bar">
            <div><strong>BusMania</strong><span>© 2026 BusMania. Kepercayaan dalam Perjalanan.</span></div>
            <div class="booking-footer-links"><a href="#">Syarat & Ketentuan</a><a href="#">Kebijakan Privasi</a><a href="#">Hubungi Kami</a></div>
          </div>
        </footer>
      </div>
    </div>
  `);

  updatePesanSummary();
}
let selectedSeats = [];
window.updatePesanSummary = function(){
  const harga = Number(document.getElementById("harga")?.value || 0);
  const seatNames = [...document.querySelectorAll('.seat.selected')].map(btn => btn.textContent.trim());
  const serviceFee = seatNames.length ? 5000 : 0;
  const subtotal = harga * seatNames.length;
  const total = subtotal + serviceFee;

  const badge = document.getElementById('selectedSeatBadge');
  const count = document.getElementById('selectedSeatCount');
  const hargaTiket = document.getElementById('summaryHargaTiket');
  const biaya = document.getElementById('summaryBiayaLayanan');
  const totalEl = document.getElementById('summaryTotal');
  const btn = document.getElementById('bookingContinueBtn');

  if (badge) badge.textContent = seatNames.length ? seatNames.join(', ') : '-';
  if (count) count.textContent = `${seatNames.length} dari ${getRequestedPassengers()}`;
  if (hargaTiket) hargaTiket.textContent = rupiah(subtotal);
  if (biaya) biaya.textContent = rupiah(serviceFee);
  if (totalEl) totalEl.textContent = rupiah(total);
  if (btn) btn.disabled = seatNames.length === 0;
}
window.toggleSeat = function(btn){
  const limit = getRequestedPassengers();
  if(!btn.classList.contains('selected') && document.querySelectorAll('.seat.selected').length >= limit){
    toast(`Maksimal pilih ${limit} kursi sesuai jumlah penumpang`);
    return;
  }
  btn.classList.toggle("selected");
  selectedSeats = [...document.querySelectorAll(".seat.selected")].map(x=>Number(x.dataset.seat));
  updatePesanSummary();
}
window.createBooking = function(){
  if(selectedSeats.length === 0){ toast("Pilih minimal 1 kursi"); return; }
  const dbx = getDB();
  const jadwal_id = Number(document.getElementById("jadwalId").value);
  const harga = Number(document.getElementById("harga").value);
  const id = (Math.max(0,...dbx.pemesanan.map(p=>p.pemesanan_id)) + 1);
  const kode = `BM-${Date.now().toString().slice(-6)}`;
  const serviceFee = 5000;
  const p = {
    pemesanan_id:id, user_id:currentUser?.id || 1, jadwal_id, kode_booking:kode,
    tanggal_pemesanan:new Date().toLocaleString("id-ID"),
    jumlah_kursi:selectedSeats.length,
    total_harga:(harga * selectedSeats.length) + serviceFee,
    status_pemesanan:"Menunggu Pembayaran",
    selected_kursi:selectedSeats
  };
  dbx.pemesanan.push(p);
  const j = byId(dbx.jadwal,"id_jadwal",jadwal_id);
  j.kursi_tersedia = Math.max(0, j.kursi_tersedia - selectedSeats.length);
  saveDB(dbx);
  location.href = `bayar.html?pemesanan=${id}`;
}

function renderBayar(){
  const id = qs("pemesanan") || db.pemesanan.at(-1)?.pemesanan_id;
  const p = byId(db.pemesanan,"pemesanan_id",id);
  if(!p){ setHTML(`<div class="card">Belum ada pemesanan. <a class="btn" href="cari-tiket.html">Cari Tiket</a></div>`); return; }
  const d = getJadwalDetail(db,p.jadwal_id);
  const userData = currentUser || { nama: "", email: "", no_hp: "" };
  const selectedSeatNames = (p.selected_kursi || []).map(seatId => byId(db.kursi, "id_kursi", seatId)?.no_kursi).filter(Boolean);
  const kursiText = selectedSeatNames.length ? selectedSeatNames.join(', ') : `${p.jumlah_kursi} Kursi`;
  const serviceFee = 5000;
  const baseFare = Math.max(0, Number(p.total_harga || 0) - serviceFee);

  setHTML(`
    <div class="payment-page">
      <div class="payment-stepper">
        <div class="step done"><span>1</span><b>Pilih Tiket</b></div>
        <div class="line"></div>
        <div class="step active"><span>2</span><b>Pembayaran</b></div>
        <div class="line"></div>
        <div class="step"><span>3</span><b>Selesai</b></div>
      </div>

      <div class="payment-layout">
        <div class="payment-main-col">
          <section class="card pay-card">
            <h3 class="section-title">Detail Penumpang</h3>
            <div class="form-row">
              <label><span>Nama Lengkap</span><input id="passengerNama" placeholder="Sesuai KTP" value="${userData.nama || ''}"></label>
              <label><span>No. Identitas</span><input id="passengerNik" placeholder="NIK" value="${p.passenger_detail?.nik || ''}"></label>
              <label><span>No. HP</span><input id="passengerHp" placeholder="08123456789" value="${p.passenger_detail?.no_hp || userData.no_hp || ''}"></label>
              <label><span>Email</span><input id="passengerEmail" placeholder="email@contoh.com" value="${p.passenger_detail?.email || userData.email || ''}"></label>
            </div>
          </section>

          <section class="card pay-card">
            <h3 class="section-title">Metode Pembayaran</h3>
            <div class="payment-methods">
              <button type="button" class="pay-method" data-method="Virtual Account" onclick="selectPaymentMethod(this)">
                <div class="pm-icon">🏦</div>
                <div class="pm-body"><strong>Virtual Account</strong><span>Transfer otomatis dari BCA, Mandiri, BNI</span></div>
                <div class="pm-check"></div>
              </button>
              <button type="button" class="pay-method active" data-method="E-Wallet" onclick="selectPaymentMethod(this)">
                <div class="pm-icon">💸</div>
                <div class="pm-body"><strong>E-Wallet</strong><span>Gopay, OVO, ShopeePay, Dana</span></div>
                <div class="pm-check"></div>
              </button>
              <button type="button" class="pay-method" data-method="Kartu Kredit" onclick="selectPaymentMethod(this)">
                <div class="pm-icon">💳</div>
                <div class="pm-body"><strong>Kartu Kredit</strong><span>Visa, Mastercard, JCB</span></div>
                <div class="pm-check"></div>
              </button>
            </div>
            <input type="hidden" id="metode" value="E-Wallet">
            <div class="payment-secure-box">
              <div class="pm-icon small">🛡️</div>
              <div>
                <strong>Pembayaran Aman & Terenkripsi</strong>
                <span>Semua transaksi diproses melalui gateway pembayaran yang aman dengan enkripsi SSL 256-bit.</span>
              </div>
            </div>
          </section>
        </div>

        <aside class="payment-side-col">
          <section class="payment-summary">
            <div class="payment-summary__head">
              <strong>Ringkasan Pesanan</strong>
              <span>ID Pesanan: ${p.kode_booking}</span>
            </div>
            <div class="payment-summary__body">
              <div class="summary-trip">
                <div>
                  <b>${d.bus.nama_bus}</b>
                  <span>${d.rute.kota_asal} → ${d.rute.kota_tujuan}</span>
                </div>
                <strong>${fullDate(d.jadwal.tanggal_berangkat)}</strong>
              </div>
              <div class="summary-seat">🪑 Kursi: ${kursiText}</div>
              <div class="summary-divider"></div>
              <div class="summary-row"><span>Harga Tiket (${p.jumlah_kursi}x)</span><b>${rupiah(baseFare)}</b></div>
              <div class="summary-row"><span>Biaya Layanan</span><b>${rupiah(serviceFee)}</b></div>
              <div class="summary-row total"><span>Total Bayar</span><b>${rupiah(p.total_harga)}</b></div>
              <button class="btn payment-btn" onclick="payBooking(${p.pemesanan_id})">🔒 Bayar Sekarang</button>
              <p class="payment-terms">Dengan menekan tombol di atas, Anda menyetujui <a href="#">Syarat & Ketentuan</a> kami.</p>
            </div>
          </section>

          <section class="payment-side-banner" style="background-image:linear-gradient(180deg,rgba(0,91,70,.15),rgba(0,91,70,.85)), url('assets/jkt-bdg.png');">
            <div class="payment-side-banner__text">Perjalanan nyaman dengan standar protokol kesehatan ketat.</div>
          </section>
        </aside>
      </div>
    </div>
  `);
}
window.selectPaymentMethod = function(el){
  document.querySelectorAll('.pay-method').forEach(item => item.classList.remove('active'));
  el.classList.add('active');
  document.getElementById('metode').value = el.dataset.method;
}
window.payBooking = function(id){
  const dbx = getDB();
  const p = byId(dbx.pemesanan,"pemesanan_id",id);
  const nama = document.getElementById('passengerNama')?.value.trim();
  const nik = document.getElementById('passengerNik')?.value.trim();
  const hp = document.getElementById('passengerHp')?.value.trim();
  const email = document.getElementById('passengerEmail')?.value.trim();
  if(!nama || !nik || !hp || !email){ toast('Lengkapi detail penumpang terlebih dahulu'); return; }
  p.passenger_detail = { nama, nik, no_hp: hp, email };
  const payId = Math.max(0,...dbx.pembayaran.map(x=>x.pembayaran_id)) + 1;
  dbx.pembayaran.push({
    pembayaran_id:payId,
    pemesanan_id:id,
    metode_pembayaran:document.getElementById("metode").value,
    tanggal_bayar:new Date().toLocaleString("id-ID"),
    jumlah_bayar:p.total_harga,
    status_pembayaran:"Berhasil"
  });
  p.status_pemesanan = "Lunas";
  const seatIds = p.selected_kursi || [1];
  seatIds.forEach(seatId => {
    dbx.tiket.push({
      tiket_id:Math.max(0,...dbx.tiket.map(t=>t.tiket_id)) + 1,
      pemesanan_id:id,
      id_kursi:seatId,
      kode_tiket:`TKT-${id}-${seatId}`,
      status_tiket:"Aktif"
    });
  });
  saveDB(dbx);
  location.href = `berhasil-bayar.html?pemesanan=${id}`;
}

function renderBerhasil(){
  const id = qs("pemesanan") || db.pemesanan.at(-1)?.pemesanan_id;
  const p = byId(db.pemesanan,"pemesanan_id",id);
  if(!p){ setHTML(`<div class="card">Data pembayaran belum tersedia. <a class="btn" href="bayar.html">Kembali ke Bayar</a></div>`); return; }
  const d = getJadwalDetail(db,p.jadwal_id);
  const pay = db.pembayaran.find(x=>x.pemesanan_id===p.pemesanan_id);
  const seatIds = p.selected_kursi || db.tiket.filter(t=>t.pemesanan_id===p.pemesanan_id).map(t=>t.id_kursi);
  const seatNames = seatIds.map(seatId => {
    const seat = byId(db.kursi, "id_kursi", seatId);
    return seat ? formatSeatLabel(seat.no_kursi) : null;
  }).filter(Boolean);
  const seatText = seatNames.length ? seatNames.join(', ') : '-';
  const passengerName = p.passenger_detail?.nama || byId(db.user,'id_user',p.user_id)?.nama || currentUser?.nama || 'Penumpang';

  setHTML(`
    <div class="success-page">
      <div class="success-wrap">
        <div class="success-icon">✓</div>
        <h1>Pembayaran Berhasil!</h1>
        <p class="success-subtitle">E-Tiket Anda telah diterbitkan dan siap digunakan.</p>

        <section class="success-ticket-card">
          <div class="success-ticket-head">
            <div>
              <strong>BusMania</strong>
              <span>${d?.bus?.nama_bus || 'LajuBus'}</span>
            </div>
            <div class="ticket-code-box">
              <small>Kode Booking</small>
              <b>${p.kode_booking}</b>
            </div>
          </div>

          <div class="success-ticket-body">
            <div class="success-ticket-meta">
              <div>
                <small>Penumpang</small>
                <strong>${passengerName}</strong>
              </div>
              <div class="align-right">
                <small>Nomor Kursi</small>
                <strong>${seatText}</strong>
              </div>
            </div>

            <div class="success-route-row">
              <div class="route-col">
                <small>Dari</small>
                <strong>${d?.rute?.kota_asal || '-'}</strong>
                <span>Terminal Pulo Gebang</span>
              </div>
              <div class="route-divider">🚌</div>
              <div class="route-col align-right">
                <small>Ke</small>
                <strong>${d?.rute?.kota_tujuan || '-'}</strong>
                <span>Terminal Bungurasih</span>
              </div>
            </div>

            <div class="success-time-box">
              <small>Waktu Keberangkatan</small>
              <strong>🗓 ${prettyDate(d?.jadwal?.tanggal_berangkat)} ${d?.jadwal?.jam_berangkat || '-'} WIB</strong>
            </div>
          </div>
          <div class="success-ticket-shine"></div>
        </section>

        <div class="success-note card-lite">
          <p><b>Penting:</b> Mohon tiba di terminal minimal 30 menit sebelum jadwal keberangkatan untuk proses validasi tiket dan bagasi.</p>
        </div>

        <div class="success-actions">
          <button class="btn success-btn-primary" onclick="downloadTicketPdf(${p.pemesanan_id})">⬇ Unduh Tiket (PDF)</button>
          <a class="success-btn-secondary" href="dashboard.html">⌂ Kembali ke Beranda</a>
        </div>
      </div>
    </div>
  `);
}

window.downloadTicketPdf = function(pemesananId){
  const p = byId(db.pemesanan, 'pemesanan_id', pemesananId);
  if(!p){ toast('Data tiket tidak ditemukan'); return; }
  const d = getJadwalDetail(db,p.jadwal_id);
  const seatIds = p.selected_kursi || db.tiket.filter(t=>t.pemesanan_id===p.pemesanan_id).map(t=>t.id_kursi);
  const seatNames = seatIds.map(seatId => {
    const seat = byId(db.kursi, 'id_kursi', seatId);
    return seat ? formatSeatLabel(seat.no_kursi) : null;
  }).filter(Boolean).join(', ');
  const passengerName = p.passenger_detail?.nama || byId(db.user,'id_user',p.user_id)?.nama || currentUser?.nama || 'Penumpang';
  const content = [
    'BUSMANIA E-TICKET',
    `Kode Booking: ${p.kode_booking}`,
    `Penumpang: ${passengerName}`,
    `Rute: ${d?.rute?.kota_asal || '-'} -> ${d?.rute?.kota_tujuan || '-'}`,
    `Bus: ${d?.bus?.nama_bus || '-'}`,
    `Kursi: ${seatNames || '-'}`,
    `Keberangkatan: ${prettyDate(d?.jadwal?.tanggal_berangkat)} ${d?.jadwal?.jam_berangkat || '-'} WIB`,
    `Total Bayar: ${rupiah(p.total_harga)}`,
  ].join('\n');
  const blob = new Blob([content], {type:'application/pdf'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${p.kode_booking}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(()=>URL.revokeObjectURL(url), 1000);
}


function renderTiketSaya(){
  const rows = db.pemesanan.map(p=>{
    const d = getJadwalDetail(db,p.jadwal_id);
    const pay = db.pembayaran.find(x=>x.pemesanan_id===p.pemesanan_id);
    return `<tr>
      <td>${p.kode_booking}</td>
      <td>${d.rute.kota_asal} → ${d.rute.kota_tujuan}</td>
      <td>${p.jumlah_kursi}</td>
      <td>${rupiah(p.total_harga)}</td>
      <td><span class="badge ${pay?"ok":"warn"}">${pay?"Sudah Bayar":"Menunggu"}</span></td>
      <td><a class="btn secondary" href="detail-tiket-saya.html?pemesanan=${p.pemesanan_id}">Detail</a></td>
    </tr>`;
  }).join("");
  setHTML(`
    <div class="card">
      <h2>Tiket Saya</h2>
      <p class="meta">Menampilkan gabungan tabel <b>pemesanan</b>, <b>pembayaran</b>, dan <b>tiket</b>.</p>
      <table class="table">
        <thead><tr><th>Kode Booking</th><th>Rute</th><th>Kursi</th><th>Total</th><th>Status</th><th>Aksi</th></tr></thead>
        <tbody>${rows || `<tr><td colspan="6">Belum ada pemesanan.</td></tr>`}</tbody>
      </table>
    </div>
  `);
}

function renderDetailTiket(){
  const id = qs("pemesanan");
  const p = byId(db.pemesanan,"pemesanan_id",id);
  if(!p){ setHTML(`<div class="card">Data tiket belum ada.</div>`); return; }
  const d = getJadwalDetail(db,p.jadwal_id);
  const tickets = db.tiket.filter(t=>t.pemesanan_id===p.pemesanan_id);
  setHTML(`
    <div class="grid grid-2">
      <div class="card">
        <h2>Detail Tiket</h2>
        <p><b>Kode Booking:</b> ${p.kode_booking}</p>
        <p><b>User:</b> ${byId(db.user,"id_user",p.user_id)?.nama || currentUser?.nama}</p>
        <p><b>Rute:</b> ${d.rute.kota_asal} → ${d.rute.kota_tujuan}</p>
        <p><b>Bus:</b> ${d.bus.nama_bus}</p>
        <p><b>Tanggal:</b> ${d.jadwal.tanggal_berangkat}, ${d.jadwal.jam_berangkat} WIB</p>
      </div>
      <div class="card">
        <h3>Record Tabel Tiket</h3>
        ${tickets.length ? tickets.map(t=>{
          const k=byId(db.kursi,"id_kursi",t.id_kursi);
          return `<div class="card" style="box-shadow:none;margin-bottom:10px">
            <b>${t.kode_tiket}</b><br>
            Kursi: ${k?.no_kursi || "-"}<br>
            Status: <span class="badge ok">${t.status_tiket}</span>
          </div>`;
        }).join("") : `<p class="meta">Tiket belum dibuat karena pembayaran belum berhasil.</p><a class="btn" href="bayar.html?pemesanan=${p.pemesanan_id}">Bayar Sekarang</a>`}
      </div>
    </div>
  `);
}

function renderFormUser(type){
  const isLogin = type === "login";
  if(isLogin){
    setHTML(`
      <div class="auth-card">
        <h1>Login User/Admin</h1>
        <p class="subtitle">Masuk terlebih dahulu untuk mengakses website BusMania.</p>
        <label><span>Email</span><input id="email" value="user@busmania.test" autocomplete="email"></label><br>
        <label><span>Password</span><input id="password" type="password" value="123456" autocomplete="current-password"></label><br>
        <label><span>Role</span>
          <select id="role" onchange="fillCredentialByRole()">
            <option>User</option>
            <option>Admin</option>
          </select>
        </label>
        <div class="auth-actions">
          <button class="btn" onclick="loginDemo()">Login</button>
          <a class="btn secondary" href="daftar-user.html">Daftar</a>
        </div>
        <div class="auth-note">
          Demo User: user@busmania.test / 123456<br>
          Demo Admin: admin@busmania.test / admin123
        </div>
      </div>
    `);
    return;
  }
  setHTML(`
    <div class="auth-card">
      <h1>Daftar User</h1>
      <p class="subtitle">Buat akun user baru. Setelah daftar berhasil, Anda akan diarahkan kembali ke halaman login.</p>
      <label><span>Nama</span><input id="nama" value="User Baru"></label><br>
      <label><span>Email</span><input id="email" value="baru@busmania.test" autocomplete="email"></label><br>
      <label><span>Password</span><input id="password" type="password" value="123456" autocomplete="new-password"></label><br>
      <label><span>No HP</span><input id="nohp" value="0811112222"></label>
      <div class="auth-actions">
        <button class="btn" onclick="registerDemo()">Daftar</button>
        <a class="btn secondary" href="login-user-admin.html">Kembali Login</a>
      </div>
    </div>
  `);
}

window.fillCredentialByRole = function(){
  if(role.value === "Admin"){
    email.value = "admin@busmania.test";
    password.value = "admin123";
  }else{
    email.value = "user@busmania.test";
    password.value = "123456";
  }
}
window.registerDemo = async function(){
  try {
    const res = await fetch("http://localhost:3000/api/user/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nama: nama.value,
        email: email.value,
        password: password.value,
        no_hp: nohp.value
      })
    });

    if (!res.ok) {
      toast("Gagal daftar. Email mungkin sudah terdaftar.");
      return;
    }

    toast("Daftar berhasil. Silakan login.");
    setTimeout(() => location.href = "login-user-admin.html", 900);
  } catch(err) {
    toast("Gagal terhubung ke server.");
  }
}

window.loginDemo = async function(){
  const selectedRole = role.value;
  const emailVal = email.value;
  const passwordVal = password.value;

  try {
    const endpoint = selectedRole === "Admin" ? "/api/admin/login" : "/api/user/login";
    const res = await fetch("http://localhost:3000" + endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: emailVal, password: passwordVal })
    });

    if (!res.ok) {
      toast("Email, password, atau role salah.");
      return;
    }

    const found = await res.json();
    const sessionData = {
      id: found.id_user || found.id_admin,
      nama: found.nama,
      email: found.email,
      role: selectedRole
    };
    sessionStorage.setItem("busmania_current_user", JSON.stringify(sessionData));
    localStorage.setItem("busmania_current_user", JSON.stringify(sessionData)); // fallback
    window.location.href = selectedRole === "Admin" ? "dashboard-admin.html" : "dashboard.html";
  } catch(err) {
    toast("Gagal terhubung ke server.");
  }
}

function renderProfil(){
  const u = currentUser?.role === "User" ? (db.user.find(x=>x.email===currentUser.email) || db.user[0]) : db.user[0];
  setHTML(`
    <div class="card" style="max-width:720px">
      <h2>Profil User</h2>
      <table class="table"><tbody>
        <tr><td>id_user PK</td><td>${u.id_user}</td></tr>
        <tr><td>nama</td><td>${u.nama}</td></tr>
        <tr><td>email</td><td>${u.email}</td></tr>
        <tr><td>no_hp</td><td>${u.no_hp}</td></tr>
      </tbody></table>

      <button class="btn logout-profile-btn" onclick="logoutFromProfile()">Keluar</button>
    </div>
  `);
}

window.logoutFromProfile = function(){
  localStorage.removeItem("busmania_current_user");
  toast("Anda sudah keluar.");
  setTimeout(()=>location.href="login-user-admin.html", 700);
}
function renderKeluar(){
  localStorage.removeItem("busmania_current_user");
  setHTML(`<div class="card" style="text-align:center;max-width:720px;margin:auto"><h2>Keluar</h2><p class="meta">Anda sudah logout.</p><a class="btn" href="login-user-admin.html">Login Lagi</a></div>`);
}

function renderAdmin(){
  const rows = [
    {nama:"nama 1", asal:"Jakarta", tujuan:"Surabaya", sub:"Eksekutif • Kursi 12A", tanggal:"1 Mei 2026", jam:"08:30 WIB", metode:"Transfer Bank", status:"Berhasil", cls:"ok", total:"Rp 450.000"},
    {nama:"nama 2", asal:"Bandung", tujuan:"Jogja", sub:"Ekonomi • Kursi 05C", tanggal:"1 Mei 2026", jam:"09:15 WIB", metode:"E-Wallet (Gopay)", status:"Pending", cls:"warn", total:"Rp 225.000"},
    {nama:"nama 3", asal:"Solo", tujuan:"Jakarta", sub:"Eksekutif • Kursi 02B", tanggal:"1 Mei 2026", jam:"10:00 WIB", metode:"Kartu Kredit", status:"Berhasil", cls:"ok", total:"Rp 380.000"},
    {nama:"nama 4", asal:"Malang", tujuan:"Surabaya", sub:"Patas • Kursi 18D", tanggal:"1 Mei 2026", jam:"10:45 WIB", metode:"Transfer Bank", status:"Berhasil", cls:"ok", total:"Rp 120.000"},
    {nama:"nama 5", asal:"Semarang", tujuan:"Denpasar", sub:"Eksekutif Plus • Kursi 01A", tanggal:"1 Mei 2026", jam:"11:30 WIB", metode:"E-Wallet (Dana)", status:"Gagal", cls:"no", total:"Rp 650.000"}
  ];

  setHTML(`
    <div class="admin-dashboard-page admin-dashboard-match">
      <div class="admin-dashboard-head">
        <div>
          <h1>Ringkasan Dashboard</h1>
          <p>Pantau performa operasional BusMania hari ini.</p>
        </div>
        <div class="admin-dashboard-actions">
          <button class="admin-date-btn">🗓️ Terakhir 30 Hari</button>
          <a class="btn" href="laporan-admin.html">Lihat Laporan</a>
        </div>
      </div>

      <div class="admin-kpi-row">
        <div class="admin-kpi-card">
          <div class="kpi-head">
            <div class="kpi-icon green">💵</div>
            <span class="kpi-growth green">↗ 12.5%</span>
          </div>
          <small>PENDAPATAN BULAN INI</small>
          <strong>Rp 1.42M</strong>
        </div>
        <div class="admin-kpi-card">
          <div class="kpi-head">
            <div class="kpi-icon blue">🎟️</div>
            <span class="kpi-growth blue">→ 8.2%</span>
          </div>
          <small>TIKET TERJUAL</small>
          <strong>12,840</strong>
        </div>
        <div class="admin-kpi-card">
          <div class="kpi-head">
            <div class="kpi-icon orange">🚌</div>
            <span class="kpi-growth neutral">Tetap</span>
          </div>
          <small>ARMADA AKTIF</small>
          <strong>156 / 160</strong>
        </div>
      </div>

      <section class="admin-chart-card">
        <div class="admin-card-title">
          <div>
            <h2>Tren Penjualan Tiket Mingguan</h2>
            <p>Statistik volume transaksi 7 hari terakhir</p>
          </div>
          <div class="chart-legend"><span><i class="green"></i> Eksekutif</span><span><i class="blue"></i> Ekonomi</span></div>
        </div>
        <div class="bar-chart">
          ${[
            ["SEN",58,42], ["SEL",71,52], ["RAB",80,61], ["KAM",66,47], ["JUM",84,71], ["SAB",89,75], ["MIN",76,56]
          ].map(([day,h1,h2],idx)=>`
            <div class="bar-day${idx===2?' active':''}">
              <div class="bars"><i style="height:${h1}%"></i><b style="height:${h2}%"></b></div>
              <span>${day}</span>
            </div>
          `).join("")}
        </div>
      </section>

      <section class="admin-table-card">
        <div class="admin-table-head">
          <div>
            <h2>Transaksi Terbaru</h2>
            <p>Daftar pesanan tiket yang masuk hari ini</p>
          </div>
          <a href="transaksi-admin.html">Lihat Semua Transaksi</a>
        </div>
        <div class="admin-table-wrap-new">
          <table>
            <thead>
              <tr>
                <th>NAMA PENUMPANG</th>
                <th>RUTE</th>
                <th>TANGGAL & JAM</th>
                <th>METODE</th>
                <th>STATUS</th>
                <th>TOTAL</th>
              </tr>
            </thead>
            <tbody>
              ${rows.map(r=>`
                <tr>
                  <td><b>${r.nama}</b></td>
                  <td><div class="admin-route-cell">${r.asal} <span>→</span> ${r.tujuan}</div><small>${r.sub}</small></td>
                  <td><b>${r.tanggal}</b><small>${r.jam}</small></td>
                  <td>${r.metode}</td>
                  <td><span class="admin-status-pill ${r.cls}">${r.status}</span></td>
                  <td><b>${r.total}</b></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `);
}
function tableRows(arr){
  if(!arr.length) return "";
  const keys = Object.keys(arr[0]).filter(k => k !== "selected_kursi");
  return `<table class="table"><thead><tr>${keys.map(k=>`<th>${k}</th>`).join("")}</tr></thead><tbody>${arr.map(o=>`<tr>${keys.map(k=>`<td>${o[k]}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
}
function renderOperasional(){
  const operationalRows = [
    {id:'#SCH-1002', armada:'Laju Prima A1', route:'Jakarta — Yogyakarta', date:'2024-05-24', tanggal:'24 Mei 2024', time:'19:30 WIB', capacity:'32/40', percent:80, status:'Aktif'},
    {id:'#SCH-1003', armada:'Kencana Luxury 02', route:'Surabaya — Semarang', date:'2024-05-24', tanggal:'24 Mei 2024', time:'20:00 WIB', capacity:'40/40', percent:100, status:'Selesai'},
    {id:'#SCH-1004', armada:'Agra Mas Jetbus', route:'Bandung — Malang', date:'2024-05-25', tanggal:'25 Mei 2024', time:'08:00 WIB', capacity:'05/36', percent:14, status:'Dibatalkan'},
    {id:'#SCH-1005', armada:'Laju Prima B3', route:'Jakarta — Malang', date:'2024-05-25', tanggal:'25 Mei 2024', time:'14:00 WIB', capacity:'18/40', percent:45, status:'Aktif'},
    {id:'#SCH-1006', armada:'Kencana Luxury 05', route:'Surabaya — Denpasar', date:'2024-05-25', tanggal:'25 Mei 2024', time:'21:00 WIB', capacity:'27/30', percent:90, status:'Aktif'},
    {id:'#SCH-1007', armada:'Agra Mas Double Deck', route:'Bandung — Yogyakarta', date:'2024-05-26', tanggal:'26 Mei 2024', time:'07:30 WIB', capacity:'05/52', percent:10, status:'Aktif'},
    {id:'#SCH-1008', armada:'Laju Prima C1', route:'Denpasar — Surabaya', date:'2024-05-26', tanggal:'26 Mei 2024', time:'09:00 WIB', capacity:'40/40', percent:100, status:'Selesai'},
    {id:'#SCH-1009', armada:'Kencana Luxury 01', route:'Yogyakarta — Jakarta', date:'2024-05-26', tanggal:'26 Mei 2024', time:'22:00 WIB', capacity:'18/30', percent:60, status:'Aktif'}
  ];
  window.__opsRows = operationalRows;

  setHTML(`
    <section class="ops-page">
      <div class="ops-head">
        <div>
          <h1>Manajemen Operasional</h1>
          <p>Kelola seluruh jadwal keberangkatan bus, pengaturan armada, dan pemantauan status operasional harian armada LajuBus secara real-time.</p>
        </div>
        <a class="ops-add-btn" href="tambah-jadwal.html">＋ Tambah Jadwal Baru</a>
      </div>

      <div class="ops-summary-grid">
        <div class="ops-status-panel">
          <div class="ops-card-head">
            <h3>📈 Status Armada Hari Ini</h3>
            <span class="ops-live-pill">● LIVE TRACKING</span>
          </div>
          <div class="ops-mini-stats">
            <div class="ops-mini-card">
              <small>• BERJALAN</small>
              <strong id="opsStatAktif">42</strong>
              <span>+5 Jam</span>
            </div>
            <div class="ops-mini-card">
              <small>• TIBA</small>
              <strong id="opsStatSelesai">18</strong>
              <span>On Schedule</span>
            </div>
            <div class="ops-mini-card danger">
              <small>• PEMELIHARAAN</small>
              <strong id="opsStatBatal">03</strong>
              <span>Depot</span>
            </div>
          </div>
        </div>
        <div class="ops-ticket-card">
          <div class="ops-ticket-icon">🎟️</div>
          <div class="ops-ticket-label">Tiket Terjual</div>
          <div class="ops-ticket-sub">Update real-time aplikasi</div>
          <div class="ops-ticket-value" id="opsTicketSold">1,248</div>
          <div class="ops-ticket-foot">TOTAL TIKET HARI INI</div>
        </div>
      </div>

      <div class="ops-filter-row">
        <label class="ops-filter-select">
          <span>🗓️</span>
          <select id="opsDateFilter" onchange="applyOpsFilters()">
            <option value="all">Semua Tanggal</option>
            <option value="2024-05-24">24 Mei 2024</option>
            <option value="2024-05-25">25 Mei 2024</option>
            <option value="2024-05-26">26 Mei 2024</option>
          </select>
        </label>
        <label class="ops-filter-select">
          <span>▾</span>
          <select id="opsStatusFilter" onchange="applyOpsFilters()">
            <option value="all">Semua Status</option>
            <option value="Aktif">Aktif</option>
            <option value="Selesai">Selesai</option>
            <option value="Dibatalkan">Dibatalkan</option>
          </select>
        </label>
      </div>

      <div class="ops-table-card">
        <div class="ops-table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID JADWAL</th>
                <th>ARMADA</th>
                <th>RUTE PERJALANAN</th>
                <th>WAKTU KEBERANGKATAN</th>
                <th>KAPASITAS</th>
                <th>STATUS</th>
                <th>AKSI</th>
              </tr>
            </thead>
            <tbody id="opsTableBody"></tbody>
          </table>
        </div>
        <div class="ops-table-foot">
          <span id="opsResultInfo">Menampilkan 8 dari 124 jadwal</span>
          <div class="ops-pagination">
            <button>‹</button>
            <button class="active">1</button>
            <button>2</button>
            <button>3</button>
            <button>›</button>
          </div>
        </div>
      </div>

      <div class="ops-bottom-grid">
        <div class="ops-info-card">
          <div class="ops-info-icon">↺</div>
          <div>
            <h4>Informasi Sinkronisasi</h4>
            <p>Data jadwal terakhir diperbarui pada 2 Mei 2026 pukul 14:22 WIB. Seluruh perubahan pada status armada akan disinkronkan langsung ke pelanggan.</p>
          </div>
        </div>
        <div class="ops-banner-card">
          <div class="ops-banner-text">
            <b>BusMania Operational</b>
            <span>Mengutamakan Kepercayaan & Kenyamanan Penumpang</span>
          </div>
        </div>
      </div>
    </section>
  `);

  applyOpsFilters();
}

window.applyOpsFilters = function(){
  const date = document.getElementById("opsDateFilter")?.value || "all";
  const status = document.getElementById("opsStatusFilter")?.value || "all";
  const rows = window.__opsRows || [];
  const filtered = rows.filter(row => {
    const dateOk = date === "all" || row.date === date;
    const statusOk = status === "all" || row.status === status;
    return dateOk && statusOk;
  });

  const statusClass = (value) => {
    if (value === "Aktif") return "ok";
    if (value === "Selesai") return "neutral";
    if (value === "Dibatalkan") return "danger";
    return "ok";
  };

  const tbody = document.getElementById("opsTableBody");
  if (tbody) {
    tbody.innerHTML = filtered.map(row => `
      <tr>
        <td><b>${row.id}</b></td>
        <td>
          <div class="ops-armada-cell">
            <span class="ops-bus-dot">🚌</span>
            <div><b>${row.armada.split(" ").slice(0,2).join(" ")}</b><small>${row.armada.split(" ").slice(2).join(" ") || "Bus"}</small></div>
          </div>
        </td>
       <td>${row.route.split(" — ").join(" —<br>")}</td>
        <td>${row.tanggal}<br>${row.time}</td>
        <td>
          <div class="ops-capacity">
            <div class="ops-capacity-bar"><span style="width:${row.percent}%"></span></div>
            <b>${row.capacity}</b>
          </div>
        </td>
        <td><span class="ops-status ${statusClass(row.status)}">${row.status}</span></td>
        <td><a class="ops-action-link" href="detail-jadwal.html?id=${row.id.replace('#','')}">Lihat<br>Detail</a></td>
      </tr>
    `).join("") || `
      <tr>
        <td colspan="7">
          <div class="ops-empty-state">
            <b>Tidak ada jadwal sesuai filter.</b>
            <span>Coba pilih tanggal atau status yang berbeda.</span>
          </div>
        </td>
      </tr>
    `;
  }

  const aktif = filtered.filter(x => x.status === "Aktif").length;
  const selesai = filtered.filter(x => x.status === "Selesai").length;
  const batal = filtered.filter(x => x.status === "Dibatalkan").length;
  const tickets = filtered.reduce((sum, row) => {
    const sold = Number(row.capacity.split("/")[0]);
    return sum + (Number.isFinite(sold) ? sold : 0);
  }, 0);

  const info = document.getElementById("opsResultInfo");
  if (info) info.textContent = `Menampilkan ${filtered.length} dari ${rows.length} jadwal`;
  const aktifEl = document.getElementById("opsStatAktif");
  const selesaiEl = document.getElementById("opsStatSelesai");
  const batalEl = document.getElementById("opsStatBatal");
  const ticketEl = document.getElementById("opsTicketSold");
  if (aktifEl) aktifEl.textContent = String(aktif).padStart(2, "0");
  if (selesaiEl) selesaiEl.textContent = String(selesai).padStart(2, "0");
  if (batalEl) batalEl.textContent = String(batal).padStart(2, "0");
  if (ticketEl) ticketEl.textContent = tickets.toLocaleString("id-ID");
}
function scheduleDetailData(){
  const id = (qs("id") || "SCH-1002").replace(/^#/, "");
  const details = {
    "SCH-1002": {
      id:"SCH-1002", armada:"Laju Prima A1", kelas:"EXECUTIVE CLASS", seating:"2-2 SEATING",
      asal:"Jakarta (Pulo Gebang)", asalSub:"Terminal Terpadu Pulo Gebang, Jakarta Timur",
      tujuan:"Yogyakarta (Giwangan)", tujuanSub:"Terminal Giwangan, Umbulharjo, DIY",
      berangkat:"08:30", berangkatTanggal:"Senin, 24 Mei 2024",
      tiba:"20:15", tibaTanggal:"Senin, 24 Mei 2024",
      durasi:"11 jam 45 mnt", terisi:32, tersedia:8, total:40
    }
  };
  return details[id] || details["SCH-1002"];
}

const basePassengers = [
  {nama:"Nama 1", kursi:"1A", tx:"#TX-990211", status:"Aktif", cls:"ok"},
  {nama:"Nama 2", kursi:"1B", tx:"#TX-990254", status:"Menunggu", cls:"wait"},
  {nama:"Nama 3", kursi:"2A", tx:"#TX-990302", status:"Aktif", cls:"ok"},
  {nama:"Nama 4", kursi:"2B", tx:"#TX-990315", status:"Dibatalkan", cls:"cancel"},
  {nama:"Nama 5", kursi:"3A", tx:"#TX-990416", status:"Aktif", cls:"ok"},
  {nama:"Nama 6", kursi:"3B", tx:"#TX-990501", status:"Aktif", cls:"ok"},
  {nama:"Nama 7", kursi:"4A", tx:"#TX-990612", status:"Menunggu", cls:"wait"},
  {nama:"Nama 8", kursi:"4C", tx:"#TX-990719", status:"Aktif", cls:"ok"}
];

function renderDetailJadwal(){
  const d = scheduleDetailData();
  const fillPct = Math.round((d.terisi / d.total) * 100);
  setHTML(`
    <div class="detail-jadwal-page">
      <div class="detail-main-grid">
        <section class="detail-trip-card">
          <div class="detail-armada-section">
            <div>
              <h4>ARMADA &amp; LAYANAN</h4>
              <div class="detail-armada-row">
                <div class="detail-bus-icon">${iconSvg("bus")}</div>
                <div>
                  <h3>${d.armada}</h3>
                  <div class="detail-badge-row">
                    <span>${d.kelas}</span>
                    <span class="blue">${d.seating}</span>
                  </div>
                </div>
              </div>
              <div class="detail-route-block">
                <h4>RUTE PERJALANAN</h4>
                <div class="route-timeline">
                  <div class="route-dot green"></div>
                  <div class="route-line"></div>
                  <div class="route-dot red"></div>
                  <div class="route-copy first">
                    <strong>${d.asal}</strong>
                    <span>${d.asalSub}</span>
                  </div>
                  <div class="route-copy second">
                    <strong>${d.tujuan}</strong>
                    <span>${d.tujuanSub}</span>
                  </div>
                </div>
              </div>
            </div>
            <aside class="time-operation-card">
              <h4>WAKTU OPERASIONAL</h4>
              <div class="time-row">
                <span>Keberangkatan</span>
                <div><strong>${d.berangkat}</strong><small>${d.berangkatTanggal}</small></div>
              </div>
              <div class="time-row">
                <span>Estimasi Tiba</span>
                <div><strong>${d.tiba}</strong><small>${d.tibaTanggal}</small></div>
              </div>
              <div class="time-row last">
                <span>Durasi</span>
                <div class="duration-value">${iconSvg("clock")}<b>${d.durasi}</b></div>
              </div>
            </aside>
          </div>
        </section>

        <aside class="seat-summary-card">
          <h3>Jumlah Kursi</h3>
          <p>Update real-time ketersediaan tiket</p>
          <div class="seat-big-number"><strong>${d.terisi}</strong><span>/ ${d.total}</span></div>
          <div class="seat-progress"><span style="width:${fillPct}%"></span></div>
          <b class="seat-percent">${fillPct}% Terisi</b>
          <div class="seat-mini-grid">
            <div><small>TERISI</small><strong>${String(d.terisi).padStart(2,"0")}</strong></div>
            <div><small>TERSEDIA</small><strong>${String(d.tersedia).padStart(2,"0")}</strong></div>
          </div>
        </aside>

        <section class="seat-layout-card">
          <h3>Layout Kursi</h3>
          <div class="seat-legend-row"><span><i class="filled"></i>TERISI</span><span><i class="empty"></i>KOSONG</span><span><i class="driver"></i>DRIVER</span></div>
          <div class="bus-layout-box">
            <div class="bus-top-row"><div class="accessibility">♿</div><div class="driver-box">${iconSvg("door")}</div></div>
            <div class="bus-divider"></div>
            <div class="admin-seat-grid two-two" aria-label="Layout kursi 2-2">
              ${[1,2,3,4].map(row=>{
                const emptySeats = ["1C","3C","4B"];
                return `<div class="admin-seat-row-2-2">
                  <button class="admin-seat ${emptySeats.includes(`${row}A`)?"empty":"filled"}">${row}A</button>
                  <button class="admin-seat ${emptySeats.includes(`${row}B`)?"empty":"filled"}">${row}B</button>
                  <span class="seat-aisle" aria-hidden="true"></span>
                  <button class="admin-seat ${emptySeats.includes(`${row}C`)?"empty":"filled"}">${row}C</button>
                  <button class="admin-seat ${emptySeats.includes(`${row}D`)?"empty":"filled"}">${row}D</button>
                </div>`;
              }).join("")}
            </div>
            <div class="seat-down">${iconSvg("chevronDown")}</div>
            <div class="bus-bottom-line"></div>
            <div class="toilet-box">${iconSvg("toilet")}<span>TOILET</span></div>
          </div>
        </section>

        <section class="passenger-card">
          <div class="passenger-head">
            <h3>Daftar Penumpang</h3>
            <button class="search-square" onclick="togglePassengerSearch()">${iconSvg("search")}</button>
          </div>
          <div class="passenger-search-wrap" id="passengerSearchWrap"><input id="passengerSearch" oninput="renderPassengerRows()" placeholder="Cari nama penumpang atau kursi..."></div>
          <table class="passenger-table">
            <thead><tr><th>NAMA PENUMPANG</th><th>KURSI</th><th>ID TRANSAKSI</th><th>STATUS TIKET</th></tr></thead>
            <tbody id="passengerBody"></tbody>
          </table>
          <button class="passenger-show-all" onclick="showAllPassengers()">Lihat Semua 32 Penumpang</button>
        </section>
      </div>
      <div class="detail-action-row"><a class="edit-schedule-btn" href="edit-jadwal.html?id=${d.id}">${iconSvg("edit")} Edit Jadwal</a></div>
    </div>
  `);
  window.__showAllPassengers = false;
  renderPassengerRows();
}

window.renderPassengerRows = function(){
  const body = document.getElementById("passengerBody");
  if (!body) return;
  const q = (document.getElementById("passengerSearch")?.value || "").toLowerCase().trim();
  const rows = (window.__showAllPassengers ? basePassengers : basePassengers.slice(0,4)).filter(p => !q || p.nama.toLowerCase().includes(q) || p.kursi.toLowerCase().includes(q) || p.tx.toLowerCase().includes(q));
  body.innerHTML = rows.map(p=>`
    <tr>
      <td>${p.nama}</td>
      <td><span class="seat-chip">${p.kursi}</span></td>
      <td><span class="tx-muted">${p.tx}</span></td>
      <td><span class="passenger-status ${p.cls}"><i></i>${p.status}</span></td>
    </tr>
  `).join("") || `<tr><td colspan="4"><div class="detail-empty">Penumpang tidak ditemukan.</div></td></tr>`;
};
window.togglePassengerSearch = function(){
  const wrap = document.getElementById("passengerSearchWrap");
  wrap?.classList.toggle("show");
  if (wrap?.classList.contains("show")) document.getElementById("passengerSearch")?.focus();
};
window.showAllPassengers = function(){
  window.__showAllPassengers = true;
  renderPassengerRows();
  toast("Menampilkan semua data penumpang demo");
};

function renderTambahJadwal(){
  const isEdit = page === "edit-jadwal" || qs("edit") || qs("id");
  const d = scheduleDetailData();
  setHTML(`
    <div class="schedule-form-page">
      <h1>Tambah Jadwal Baru</h1>
      <form class="schedule-form-stack" onsubmit="saveScheduleForm(event)">
        <section class="schedule-form-card full">
          <div class="form-section-title"><i>${iconSvg("bus")}</i><h2>Informasi Armada</h2></div>
          <div class="section-rule"></div>
          <div class="form-grid-two">
            <label class="sf-field"><span>Pilih Bus</span><div class="select-shell"><select id="sfBus"><option>${isEdit ? "Executive LB 01 (B 1234 ABC)" : "Pilih Armada LajuBus..."}</option><option>Laju Prima A1</option><option>Kencana Luxury 02</option><option>Agra Mas Jetbus</option></select></div></label>
            <label class="sf-field"><span>Kategori Layanan</span><div class="select-shell"><select id="sfCategory"><option>${isEdit ? "Executive" : "Pilih Kategori..."}</option><option>Executive</option><option>Ekonomi</option><option>Sleeper Class</option></select></div></label>
          </div>
        </section>

        <section class="schedule-form-card full">
          <div class="form-section-title"><i>${iconSvg("map")}</i><h2>Detail Rute Perjalanan</h2></div>
          <div class="section-rule"></div>
          <div class="form-grid-two">
            <label class="sf-field"><span>Kota Keberangkatan</span><div class="input-shell">${iconSvg("location")}<input id="sfAsal" placeholder="Contoh: Jakarta" value="${isEdit ? "Jakarta" : ""}"></div></label>
            <label class="sf-field"><span>Kota Tujuan</span><div class="input-shell">${iconSvg("send")}<input id="sfTujuan" placeholder="Contoh: Surabaya" value="${isEdit ? "Yogyakarta" : ""}"></div></label>
          </div>
        </section>

        <div class="schedule-two-col">
          <section class="schedule-form-card half">
            <div class="form-section-title"><i>${iconSvg("clock")}</i><h2>Waktu Perjalanan</h2></div>
            <div class="section-rule"></div>
            <label class="sf-field"><span>Tanggal Keberangkatan</span><input id="sfTanggal" type="text" placeholder="mm/dd/yyyy" value="${isEdit ? "05/24/2024" : ""}"></label>
            <label class="sf-field"><span>Jam Keberangkatan</span><input id="sfJam" type="text" placeholder="--:-- --" value="${isEdit ? "08:30 AM" : ""}"></label>
          </section>

          <section class="schedule-form-card half">
            <div class="form-section-title"><i>${iconSvg("money")}</i><h2>Harga &amp; Kursi</h2></div>
            <div class="section-rule"></div>
            <label class="sf-field"><span>Harga Tiket (Rp)</span><div class="money-input"><b>Rp</b><input id="sfHarga" type="number" value="${isEdit ? "450000" : "0"}"></div></label>
            <label class="sf-field"><span>Total Kapasitas Kursi</span><div class="input-shell">${iconSvg("wheel")}<input id="sfKapasitas" type="number" value="40"></div></label>
          </section>
        </div>

        <section class="schedule-form-card full facility-card">
          <div class="form-section-title"><i>${iconSvg("search")}</i><h2>Fasilitas Tersedia</h2></div>
          <div class="section-rule"></div>
          <div class="facility-row">
            <label><input type="checkbox" checked><i>${iconSvg("snow")}</i><span>AC</span></label>
            <label><input type="checkbox" checked><i>${iconSvg("wifi")}</i><span>WiFi</span></label>
            <label><input type="checkbox" checked><i>${iconSvg("toilet")}</i><span>Toilet</span></label>
            <label><input type="checkbox"><i>${iconSvg("bed")}</i><span>Selimut</span></label>
            <label><input type="checkbox"><i>${iconSvg("fork")}</i><span>Makan</span></label>
          </div>
        </section>

        <div class="schedule-form-actions">
          <a class="sf-cancel" href="${isEdit ? `detail-jadwal.html?id=${d.id}` : "operasional-admin.html"}">${iconSvg("close")} Batal</a>
          <button class="sf-save" type="submit">${iconSvg("save")} Simpan Jadwal</button>
        </div>
      </form>
    </div>
  `);
}

window.saveScheduleForm = function(event){
  event.preventDefault();
  const saved = {
    bus: document.getElementById("sfBus")?.value,
    kategori: document.getElementById("sfCategory")?.value,
    asal: document.getElementById("sfAsal")?.value,
    tujuan: document.getElementById("sfTujuan")?.value,
    tanggal: document.getElementById("sfTanggal")?.value,
    jam: document.getElementById("sfJam")?.value,
    harga: document.getElementById("sfHarga")?.value,
    kapasitas: document.getElementById("sfKapasitas")?.value
  };
  localStorage.setItem("busmania_last_schedule_form", JSON.stringify(saved));
  toast("Jadwal berhasil disimpan");
  setTimeout(()=>{ location.href = "operasional-admin.html"; }, 700);
};

function renderTransaksi(){
  const rows = [
    {id:'TRX-88291', nama:'Ahmad Subardjo', asal:'Jakarta', tujuan:'Bandung', date:'2024-05-24', tanggal:'24 Mei 2024', status:'Berhasil', cls:'ok', total:'Rp 150.000'},
    {id:'TRX-88292', nama:'Siti Aminah', asal:'Surabaya', tujuan:'Malang', date:'2024-05-24', tanggal:'24 Mei 2024', status:'Menunggu', cls:'warn', total:'Rp 85.000'},
    {id:'TRX-88293', nama:'Budi Santoso', asal:'Yogyakarta', tujuan:'Solo', date:'2024-05-23', tanggal:'23 Mei 2024', status:'Berhasil', cls:'ok', total:'Rp 45.000'},
    {id:'TRX-88294', nama:'Dewi Sartika', asal:'Jakarta', tujuan:'Semarang', date:'2024-05-23', tanggal:'23 Mei 2024', status:'Gagal', cls:'no', total:'Rp 220.000'},
    {id:'TRX-88295', nama:'Eko Prasetyo', asal:'Denpasar', tujuan:'Gilimanuk', date:'2024-05-22', tanggal:'22 Mei 2024', status:'Berhasil', cls:'ok', total:'Rp 110.000'}
  ];
  window.__transRows = rows;

  setHTML(`
    <div class="admin-dashboard-page transaksi-admin-page">
      <div class="transaksi-kpi-row">
        <div class="transaksi-kpi-card">
          <div class="transaksi-kpi-head">
            <div class="transaksi-kpi-icon green">💵</div>
            <div class="transaksi-kpi-glow"></div>
          </div>
          <small>TOTAL PENDAPATAN</small>
          <strong id="transRevenue">Rp 42.850.000</strong>
          <span class="transaksi-kpi-badge up">↗ +12.5% <em>vs kemarin</em></span>
        </div>
        <div class="transaksi-kpi-card dark">
          <div class="transaksi-kpi-head">
            <div class="transaksi-kpi-icon navy">🎟️</div>
            <div class="transaksi-kpi-glow light"></div>
          </div>
          <small>TIKET TERJUAL</small>
          <strong id="transTicketCount">158 Tiket</strong>
          <span class="transaksi-kpi-meta">🗓️ Jumat, 24 Mei 2024</span>
        </div>
      </div>

      <section class="transaksi-table-card">
        <div class="transaksi-table-head">
          <div>
            <h2>Transaksi Terbaru</h2>
            <p>Kelola dan pantau penjualan tiket bus terbaru Anda.</p>
          </div>
          <div class="transaksi-table-filters">
            <label class="admin-filter-select">
              <span>🗓️</span>
              <select id="transDateFilter" onchange="applyTransFilters()">
                <option value="all">Semua Tanggal</option>
                <option value="2024-05-24">24 Mei 2024</option>
                <option value="2024-05-23">23 Mei 2024</option>
                <option value="2024-05-22">22 Mei 2024</option>
              </select>
            </label>
            <label class="admin-filter-select">
              <span>▾</span>
              <select id="transStatusFilter" onchange="applyTransFilters()">
                <option value="all">Semua Status</option>
                <option value="Berhasil">Berhasil</option>
                <option value="Menunggu">Menunggu</option>
                <option value="Gagal">Gagal</option>
              </select>
            </label>
          </div>
        </div>

        <div class="transaksi-table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID TRANSAKSI</th>
                <th>NAMA</th>
                <th>RUTE</th>
                <th>TANGGAL</th>
                <th>STATUS</th>
                <th>TOTAL HARGA</th>
              </tr>
            </thead>
            <tbody id="transTableBody"></tbody>
          </table>
        </div>

        <div class="transaksi-table-foot">
          <span id="transResultInfo">MENAMPILKAN 1 SAMPAI 5 DARI 1.248 ENTRI</span>
          <div class="ops-pagination transaksi-pagination">
            <button>‹</button>
            <button class="active">1</button>
            <button>2</button>
            <button>3</button>
            <span>…</span>
            <button>42</button>
            <button>›</button>
          </div>
        </div>
      </section>
    </div>
  `);

  applyTransFilters();
}

window.applyTransFilters = function(){
  const rows = window.__transRows || [];
  const date = document.getElementById('transDateFilter')?.value || 'all';
  const status = document.getElementById('transStatusFilter')?.value || 'all';
  const filtered = rows.filter(r => (date==='all' || r.date===date) && (status==='all' || r.status===status));

  const tbody = document.getElementById('transTableBody');
  if (tbody) {
    tbody.innerHTML = filtered.map(r => `
      <tr>
        <td><span class="transaksi-id-chip">${r.id.replace('-', '-<br>')}</span></td>
        <td><b>${r.nama}</b></td>
        <td><div class="transaksi-route">${r.asal} <span>→</span> ${r.tujuan}</div></td>
        <td><b>${r.tanggal.split(' ').slice(0,2).join(' ')}</b><small>${r.tanggal.split(' ').slice(2).join(' ')}</small></td>
        <td><span class="admin-status-pill ${r.cls}">${r.status}</span></td>
        <td><b>${r.total.split(' ')[0]}</b><strong>${r.total.split(' ')[1]}</strong></td>
      </tr>
    `).join('') || `<tr><td colspan="6"><div class="ops-empty-state"><b>Tidak ada transaksi sesuai filter.</b><span>Coba pilih tanggal atau status lain.</span></div></td></tr>`;
  }

  const resultInfo = document.getElementById('transResultInfo');
  if (resultInfo) resultInfo.textContent = `MENAMPILKAN ${filtered.length ? 1 : 0} SAMPAI ${filtered.length} DARI ${rows.length} ENTRI`;
  const revenue = filtered.reduce((sum, r) => sum + parseInt((r.total.match(/\d[\d.]*/)||['0'])[0].replace(/\./g,''),10), 0);
  const revenueEl = document.getElementById('transRevenue');
  const ticketEl = document.getElementById('transTicketCount');
  if (revenueEl) revenueEl.textContent = 'Rp ' + revenue.toLocaleString('id-ID');
  if (ticketEl) ticketEl.textContent = `${filtered.length} Tiket`;
}

function renderLaporan(){
  const rows = [
    {date:'2023-10-25', tanggal:'25 Okt 2023', hari:'Rabu', transaksi:'124', growth:'+5%', growthCls:'up', status:'Naik', tiket:'480 Tiket', pendapatan:'Rp 18.450.000'},
    {date:'2023-10-24', tanggal:'24 Okt 2023', hari:'Selasa', transaksi:'118', growth:'-2%', growthCls:'down', status:'Turun', tiket:'452 Tiket', pendapatan:'Rp 17.210.000'},
    {date:'2023-10-23', tanggal:'23 Okt 2023', hari:'Senin', transaksi:'135', growth:'+12%', growthCls:'up', status:'Naik', tiket:'512 Tiket', pendapatan:'Rp 21.050.000'},
    {date:'2023-10-22', tanggal:'22 Okt 2023', hari:'Minggu', transaksi:'142', growth:'+8%', growthCls:'up', status:'Naik', tiket:'540 Tiket', pendapatan:'Rp 23.800.000'}
  ];
  window.__lapRows = rows;

  setHTML(`
    <div class="admin-dashboard-page laporan-admin-page">
      <div class="laporan-kpi-row">
        <div class="laporan-kpi-card">
          <div class="laporan-kpi-icon green">💵</div>
          <div class="laporan-kpi-body">
            <small>Total Pendapatan</small>
            <strong id="lapRevenue">Rp 482.500.000</strong>
            <span class="laporan-kpi-trend up">↗ 12.5% dari bulan lalu</span>
          </div>
        </div>
        <div class="laporan-kpi-card">
          <div class="laporan-kpi-icon blue">🧾</div>
          <div class="laporan-kpi-body">
            <small>Total Transaksi</small>
            <strong id="lapTransCount">3,248</strong>
            <span class="laporan-kpi-trend flat">↔ 8.2% dari bulan lalu</span>
          </div>
        </div>
        <div class="laporan-kpi-card">
          <div class="laporan-kpi-icon orange">🎟️</div>
          <div class="laporan-kpi-body">
            <small>Total Tiket Terjual</small>
            <strong id="lapTicketCount">12,890</strong>
            <span class="laporan-kpi-trend down">↘ 2.4% dari bulan lalu</span>
          </div>
        </div>
      </div>

      <section class="laporan-table-card">
        <div class="laporan-table-head">
          <div>
            <h2>Ringkasan Data Harian</h2>
            <p>Data dikumpulkan berdasarkan rentang waktu terpilih</p>
          </div>
          <div class="transaksi-table-filters laporan-filter-row">
            <label class="admin-filter-select">
              <span>🗓️</span>
              <select id="lapDateFilter" onchange="applyLaporanFilters()">
                <option value="all">Semua Tanggal</option>
                <option value="2023-10-25">25 Okt 2023</option>
                <option value="2023-10-24">24 Okt 2023</option>
                <option value="2023-10-23">23 Okt 2023</option>
                <option value="2023-10-22">22 Okt 2023</option>
              </select>
            </label>
            <label class="admin-filter-select">
              <span>▾</span>
              <select id="lapStatusFilter" onchange="applyLaporanFilters()">
                <option value="all">Semua Status</option>
                <option value="Naik">Naik</option>
                <option value="Turun">Turun</option>
              </select>
            </label>
          </div>
        </div>

        <div class="laporan-table-wrap">
          <table>
            <thead>
              <tr>
                <th>Tanggal</th>
                <th>Jumlah Transaksi</th>
                <th>Jumlah Tiket Terjual</th>
                <th>Total Pendapatan</th>
              </tr>
            </thead>
            <tbody id="lapTableBody"></tbody>
          </table>
        </div>

        <div class="laporan-table-foot">
          <span id="lapResultInfo">Menampilkan 4 dari 31 hari</span>
          <div class="ops-pagination laporan-pagination">
            <button>‹</button>
            <button class="active">1</button>
            <button>2</button>
            <button>3</button>
            <button>›</button>
          </div>
        </div>
      </section>
    </div>
  `);

  applyLaporanFilters();
}

window.applyLaporanFilters = function(){
  const rows = window.__lapRows || [];
  const date = document.getElementById('lapDateFilter')?.value || 'all';
  const status = document.getElementById('lapStatusFilter')?.value || 'all';
  const filtered = rows.filter(r => (date==='all' || r.date===date) && (status==='all' || r.status===status));

  const tbody = document.getElementById('lapTableBody');
  if (tbody) {
    tbody.innerHTML = filtered.map(r => `
      <tr>
        <td><b>${r.tanggal}</b><small>${r.hari}</small></td>
        <td>
          <div class="laporan-transaksi-cell">
            <span class="laporan-badge-circle">${r.transaksi}</span>
            <span class="laporan-growth ${r.growthCls}">${r.growth}</span>
          </div>
        </td>
        <td>${r.tiket}</td>
        <td><b class="laporan-money">${r.pendapatan}</b></td>
      </tr>
    `).join('') || `<tr><td colspan="4"><div class="ops-empty-state"><b>Tidak ada laporan sesuai filter.</b><span>Coba pilih tanggal atau status lain.</span></div></td></tr>`;
  }

  const totalPendapatan = filtered.reduce((sum, r) => sum + parseInt((r.pendapatan.match(/\d[\d.]*/)||['0'])[0].replace(/\./g,''),10), 0);
  const totalTrans = filtered.reduce((sum, r) => sum + parseInt(r.transaksi,10), 0);
  const totalTiket = filtered.reduce((sum, r) => sum + parseInt((r.tiket.match(/\d+/)||['0'])[0],10), 0);
  const info = document.getElementById('lapResultInfo');
  if (info) info.textContent = `Menampilkan ${filtered.length} dari ${rows.length} hari`;
  const revEl = document.getElementById('lapRevenue');
  const transEl = document.getElementById('lapTransCount');
  const ticketEl = document.getElementById('lapTicketCount');
  if (revEl) revEl.textContent = 'Rp ' + totalPendapatan.toLocaleString('id-ID');
  if (transEl) transEl.textContent = totalTrans.toLocaleString('id-ID');
  if (ticketEl) ticketEl.textContent = totalTiket.toLocaleString('id-ID');
}

const renderMap = {
  "dashboard": renderDashboard,
  "cari-tiket": renderCariTiket,
  "pesan-tiket": renderPesanTiket,
  "bayar": renderBayar,
  "berhasil-bayar": renderBerhasil,
  "tiket-saya": renderTiketSaya,
  "detail-tiket-saya": renderDetailTiket,
  "daftar-user": ()=>renderFormUser("daftar"),
  "login-user-admin": ()=>renderFormUser("login"),
  "profil-user": renderProfil,
  "keluar": renderKeluar,
  "dashboard-admin": renderAdmin,
  "operasional-admin": renderOperasional,
  "detail-jadwal": renderDetailJadwal,
  "edit-jadwal": renderTambahJadwal,
  "transaksi-admin": renderTransaksi,
  "laporan-admin": renderLaporan,
  "tambah-jadwal": renderTambahJadwal
};

// Load db dari API lalu render halaman
async function initAndRender() {
  try {
    const [jadwalRes, userRes] = await Promise.all([
      fetch("http://localhost:3000/api/jadwal"),
      fetch("http://localhost:3000/api/user")
    ]);
    const jadwal = await jadwalRes.json();
    const user = await userRes.json();

    // Bentuk ulang ke format yang dipakai app.js
    db.jadwal = jadwal.map(j => ({
      id_jadwal: j.id_jadwal,
      bus_id: j.bus_id,
      rute_id: j.rute_id,
      tanggal_berangkat: j.tanggal_berangkat?.split('T')[0],
      jam_berangkat: j.jam_berangkat?.slice(0,5),
      harga: j.harga,
      kursi_tersedia: j.kursi_tersedia,
      status_jadwal: j.status_jadwal,
      id_admin: j.id_admin
    }));
    db.bus = jadwal.map(j => ({
      bus_id: j.bus_id, nama_bus: j.nama_bus,
      no_polisi: j.no_polisi, kapasitas: j.kapasitas
    })).filter((v, i, a) => a.findIndex(x => x.bus_id === v.bus_id) === i);
    db.rute = jadwal.map(j => ({
      rute_id: j.rute_id, kota_asal: j.kota_asal,
      kota_tujuan: j.kota_tujuan, jarak_km: j.jarak_km
    })).filter((v, i, a) => a.findIndex(x => x.rute_id === v.rute_id) === i);
    db.user = user;
  } catch(e) {
    console.warn("Gagal load dari API, pakai data kosong", e);
  }

  (renderMap[page] || renderDashboard)();
}

initAndRender();