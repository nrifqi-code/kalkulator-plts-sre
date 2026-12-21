/* ============ PERHITUNGAN SISTEM OFF-GRID (acuan: Perhitungan_Off-grid.docx) ============ */
// Parameter teknis (PSH, performa, efisiensi, DoD, tegangan) diambil dari config.js.

function calcOffgrid(totalWattSimultan, totalWhHarian) {
  // Ketentuan pembimbing: seluruh sistem off-grid memakai satu standar tegangan baterai 48V,
  // tidak lagi dinamis 12V/24V/48V berdasarkan beban.
  const sysVoltage = TEGANGAN_SISTEM;

  const invMinimal = totalWattSimultan * 1.5;
  let invRec = Math.ceil(invMinimal / 500) * 500;
  if (invRec < 500) invRec = 500;

  // Baterai LiFePO4 untuk konsumsi 24 jam (siang + malam)
  const totalWhBaterai = totalWhHarian / ETA_INVERTER;
  const ahMurni = totalWhBaterai / sysVoltage;
  const ahRealLithium = ahMurni / DOD_LIFEPO4;

  const kWhHarian = totalWhHarian / 1000;
  const kebutuhanHarianKWp = kWhHarian / (PSH_JAM * PERFORMA_SISTEM * ETA_BATERAI);

  const panelOptions = PANEL_SPECS.map((p) => {
    const unit = Math.max(1, Math.ceil((kebutuhanHarianKWp * 1000) / p.wp));
    const area = unit * p.areaPerUnit;
    return { ...p, unit, area };
  });

  const sccAmpereMPPT = (kebutuhanHarianKWp * 1000 / sysVoltage) * 1.25;
  const sccRoundedAmp = Math.ceil(sccAmpereMPPT / 5) * 5;

  const produksiTahunan = kebutuhanHarianKWp * PSH_JAM * PERFORMA_SISTEM * 365;

  const golonganVA = findVAGolongan(totalWattSimultan);
  const tarif = tariffForVA(golonganVA);
  // Off-grid menggantikan seluruh konsumsi PLN (siang & malam), karena didukung baterai
  const penghematanTahun = tarif * kWhHarian * 365;

  const co2Avoided = produksiTahunan * 0.85;   // kg CO2 / kWh
  const savingCoal = produksiTahunan * 0.325;  // kg batu bara / kWh
  const pohon = co2Avoided / 22;               // kg CO2 diserap / pohon / tahun

  // Estimasi Nilai Investasi (Rp): Kebutuhan PLTS Harian (kWp) x (Rp16.200.000 + Rp2.500.000) per kWp
  // Komponen tambahan Rp2.500.000/kWp mencakup baterai & SCC yang tidak ada di sistem On-Grid.
  const estimasiNilaiInvestasi = kebutuhanHarianKWp * 16200000 + kebutuhanHarianKWp * 2500000;

  return {
    dayaSimultan: totalWattSimultan, kWhHarian,
    sysVoltage, invMinimal, invRec, totalWhBaterai, ahMurni, ahRealLithium,
    kebutuhanHarianKWp, panelOptions, sccAmpereMPPT, sccRoundedAmp,
    produksiTahunan, golonganVA, tarif, penghematanTahun,
    co2Avoided, savingCoal, pohon, estimasiNilaiInvestasi
  };
}

function renderOffgrid(r) {
  // Satuan (Watt, kWp, kWh, A) sudah ada di markup; di sini hanya angkanya.
  $('of-inv-rec').textContent = fmt(r.invRec);
  $('of-inv-watt').textContent = `${fmt(r.dayaSimultan)} W`;
  $('of-inv-min').textContent = `${fmt(r.invMinimal)} W`;

  $('of-kebutuhan-kwp').textContent = fmt(r.kebutuhanHarianKWp, 2);
  $('of-harian-kwh').textContent = `${fmt(r.kWhHarian, 2)} kWh/hari`;
  $('of-kwp-rumus').textContent = `${fmt(r.kWhHarian, 2)} kWh ÷ (${fmt(PSH_JAM)} jam × ${pct(PERFORMA_SISTEM)} × ${pct(ETA_BATERAI)})`;

  // Nominal kWh = nominal Ah × tegangan sistem ÷ 1.000.
  $('of-bat-nominal-kwh').textContent = fmt(r.ahRealLithium * r.sysVoltage / 1000, 2);
  $('of-bat-wh').textContent = `${fmt(r.totalWhBaterai)} Wh`;
  $('of-bat-ah').textContent = `${fmt(r.ahRealLithium, 1)} Ah @ ${r.sysVoltage} V`;
  $('of-scc-val').textContent = fmt(r.sccAmpereMPPT, 1);
  $('of-scc-kwp').textContent = `${fmt(r.kebutuhanHarianKWp, 2)} kWp`;
  $('of-scc-rec').textContent = `MPPT ${r.sccRoundedAmp} A / ${r.sysVoltage} V`;

  $('of-panel-cards').innerHTML = panelCardsHtml(r.panelOptions);

  $('of-produksi').textContent = fmt(r.produksiTahunan);
  $('of-golongan').textContent = fmt(r.golonganVA);
  $('of-tarif').textContent = fmt(r.tarif, 2);
  $('of-penghematan').textContent = fmt(r.penghematanTahun);
  $('of-investasi').textContent = fmt(r.estimasiNilaiInvestasi);
  $('of-co2').textContent = fmt(r.co2Avoided);
  $('of-coal').textContent = fmt(r.savingCoal);
  $('of-pohon').textContent = fmt(r.pohon);

  kunciHasil($('panel-offgrid'));
}
