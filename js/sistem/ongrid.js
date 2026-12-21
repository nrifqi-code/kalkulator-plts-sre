/* ============ PERHITUNGAN SISTEM ON-GRID (acuan: Dasar_Kebutuhan_PLTS.docx) ============ */
// Parameter PSH_JAM, PERFORMA_SISTEM & PANEL_SPECS diambil dari config.js (sama untuk semua mode).

function calcOngrid(totalWattSimultan, totalWhSiang, totalWhMalam) {
  const invMinimal = totalWattSimultan * 1.5;
  const invRec = Math.max(500, Math.ceil(invMinimal / 100) * 100);

  const kWhSiang = totalWhSiang / 1000;
  const kebutuhanHarianKWp = kWhSiang / (PSH_JAM * PERFORMA_SISTEM);

  const panelOptions = PANEL_SPECS.map((p) => {
    const unit = Math.max(1, Math.ceil((kebutuhanHarianKWp * 1000) / p.wp));
    const area = unit * p.areaPerUnit;
    return { ...p, unit, area, installedKWp: unit * p.wp / 1000 };
  });

  const produksiTahunan = kebutuhanHarianKWp * PSH_JAM * PERFORMA_SISTEM * 365;

  const golonganVA = findVAGolongan(totalWattSimultan);
  const tarif = tariffForVA(golonganVA);
  const penghematanTahun = tarif * kWhSiang * 365;

  const co2Avoided = produksiTahunan * 0.85;   // kg CO2 / kWh
  const savingCoal = produksiTahunan * 0.325;  // kg batu bara / kWh
  const pohon = co2Avoided / 22;               // kg CO2 diserap / pohon / tahun

  // Estimasi Nilai Investasi (Rp): Kebutuhan PLTS Harian (kWp) x Rp16.200.000 per kWp
  const estimasiNilaiInvestasi = kebutuhanHarianKWp * 16200000;

  return {
    dayaSimultan: totalWattSimultan, kWhSiang,
    invMinimal, invRec, kebutuhanHarianKWp, panelOptions, produksiTahunan,
    golonganVA, tarif, penghematanTahun, co2Avoided, savingCoal, pohon, estimasiNilaiInvestasi
  };
}

function renderOngrid(r) {
  // Satuan (Watt, kWp, dst.) sudah ada di markup; di sini hanya angkanya.
  $('og-inv-rec').textContent = fmt(r.invRec);
  $('og-inv-watt').textContent = `${fmt(r.dayaSimultan)} W`;
  $('og-inv-min').textContent = `${fmt(r.invMinimal)} W`;
  $('og-kebutuhan-kwp').textContent = fmt(r.kebutuhanHarianKWp, 2);
  $('og-siang-kwh').textContent = `${fmt(r.kWhSiang, 2)} kWh/hari`;
  $('og-kwp-rumus').textContent = `${fmt(r.kWhSiang, 2)} kWh ÷ (${fmt(PSH_JAM)} jam × ${pct(PERFORMA_SISTEM)})`;

  // Semua alternatif panel ditampilkan sebagai informasi, tanpa pilihan aktif.
  $('og-panel-cards').innerHTML = panelCardsHtml(r.panelOptions);

  $('og-produksi').textContent = fmt(r.produksiTahunan);
  $('og-golongan').textContent = fmt(r.golonganVA);
  $('og-tarif').textContent = fmt(r.tarif, 2);
  $('og-penghematan').textContent = fmt(r.penghematanTahun);
  $('og-investasi').textContent = fmt(r.estimasiNilaiInvestasi);
  $('og-co2').textContent = fmt(r.co2Avoided);
  $('og-coal').textContent = fmt(r.savingCoal);
  $('og-pohon').textContent = fmt(r.pohon);

  kunciHasil($('panel-ongrid'));
}
