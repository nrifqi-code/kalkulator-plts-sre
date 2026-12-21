/* ============ DAFTAR PAKET PANEL SURYA ============ */
// Sumber tunggal paket: data/paket-plts.json. Untuk mengganti harga atau menambah paket, cukup ubah file itu.
//   sistem  : "ongrid", "offgrid", atau "hybrid"
//   harga   : angka rupiah tanpa titik. 0 berarti belum ada harga, di PDF tertulis "Hubungi kami".
// Saat aplikasi dibuka langsung sebagai file (file://), dipakai salinan js/data/paket-cadangan.js,
// isinya harus selalu disamakan dengan paket-plts.json.
let paketData = PAKET_CADANGAN;

document.addEventListener('DOMContentLoaded', async () => {
  try {
    const res = await fetch('data/paket-plts.json', { cache: 'no-store' });
    if (res.ok) paketData = await res.json();
  } catch (e) { /* tetap memakai salinan cadangan */ }
});

// Paket untuk satu sistem, urut dari daya terkecil. `sesuai` = paket terkecil yang dayanya
// mencukupi rekomendasi inverter; kosong jika semua paket lebih kecil dari kebutuhan.
// Hasil dari tagihan PLN belum dibagi per sistem, jadi paket Off-Grid dan Hybrid ikut semua.
function paketUntuk(system, inverterWatt) {
  const sistem = system === 'tagihan' ? ['offgrid', 'hybrid'] : [system];
  const daftar = paketData.paket.filter((p) => sistem.includes(p.sistem)).sort((a, b) => a.dayaWatt - b.dayaWatt);
  const cukup = daftar.filter((p) => p.dayaWatt >= inverterWatt);
  const sesuai = cukup.filter((p) => p.dayaWatt === cukup[0].dayaWatt);
  return { daftar, sesuai };
}

const hargaPaket = (p) => (p.harga > 0 ? `Rp ${fmt(p.harga)}` : 'Hubungi kami');
