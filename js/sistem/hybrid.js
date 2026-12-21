/* ============ PERHITUNGAN SISTEM OFF-GRID HYBRID ============ */
// Parameter teknis (PSH, performa, efisiensi inverter, DoD, tegangan, panel) diambil dari config.js.

let hybridMode = 'standard';
let hybridRequestedHours = 4;

function setHybridMode(mode) {
  hybridMode = mode;
  $('hy-mode-standard').className = mode === 'standard' ? ACTIVE_HYBRID_CLASS : INACTIVE_CLASS;
  $('hy-mode-extra').className = mode === 'extra' ? ACTIVE_HYBRID_CLASS : INACTIVE_CLASS;
  $('hy-backup-hours-wrap').classList.toggle('hidden', mode !== 'extra');
  recomputeHybrid();
}

function calcHybrid(totalWattSimultan, totalWhSiang, totalWhMalam) {
  // PROTOTIPE SRE: rasio 1:1 berarti target kWp DC panel setara rating kW inverter.
  // Baterai backup dihitung untuk daya inverter penuh, bukan otomatis konsumsi malam.
  const sysVoltage = TEGANGAN_SISTEM;
  const hours = hybridMode === 'extra' ? hybridRequestedHours : 2;

  const invMinimal = totalWattSimultan * 1.5;
  const invRec = Math.max(500, Math.ceil(invMinimal / 500) * 500);
  const kebutuhanHarianKWp = invRec / 1000;

  const panelOptions = PANEL_SPECS.map((p) => {
    const unit = Math.ceil(invRec / p.wp);
    return { ...p, unit, area: unit * p.areaPerUnit };
  });

  // Baterai LiFePO4: energi backup pada beban inverter penuh selama `hours` jam.
  const energiBaterai = invRec * hours; // Wh di sisi beban (AC)
  const ahMurni = energiBaterai / (sysVoltage * ETA_INVERTER);
  const ahRealLithium = ahMurni / DOD_LIFEPO4;
  const nominalBatteryKWh = ahRealLithium * sysVoltage / 1000;

  const sccAmpereMPPT = invRec / sysVoltage * 1.25;
  const sccRoundedAmp = Math.ceil(sccAmpereMPPT / 5) * 5;

  const produksiHarianKWh = kebutuhanHarianKWp * PSH_JAM * PERFORMA_SISTEM;
  const produksiTahunan = produksiHarianKWh * 365;

  // Penghematan hanya dari energi PV yang benar-benar terpakai pelanggan:
  // kebutuhan siang + kebutuhan malam yang bisa dipasok baterai, maksimal sebesar produksi PV.
  // Surplus PV tidak dihitung karena sistem off-grid hybrid tidak mengekspor energi ke PLN.
  const siangKWh = totalWhSiang / 1000;
  const malamDariBateraiKWh = Math.min(totalWhMalam, energiBaterai) / 1000;
  const energiTerpakaiHarianKWh = Math.min(produksiHarianKWh, siangKWh + malamDariBateraiKWh);

  const golonganVA = findVAGolongan(totalWattSimultan);
  const tarif = tariffForVA(golonganVA);
  const penghematanTahun = tarif * energiTerpakaiHarianKWh * 365;

  const co2Avoided = produksiTahunan * 0.85;   // kg CO2 / kWh
  const savingCoal = produksiTahunan * 0.325;  // kg batu bara / kWh
  const pohon = co2Avoided / 22;               // kg CO2 diserap / pohon / tahun

  // Nilai investasi tidak dihitung: biaya baterai bergantung jam backup dan perlu daftar harga SRE.
  return {
    dayaSimultan: totalWattSimultan,
    sysVoltage, mode: hybridMode, hours, invMinimal, invRec, kebutuhanHarianKWp, panelOptions,
    energiBaterai, ahMurni, ahRealLithium, nominalBatteryKWh, sccAmpereMPPT, sccRoundedAmp,
    siangKWh, produksiHarianKWh, energiTerpakaiHarianKWh, produksiTahunan,
    golonganVA, tarif, penghematanTahun, co2Avoided, savingCoal, pohon
  };
}

function recomputeHybrid() {
  if (!lastTotals) return;
  lastHybridResult = calcHybrid(lastTotals.totalWattSimultan, lastTotals.totalWhSiang, lastTotals.totalWhMalam);
  renderHybrid(lastHybridResult);
}

function renderHybrid(r) {
  // Satuan (Watt, kWp, kWh, A) sudah ada di markup; di sini hanya angkanya.
  $('hy-inv-rec').textContent = fmt(r.invRec);
  $('hy-inv-watt').textContent = `${fmt(r.dayaSimultan)} W`;
  $('hy-inv-min').textContent = `${fmt(r.invMinimal)} W`;
  $('hy-kebutuhan-kwp').textContent = fmt(r.kebutuhanHarianKWp, 2);
  $('hy-inv-kw').textContent = `${fmt(r.invRec / 1000, 1)} kW`;
  $('hy-prod-rumus').textContent = `${fmt(r.kebutuhanHarianKWp, 2)} kWp × ${fmt(PSH_JAM)} jam × ${pct(PERFORMA_SISTEM)}`;

  $('hy-daily-production').textContent = fmt(r.produksiHarianKWh, 2);
  $('hy-day-need').textContent = fmt(r.siangKWh, 2);
  const gapKWh = r.siangKWh - r.produksiHarianKWh;
  $('hy-day-gap').textContent = gapKWh > 0 ? `Kurang ${fmt(gapKWh, 2)}` : `Surplus ${fmt(-gapKWh, 2)}`;
  $('hy-gap-fact').classList.toggle('is-warn', gapKWh > 0);
  $('hy-gap-fact').classList.toggle('is-saving', gapKWh <= 0);

  $('hy-battery-nominal').textContent = fmt(r.nominalBatteryKWh, 2);
  $('hy-backup-visible-hours').textContent = `${r.hours} jam`;
  $('hy-energi-backup').textContent = `${fmt(r.energiBaterai)} Wh`;
  $('hy-bat-ah').textContent = `${fmt(r.ahRealLithium, 1)} Ah @ ${r.sysVoltage} V`;
  $('hy-scc-val').textContent = fmt(r.sccAmpereMPPT, 1);
  $('hy-scc-kw').textContent = `${fmt(r.invRec / 1000, 1)} kW`;
  $('hy-scc-rec').textContent = `MPPT ${r.sccRoundedAmp} A / ${r.sysVoltage} V`;

  $('hy-panel-cards').innerHTML = panelCardsHtml(r.panelOptions);

  $('hy-produksi').textContent = fmt(r.produksiTahunan);
  $('hy-golongan').textContent = fmt(r.golonganVA);
  $('hy-tarif').textContent = fmt(r.tarif, 2);
  $('hy-penghematan').textContent = fmt(r.penghematanTahun);
  $('hy-energi-terpakai').textContent = `${fmt(r.energiTerpakaiHarianKWh, 2)} kWh`;
  $('hy-investasi').textContent = 'Perlu penawaran';
  $('hy-co2').textContent = fmt(r.co2Avoided);
  $('hy-coal').textContent = fmt(r.savingCoal);
  $('hy-pohon').textContent = fmt(r.pohon);

  kunciHasil($('panel-hybrid'));
}
