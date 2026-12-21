function downloadPdf(system) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const marginX = 15;
  const pageRight = 195;
  const sysLabel = system === 'tagihan' ? 'PEMBAYARAN BULANAN' : system === 'ongrid' ? 'SISTEM ON-GRID' : (system === 'offgrid' ? 'SISTEM OFF-GRID' : 'SISTEM OFF-GRID HYBRID');
  const todayStr = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

  // ===== KOP SURAT (dari template perusahaan) =====
  let y = KOP_TINGGI + 4;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...PDF_HIJAU_TUA);
  doc.text(`PENAWARAN AWAL - ${sysLabel}`, marginX, y);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(100, 116, 139);
  doc.text(`Dibuat: ${todayStr}`, pageRight, y, { align: 'right' });
  y += 5;

  // ===== DATA SURVEI KLIEN =====
  const namaKlien = ($('survei-nama-klien').value || '').trim();
  const teleponKlien = ($('survei-telepon').value || '').trim();
  const linkMaps = ($('survei-maps').value || '').trim();
  const alamatSurvei = ($('survei-alamat').value || '').trim();
  const tanggalSurveiRaw = $('survei-tanggal').value;
  const tanggalSurvei = tanggalSurveiRaw
    ? new Date(tanggalSurveiRaw + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
    : '';

  if (namaKlien || teleponKlien || alamatSurvei || tanggalSurvei || linkMaps) {
    const cardX = marginX;
    const cardW = pageRight - marginX;
    const innerPad = 4;
    const leftColX = cardX + innerPad;
    const colWidth = (cardW - innerPad * 2 - 8) / 2;
    const rightColX = leftColX + colWidth + 8;
    const addressLines = doc.splitTextToSize(alamatSurvei || '-', colWidth - 2);
    const boxHeight = linkMaps ? 28 : 24;

    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(cardX, y, cardW, boxHeight, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    doc.setTextColor(71, 85, 105);
    doc.text('DATA PELANGGAN', leftColX, y + 5.3);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.2);
    doc.setTextColor(15, 23, 42);
    doc.text(namaKlien || '-', leftColX, y + 10.8);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(addressLines, leftColX, y + 15.4);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.text(`WhatsApp: ${teleponKlien || '-'}`, rightColX, y + 10.8);
    doc.text(`Tanggal Survei: ${tanggalSurvei || '-'}`, rightColX, y + 16.3);
    doc.text(`Kode Referral: ${$('survei-referral').value.trim() || '-'}`, rightColX, y + 21.8);

    if (linkMaps) {
      doc.setFontSize(7.8);
      doc.setTextColor(40, 64, 158);
      doc.text('Buka titik lokasi Google Maps', leftColX, y + boxHeight - 4.3);
      if (/^https:\/\/(maps\.app\.goo\.gl|www\.google\.com\/maps|google\.com\/maps|maps\.google\.com)\//i.test(linkMaps)) {
        doc.link(leftColX, y + boxHeight - 7.5, 48, 6, { url: linkMaps });
      }
    }
    y += boxHeight + 7;
  }

  // ===== PENAWARAN AWAL (halaman pertama), lalu rincian perhitungan di halaman baru =====
  pdfPenawaran(doc, system, namaKlien, marginX, y);
  doc.addPage();
  y = KOP_TINGGI + 6;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(...PDF_HIJAU_TUA);
  doc.text('Rincian Perhitungan', marginX, y);
  y += 8;

  if (system === 'tagihan') { billPdf(doc, marginX, y); } else {
  const computed = devices.map(computeDevice);
  const totalWatt = computed.reduce((s, d) => s + d.totalWatt, 0);
  const totalSiang = computed.reduce((s, d) => s + d.whSiang, 0);
  const totalMalam = computed.reduce((s, d) => s + d.whMalam, 0);
  const totalHarian = totalSiang + totalMalam;

  // ===== 1. DAFTAR PERANGKAT =====
  y = pdfSectionTitle(doc, 'Daftar Perangkat', marginX, y);
  doc.autoTable({
    startY: y + 3,
    margin: { left: marginX, right: marginX, top: KOP_TINGGI + 4 },
    styles: { font: 'helvetica', fontSize: 8.5, cellPadding: 2 },
    headStyles: { fillColor: PDF_HIJAU_TUA, textColor: 255, fontStyle: 'bold' },
    head: [['Perangkat', 'Daya (W)', 'Unit', 'Siang (Wh)', 'Malam (Wh)', 'Total (Wh)']],
    body: computed.map((d) => [d.name, fmt(d.watt), fmt(d.unit), fmt(d.whSiang), fmt(d.whMalam), fmt(d.whTotal)])
  });
  y = doc.lastAutoTable.finalY + 8;

  // ===== 2. KONSUMSI ENERGI =====
  y = pdfSectionTitle(doc, 'Konsumsi Energi', marginX, y, 4);
  doc.autoTable({
    startY: y + 3,
    margin: { left: marginX, right: marginX, top: KOP_TINGGI + 4 },
    theme: 'grid',
    styles: { font: 'helvetica', fontSize: 9, textColor: [30, 41, 59], cellPadding: 2.2 },
    headStyles: { fillColor: PDF_HIJAU_TUA, textColor: 255, fontStyle: 'bold' },
    head: [['Parameter', 'Nilai']],
    body: [
      ['Daya Simultan', `${fmt(totalWatt)} W`],
      ['Konsumsi Siang', `${fmt(totalSiang)} Wh`],
      ['Konsumsi Malam', `${fmt(totalMalam)} Wh`],
      ['Total Konsumsi Harian', `${fmt(totalHarian)} Wh/hari`]
    ]
  });
  y = doc.lastAutoTable.finalY + 8;

  if (system === 'ongrid' && lastOngridResult) {
    const r = lastOngridResult;

    // ===== 3. SPESIFIKASI SISTEM PLTS =====
    y = pdfSectionTitle(doc, 'Spesifikasi Sistem PLTS', marginX, y, 3);
    doc.autoTable({
      startY: y + 3,
      margin: { left: marginX, right: marginX, top: KOP_TINGGI + 4 },
      styles: { fontSize: 9, cellPadding: 2.2 },
      headStyles: { fillColor: PDF_HIJAU_TUA, textColor: 255, fontStyle: 'bold' },
      head: [['Komponen', 'Nilai']],
      body: [
        ['Kapasitas Inverter Minimal', `${fmt(r.invMinimal)} W`],
        ['Grid-Tied Inverter', `${fmt(r.invRec)} W`],
        ['Kapasitas PLTS yang Dibutuhkan', `${fmt(r.kebutuhanHarianKWp, 2)} kWp`]
      ]
    });
    y = doc.lastAutoTable.finalY + 6;

    doc.autoTable({
      startY: y,
      pageBreak: 'avoid',
      margin: { left: marginX, right: marginX, top: KOP_TINGGI + 4 },
      styles: { fontSize: 9, cellPadding: 2.2 },
      headStyles: { fillColor: PDF_HIJAU_TUA, textColor: 255, fontStyle: 'bold' },
      head: [['Panel Surya', 'Jumlah Unit', 'Terpasang', 'Luas Fisik Panel']],
      body: r.panelOptions.map((p) => [`${p.wp} Wp`, `${p.unit} unit`, `${fmt(p.installedKWp, 2)} kWp`, `${fmt(p.area, 2)} m2`])
    });
    y = doc.lastAutoTable.finalY + 8;

    // ===== 4. ESTIMASI FINANSIAL DAN PRODUKSI ENERGI =====
    y = pdfSectionTitle(doc, 'Estimasi Finansial dan Produksi Energi', marginX, y, 5);
    doc.autoTable({
      startY: y + 3,
      margin: { left: marginX, right: marginX, top: KOP_TINGGI + 4 },
      styles: { fontSize: 9, cellPadding: 2.2 },
      headStyles: { fillColor: PDF_HIJAU_TUA, textColor: 255, fontStyle: 'bold' },
      head: [['Komponen', 'Nilai']],
      body: [
        ['Estimasi Produksi Energi PLTS', `${fmt(r.produksiTahunan)} kWh/tahun`],
        ['Golongan Daya', `${fmt(r.golonganVA)} VA`],
        ['Tarif Listrik', `Rp ${fmt(r.tarif, 2)}/kWh`],
        ['Estimasi Nilai Investasi', `Rp ${fmt(r.estimasiNilaiInvestasi)}`],
        ['Potensi Penghematan Tahunan (asumsi seluruh energi termanfaatkan)', `Rp ${fmt(r.penghematanTahun)}/tahun`]
      ]
    });
    y = doc.lastAutoTable.finalY + 8;

    // ===== 5. DAMPAK LINGKUNGAN =====
    y = pdfSectionTitle(doc, 'Dampak Lingkungan', marginX, y, 3);
    doc.autoTable({
      startY: y + 3,
      margin: { left: marginX, right: marginX, top: KOP_TINGGI + 4 },
      styles: { fontSize: 9, cellPadding: 2.2 },
      headStyles: { fillColor: PDF_HIJAU_TUA, textColor: 255, fontStyle: 'bold' },
      head: [['Dampak Lingkungan', 'Nilai']],
      body: [
        ['CO2 Avoided (estimasi faktor konversi)', `${fmt(r.co2Avoided)} kg/tahun`],
        ['Saving Coal (Batu Bara Tidak Terbakar)', `${fmt(r.savingCoal)} kg/tahun`],
        ['Setara Penanaman Pohon', `${fmt(r.pohon)} pohon`]
      ]
    });
    y = doc.lastAutoTable.finalY;
  } else if (system === 'offgrid' && lastOffgridResult) {
    const r = lastOffgridResult;

    // ===== 3. SPESIFIKASI SISTEM PLTS =====
    y = pdfSectionTitle(doc, 'Spesifikasi Sistem PLTS', marginX, y, 5);
    doc.autoTable({
      startY: y + 3,
      margin: { left: marginX, right: marginX, top: KOP_TINGGI + 4 },
      styles: { fontSize: 9, cellPadding: 2.2 },
      headStyles: { fillColor: PDF_HIJAU_TUA, textColor: 255, fontStyle: 'bold' },
      head: [['Komponen', 'Nilai']],
      body: [
        ['Tegangan Sistem', `${r.sysVoltage} V DC`],
        ['Kapasitas Inverter Minimal', `${fmt(r.invMinimal)} W`],
        ['Off-Grid Inverter', `${fmt(r.invRec)} W`],
        ['Kebutuhan PLTS Harian', `${fmt(r.kebutuhanHarianKWp, 2)} kWp`],
        ['Arus SCC MPPT', `${fmt(r.sccAmpereMPPT, 1)} A (rekomendasi ${r.sccRoundedAmp}A)`]
      ]
    });
    y = doc.lastAutoTable.finalY + 6;

    doc.autoTable({
      startY: y,
      pageBreak: 'avoid',
      margin: { left: marginX, right: marginX, top: KOP_TINGGI + 4 },
      styles: { fontSize: 9, cellPadding: 2.2 },
      headStyles: { fillColor: PDF_HIJAU_TUA, textColor: 255, fontStyle: 'bold' },
      head: [['Pilihan Baterai', 'Kapasitas Real', 'Rekomendasi']],
      body: [
        ['Lithium LiFePO4 (DoD 80%)', `${fmt(r.ahRealLithium, 1)} Ah`, `1x ${r.sysVoltage}V ${Math.ceil(r.ahRealLithium)}Ah`]
      ]
    });
    y = doc.lastAutoTable.finalY + 6;

    doc.autoTable({
      startY: y,
      pageBreak: 'avoid',
      margin: { left: marginX, right: marginX, top: KOP_TINGGI + 4 },
      styles: { fontSize: 9, cellPadding: 2.2 },
      headStyles: { fillColor: PDF_HIJAU_TUA, textColor: 255, fontStyle: 'bold' },
      head: [['Panel Surya', 'Jumlah Unit', 'Luas Area']],
      body: r.panelOptions.map((p) => [`${p.wp} Wp`, `${p.unit} unit`, `${fmt(p.area, 2)} m2`])
    });
    y = doc.lastAutoTable.finalY + 8;

    // ===== 4. ESTIMASI FINANSIAL DAN PRODUKSI ENERGI =====
    y = pdfSectionTitle(doc, 'Estimasi Finansial dan Produksi Energi', marginX, y, 5);
    doc.autoTable({
      startY: y + 3,
      margin: { left: marginX, right: marginX, top: KOP_TINGGI + 4 },
      styles: { fontSize: 9, cellPadding: 2.2 },
      headStyles: { fillColor: PDF_HIJAU_TUA, textColor: 255, fontStyle: 'bold' },
      head: [['Komponen', 'Nilai']],
      body: [
        ['Estimasi Produksi Energi PLTS', `${fmt(r.produksiTahunan)} kWh/tahun`],
        ['Golongan Daya', `${fmt(r.golonganVA)} VA`],
        ['Tarif Listrik', `Rp ${fmt(r.tarif, 2)}/kWh`],
        ['Estimasi Nilai Investasi', `Rp ${fmt(r.estimasiNilaiInvestasi)}`],
        ['Estimasi Penghematan', `Rp ${fmt(r.penghematanTahun)}/tahun`]
      ]
    });
    y = doc.lastAutoTable.finalY + 8;

    // ===== 5. DAMPAK LINGKUNGAN =====
    y = pdfSectionTitle(doc, 'Dampak Lingkungan', marginX, y, 3);
    doc.autoTable({
      startY: y + 3,
      margin: { left: marginX, right: marginX, top: KOP_TINGGI + 4 },
      styles: { fontSize: 9, cellPadding: 2.2 },
      headStyles: { fillColor: PDF_HIJAU_TUA, textColor: 255, fontStyle: 'bold' },
      head: [['Dampak Lingkungan', 'Nilai']],
      body: [
        ['CO2 Avoided (Emisi Carbon Dicegah)', `${fmt(r.co2Avoided)} kg/tahun`],
        ['Saving Coal (Batu Bara Tidak Terbakar)', `${fmt(r.savingCoal)} kg/tahun`],
        ['Setara Penanaman Pohon', `${fmt(r.pohon)} pohon`]
      ]
    });
    y = doc.lastAutoTable.finalY;
  } else if (system === 'hybrid' && lastHybridResult) {
    const r = lastHybridResult;

    // ===== 3. RINGKASAN ENERGI OFF-GRID HYBRID =====
    y = pdfSectionTitle(doc, 'Ringkasan Energi Off-Grid Hybrid', marginX, y, 5);
    doc.autoTable({
      startY: y + 3,
      margin: { left: marginX, right: marginX, top: KOP_TINGGI + 4 },
      styles: { fontSize: 9, cellPadding: 2.2 },
      headStyles: { fillColor: PDF_HIJAU_TUA, textColor: 255, fontStyle: 'bold' },
      head: [['Parameter', 'Nilai']],
      body: [
        ['Mode', r.mode === 'standard' ? '1:1 (Standar)' : 'Tambah Durasi Backup'],
        ['Jam Backup', `${r.hours} jam pada beban inverter`],
        ['Energi Backup', `${fmt(r.energiBaterai)} Wh`],
        ['Kapasitas Nominal Baterai LiFePO4', `${fmt(r.nominalBatteryKWh, 2)} kWh (DoD ${pct(DOD_LIFEPO4)}, inverter ${pct(ETA_INVERTER)})`],
        ['Target Panel Rasio 1:1', `${fmt(r.kebutuhanHarianKWp, 2)} kWp`]
      ]
    });
    y = doc.lastAutoTable.finalY + 8;

    // ===== 4. SPESIFIKASI SISTEM PLTS =====
    y = pdfSectionTitle(doc, 'Spesifikasi Sistem PLTS', marginX, y, 5);
    doc.autoTable({
      startY: y + 3,
      margin: { left: marginX, right: marginX, top: KOP_TINGGI + 4 },
      styles: { fontSize: 9, cellPadding: 2.2 },
      headStyles: { fillColor: PDF_HIJAU_TUA, textColor: 255, fontStyle: 'bold' },
      head: [['Komponen', 'Nilai']],
      body: [
        ['Tegangan Sistem', `${r.sysVoltage} V DC`],
        ['Kapasitas Inverter Minimal', `${fmt(r.invMinimal)} W`],
        ['Hybrid Inverter', `${fmt(r.invRec)} W`],
        ['Kebutuhan PLTS Harian', `${fmt(r.kebutuhanHarianKWp, 2)} kWp`],
        ['Arus SCC MPPT', `${fmt(r.sccAmpereMPPT, 1)} A (rekomendasi ${r.sccRoundedAmp}A)`]
      ]
    });
    y = doc.lastAutoTable.finalY + 6;

    doc.autoTable({
      startY: y,
      pageBreak: 'avoid',
      margin: { left: marginX, right: marginX, top: KOP_TINGGI + 4 },
      styles: { fontSize: 9, cellPadding: 2.2 },
      headStyles: { fillColor: PDF_HIJAU_TUA, textColor: 255, fontStyle: 'bold' },
      head: [['Pilihan Baterai', 'Kapasitas Real', 'Rekomendasi']],
      body: [
        ['Lithium LiFePO4 (DoD 80%)', `${fmt(r.ahRealLithium, 1)} Ah`, `${fmt(r.nominalBatteryKWh, 2)} kWh nominal pada ${r.sysVoltage}V`]
      ]
    });
    y = doc.lastAutoTable.finalY + 6;

    doc.autoTable({
      startY: y,
      pageBreak: 'avoid',
      margin: { left: marginX, right: marginX, top: KOP_TINGGI + 4 },
      styles: { fontSize: 9, cellPadding: 2.2 },
      headStyles: { fillColor: PDF_HIJAU_TUA, textColor: 255, fontStyle: 'bold' },
      head: [['Panel Surya', 'Jumlah Unit', 'Luas Area']],
      body: r.panelOptions.map((p) => [`${p.wp} Wp`, `${p.unit} unit`, `${fmt(p.area, 2)} m2`])
    });
    y = doc.lastAutoTable.finalY + 8;

    // ===== 5. ESTIMASI FINANSIAL DAN PRODUKSI ENERGI =====
    y = pdfSectionTitle(doc, 'Estimasi Finansial dan Produksi Energi', marginX, y, 6);
    doc.autoTable({
      startY: y + 3,
      margin: { left: marginX, right: marginX, top: KOP_TINGGI + 4 },
      styles: { fontSize: 9, cellPadding: 2.2 },
      headStyles: { fillColor: PDF_HIJAU_TUA, textColor: 255, fontStyle: 'bold' },
      head: [['Komponen', 'Nilai']],
      body: [
        ['Estimasi Produksi Energi PLTS', `${fmt(r.produksiTahunan)} kWh/tahun`],
        ['Golongan Daya', `${fmt(r.golonganVA)} VA`],
        ['Tarif Listrik', `Rp ${fmt(r.tarif, 2)}/kWh`],
        ['Estimasi Nilai Investasi', 'Perlu penawaran SRE sesuai kapasitas baterai'],
        ['Energi PV Terpakai (siang + malam dari baterai, maks. produksi PV)', `${fmt(r.energiTerpakaiHarianKWh, 2)} kWh/hari`],
        ['Estimasi Penghematan (dari energi PV terpakai)', `Rp ${fmt(r.penghematanTahun)}/tahun`]
      ]
    });
    y = doc.lastAutoTable.finalY + 8;

    // ===== 6. DAMPAK LINGKUNGAN =====
    y = pdfSectionTitle(doc, 'Dampak Lingkungan', marginX, y, 3);
    doc.autoTable({
      startY: y + 3,
      margin: { left: marginX, right: marginX, top: KOP_TINGGI + 4 },
      styles: { fontSize: 9, cellPadding: 2.2 },
      headStyles: { fillColor: PDF_HIJAU_TUA, textColor: 255, fontStyle: 'bold' },
      head: [['Dampak Lingkungan', 'Nilai']],
      body: [
        ['CO2 Avoided (Emisi Carbon Dicegah)', `${fmt(r.co2Avoided)} kg/tahun`],
        ['Saving Coal (Batu Bara Tidak Terbakar)', `${fmt(r.savingCoal)} kg/tahun`],
        ['Setara Penanaman Pohon', `${fmt(r.pohon)} pohon`]
      ]
    });
    y = doc.lastAutoTable.finalY;
  }

  }

  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.addImage(KOP_DATA_URI, 'JPEG', 0, 0, 210, KOP_TINGGI, 'kop');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text(pdfSafe(`Kalkulator v${CALCULATOR_VERSION} - Tarif PLN periode ${tarifPeriodeLabel()} - Hal. ${i}/${pageCount}`), pageRight, 290, { align: 'right' });
  }

  const fileSuffix = system === 'tagihan' ? 'Tagihan' : system === 'ongrid' ? 'OnGrid' : (system === 'offgrid' ? 'OffGrid' : 'OffGridHybrid');
  const clientSlug = namaKlien ? '_' + namaKlien.replace(/[^a-zA-Z0-9]+/g, '-').replace(/(^-|-$)/g, '') : '';
  doc.save(`Sumber-Rejeki-Energy_Kalkulasi-PLTS_${fileSuffix}${clientSlug}.pdf`);
}
