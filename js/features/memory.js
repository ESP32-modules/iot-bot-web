// Memory / self-learning UI for the selected robot.
// Live mode uses cloud-hub; demo mode persists in browser localStorage.

import { loadDemoFacts, saveDemoFacts } from "../lib/demo-store.js";
import { listMemoryFacts, rememberFact, learnFromText, forgetFact } from "../lib/hub-api.js";
import { state as deviceState } from "./devices.js";

const state = { facts: [], demo: false };

function currentUuid() {
  return deviceState.selectedUuid || document.getElementById("ota-uuid")?.value.trim() || "";
}

function setResult(text) {
  const el = document.getElementById("memory-result");
  if (el) el.textContent = text;
}

function esc(text) {
  return String(text ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

export function renderFacts() {
  const listEl = document.getElementById("memory-list");
  if (!listEl) return;
  listEl.replaceChildren();
  if (state.facts.length === 0) {
    listEl.innerHTML = "<li>Robot chưa nhớ điều gì về người này. Dạy robot ở form dưới.</li>";
    return;
  }
  for (const fact of state.facts) {
    const item = document.createElement("li");
    item.className = "mini-row";
    item.innerHTML =
      `<span><strong>${esc(fact.person_name)}</strong> · ${esc(fact.fact_key)}: ${esc(fact.fact_value)}</span>`;
    const del = document.createElement("button");
    del.type = "button";
    del.className = "btn-danger btn-small";
    del.textContent = "Quên";
    del.addEventListener("click", () => forgetOne(fact));
    item.appendChild(del);
    listEl.appendChild(item);
  }
}

async function forgetOne(fact) {
  const uuid = currentUuid();
  if (state.demo) {
    state.facts = loadDemoFacts(uuid).filter(
      (f) => !(f.person_name === fact.person_name && f.fact_key === fact.fact_key),
    );
    saveDemoFacts(uuid, state.facts);
    renderFacts();
    setResult(`Đã quên ${fact.fact_key} của ${fact.person_name} (demo localStorage).`);
    return;
  }
  try {
    await forgetFact(uuid, fact.person_name, fact.fact_key);
    await loadMemory();
    setResult("Đã cho robot quên fact này.");
  } catch {
    setResult("Quên thất bại — Hub chưa chạy?");
  }
}

export async function loadMemory() {
  const uuid = currentUuid();
  const personEl = document.getElementById("memory-person");
  const person = personEl ? personEl.value.trim() : "";
  if (!uuid) {
    state.facts = [];
    renderFacts();
    return;
  }
  if (deviceState.demo) {
    state.demo = true;
    const all = loadDemoFacts(uuid);
    state.facts = person ? all.filter((f) => f.person_name.toLowerCase() === person.toLowerCase()) : all;
    renderFacts();
    return;
  }
  try {
    state.demo = false;
    const data = await listMemoryFacts(uuid, person || undefined);
    state.facts = data.facts || [];
    renderFacts();
  } catch {
    state.demo = true;
    const all = loadDemoFacts(uuid);
    state.facts = person ? all.filter((f) => f.person_name.toLowerCase() === person.toLowerCase()) : all;
    renderFacts();
  }
}

export function bindMemory() {
  const factForm = document.getElementById("memory-form");
  if (factForm) {
    factForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const uuid = currentUuid();
      if (!uuid) return setResult("Chọn robot trước đã.");
      const payload = {
        person_name: document.getElementById("memory-person").value.trim(),
        fact_key: document.getElementById("memory-key").value.trim(),
        fact_value: document.getElementById("memory-value").value.trim(),
      };
      if (deviceState.demo || state.demo) {
        const facts = loadDemoFacts(uuid);
        const idx = facts.findIndex(
          (f) => f.person_name.toLowerCase() === payload.person_name.toLowerCase()
            && f.fact_key.toLowerCase() === payload.fact_key.toLowerCase(),
        );
        if (idx >= 0) facts[idx] = payload; else facts.push(payload);
        saveDemoFacts(uuid, facts);
        await loadMemory();
        setResult(`Demo: đã nhớ ${payload.fact_key} của ${payload.person_name}.`);
        return;
      }
      try {
        await rememberFact(uuid, payload);
        await loadMemory();
        setResult("Đã dạy robot fact mới.");
      } catch {
        setResult("Dạy robot thất bại — Hub chưa chạy?");
      }
    });
  }

  const learnForm = document.getElementById("learn-form");
  if (learnForm) {
    learnForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const uuid = currentUuid();
      if (!uuid) return setResult("Chọn robot trước đã.");
      const person_name = document.getElementById("learn-person").value.trim();
      const text = document.getElementById("learn-text").value.trim();
      if (deviceState.demo || state.demo) {
        // tiny demo extractor mirroring hub patterns
        const learned = [];
        const pats = [
          [/tên\s+(?:tôi|mình)\s+là\s+([^.,;]+)/i, "name"],
          [/(?:tôi|mình)\s+thích\s+([^.,;]+)/i, "likes"],
          [/(?:tôi|mình)\s+ghét\s+([^.,;]+)/i, "dislikes"],
          [/my name is ([^.,;]+)/i, "name"],
          [/I like ([^.,;]+)/i, "likes"],
        ];
        const facts = loadDemoFacts(uuid);
        for (const [re, key] of pats) {
          const m = text.match(re);
          if (m) {
            const fact = { person_name, fact_key: key, fact_value: m[1].trim() };
            learned.push(fact);
            const idx = facts.findIndex(
              (f) => f.person_name.toLowerCase() === person_name.toLowerCase()
                && f.fact_key.toLowerCase() === key,
            );
            if (idx >= 0) facts[idx] = fact; else facts.push(fact);
          }
        }
        saveDemoFacts(uuid, facts);
        await loadMemory();
        setResult(learned.length
          ? `Demo tự học: đã học ${learned.map((f) => f.fact_key).join(", ")}.`
          : "Demo chưa trích được fact nào — thử câu như “Tên tôi là An, tôi thích trà đào”.");
        return;
      }
      try {
        const res = await learnFromText(uuid, { person_name, text });
        await loadMemory();
        setResult(res.count ? `Robot đã tự học ${res.count} fact.` : "Chưa trích được fact nào từ câu này.");
      } catch {
        setResult("Tự học thất bại — Hub chưa chạy?");
      }
    });
  }

  const refreshBtn = document.getElementById("memory-refresh");
  if (refreshBtn) refreshBtn.addEventListener("click", loadMemory);
  const personInput = document.getElementById("memory-person");
  if (personInput) personInput.addEventListener("change", loadMemory);
}
