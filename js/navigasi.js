/* ============ NAVIGASI TAHAP ============ */

function goToStep(step) {
  const step1Content = $('step-1-content');
  const step2Content = $('step-2-content');

  if (step === 2) {
    if (devices.length === 0) return;
    step1Content.classList.add('hidden');
    step2Content.classList.remove('hidden');
    calculateSystemPLTS();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else {
    step2Content.classList.add('hidden');
    step1Content.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

/* ============ TOGGLE SISTEM ON-GRID / OFF-GRID ============ */

const BTN_BASE = "sre-sys-btn text-left rounded-2xl border-2 p-4 transition"; // sre-sys-btn: tata letak ikon (style.css)
const ACTIVE_ONGRID_CLASS = BTN_BASE + " border-ongrid bg-ongrid-soft text-ongrid-dark shadow-card";
const ACTIVE_OFFGRID_CLASS = BTN_BASE + " border-offgrid bg-offgrid-soft text-offgrid-dark shadow-card";
const ACTIVE_HYBRID_CLASS = BTN_BASE + " border-hybrid bg-hybrid-soft text-hybrid-dark shadow-card";
const INACTIVE_CLASS = BTN_BASE + " border-brand-border bg-white text-brand-muted hover:border-brand-ink/20";
const DISABLED_CLASS = BTN_BASE + " border-brand-border bg-brand-bg/50 text-brand-muted/50 opacity-60 cursor-not-allowed";

let activeSystem = 'ongrid';
let ongridEligible = false;
const MIN_ONGRID_VA = 5500; // Golongan daya minimal agar sistem On-Grid bisa dipilih

function switchSystem(sys) {
  if (sys === 'ongrid' && !ongridEligible) return; // Cegah pilih On-Grid jika daya belum memenuhi syarat

  const panels = { ongrid: $('panel-ongrid'), offgrid: $('panel-offgrid'), hybrid: $('panel-hybrid') };
  const activeClasses = { ongrid: ACTIVE_ONGRID_CLASS, offgrid: ACTIVE_OFFGRID_CLASS, hybrid: ACTIVE_HYBRID_CLASS };

  Object.keys(panels).forEach((key) => panels[key].classList.toggle('hidden', key !== sys));

  $('btn-sys-ongrid').className = sys === 'ongrid' ? activeClasses.ongrid : (ongridEligible ? INACTIVE_CLASS : DISABLED_CLASS);
  $('btn-sys-offgrid').className = sys === 'offgrid' ? activeClasses.offgrid : INACTIVE_CLASS;
  $('btn-sys-hybrid').className = sys === 'hybrid' ? activeClasses.hybrid : INACTIVE_CLASS;

  activeSystem = sys;
}

function updateOngridEligibility(golonganVA) {
  // Dasarkan status On-Grid pada golongan VA hasil pemetaan total daya simultan.
  ongridEligible = golonganVA >= MIN_ONGRID_VA;
  const btn = $('btn-sys-ongrid');
  const note = $('ongrid-ineligible-note');
  note.classList.toggle('hidden', ongridEligible);
  btn.disabled = !ongridEligible;
  btn.title = ongridEligible ? '' : `On-Grid memerlukan golongan daya minimum ${fmt(MIN_ONGRID_VA)} VA (hasil estimasi dari daya simultan).`;
  if (!ongridEligible) btn.className = DISABLED_CLASS;
}
