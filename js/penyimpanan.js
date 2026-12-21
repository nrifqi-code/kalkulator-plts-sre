/* ============ AUTOSAVE KE LOCALSTORAGE ============ */
// Supaya data tidak hilang kalau browser tidak sengaja ter-refresh/tertutup saat survei di lapangan.
const STORAGE_KEY = 'plts-kalkulator-draft-v1';
let restoredDraftOnLoad = false;

function saveToStorage() {
  try {
    const draft = {
      devices, nextId,
      survei: {
        namaKlien: $('survei-nama-klien').value,
        telepon: $('survei-telepon').value,
        referral: $('survei-referral').value,
        maps: $('survei-maps').value,
        alamat: $('survei-alamat').value,
        tanggal: $('survei-tanggal').value
      }
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
  } catch (e) { /* localStorage tidak tersedia (mis. mode private) - abaikan diam-diam */ }
}

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const draft = JSON.parse(raw);
    if (Array.isArray(draft.devices) && draft.devices.length) {
      restoredDraftOnLoad = true;
      devices = draft.devices;
      nextId = draft.nextId || (Math.max(...devices.map((d) => d.id)) + 1);
    }
    if (draft.survei) {
      const hasSurveyDraft = Boolean(draft.survei.namaKlien || draft.survei.telepon || draft.survei.referral || draft.survei.maps || draft.survei.alamat);
      restoredDraftOnLoad = restoredDraftOnLoad || hasSurveyDraft;
      $('survei-nama-klien').value = draft.survei.namaKlien || '';
      $('survei-telepon').value = draft.survei.telepon || '';
      $('survei-maps').value = draft.survei.maps || '';
      $('survei-referral').value = draft.survei.referral || '';
      $('survei-alamat').value = draft.survei.alamat || '';
      // Tanggal selalu menggunakan tanggal lokal saat survei dibuka.
    }
  } catch (e) { /* draft rusak/tidak valid - mulai dari kosong */ }
}


function showToast(title, message, type = 'info') {
  const toast = $('app-toast');
  if (!toast) return;
  const icon = type === 'success'
    ? '<svg class="app-toast-icon" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>'
    : '<svg class="app-toast-icon" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M13 16h-1v-4h-1m1-4h.01M22 12A10 10 0 112 12a10 10 0 0120 0z"/></svg>';
  toast.className = `app-toast ${type}`;
  toast.innerHTML = `${icon}<div><div class="app-toast-title">${title}</div><div class="app-toast-text">${message}</div></div>`;
  toast.classList.add('show');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.remove('show'), 4200);
}

function resetDraft() {
  if (!confirm('Mulai survei baru? Semua data perangkat & data survei saat ini akan dihapus.')) return;
  billReset();
  $('survei-referral').value = '';
  devices = [];
  nextId = 1;
  $('survei-nama-klien').value = '';
  $('survei-telepon').value = '';
  $('survei-maps').value = '';
  $('survei-alamat').value = '';
  $('survei-tanggal').value = localToday();
  try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
  restoredDraftOnLoad = false;
  render();
  showToast('Survei baru siap digunakan', 'Semua data lama sudah dihapus. Silakan isi data pelanggan dan perangkat untuk survei berikutnya.', 'success');
}
