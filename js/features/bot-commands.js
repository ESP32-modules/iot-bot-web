// Bot command panel: queues commands for selected robot via Hub.

import { sendBotCommand } from "../lib/hub-api.js";
import { state } from "./devices.js";

const COMMANDS = ["beep", "reboot", "stop_motion", "sync_time", "get_status"];

function setResult(text) {
  const el = document.getElementById("command-result");
  if (el) el.textContent = text;
}

export function bindBotCommands() {
  const row = document.getElementById("bot-command-row");
  if (!row) return;
  row.replaceChildren();
  for (const command of COMMANDS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn-secondary";
    btn.textContent = command;
    btn.addEventListener("click", async () => {
      if (!state.selectedUuid) {
        setResult("Pick a robot first.");
        return;
      }
      try {
        const res = await sendBotCommand(state.selectedUuid, command);
        setResult(`Queued ${command} (${res.state}) for ${state.selectedUuid} - robot receives it on next heartbeat.`);
      } catch {
        setResult("Send failed - Hub is down or this is demo preview (commands need a real Hub).");
      }
    });
    row.appendChild(btn);
  }
}
