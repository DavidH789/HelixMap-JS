

// ===== DESKTOP-ONLY UI (2026-09-27) =====
// Mobile auto-detect / Lite forced OFF until a proper phone release.
// Interface is designed for PC / laptop viewports only.
const HELIX_MOBILE = false;
window.HELIX_LITE = false;

function helixSetLite(on) {
  // no-op: Lite/mobile path disabled for now
  window.HELIX_LITE = false;
  try { localStorage.setItem('helixmap_lite', '0'); } catch(e) {}
  document.documentElement.classList.remove('helix-lite');
  document.documentElement.classList.remove('helix-mobile');
}

document.documentElement.classList.remove('helix-mobile');
document.documentElement.classList.remove('helix-lite');



