(() => {
  "use strict";

  const KAIROLYS_URL = "https://kairolys.pages.dev/";
  const TRIGGER_SELECTOR = '[data-open-modal="1"]';

  function setKairolysAction() {
    const modal = document.getElementById("project-modal");
    const action = document.getElementById("modal-primary");
    if (!modal || !action) return;

    // The portfolio's original script fills the shared modal after the arrow is clicked.
    // Override only the primary action for project index 1 (Kairolys).
    action.href = KAIROLYS_URL;
    action.textContent = "KUNJUNGI SITUS ↗";
    action.target = "_blank";
    action.rel = "noopener noreferrer";
    action.removeAttribute("download");
    action.setAttribute("aria-label", "Kunjungi website Kairolys");
  }

  document.addEventListener("click", (event) => {
    const trigger = event.target instanceof Element
      ? event.target.closest(TRIGGER_SELECTOR)
      : null;
    if (!trigger) return;

    // Run after the existing bubble-phase handler fills and opens the modal.
    window.setTimeout(setKairolysAction, 0);
  }, true);
})();
