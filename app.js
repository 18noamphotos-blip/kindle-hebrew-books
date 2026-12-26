(function () {
  "use strict";

  const root = document.documentElement;
  const themeButtons = document.querySelectorAll(".theme-btn");
  const decreaseBtn = document.getElementById("font-decrease");
  const increaseBtn = document.getElementById("font-increase");
  const toastEl = document.getElementById("toast");

  const THEME_KEY = "kindle-he-theme";
  const SCALE_KEY = "kindle-he-scale";
  const MIN_SCALE = 0.9;
  const MAX_SCALE = 1.25;
  const SCALE_STEP = 0.08;

  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove("visible");
    }, 2200);
  }

  // --- Reading Theme Switcher (Paper / Sepia / Night) ---
  function applyTheme(theme) {
    const valid = ["paper", "sepia", "night"].includes(theme) ? theme : "paper";
    if (valid === "paper") {
      root.removeAttribute("data-theme");
    } else {
      root.setAttribute("data-theme", valid);
    }
    themeButtons.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.themeValue === valid));
    });
    try {
      localStorage.setItem(THEME_KEY, valid);
    } catch (_) {}
  }

  themeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      applyTheme(btn.dataset.themeValue);
    });
  });

  try {
    const savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme) applyTheme(savedTheme);
  } catch (_) {}

  // --- E-Reader Font Size Control ---
  let currentScale = 1;

  function applyScale(scale) {
    currentScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, Number(scale.toFixed(2))));
    root.style.setProperty("--text-scale", String(currentScale));
    if (decreaseBtn) decreaseBtn.disabled = currentScale <= MIN_SCALE + 0.01;
    if (increaseBtn) increaseBtn.disabled = currentScale >= MAX_SCALE - 0.01;
    try {
      localStorage.setItem(SCALE_KEY, String(currentScale));
    } catch (_) {}
  }

  try {
    const savedScale = parseFloat(localStorage.getItem(SCALE_KEY));
    if (!Number.isNaN(savedScale)) {
      applyScale(savedScale);
    } else {
      applyScale(1);
    }
  } catch (_) {
    applyScale(1);
  }

  if (decreaseBtn) {
    decreaseBtn.addEventListener("click", () => applyScale(currentScale - SCALE_STEP));
  }
  if (increaseBtn) {
    increaseBtn.addEventListener("click", () => applyScale(currentScale + SCALE_STEP));
  }

  // --- One-Click Copy for Approved Sender Emails ---
  document.querySelectorAll(".copy-chip").forEach((chip) => {
    chip.addEventListener("click", async () => {
      const value = chip.dataset.copy;
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        chip.classList.add("copied");
        showToast(`הכתובת ${value} הועתקה`);
        window.setTimeout(() => chip.classList.remove("copied"), 1800);
      } catch (_) {
        showToast("לא ניתן להעתיק אוטומטית — ניתן לסמן ולהעתיק ידנית");
      }
    });
  });

  // --- Accessible Guide Tabs ---
  const tabs = document.querySelectorAll(".guide-tab");
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const targetId = tab.getAttribute("aria-controls");
      tabs.forEach((t) => {
        const selected = t === tab;
        t.setAttribute("aria-selected", String(selected));
        const panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !selected;
      });
      const activePanel = document.getElementById(targetId);
      if (activePanel) activePanel.hidden = false;
    });
  });
})();
