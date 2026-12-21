/* ============ ORKESTRASI HITUNG SEMUA SISTEM ============ */

function calculateSystemPLTS() {
  const computed = devices.map(computeDevice);
  const totalWattSimultan = computed.reduce((s, d) => s + d.totalWatt, 0);
  const totalWhSiang = computed.reduce((s, d) => s + d.whSiang, 0);
  const totalWhMalam = computed.reduce((s, d) => s + d.whMalam, 0);
  const totalWhHarian = totalWhSiang + totalWhMalam;

  lastTotals = { totalWattSimultan, totalWhSiang, totalWhMalam, totalWhHarian };

  // Satuan (W, Wh/hari) sudah ada di markup; di sini hanya angkanya.
  $('summary-watt').textContent = fmt(totalWattSimultan);
  $('summary-day-wh').textContent = fmt(totalWhSiang);
  $('summary-night-wh').textContent = fmt(totalWhMalam);
  $('summary-total-wh').textContent = fmt(totalWhHarian);

  lastOngridResult = calcOngrid(totalWattSimultan, totalWhSiang, totalWhMalam);
  renderOngrid(lastOngridResult);

  lastOffgridResult = calcOffgrid(totalWattSimultan, totalWhHarian);
  renderOffgrid(lastOffgridResult);

  lastHybridResult = calcHybrid(totalWattSimultan, totalWhSiang, totalWhMalam);
  renderHybrid(lastHybridResult);

  $('sum-va-badge').textContent = `Estimasi golongan ${fmt(lastOngridResult.golonganVA)} VA`;

  // Aturan: sistem On-Grid hanya bisa dipilih mulai golongan daya >= 5.500 VA
  updateOngridEligibility(lastOngridResult.golonganVA);

  switchSystem(ongridEligible ? 'ongrid' : 'offgrid');
}
