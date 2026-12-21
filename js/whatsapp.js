/* ============ KIRIM RINGKASAN KE WHATSAPP KANTOR ============ */
// Catatan penting (dan keterbatasan teknis WhatsApp yang perlu dipahami):
// WhatsApp "click-to-chat" (wa.me) hanya bisa membuka chat dengan teks yang sudah terisi otomatis.
// Tidak ada cara resmi untuk melampirkan file (PDF) secara otomatis lewat link semacam ini -
// itu baru bisa lewat WhatsApp Business API (berbayar & butuh backend), di luar cakupan aplikasi ini.
// Jadi alurnya: PDF didownload dulu (tersimpan di folder Downloads), lalu tombol ini membuka WhatsApp
// dengan pesan siap kirim, dan teknisi tinggal melampirkan PDF tadi secara manual di chat tersebut.
const WA_SYSTEM_LABELS = {
  ongrid: 'Sistem On-Grid',
  offgrid: 'Sistem Off-Grid',
  hybrid: 'Sistem Off-Grid Hybrid',
  tagihan: 'berdasarkan Pembayaran Bulanan (tagihan PLN)'
};

function sendToWhatsApp(system) {
  const namaKlien = ($('survei-nama-klien').value || '').trim() || '-';
  const teleponKlien = ($('survei-telepon').value || '').trim() || '-';
  const linkMaps = ($('survei-maps').value || '').trim() || '-';
  const alamatSurvei = ($('survei-alamat').value || '').trim() || '-';
  const sysLabel = WA_SYSTEM_LABELS[system] || WA_SYSTEM_LABELS.hybrid;

  const pesan =
    `Halo Admin Sumber Rejeki Energy,\n\n` +
    `Saya ingin mengirimkan hasil perhitungan PLTS ${sysLabel} untuk pelanggan berikut, mohon dianalisa untuk pembuatan surat penawaran:\n\n` +
    `Nama Pelanggan: ${namaKlien}\n` +
    `Nomor WhatsApp: ${teleponKlien}\n` +
    `Kode Referral: ${$('survei-referral').value.trim() || '-'}\n` +
    `Alamat: ${alamatSurvei}\n` +
    `Google Maps: ${linkMaps}\n\n` +
    `*File PDF hasil perhitungan akan saya lampirkan menyusul di chat ini.*`;

  const waUrl = `https://wa.me/${COMPANY_WA_NUMBER}?text=${encodeURIComponent(pesan)}`;
  alert('PDF perlu didownload dan dilampirkan manual di chat WhatsApp yang akan terbuka (WhatsApp belum mendukung lampiran otomatis lewat link). Pastikan PDF sudah kamu download sebelum melanjutkan.');
  window.open(waUrl, '_blank');
}
