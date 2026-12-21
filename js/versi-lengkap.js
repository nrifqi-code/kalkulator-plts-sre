/* ============ HASIL YANG DISEMBUNYIKAN & PERMINTAAN VERSI LENGKAP ============ */
// Bagian hasil bertanda data-kunci di index.html tidak ditampilkan; isinya hanya ada di PDF.
// Matikan lewat SENSOR_HASIL di config.js untuk menampilkan semua hasil seperti semula.

const NILAI_TERSEMBUNYI = '.sre-res-value > span, .sre-res-fact-value > span, .sre-res-panel-count > span, .sre-res-meta dd';

// Dipanggil di akhir setiap fungsi render hasil. Angka asli juga dikosongkan, bukan sekadar
// disembunyikan, supaya tidak bisa dibaca lewat "Inspect Element".
function kunciHasil(akar) {
  if (!SENSOR_HASIL) return;
  akar.querySelectorAll('[data-kunci]').forEach((bagian) => {
    bagian.hidden = true;
    bagian.parentElement.classList.add('ada-tersembunyi'); // grid induk menyesuaikan jumlah kolom (style.css)
    bagian.querySelectorAll(NILAI_TERSEMBUNYI).forEach((el) => { el.textContent = ''; });
  });
}

/* ----- Kartu "Minta Versi Lengkapnya" di bawah setiap hasil ----- */
const ISI_VERSI_LENGKAP = {
  ongrid: ['Ukuran inverter dan pilihan jumlah panel', 'Perkiraan nilai investasi', 'Penawaran awal sistem On-Grid'],
  offgrid: ['Ukuran inverter, baterai, dan jumlah panel', 'Perkiraan nilai investasi', 'Daftar paket panel surya'],
  hybrid: ['Ukuran inverter, baterai, dan jumlah panel', 'Penawaran awal sistem Off-Grid Hybrid', 'Daftar paket panel surya'],
  tagihan: ['Ukuran inverter, baterai, dan jumlah panel', 'Penawaran awal sesuai tagihan Anda', 'Daftar paket panel surya']
};

function kartuMintaHtml(system) {
  const centang = '<svg class="sre-res-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  return `
    <section class="sre-minta" aria-labelledby="minta-judul-${system}">
      <h3 id="minta-judul-${system}" class="sre-minta-judul">Dapatkan versi lengkapnya</h3>
      <p class="sre-minta-teks">Dokumen PDF berisi rincian lengkap hasil perhitungan dan penawaran awal untuk Anda.</p>
      <ul class="sre-minta-isi">${ISI_VERSI_LENGKAP[system].map((t) => `<li>${centang}${t}</li>`).join('')}</ul>
      <button type="button" class="w-full rounded-xl bg-brand-green hover:bg-brand-greenDark active:scale-[0.99] transition text-white text-sm font-bold py-3.5 flex items-center justify-center gap-2 shadow-card">
        <span>Minta Versi Lengkapnya</span>
        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" /></svg>
      </button>
      <p class="sre-minta-catatan">Dokumen PDF langsung terunduh di perangkat ini.</p>
    </section>`;
}

// Satu-satunya pintu permintaan versi lengkap. Saat pengiriman WhatsApp otomatis sudah siap,
// ganti downloadPdf() di sini dengan pengiriman ke server.
function mintaVersiLengkap(system) {
  downloadPdf(system);
  showToast('Versi lengkap siap', 'Dokumen PDF sudah terunduh di perangkat ini.', 'success');
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-minta]').forEach((wadah) => {
    const system = wadah.dataset.minta;
    wadah.innerHTML = kartuMintaHtml(system);
    wadah.querySelector('button').addEventListener('click', () => mintaVersiLengkap(system));
  });
});
