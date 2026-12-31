// OTA assignment: bind assign + cancel for one robot UUID.

import { assignOta, cancelOta } from "../lib/hub-api.js";

export function bindOtaForm() {
  const form = document.getElementById("ota-form");
  const resultEl = document.getElementById("ota-result");
  if (!form || !resultEl) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const uuid = document.getElementById("ota-uuid").value.trim();
    const version = document.getElementById("ota-version").value.trim();
    try {
      await assignOta(uuid, version);
      resultEl.textContent = `Assigned version ${version} to ${uuid}.`;
    } catch {
      resultEl.textContent = "Send failed - Hub is down or demo preview (needs real Hub).";
    }
  });

  const cancelBtn = document.getElementById("ota-cancel");
  if (cancelBtn) {
    cancelBtn.addEventListener("click", async () => {
      const uuid = document.getElementById("ota-uuid").value.trim();
      if (!uuid) {
        resultEl.textContent = "Pick a robot first.";
        return;
      }
      try {
        const res = await cancelOta(uuid);
        resultEl.textContent = `Cancel OTA for ${uuid}: ${res.state}.`;
      } catch {
        resultEl.textContent = "Cancel failed - Hub is down or demo preview.";
      }
    });
  }
}
