/** Master Preset Perangkat Yang Ditingkatkan */
const PRESET_DEVICES = [
  // Penerangan & Komunikasi
  { name: 'Lampu LED', watt: 10 },
  { name: 'Lampu LED Hemat Energi', watt: 20 },
  { name: 'Router / Wifi', watt: 15 },
  { name: 'TV LED 32 Inch', watt: 50 },
  { name: 'TV LED 42 Inch', watt: 75 },
  { name: 'Charger Smartphone', watt: 10 },
  // Peralatan Kantor & Komputer
  { name: 'Laptop / Notebook', watt: 65 },
  { name: 'Komputer PC Desktop', watt: 250 },
  { name: 'Printer', watt: 50 },
  { name: 'Scanner', watt: 30 },
  // Pendingin & Motor Listrik
  { name: 'Kipas Angin', watt: 40 },
  { name: 'Kulkas 1 Pintu', watt: 100 },
  { name: 'Kulkas 2 Pintu', watt: 150 },
  { name: 'Pompa Air Sumur', watt: 250 },
  { name: 'Pompa Air Jetpump', watt: 350 },
  { name: 'AC 0.5 PK', watt: 350 },
  { name: 'AC 1 PK', watt: 750 },
  // Peralatan Rumah Tangga
  { name: 'Rice Cooker / Magic Com', watt: 350 },
  { name: 'Dispenser Air', watt: 350 },
  // Rumah mewah (watt perkiraan umum)
  { name: 'AC 1.5 PK', watt: 1100 },
  { name: 'AC 2 PK', watt: 1500 },
  { name: 'AC Cassette 3 PK', watt: 2200 },
  { name: 'AC Central 5 PK', watt: 3800 },
  { name: 'AC Central 10 PK', watt: 7500 },
  { name: 'Water Heater Listrik', watt: 1500 },
  { name: 'Mesin Cuci', watt: 350 },
  { name: 'Pengering Pakaian', watt: 2500 },
  { name: 'Dishwasher', watt: 1500 },
  { name: 'Oven Listrik', watt: 2000 },
  { name: 'Microwave', watt: 1000 },
  { name: 'Kompor Induksi', watt: 2000 },
  { name: 'Mesin Kopi Espresso', watt: 1400 },
  { name: 'Kulkas Side by Side', watt: 250 },
  { name: 'Freezer', watt: 200 },
  { name: 'Wine Cooler', watt: 120 },
  { name: 'TV 65 Inch', watt: 150 },
  { name: 'TV 85 Inch', watt: 300 },
  { name: 'Home Theater', watt: 300 },
  { name: 'Treadmill', watt: 1500 },
  { name: 'Vacuum Cleaner', watt: 800 },
  { name: 'Setrika', watt: 350 },
  { name: 'Air Purifier', watt: 50 },
  { name: 'CCTV (1 Set)', watt: 60 },
  { name: 'Pompa Kolam Renang', watt: 1100 },
  { name: 'Jacuzzi / Bathtub Pemanas', watt: 2000 },
  { name: 'Lift Rumah', watt: 3000 },
  { name: 'Charger Mobil Listrik', watt: 7000 }
];

// Daftar golongan daya standar PLN (VA) — sama seperti pada kalkulator investasi di website Sumber Rejeki Energy
const VA_LIST = [450, 900, 1300, 2200, 3500, 4400, 5500, 6600, 7700, 10600, 11000, 13200, 16500, 23000, 33000, 41500, 53000, 66000, 82500, 105000, 131000, 147000, 164000, 210000];

// Versi kalkulator — tampil di header & footer PDF (bersama periode tarif dari data/tarif-pln.json),
// supaya laporan lama gampang dilacak kalau nanti formula/tarif direvisi.
// v1.2: PSH disamakan 4 jam & efisiensi inverter 90% untuk semua mode; penghematan Hybrid
//       hanya dari energi PV yang terpakai; tarif mode perangkat dibaca dari data tarif.
const CALCULATOR_VERSION = '1.2';

/* ===== Parameter teknis bersama — satu sumber untuk semua mode (perangkat & tagihan) ===== */
const PSH_JAM = 4;                  // Peak Sun Hour: jam matahari efektif per hari
const PERFORMA_SISTEM = 0.8;        // Faktor loss / performance ratio sistem PLTS
const ETA_INVERTER = 0.9;           // Efisiensi inverter
const DOD_LIFEPO4 = 0.8;            // Depth of Discharge baterai LiFePO4
const ETA_BATERAI = 0.85;           // Efisiensi round-trip baterai (Off-Grid)
const TEGANGAN_SISTEM = 48;         // Tegangan bank baterai (V DC)

// Pilihan panel surya: kapasitas per modul (Wp) & luas fisik per modul (m²)
const PANEL_SPECS = [
  { wp: 450, areaPerUnit: 2.4 },
  { wp: 550, areaPerUnit: 3.216 },
  { wp: 650, areaPerUnit: 3.72 }
];

// Nomor WhatsApp kantor tujuan pengiriman hasil survei (format internasional, tanpa "+" atau spasi)
const COMPANY_WA_NUMBER = '6285232350631';

// true  = sebagian hasil ditutup di halaman dan hanya ada di PDF (untuk pelanggan)
// false = semua hasil ditampilkan (untuk teknisi / pemeriksaan rumus)
const SENSOR_HASIL = true;

let devices = [];
let nextId = 1;
let lastOngridResult = null;
let lastOffgridResult = null;
let lastHybridResult = null;
let lastTotals = null;



const $ = (id) => document.getElementById(id);
const fmt = (n, decimals = 0) =>
  Number(n).toLocaleString('id-ID', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
const pct = (x) => `${fmt(x * 100)}%`;

// Teks dari input pengguna wajib di-escape sebelum disisipkan lewat innerHTML.
const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Tanggal hari ini (zona waktu lokal) dalam format YYYY-MM-DD.
function localToday() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}

// Isi semua label <span data-param="..."> di halaman dari konstanta di atas,
// supaya teks keterangan rumus selalu sama dengan angka yang benar-benar dipakai.
function renderParamLabels() {
  const labels = {
    psh: `${fmt(PSH_JAM)} jam`,
    performa: pct(PERFORMA_SISTEM),
    'eta-inverter': pct(ETA_INVERTER),
    dod: pct(DOD_LIFEPO4),
    'eta-baterai': pct(ETA_BATERAI),
    tegangan: `${TEGANGAN_SISTEM} V`
  };
  document.querySelectorAll('[data-param]').forEach((el) => {
    if (labels[el.dataset.param]) el.textContent = labels[el.dataset.param];
  });
}
