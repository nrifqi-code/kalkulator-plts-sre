/* ============ KOMPONEN TAMPILAN HASIL (dipakai On-Grid, Off-Grid, Hybrid & mode tagihan) ============ */

const ICON_PANEL_SURYA = '<svg class="sre-res-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12l2.5 10h-17L6 4z"/><path d="M4.75 9h14.5M10 4l-.5 10M14 4l.5 10M12 14v5M8.5 20h7"/></svg>';

// Kartu pilihan panel surya. `options`: [{ wp, unit, area }].
// Panel dengan luas fisik terkecil diberi penanda "Luas panel terkecil".
function panelCardsHtml(options) {
  const minArea = Math.min(...options.map((p) => p.area));
  return options.map((p) => {
    const isSmallest = p.area === minArea;
    return `
    <div class="sre-res-panel${isSmallest ? ' is-smallest' : ''}">
      <div class="sre-res-panel-top">
        <span class="sre-res-chip is-teal">${ICON_PANEL_SURYA}</span>
        <div>
          <p class="sre-res-panel-name">Panel ${p.wp} Wp</p>
          ${isSmallest ? '<span class="sre-res-tag">Luas panel terkecil</span>' : ''}
        </div>
      </div>
      <p class="sre-res-panel-count"><span>${fmt(p.unit)}</span><small>unit</small></p>
      <dl class="sre-res-meta">
        <div><dt>Kapasitas terpasang</dt><dd>${fmt(p.unit * p.wp / 1000, 2)} kWp</dd></div>
        <div><dt>Luas fisik panel</dt><dd>${fmt(p.area, 1)} m&sup2;</dd></div>
      </dl>
    </div>`;
  }).join('');
}
