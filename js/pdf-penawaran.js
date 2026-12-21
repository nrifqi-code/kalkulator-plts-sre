/* ============ HALAMAN PENAWARAN AWAL DI PDF ============ */
// Halaman pembuka untuk pelanggan: sistem yang disarankan, paket yang tersedia, dan langkah berikutnya.
// Rincian perhitungan teknis dicetak di halaman sesudahnya (pdf.js & billPdf di tagihan.js).

// Isi penawaran per sistem, seluruhnya dari hasil hitung yang sudah ada (tidak ada rumus baru).
function isiPenawaran(system) {
  const panel = (opsi) => {
    const p = opsi.reduce((a, b) => (b.area < a.area ? b : a)); // pilihan dengan luas terkecil
    return `${fmt(p.unit)} unit x ${p.wp} Wp (luas sekitar ${fmt(p.area, 1)} m2)`;
  };
  const hemat = (r) => ['Perkiraan penghematan', `Rp ${fmt(r.penghematanTahun)} per tahun`];

  if (system === 'ongrid') {
    const r = lastOngridResult;
    return {
      nama: 'On-Grid', pemakaian: `${fmt(r.kWhSiang, 2)} kWh di siang hari`, inverter: r.invRec,
      baris: [
        ['Kapasitas PLTS', `${fmt(r.kebutuhanHarianKWp, 2)} kWp`],
        ['Panel surya', panel(r.panelOptions)],
        ['Inverter', `Grid-tied ${fmt(r.invRec)} W`],
        hemat(r),
        ['Perkiraan investasi', `Rp ${fmt(r.estimasiNilaiInvestasi)}`]
      ]
    };
  }
  if (system === 'offgrid') {
    const r = lastOffgridResult;
    return {
      nama: 'Off-Grid', pemakaian: `${fmt(r.kWhHarian, 2)} kWh per hari`, inverter: r.invRec,
      baris: [
        ['Kapasitas PLTS', `${fmt(r.kebutuhanHarianKWp, 2)} kWp`],
        ['Panel surya', panel(r.panelOptions)],
        ['Inverter', `Off-grid ${fmt(r.invRec)} W`],
        ['Baterai', `LiFePO4 ${fmt(r.ahRealLithium * r.sysVoltage / 1000, 2)} kWh (${r.sysVoltage} V)`],
        ['Solar charge controller', `MPPT ${fmt(r.sccRoundedAmp)} A / ${r.sysVoltage} V`],
        hemat(r),
        ['Perkiraan investasi', `Rp ${fmt(r.estimasiNilaiInvestasi)}`]
      ]
    };
  }
  if (system === 'hybrid') {
    const r = lastHybridResult;
    return {
      nama: 'Off-Grid Hybrid', pemakaian: `${fmt(lastTotals.totalWhHarian / 1000, 2)} kWh per hari`, inverter: r.invRec,
      baris: [
        ['Kapasitas PLTS', `${fmt(r.kebutuhanHarianKWp, 2)} kWp`],
        ['Panel surya', panel(r.panelOptions)],
        ['Inverter', `Hybrid ${fmt(r.invRec)} W`],
        ['Baterai', `LiFePO4 ${fmt(r.nominalBatteryKWh, 2)} kWh, cadangan ${r.hours} jam`],
        ['Solar charge controller', `MPPT ${fmt(r.sccRoundedAmp)} A / ${r.sysVoltage} V`],
        hemat(r),
        ['Perkiraan investasi', 'Disampaikan tim SRE sesuai kapasitas baterai']
      ]
    };
  }
  const r = lastBill;
  return {
    nama: 'dengan Baterai', pemakaian: `${fmt(r.harian, 2)} kWh per hari`, inverter: r.inverter,
    baris: [
      ['Kapasitas PLTS', `${fmt(r.kwp, 2)} kWp`],
      ['Panel surya', panel(r.panels)],
      ['Inverter', `${fmt(r.inverter)} W`],
      ['Baterai', `${fmt(r.batUnit)} unit LiFePO4 51,2 V 100 Ah (${fmt(r.batUnit * BATERAI_WH / 1000, 2)} kWh)`],
      ['Perkiraan investasi', 'Disampaikan tim SRE setelah survei lokasi']
    ]
  };
}

function pdfPenawaran(doc, system, namaKlien, marginX, y) {
  const lebar = 210 - marginX * 2;
  const isi = isiPenawaran(system);
  const margin = { left: marginX, right: marginX, top: KOP_TINGGI + 4 };
  const paragraf = (teks, ukuran = 9.2) => {
    doc.setFont('helvetica', 'normal'); doc.setFontSize(ukuran); doc.setTextColor(...PDF_TEKS);
    const baris = doc.splitTextToSize(teks, lebar);
    doc.text(baris, marginX, y);
    y += baris.length * ukuran * 0.45;
  };

  // ----- Sistem yang disarankan -----
  y = pdfSectionTitle(doc, `Sistem PLTS ${isi.nama} yang Disarankan`, marginX, y) + 5;
  paragraf(`Perhitungan ini berdasarkan pemakaian listrik ${isi.pemakaian}.`);
  doc.autoTable({
    startY: y, margin, theme: 'grid',
    styles: { font: 'helvetica', fontSize: 9.2, cellPadding: 2, textColor: PDF_TINTA, lineColor: PDF_GARIS, lineWidth: 0.2 },
    columnStyles: { 0: { cellWidth: 56, textColor: PDF_TEKS } },
    body: isi.baris,
    didParseCell: (d) => {
      if (d.row.raw[0] !== 'Perkiraan investasi') return;
      d.cell.styles.fillColor = PDF_HIJAU_MUDA; d.cell.styles.fontStyle = 'bold'; d.cell.styles.textColor = PDF_TINTA;
    }
  });
  y = doc.lastAutoTable.finalY + 9;

  // ----- Paket yang tersedia -----
  const { daftar, sesuai } = paketUntuk(system, isi.inverter);
  y = pdfSectionTitle(doc, 'Paket Panel Surya SRE', marginX, y) + 5;
  if (!daftar.length) {
    paragraf('Sistem On-Grid disusun sesuai hasil perhitungan di atas. Tim SRE akan menyampaikan pilihan dan harganya kepada Anda.');
    y += 5;
  } else {
    const terbesar = daftar[daftar.length - 1].dayaWatt;
    paragraf(sesuai.length
      ? `Kebutuhan inverter Anda ${fmt(isi.inverter)} W. Paket dengan daya paling sesuai ditandai hijau. Kecocokan ini dilihat dari daya inverter; kapasitas panel dan baterai paket dipastikan bersama tim SRE.`
      : `Kebutuhan inverter Anda ${fmt(isi.inverter)} W, lebih besar dari paket siap pakai kami (maksimal ${fmt(terbesar)} W). Tim SRE akan merancang sistem khusus sesuai perhitungan di atas. Paket berikut bisa dipakai untuk sebagian beban.`);
    doc.autoTable({
      startY: y, margin, theme: 'grid',
      styles: { font: 'helvetica', fontSize: 8.8, cellPadding: 1.9, textColor: PDF_TINTA, lineColor: PDF_GARIS, lineWidth: 0.2 },
      headStyles: { fillColor: PDF_HIJAU_TUA, textColor: 255, fontStyle: 'bold' },
      columnStyles: { 1: { halign: 'right', cellWidth: 24 }, 2: { halign: 'right', cellWidth: 36 }, 3: { cellWidth: 44 } },
      head: [['Paket', { content: 'Daya', styles: { halign: 'right' } }, { content: 'Harga', styles: { halign: 'right' } }, 'Kecocokan']],
      body: daftar.map((p) => [
        p.nama, `${fmt(p.dayaWatt)} W`, hargaPaket(p),
        sesuai.includes(p) ? 'Daya paling sesuai' : p.dayaWatt < isi.inverter ? 'Untuk sebagian beban' : 'Daya lebih besar'
      ]),
      didParseCell: (d) => {
        if (d.section === 'body' && sesuai.includes(daftar[d.row.index])) { d.cell.styles.fillColor = PDF_HIJAU_MUDA; d.cell.styles.fontStyle = 'bold'; }
      }
    });
    y = doc.lastAutoTable.finalY + 9;
  }

  // ----- Langkah berikutnya -----
  if (y > 240) { doc.addPage(); y = KOP_TINGGI + 6; }
  y = pdfSectionTitle(doc, 'Langkah Berikutnya', marginX, y) + 5;
  ['1. Hubungi tim SRE lewat WhatsApp untuk membahas hasil ini.',
    '2. Tim SRE memeriksa lokasi dan memastikan kebutuhan Anda.',
    '3. SRE mengirim surat penawaran resmi dengan harga akhir.'].forEach((t) => { paragraf(t); y += 0.8; });

  const nomor = `0${COMPANY_WA_NUMBER.slice(2)}`.replace(/(\d{4})(?=\d)/g, '$1-');
  const pesan = `Halo Sumber Rejeki Energy, saya ${namaKlien || 'calon pelanggan'} ingin membahas hasil kalkulator PLTS (sistem ${isi.nama}).`;
  y += 1;
  doc.setFillColor(...PDF_HIJAU_TUA);
  doc.roundedRect(marginX, y, 78, 9, 1.5, 1.5, 'F');
  doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setTextColor(255, 255, 255);
  doc.text(`Chat WhatsApp SRE: ${nomor}`, marginX + 39, y + 5.8, { align: 'center' });
  doc.link(marginX, y, 78, 9, { url: `https://wa.me/${COMPANY_WA_NUMBER}?text=${encodeURIComponent(pesan)}` });
  y += 14;
  paragraf(`Dokumen ini perkiraan awal, bukan surat penawaran resmi. ${daftar.length ? `Harga paket per ${paketData.diperbarui} dan dapat berubah. ` : ''}Kebutuhan dan harga akhir dipastikan setelah survei lokasi.`, 7.8);
}
