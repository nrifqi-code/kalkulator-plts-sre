/* ============ TAHAP 1: DEVICE LOGIC (tidak diubah) ============ */

function populatePresets() {
  const select = $('f-preset');
  if (!select) return;
  select.innerHTML = `<option value="">-- Pilih Perangkat --</option>`;
  PRESET_DEVICES.forEach((dev, idx) => {
    select.innerHTML += `<option value="${idx}">${dev.name} (${dev.watt}W)</option>`;
  });
  select.innerHTML += `<option value="custom">+ Input Manual / Lainnya</option>`;
}

function handlePresetChange() {
  const val = $('f-preset').value;
  const nameInput = $('f-name');
  const wattInput = $('f-watt');

  if (val === 'custom' || val === '') {
    nameInput.value = '';
    wattInput.value = '';
    nameInput.readOnly = false;
    if (val === 'custom') nameInput.focus();
  } else {
    const selected = PRESET_DEVICES[parseInt(val, 10)];
    nameInput.value = selected.name;
    wattInput.value = selected.watt;
    nameInput.readOnly = true;
  }
}

function computeDevice(d) {
  const totalWatt = d.watt * d.unit;
  const whSiang = totalWatt * d.hoursSiang;
  const whMalam = totalWatt * d.hoursMalam;
  const whTotal = whSiang + whMalam;
  return { ...d, totalWatt, whSiang, whMalam, whTotal };
}

function showError(message) {
  const el = $('form-error');
  el.textContent = message;
  el.classList.remove('hidden');
}

function clearError() {
  $('form-error').classList.add('hidden');
  $('form-error').textContent = '';
}

function handleSubmit(e) {
  e.preventDefault();
  clearError();

  const name = $('f-name').value.trim();
  const watt = parseFloat($('f-watt').value);
  const unit = parseInt($('f-unit').value, 10);
  const hoursSiang = parseFloat($('f-siang').value || '0');
  const hoursMalam = parseFloat($('f-malam').value || '0');

  if (!name) return showError('Nama perangkat wajib diisi.');
  if (!Number.isFinite(watt) || watt <= 0) return showError('Daya per unit harus lebih dari 0 Watt.');
  if (!Number.isInteger(unit) || unit < 1) return showError('Jumlah unit minimal 1.');
  if (hoursSiang < 0 || hoursMalam < 0) return showError('Jam pemakaian tidak boleh negatif.');
  if (hoursSiang > 12) return showError('Jam pemakaian siang maksimal 12 jam.');
  if (hoursMalam > 12) return showError('Jam pemakaian malam maksimal 12 jam.');
  if (hoursSiang === 0 && hoursMalam === 0) return showError('Isi minimal salah satu jam pemakaian (siang/malam).');

  devices.push({ id: nextId++, name, watt, unit, hoursSiang, hoursMalam });
  e.target.reset();
  $('f-preset').value = '';
  $('f-name').readOnly = false;
  $('f-unit').value = 1;
  render();
}

function deleteDevice(id) {
  devices = devices.filter((d) => d.id !== id);
  render();
}
