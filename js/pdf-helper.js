/* ============ DOWNLOAD PDF PER SISTEM ============ */

// Font standar jsPDF (helvetica) tidak mendukung semua karakter Unicode.
// Ganti karakter yang sering muncul (en/em dash, subskrip ₂) dengan padanan ASCII.
function pdfSafe(text) {
  return String(text).replace(/[–—]/g, '-').replace(/₂/g, '2');
}

// Warna PDF mengikuti tema website (css/tema-website.css)
const PDF_HIJAU_TUA = [47, 125, 37];
const PDF_HIJAU_MUDA = [228, 242, 226];
const PDF_TINTA = [40, 40, 40];
const PDF_TEKS = [97, 97, 97];
const PDF_GARIS = [226, 226, 226];

// Helper: cetak judul seksi, otomatis pindah halaman jika ruang tersisa terlalu sempit.
// `baris` = jumlah baris tabel di bawah judul, supaya judul dan tabelnya tidak terpisah halaman
function pdfSectionTitle(doc, title, marginX, y, baris = 0) {
  if (y > 255 || y + 3 + (baris + 1) * 8.2 > 282) { doc.addPage(); y = KOP_TINGGI + 4; }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...PDF_TINTA);
  doc.text(title, marginX, y);
  return y;
}
