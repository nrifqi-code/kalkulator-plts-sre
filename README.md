# Kalkulator Perencanaan PLTS – Sumber Rejeki Energy

Kalkulator web untuk memperkirakan kebutuhan Pembangkit Listrik Tenaga Surya (PLTS) pelanggan. Hasil lengkap beserta penawaran awal dan daftar paket diberikan dalam bentuk PDF.

Versi aplikasi: **1.2**

## Fitur

- **Dua cara menghitung**
  - Berdasarkan daftar perangkat elektronik (daya, jumlah, jam pemakaian siang dan malam).
  - Berdasarkan pembayaran listrik bulanan dan golongan tarif PLN.
- **Tiga pilihan sistem:** On-Grid (minimal golongan 5.500 VA), Off-Grid, dan Off-Grid Hybrid.
- **Hasil di halaman sengaja tidak lengkap.** Inverter, baterai, pilihan panel, dan nilai investasi hanya ada di PDF.
- **PDF "Minta Versi Lengkapnya"** berisi penawaran awal, paket panel surya yang sesuai, langkah berikutnya, dan rincian perhitungan.
- **Data tersimpan otomatis** di browser pengguna, sehingga tidak hilang saat halaman dimuat ulang.

## Menjalankan

Aplikasi ini berupa HTML, CSS, dan JavaScript biasa. Tidak perlu `npm install` atau proses build, dan semua library sudah ada di folder `js/vendor`.

- **Cara cepat:** buka `index.html` di browser. Data tarif dan paket akan diambil dari salinan cadangan di `js/data`.
- **Lewat server lokal** (membaca `data/*.json` seperti saat online):

  ```bash
  python -m http.server 8000
  ```

  Lalu buka `http://localhost:8000`.

## Mengonlinekan

Unggah file dan folder berikut ke hosting web statis apa pun, dan pastikan memakai HTTPS:

```
index.html
assets/
css/
data/
js/
```

Folder `.github/`, `README.md`, dan `.gitignore` tidak perlu diunggah.

## Data dan pengaturan yang biasa diubah

| Yang diubah | Lokasi |
|---|---|
| Tarif listrik PLN dan periodenya | `data/tarif-pln.json` (cadangan: `js/data/tarif-cadangan.js`) |
| Paket panel surya dan harganya | `data/paket-plts.json` (cadangan: `js/data/paket-cadangan.js`, isinya harus sama) |
| Parameter teknis (PSH, performa, efisiensi, tegangan sistem), daftar perangkat siap pilih, spesifikasi panel | `js/config.js` |
| Nomor WhatsApp kantor | `COMPANY_WA_NUMBER` di `js/config.js` |
| Menampilkan semua hasil di halaman (misalnya untuk memeriksa rumus) | Ubah `SENSOR_HASIL` menjadi `false` di `js/config.js` |
| Harga per kWp untuk estimasi investasi | `js/sistem/ongrid.js` dan `js/sistem/offgrid.js` |
| Kop surat dan logo di PDF | `js/data/kop.js` dan `js/data/logo.js` |

## Struktur folder

```
index.html          Halaman utama
assets/             Logo dan font (disimpan lokal)
css/                Tampilan; tema-website.css menyesuaikan dengan sumberrejekienergy.com
data/               Tarif PLN dan daftar paket (JSON)
js/
  sistem/           Perhitungan On-Grid, Off-Grid, dan Off-Grid Hybrid
  data/             Kop surat, logo, dan salinan cadangan data
  vendor/           Library pihak ketiga
  tagihan.js        Perhitungan berdasarkan pembayaran bulanan
  pdf.js            Isi PDF hasil perhitungan
  pdf-penawaran.js  Halaman penawaran di PDF
  versi-lengkap.js  Penyembunyian hasil dan tombol "Minta Versi Lengkapnya"
```

## Catatan keamanan

- Seluruh perhitungan berjalan di browser. Rumus, parameter, dan harga per kWp dapat dilihat siapa pun yang membuka kode halaman. Penyembunyian hasil hanya mengatur tampilan, bukan pengaman data.
- Aplikasi tidak memiliki server atau database. Data pelanggan hanya tersimpan di browser pengguna dan tidak dikirim ke mana pun.

## Library pihak ketiga

| Library | Versi | Lisensi |
|---|---|---|
| [jsPDF](https://github.com/parallax/jsPDF) | 4.2.1 | MIT |
| [jsPDF-AutoTable](https://github.com/simonbengtsson/jsPDF-AutoTable) | 5.0.9 | MIT |
| [Tailwind CSS](https://tailwindcss.com) (sudah dikompilasi di `css/vendor.css`) | – | MIT |
| Font Rubik dan Roboto (Google Fonts) | – | Open source |
