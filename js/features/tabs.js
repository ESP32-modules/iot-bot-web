// Tab navigation: one job per tab (Robot / Plugin / Điều khiển /
// Thiết bị nhà / Bộ nhớ & lịch / Hệ thống). TabPanels are toggled by
// `hidden`; the active tab is remembered in the URL hash (#plugins…)
// and localStorage so a reload keeps the user's place.

const STORAGE_KEY = "iotBotActiveTab";
const ORDER = ["robot", "plugins", "control", "lan", "memory", "system"];

function panelFor(name) {
  return document.querySelector(`[data-panel="${name}"]`);
}

export function activateTab(name, { focus = false } = {}) {
  const target = ORDER.includes(name) ? name : "robot";
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    const active = btn.dataset.tabTarget === target;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-selected", String(active));
    btn.tabIndex = active ? 0 : -1;
    if (active && focus) btn.focus();
  });
  document.querySelectorAll(".tab-panel").forEach((panel) => {
    panel.hidden = panel.dataset.panel !== target;
  });
  try { localStorage.setItem(STORAGE_KEY, target); } catch { /* private mode */ }
  if (history.replaceState) history.replaceState(null, "", `#${target}`);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function initialTab() {
  const fromHash = location.hash.replace("#", "");
  if (ORDER.includes(fromHash)) return fromHash;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (ORDER.includes(saved)) return saved;
  } catch { /* ignore */ }
  return "robot";
}

export function bindTabs() {
  const buttons = [...document.querySelectorAll(".tab-btn[data-tab-target]")];
  if (!buttons.length || !document.querySelector(".tab-panel")) return;

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => activateTab(btn.dataset.tabTarget));
  });

  // Arrow keys move between tabs (roving tabindex, ARIA tabs pattern).
  document.querySelector(".tab-bar")?.addEventListener("keydown", (event) => {
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
    const idx = buttons.findIndex((b) => b.classList.contains("is-active"));
    let next = idx;
    if (event.key === "ArrowRight") next = (idx + 1) % buttons.length;
    if (event.key === "ArrowLeft") next = (idx - 1 + buttons.length) % buttons.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = buttons.length - 1;
    event.preventDefault();
    activateTab(buttons[next].dataset.tabTarget, { focus: true });
  });

  // Links like "Quản lý plugin cho robot này" jump to that tab.
  document.querySelectorAll("[data-goto-tab]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      activateTab(link.dataset.gotoTab);
    });
  });

  window.addEventListener("hashchange", () => {
    const name = location.hash.replace("#", "");
    if (ORDER.includes(name) && panelFor(name)) activateTab(name);
  });

  activateTab(initialTab());
}
