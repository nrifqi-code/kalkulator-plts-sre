/* ============ GOLONGAN VA & TARIF PLN ============ */
// Sumber tunggal tarif untuk SEMUA mode: data/tarif-pln.json.
// Saat aplikasi dibuka langsung sebagai file (file://), fetch JSON gagal dan dipakai
// salinan js/data/tarif-cadangan.js — isinya harus selalu disamakan dengan tarif-pln.json.
let tarifData = TARIF_CADANGAN;

function setTarifData(data) {
  tarifData = data;
  renderTarifLabels();
}

// Periode tarif untuk teks di halaman, badge versi, dan footer PDF.
function tarifPeriodeLabel() {
  return tarifData.periode;
}

function renderTarifLabels() {
  document.querySelectorAll('.tarif-periode').forEach((el) => { el.textContent = tarifPeriodeLabel(); });
  const badge = $('app-version-badge');
  if (badge) badge.title = `Kalkulator versi ${CALCULATOR_VERSION}. Tarif PLN acuan: periode ${tarifPeriodeLabel()} (${tarifData.sumber})`;
}

function findVAGolongan(wattSimultan) {
  for (const va of VA_LIST) if (wattSimultan <= va) return va;
  return VA_LIST[VA_LIST.length - 1];
}

// Tarif rumah tangga (R-1/R-2/R-3) untuk golongan VA hasil estimasi daya simultan.
// Diasumsikan pelanggan non-subsidi: untuk 900 VA dipakai tarif RTM, bukan subsidi.
// 450 VA hanya tersedia sebagai golongan subsidi, sehingga tarif subsidi yang dipakai.
function tariffForVA(va) {
  const rumahTangga = tarifData.golongan.filter((g) => g.kode.startsWith('R-'));
  const cocok = rumahTangga.filter((g) => g.daya.includes(va));
  const pilihan = cocok.find((g) => g.ket !== 'Subsidi') || cocok[0];
  if (pilihan) return pilihan.tarif;
  // Golongan di atas daftar tarif (mis. 210.000 VA) memakai tarif rumah tangga daya tertinggi.
  const dayaMaks = (g) => Math.max(...g.daya);
  return rumahTangga.reduce((a, g) => (dayaMaks(g) > dayaMaks(a) ? g : a)).tarif;
}
