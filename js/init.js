document.addEventListener('DOMContentLoaded', () => {
  populatePresets();
  loadFromStorage();
  $('survei-tanggal').value = localToday();
  render();
  if (restoredDraftOnLoad) {
    showToast('Draf survei dipulihkan', 'Data sebelumnya dimunculkan kembali karena aplikasi menyimpan draf otomatis. Gunakan tombol Mulai Survei Baru untuk memulai dari awal.', 'info');
  }
  $('device-form').addEventListener('submit', handleSubmit);
  $('f-preset').addEventListener('change', handlePresetChange);

  $('app-version-badge').textContent = `v${CALCULATOR_VERSION}`;
  renderTarifLabels();  // periode tarif (diperbarui lagi setelah data/tarif-pln.json termuat)
  renderParamLabels();  // teks PSH, efisiensi, DoD, dll. mengikuti konstanta di config.js

  ['survei-nama-klien', 'survei-telepon', 'survei-alamat', 'survei-maps', 'survei-referral'].forEach((id) => {
    $(id).addEventListener('input', saveToStorage);
  });

  $('hy-backup-hours').addEventListener('input', (e) => {
    const hours = Number(e.target.value);
    if (Number.isFinite(hours) && hours >= 3 && hours <= 12) {
      hybridRequestedHours = hours;
      recomputeHybrid();
    }
  });
  // Kosong/di luar rentang pada mode tambahan dikembalikan ke nilai valid sebelumnya.
  $('hy-backup-hours').addEventListener('change', (e) => {
    const requested = Number(e.target.value);
    if (!e.target.value.trim() || !Number.isInteger(requested) || requested < 3 || requested > 12) {
      e.target.value = hybridRequestedHours;
    }
  });
  $('buka-google-maps').addEventListener('click', () => {
    const q = ($('survei-alamat').value || '').trim();
    window.open('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q || 'Surabaya'), '_blank', 'noopener,noreferrer');
  });

});
  
