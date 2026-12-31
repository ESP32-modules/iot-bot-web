// Plugin manager UI for the selected robot.
// Live mode uses cloud-hub /api/v1/plugins/*; demo mode persists per-robot
// install state in browser localStorage (catalog mirrors the Hub catalog).

import { DEMO_PLUGIN_CATALOG } from "../lib/demo-data.js";
import { loadDemoPlugins, saveDemoPlugins } from "../lib/demo-store.js";
import {
  configurePlugin,
  installPlugin,
  listDevicePlugins,
  togglePlugin,
  uninstallPlugin,
} from "../lib/hub-api.js";
import { state as deviceState } from "./devices.js";

const state = { plugins: [], demo: false, query: "", category: "all" };

function currentUuid() {
  return deviceState.selectedUuid || document.getElementById("ota-uuid")?.value.trim() || "";
}

function setResult(text) {
  const el = document.getElementById("plugin-result");
  if (el) el.textContent = text;
}

function esc(text) {
  return String(text ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

function fmtSize(bytes) {
  if (!bytes) return "?";
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function errorMessage(err, fallback) {
  const detail = err?.detail;
  if (detail && typeof detail === "object" && detail.message) return detail.message;
  if (typeof detail === "string" && detail) return detail;
  return fallback;
}

function isCore(plugin) {
  return plugin.kind === "core";
}

function demoCatalogMerged(uuid) {
  const installed = loadDemoPlugins(uuid);
  return DEMO_PLUGIN_CATALOG.map((p) => {
    const s = installed[p.plugin_id];
    if (isCore(p)) {
      // Core features ship on every robot: always installed, on by
      // default unless this robot explicitly turned them off.
      return {
        ...p,
        installed: true,
        enabled: s ? !!s.enabled : p.default_enabled !== false,
        version_installed: (s && s.version_installed) || p.version,
        config: (s && s.config) || {},
      };
    }
    return s
      ? { ...p, installed: true, enabled: !!s.enabled, version_installed: s.version_installed || p.version, config: s.config || {} }
      : { ...p, installed: false, enabled: false, version_installed: null, config: {} };
  });
}

function saveDemoState(uuid, pluginId, patch) {
  const all = loadDemoPlugins(uuid);
  if (patch === null) delete all[pluginId];
  else all[pluginId] = { ...(all[pluginId] || {}), ...patch };
  saveDemoPlugins(uuid, all);
}

function missingDeps(plugin) {
  const byId = Object.fromEntries(state.plugins.map((p) => [p.plugin_id, p]));
  return (plugin.requires || []).filter((id) => {
    const dep = byId[id];
    return !dep || !dep.installed || !dep.enabled;
  });
}

function dependentsOf(pluginId) {
  return state.plugins.filter(
    (p) => p.installed && (p.requires || []).includes(pluginId),
  );
}

function renderSettings(plugin) {
  const schema = plugin.settings_schema || [];
  if (!schema.length) return "";
  const rows = schema.map((field) => {
    const value = plugin.config?.[field.key] ?? "";
    if (field.type === "select") {
      const opts = (field.options || []).map(
        (o) => `<option value="${esc(o)}" ${String(o) === String(value) ? "selected" : ""}>${esc(o)}</option>`,
      ).join("");
      return `<label class="form-field plugin-setting">${esc(field.label)}
        <select data-setting-key="${esc(field.key)}">${opts}</select></label>`;
    }
    return `<label class="form-field plugin-setting">${esc(field.label)}
      <input data-setting-key="${esc(field.key)}" type="${field.type === "number" ? "number" : "text"}" value="${esc(value)}" /></label>`;
  }).join("");
  return `<details class="plugin-settings" data-settings-for="${esc(plugin.plugin_id)}"><summary>Cấu hình</summary><div class="plugin-settings-body">${rows}
    <button type="button" class="btn-primary btn-small" data-action="save-config" data-plugin="${esc(plugin.plugin_id)}">Lưu</button></div></details>`;
}

function renderCard(plugin) {
  const li = document.createElement("li");
  const core = isCore(plugin);
  li.className = `plugin-card${core ? " is-core" : ""}${plugin.installed ? " is-installed" : ""}${plugin.enabled ? " is-enabled" : ""}`;
  const requires = (plugin.requires || []);
  const missing = missingDeps(plugin);
  const deps = dependentsOf(plugin.plugin_id);
  const nameOf = (id) => state.plugins.find((p) => p.plugin_id === id)?.name || id;
  const status = core
    ? '<span class="pill core">Mặc định trên robot</span>'
    : !plugin.installed
      ? '<span class="pill">Chưa cài</span>'
      : plugin.enabled
        ? '<span class="pill on">Đang bật</span>'
        : '<span class="pill warn">Đã cài</span>';
  const perms = (plugin.permissions || []).map((x) => `<span class="chip">${esc(x)}</span>`).join("");
  const reqLine = requires.length
    ? `<p class="plugin-req">Cần bật trước: ${requires.map((id) => esc(nameOf(id))).join(", ")}${
        missing.length && !plugin.enabled ? ` <span class="req-missing">(chưa bật: ${missing.map((id) => esc(nameOf(id))).join(", ")})</span>` : ""}</p>`
    : "";
  const depLine = deps.length
    ? `<p class="plugin-req">Đang được dùng bởi: ${deps.map((d) => esc(d.name)).join(", ")}</p>`
    : "";

  const switchHtml = `
      <label class="switch" title="Bật/tắt ${esc(plugin.name)}">
        <input type="checkbox" data-action="toggle" data-plugin="${esc(plugin.plugin_id)}" ${plugin.enabled ? "checked" : ""} />
        <span class="switch-track"></span><span class="switch-label">${plugin.enabled ? "Đang bật" : "Đang tắt"}</span>
      </label>`;
  let actions = "";
  if (core) {
    // Built-in robot feature: toggle/configure only, never install/uninstall.
    actions = switchHtml;
  } else if (!plugin.installed) {
    actions = `<button type="button" class="btn-primary plugin-btn" data-action="install" data-plugin="${esc(plugin.plugin_id)}">Cài đặt</button>`;
  } else {
    actions = `${switchHtml}
      <button type="button" class="btn-danger btn-small" data-action="uninstall" data-plugin="${esc(plugin.plugin_id)}">Gỡ</button>`;
  }

  li.innerHTML = `
    <div class="plugin-head">
      <span class="plugin-icon" aria-hidden="true">${esc(plugin.icon || "🧩")}</span>
      <span class="plugin-title"><span class="bname">${esc(plugin.name)}</span>
      <span class="buuid">${esc(plugin.plugin_id)} · v${esc(plugin.version_installed || plugin.version)} · ${fmtSize(plugin.size_bytes)}</span></span>
      ${status}
    </div>
    <p class="plugin-desc">${esc(plugin.description || "")}</p>
    <div class="plugin-meta"><span class="chip chip-cat">${esc(plugin.category || "Khác")}</span>${perms}</div>
    ${reqLine}${depLine}
    <div class="plugin-actions">${actions}</div>
    ${plugin.installed ? renderSettings(plugin) : ""}`;
  return li;
}

export function renderPlugins() {
  const listEl = document.getElementById("plugin-list");
  if (!listEl) return;
  const label = document.getElementById("plugin-robot-label");
  const device = deviceState.devices.find((d) => d.uuid === currentUuid());
  if (label) {
    label.textContent = device
      ? `Plugin của ${device.name || device.uuid}${device.location_detail ? ` · 📍 ${device.location_detail}` : device.workspace_name ? ` · 🏠 ${device.workspace_name}` : ""}${state.demo ? " · DEMO" : ""}`
      : "Chọn robot ở tab Robot trước nhé.";
  }
  const summary = document.getElementById("plugin-summary");
  const core = state.plugins.filter(isCore);
  const optional = state.plugins.filter((p) => !isCore(p));
  const optionalInstalled = optional.filter((p) => p.installed);
  const enabled = state.plugins.filter((p) => p.installed && p.enabled);
  if (summary) {
    summary.textContent = state.plugins.length
      ? `${core.length} tính năng mặc định trên robot · ${optionalInstalled.length}/${optional.length} plugin tuỳ chọn đã cài · đang bật ${enabled.length}`
      : "";
  }

  const filtered = state.plugins.filter((p) => {
    const q = state.query.trim().toLowerCase();
    const hit = !q || `${p.name} ${p.plugin_id} ${p.description || ""} ${p.category || ""}`.toLowerCase().includes(q);
    const cat = state.category === "all" || (p.category || "Khác") === state.category;
    return hit && cat;
  });

  listEl.replaceChildren();
  if (!currentUuid()) {
    listEl.innerHTML = "<li class='muted'>Chọn một robot ở trên để xem và quản lý plugin.</li>";
    return;
  }
  if (!filtered.length) {
    listEl.innerHTML = "<li class='muted'>Không có plugin nào khớp bộ lọc. Xoá từ khoá tìm kiếm hoặc đổi danh mục.</li>";
    return;
  }
  const groups = [
    {
      id: "core",
      title: "✨ Tính năng mặc định trên robot",
      note: "Đã có sẵn khi xuất xưởng — chỉ bật/tắt và cấu hình, không cần cài và không gỡ được.",
      items: filtered.filter(isCore),
    },
    {
      id: "plugin",
      title: "🧩 Plugin tuỳ chọn",
      note: "Chỉ cài khi cần. Camera canh nhà thuộc Điều khiển nhà thông minh.",
      items: filtered.filter((p) => !isCore(p)),
    },
  ];
  for (const group of groups) {
    if (!group.items.length) continue;
    const head = document.createElement("li");
    head.className = "plugin-group-head";
    head.innerHTML =
      `<span class="plugin-group-title">${esc(group.title)}</span>` +
      `<span class="plugin-group-note">${esc(group.note)}</span>`;
    listEl.appendChild(head);
    for (const plugin of group.items) listEl.appendChild(renderCard(plugin));
  }
}

function fillCategories() {
  const sel = document.getElementById("plugin-category");
  if (!sel) return;
  const cats = [...new Set(state.plugins.map((p) => p.category || "Khác"))];
  const current = sel.value || "all";
  sel.replaceChildren();
  const all = document.createElement("option");
  all.value = "all"; all.textContent = "Tất cả danh mục";
  sel.appendChild(all);
  for (const c of cats) {
    const o = document.createElement("option");
    o.value = c; o.textContent = c;
    sel.appendChild(o);
  }
  sel.value = cats.includes(current) ? current : "all";
  state.category = sel.value;
}

export async function loadPlugins() {
  const uuid = currentUuid();
  if (!uuid) {
    state.plugins = [];
    renderPlugins();
    return;
  }
  if (deviceState.demo) {
    state.demo = true;
    state.plugins = demoCatalogMerged(uuid);
    fillCategories();
    renderPlugins();
    return;
  }
  try {
    state.demo = false;
    const data = await listDevicePlugins(uuid);
    state.plugins = data.plugins || [];
    fillCategories();
    renderPlugins();
  } catch {
    state.demo = true;
    state.plugins = demoCatalogMerged(uuid);
    fillCategories();
    renderPlugins();
  }
}

async function doInstall(plugin) {
  const uuid = currentUuid();
  if (state.demo || deviceState.demo) {
    saveDemoState(uuid, plugin.plugin_id, {
      enabled: true,
      version_installed: plugin.version,
      config: plugin.config || {},
    });
    await loadPlugins();
    setResult(`Demo: đã cài & bật “${plugin.name}” trên ${uuid} (lưu localStorage).`);
    return;
  }
  try {
    await installPlugin(uuid, plugin.plugin_id, { enabled: true, config: plugin.config || {} });
    await loadPlugins();
    setResult(`Đã cài “${plugin.name}” — robot sẽ bật ở lần đồng bộ heartbeat kế tiếp.`);
  } catch (err) {
    setResult(errorMessage(err, "Cài plugin thất bại — Hub chưa chạy?"));
  }
}

async function doToggle(plugin, enabled) {
  const uuid = currentUuid();
  if (state.demo || deviceState.demo) {
    saveDemoState(uuid, plugin.plugin_id, { enabled });
    await loadPlugins();
    setResult(`Demo: ${enabled ? "đã bật" : "đã tắt"} “${plugin.name}”.`);
    return;
  }
  try {
    await togglePlugin(uuid, plugin.plugin_id, { enabled });
    await loadPlugins();
    setResult(`Đã ${enabled ? "bật" : "tắt"} “${plugin.name}” trên robot.`);
  } catch (err) {
    setResult(errorMessage(err, "Bật/tắt plugin thất bại — Hub chưa chạy?"));
  }
}

async function doUninstall(plugin) {
  const uuid = currentUuid();
  if (isCore(plugin)) {
    setResult(`“${plugin.name}” là tính năng mặc định trên robot — chỉ tắt được, không gỡ được.`);
    return;
  }
  const deps = dependentsOf(plugin.plugin_id);
  if (deps.length) {
    setResult(`Chưa gỡ được “${plugin.name}”: đang có ${deps.map((d) => d.name).join(", ")} cần plugin này. Gỡ “${deps[0].name}” trước nhé.`);
    return;
  }
  if (!window.confirm(`Gỡ plugin “${plugin.name}” khỏi robot này? Cấu hình của plugin sẽ bị xoá.`)) return;
  if (state.demo || deviceState.demo) {
    saveDemoState(uuid, plugin.plugin_id, null);
    await loadPlugins();
    setResult(`Demo: đã gỡ “${plugin.name}” khỏi robot.`);
    return;
  }
  try {
    await uninstallPlugin(uuid, plugin.plugin_id);
    await loadPlugins();
    setResult(`Đã gỡ “${plugin.name}” khỏi robot.`);
  } catch (err) {
    setResult(errorMessage(err, "Gỡ plugin thất bại — Hub chưa chạy?"));
  }
}

async function doSaveConfig(plugin, card) {
  const config = {};
  card.querySelectorAll("[data-setting-key]").forEach((input) => {
    const key = input.dataset.settingKey;
    config[key] = input.type === "number" ? Number(input.value) : input.value;
  });
  const uuid = currentUuid();
  if (state.demo || deviceState.demo) {
    saveDemoState(uuid, plugin.plugin_id, { config });
    await loadPlugins();
    setResult(`Demo: đã lưu cấu hình “${plugin.name}”.`);
    return;
  }
  try {
    await configurePlugin(uuid, plugin.plugin_id, { config });
    await loadPlugins();
    setResult(`Đã lưu cấu hình “${plugin.name}”.`);
  } catch (err) {
    setResult(errorMessage(err, "Lưu cấu hình thất bại — Hub chưa chạy?"));
  }
}

export function bindPlugins() {
  const listEl = document.getElementById("plugin-list");
  if (listEl) {
    listEl.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-action]");
      if (!btn || btn.type === "checkbox") return;
      const plugin = state.plugins.find((p) => p.plugin_id === btn.dataset.plugin);
      if (!plugin) return;
      if (btn.dataset.action === "install") doInstall(plugin);
      if (btn.dataset.action === "uninstall") doUninstall(plugin);
      if (btn.dataset.action === "save-config") {
        doSaveConfig(plugin, btn.closest(".plugin-card"));
      }
    });
    listEl.addEventListener("change", (event) => {
      const input = event.target.closest('[data-action="toggle"]');
      if (!input) return;
      const plugin = state.plugins.find((p) => p.plugin_id === input.dataset.plugin);
      if (plugin) doToggle(plugin, input.checked);
    });
  }

  const search = document.getElementById("plugin-search");
  if (search) search.addEventListener("input", () => { state.query = search.value; renderPlugins(); });

  const category = document.getElementById("plugin-category");
  if (category) category.addEventListener("change", () => { state.category = category.value; renderPlugins(); });

  const refresh = document.getElementById("plugin-refresh");
  if (refresh) refresh.addEventListener("click", loadPlugins);
}
