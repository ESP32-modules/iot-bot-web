// OTA assignment feature: binds the #ota-form to the Hub API.

import { assignOta } from "../lib/hub-api.js";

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
      resultEl.textContent = `Đã gán version ${version} cho ${uuid}.`;
    } catch {
      resultEl.textContent = "Gửi lệnh thất bại — Hub chưa chạy?";
    }
  });
}
