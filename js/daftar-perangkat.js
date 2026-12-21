function deviceCardHtml(d) {
  const c = computeDevice(d);
  const nama = escapeHtml(c.name); // nama bebas diketik teknisi, jadi di-escape sebelum masuk innerHTML
  return `
    <div class="device-enter rounded-2xl bg-white border border-brand-border shadow-card p-4 flex flex-wrap items-center gap-x-6 gap-y-3">
      <div class="min-w-[150px] flex-1 sm:flex-none sm:w-48">
        <p class="font-bold text-sm text-brand-ink truncate">${nama}</p>
        <p class="text-[11px] text-brand-muted mt-0.5">${fmt(c.watt)} W &times; ${fmt(c.unit)} unit = <span class="font-semibold text-brand-ink">${fmt(c.totalWatt)} W</span></p>
      </div>
      <div class="flex items-center gap-6 flex-1 justify-between sm:justify-start sm:gap-10">
        <div class="text-center">
          <p class="text-[10px] font-semibold text-day-dark whitespace-nowrap">Siang &middot; ${fmt(c.hoursSiang, c.hoursSiang % 1 ? 1 : 0)}j</p>
          <p class="text-sm font-bold text-brand-ink mt-0.5 tabular-nums">${fmt(c.whSiang)} <span class="text-[10px] font-semibold text-brand-muted">Wh</span></p>
        </div>
        <div class="text-center">
          <p class="text-[10px] font-semibold text-night-dark whitespace-nowrap">Malam &middot; ${fmt(c.hoursMalam, c.hoursMalam % 1 ? 1 : 0)}j</p>
          <p class="text-sm font-bold text-brand-ink mt-0.5 tabular-nums">${fmt(c.whMalam)} <span class="text-[10px] font-semibold text-brand-muted">Wh</span></p>
        </div>
        <div class="text-center">
          <p class="text-[10px] font-semibold text-brand-greenDark whitespace-nowrap">Total / hari</p>
          <p class="text-sm font-bold text-brand-greenDark mt-0.5 tabular-nums">${fmt(c.whTotal)} <span class="text-[10px] font-semibold text-brand-muted">Wh</span></p>
        </div>
      </div>
      <button onclick="deleteDevice(${Number(c.id)})" aria-label="Hapus ${nama}"
        class="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-brand-muted hover:text-red-600 hover:bg-red-50 transition ml-auto">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M6 7h12M9.5 7V5a1.5 1.5 0 011.5-1.5h2A1.5 1.5 0 0114.5 5v2m-7 0 .6 12.1a2 2 0 002 1.9h4.8a2 2 0 002-1.9L17.5 7" />
        </svg>
      </button>
    </div>
  `;
}

function render() {
  const computed = devices.map(computeDevice);

  const totalWatt = computed.reduce((s, d) => s + d.totalWatt, 0);
  const totalUnit = computed.reduce((s, d) => s + d.unit, 0);
  const totalSiang = computed.reduce((s, d) => s + d.whSiang, 0);
  const totalMalam = computed.reduce((s, d) => s + d.whMalam, 0);
  const totalHarian = totalSiang + totalMalam;

  $('stat-watt').textContent = fmt(totalWatt);
  $('stat-unit').textContent = fmt(totalUnit);
  $('stat-siang').textContent = fmt(totalSiang);
  $('stat-malam').textContent = fmt(totalMalam);
  $('stat-total').textContent = fmt(totalHarian);

  $('device-count').textContent = `${devices.length} perangkat`;

  const listEl = $('device-list');
  const emptyEl = $('empty-state');
  const nextBtn = $('btn-next-step');

  if (devices.length === 0) {
    listEl.innerHTML = '';
    emptyEl.classList.remove('hidden');
    nextBtn.disabled = true;
    nextBtn.className = "w-full rounded-xl bg-brand-ink/50 text-white/50 text-sm font-bold py-3.5 flex items-center justify-center gap-2 shadow-card cursor-not-allowed";
  } else {
    emptyEl.classList.add('hidden');
    listEl.innerHTML = devices.slice().reverse().map(deviceCardHtml).join('');
    nextBtn.disabled = false;
    nextBtn.className = "w-full rounded-xl bg-brand-ink hover:bg-slate-800 active:scale-[0.99] transition text-white text-sm font-bold py-3.5 flex items-center justify-center gap-2 shadow-card cursor-pointer";
  }

  saveToStorage();
}
