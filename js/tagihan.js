const BILL_KEY = 'plts-tagihan-draft-v1';
let tarifList = [], lastBill = null, inputMode = 'perangkat';
const rupiah = (n) => 'Rp' + Number(n).toLocaleString('id-ID', { maximumFractionDigits: 2 });
const bayarValue = () => Number($('bl-bayar').value.replace(/^Rp/i, '').split(',')[0].replace(/\D/g, ''));
function billSave() {
  try { localStorage.setItem(BILL_KEY, JSON.stringify({ mode: inputMode, bayar: bayarValue(), tarif: $('bl-tarif').value })); } catch (e) {}
}
function setInputMode(mode) {
  inputMode = mode;
  ['perangkat', 'tagihan'].forEach((m) => {
    $('mode-' + m).hidden = m !== mode;
    $('bl-m-' + m).classList.toggle('on', m === mode);
  });
  billSave();
}
function billReset() {
  $('bl-form').reset(); $('bl-error').textContent = ''; lastBill = null;
  try { localStorage.removeItem(BILL_KEY); } catch (e) {}
}
// Rumus mengikuti catatan: hasil tiap langkah dibulatkan 2 desimal.
// Parameter PSH, performa, DoD & efisiensi inverter sama dengan mode perangkat (config.js).
const BATERAI_WH = 5120; // Modul baterai LiFePO4 51,2 V 100 Ah
function calcBill(bayar, t) {
  const r2 = (n) => Math.round(n * 100) / 100;
  const bulanan = r2(bayar / t.tarif), harian = r2(bulanan / 30), kwp = r2(harian / PSH_JAM / PERFORMA_SISTEM);
  const panels = PANEL_SPECS.map(({ wp, areaPerUnit }) => {
    const unit = Math.ceil(Math.round(kwp * 1000) / wp);
    return { wp, unit, total: unit * wp, area: unit * areaPerUnit };
  });
  const batWh = r2(harian * 1000 / DOD_LIFEPO4 / ETA_INVERTER);
  return { bayar, t, bulanan, harian, kwp, panels, batWh, batUnit: Math.ceil(batWh / BATERAI_WH), inverter: Math.ceil(t.va * 1.5 / 500) * 500 };
}

/* ----- Tampilan hasil (komponen bersama di kartu-hasil.js & css/style.css) ----- */
function renderBill(r) {
  $('bl-bayar-view').textContent = rupiah(r.bayar);
  $('bl-golongan-view').textContent = `${r.t.kode} ${fmt(r.t.va)} VA${r.t.ket ? ' (' + r.t.ket + ')' : ''}`;
  $('bl-tarif-view').textContent = `${rupiah(r.t.tarif)}/kWh`;

  $('bl-bulanan').textContent = fmt(r.bulanan, 2);
  $('bl-bulanan-rumus').textContent = `${rupiah(r.bayar)} ÷ ${rupiah(r.t.tarif)}/kWh`;
  $('bl-harian').textContent = fmt(r.harian, 2);
  $('bl-harian-rumus').textContent = `${fmt(r.bulanan, 2)} kWh ÷ 30 hari`;
  $('bl-kwp').textContent = fmt(r.kwp, 2);
  $('bl-kwp-rumus').textContent = `${fmt(r.harian, 2)} kWh ÷ (${fmt(PSH_JAM)} jam × ${pct(PERFORMA_SISTEM)})`;

  $('bl-panel-cards').innerHTML = panelCardsHtml(r.panels);

  $('bl-bat').textContent = fmt(r.batUnit);
  $('bl-wh').textContent = `${fmt(r.batWh, 2)} Wh`;
  $('bl-bat-total').textContent = `${fmt(r.batUnit * BATERAI_WH / 1000, 2)} kWh`;
  $('bl-inv').textContent = fmt(r.inverter);
  $('bl-inv-va').textContent = `${fmt(r.t.va)} VA`;
  $('bl-inv-min').textContent = `${fmt(r.t.va * 1.5)} W`;

  kunciHasil($('step-2-bill'));
}
function billSubmit(e) {
  e.preventDefault();
  const bayar = bayarValue(), t = tarifList[$('bl-tarif').value === '' ? -1 : tarifList.findIndex((x) => x.id === $('bl-tarif').value)];
  if (!bayar || !t) { $('bl-error').textContent = !bayar ? 'Isi pembayaran bulanan.' : 'Pilih golongan tarif.'; return; }
  $('bl-error').textContent = '';
  lastBill = calcBill(bayar, t);
  renderBill(lastBill);
  billSave();
  $('step-1-content').classList.add('hidden'); $('step-2-bill').classList.remove('hidden'); window.scrollTo(0, 0);
}
function billBack() { $('step-2-bill').classList.add('hidden'); $('step-1-content').classList.remove('hidden'); }
function billPdf(doc, marginX, y) {
  const r = lastBill;
  const table = (title, head, body) => {
    y = pdfSectionTitle(doc, title, marginX, y, body.length);
    // margin.top menyisakan ruang kop surat bila tabel bersambung ke halaman berikutnya
    doc.autoTable({ startY: y + 3, margin: { left: marginX, right: marginX, top: KOP_TINGGI + 4 }, styles: { fontSize: 9, cellPadding: 2.2 }, headStyles: { fillColor: PDF_HIJAU_TUA }, head: [head], body });
    y = doc.lastAutoTable.finalY + 8;
  };
  table('Data Tagihan', ['Parameter', 'Nilai'], [['Pembayaran bulanan', rupiah(r.bayar)], ['Golongan tarif', `${r.t.kode} ${fmt(r.t.va)} VA`], ['Tarif PLN', rupiah(r.t.tarif) + '/kWh'], ['Periode tarif', pdfSafe(tarifPeriodeLabel())]]);
  table('Kebutuhan Energi', ['Parameter', 'Nilai'], [['Pemakaian listrik bulanan', `${fmt(r.bulanan, 2)} kWh/bulan`], ['Pemakaian listrik harian (30 hari)', `${fmt(r.harian, 2)} kWh/hari`], [`Kapasitas panel (${fmt(PSH_JAM)} jam matahari, efisiensi ${pct(PERFORMA_SISTEM)})`, `${fmt(r.kwp, 2)} kWp (${fmt(r.kwp * 1000)} Wp)`]]);
  table('Pilihan Panel Surya', ['Panel', 'Jumlah', 'Total terpasang', 'Luas fisik panel'], r.panels.map((p) => [`${p.wp} Wp`, `${p.unit} unit`, `${fmt(p.total)} Wp`, `${fmt(p.area, 2)} m2`]));
  table('Baterai dan Inverter', ['Komponen', 'Nilai'], [[`Kebutuhan baterai (DoD ${pct(DOD_LIFEPO4)}, inverter ${pct(ETA_INVERTER)})`, `${fmt(r.batWh, 2)} Wh`], ['Baterai 51,2 V 100 Ah (5.120 Wh)', `${r.batUnit} unit`], ['Kapasitas baterai terpasang', `${fmt(r.batUnit * BATERAI_WH / 1000, 2)} kWh`], ['Inverter (daya VA x 1,5, dibulatkan)', `${fmt(r.inverter)} W`]]);
  if (y > 280) { doc.addPage(); y = KOP_TINGGI + 4; }
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(100, 116, 139);
  doc.text('Estimasi awal. Spesifikasi akhir perlu dipastikan melalui survei teknis.', marginX, y);
}
document.addEventListener('DOMContentLoaded', async () => {
  let data = TARIF_CADANGAN;
  try { const res = await fetch('data/tarif-pln.json', { cache: 'no-store' }); if (res.ok) data = await res.json(); } catch (e) {}
  setTarifData(data); // tarif yang sama juga dipakai mode perangkat (golongan-tarif.js)
  tarifList = data.golongan.flatMap((g) => g.daya.map((va) => ({ ...g, va, id: `${g.kode}|${va}|${g.tarif}` })));
  $('bl-tarif').innerHTML = '<option value="">Pilih golongan</option>' + tarifList.map((t) =>
    `<option value="${t.id}">${t.kode} ${fmt(t.va)} VA${t.ket ? ' (' + t.ket + ')' : ''} - ${rupiah(t.tarif)}/kWh</option>`).join('');
  $('bl-periode').textContent = 'Tarif periode ' + data.periode;
  $('bl-bayar').addEventListener('input', (e) => { const n = bayarValue(); e.target.value = n ? rupiah(n) : ''; billSave(); });
  $('bl-tarif').addEventListener('change', billSave);
  $('bl-form').addEventListener('submit', billSubmit);
  try {
    const d = JSON.parse(localStorage.getItem(BILL_KEY));
    if (d) { if (d.bayar) $('bl-bayar').value = rupiah(d.bayar); $('bl-tarif').value = d.tarif; if ($('bl-tarif').selectedIndex < 0) $('bl-tarif').value = ''; setInputMode(d.mode); }
  } catch (e) {}
});
