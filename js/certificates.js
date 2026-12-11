(function () {
  "use strict";

  const modal    = document.getElementById("cert-modal");
  const backdrop = modal?.querySelector(".cert-modal-backdrop");
  const modalImg = modal?.querySelector(".cert-modal-img");
  const modalH3  = modal?.querySelector(".cert-modal-footer h3");
  const modalP   = modal?.querySelector(".cert-modal-footer p");
  const closeBtn = modal?.querySelector(".cert-modal-close");

  if (!modal) return;

  const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
  let lastFocused = null;

  // Keep the hidden dialog out of the tab order until it opens.
  modal.setAttribute("inert", "");

  function openModal(src, title, issuer) {
    lastFocused = document.activeElement;

    if (src && src !== "#") {
      modalImg.src = src;
      modalImg.alt = title ? "Preview " + title : "Preview sertifikat";
      modalImg.style.display = "block";
    } else {
      modalImg.style.display = "none";
    }

    modalH3.textContent = title  || "";
    modalP.textContent  = issuer || "";
    modal.classList.add("open");
    modal.removeAttribute("inert");
    document.body.style.overflow = "hidden";
    closeBtn?.focus();
  }

  function closeModal() {
    if (!modal.classList.contains("open")) return;

    modal.classList.remove("open");
    modal.setAttribute("inert", "");
    document.body.style.overflow = "";
    setTimeout(() => { modalImg.src = ""; }, 300);
    lastFocused?.focus();
  }

  // Wire every certificate card (media button + footer button).
  document.querySelectorAll(".cert-card").forEach((card) => {
    const imgEl    = card.querySelector(".xc-media img");
    const title    = card.querySelector(".xc-title")?.textContent.trim();
    const issuerEl = card.querySelector(".xc-meta .issuer");
    const yearEl   = card.querySelector(".xc-meta .year");
    const issuer   = issuerEl
      ? issuerEl.textContent.trim() + (yearEl ? " · " + yearEl.textContent.trim() : "")
      : "";

    card.querySelectorAll(".xc-media, .xc-link").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        openModal(imgEl ? imgEl.src : null, title, issuer);
      });
    });
  });

  // Close
  closeBtn?.addEventListener("click", closeModal);
  backdrop?.addEventListener("click", closeModal);

  document.addEventListener("keydown", (e) => {
    if (!modal.classList.contains("open")) return;

    if (e.key === "Escape") {
      closeModal();
      return;
    }

    // Trap focus inside the dialog while it is open.
    if (e.key === "Tab") {
      const focusables = Array.from(modal.querySelectorAll(FOCUSABLE));
      if (!focusables.length) return;

      const first = focusables[0];
      const last  = focusables[focusables.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

})();
