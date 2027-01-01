# system-rules

**Single source of truth** cho toàn bộ `ESP32-modules`: shared rules, style, kiến trúc, contract liên repo và **backlog từng con** để mọi repo con biết mình còn phải làm gì, không missed.

> Không giữ bản copy riêng trong từng repo. Mỗi repo consume repo này qua git submodule tại `.cursor/shared-skills`.

## Bản đồ repo (chuẩn hiện tại)

| Repo | Visibility | Vai trò | Rule áp dụng |
|---|---|---|---|
| `documents` | public | Docs, dashboard, task 00–11, gate/SOP (rename từ `project-plan`) | `rules/ui-design.mdc`, `rules/language.mdc` |
| `esp32-firmware` | private | ESP-IDF: Wi-Fi/SoftAP, identity NVS, motion, pin/RTC, OTA client | `rules/esp32-firmware-structure.mdc` |
| `cloud-hub` | private | FastAPI lõi: DeepSeek, STT/TTS, face, memory, devices DB, command queue, plugin manager | `rules/cloud-hub-structure.mdc` |
| `plugin-bot` | public | PWA React + Vite + TS + Three.js (rename từ `iot-bot-web`) | `rules/plugin-bot-structure.mdc`, `rules/ui-design.mdc` |
| `firmware-ota-uuid` | public | Service OTA theo UUID tách riêng (`server/`, `client/esp32/`) | `rules/cloud-hub-structure.mdc` |
| `system-rules` | private | Repo này: rules + skills + backlog | — |
| `admin-dashboard` | private | Admin dashboard nội bộ | `rules/ui-design.mdc` |

**Quy tắc tên:** `project-plan → documents`, `iot-bot-web → plugin-bot`; `cloud-hub` vẫn là backend lõi, **không** thay bằng `firmware-ota-uuid` (service OTA tách ra từ `cloud-hub`).

## Nội dung

| Path | Applies to | Purpose |
|---|---|---|
| `rules/ui-design.mdc` | All UI projects | Liquid Glass tokens, `.card-head`, Lucide SVG icons (no emoji chrome), VI/EN toggle, mobile verification |
| `rules/language.mdc` | All repos | Reply in the user's language (VI/EN), never force Chinese |
| `rules/plugin-bot-structure.mdc` | `plugin-bot/**/*.{ts,tsx,css,html}` | React + Vite + TS structure, i18n, service worker, Wi-Fi setup feature |
| `rules/cloud-hub-structure.mdc` | `cloud-hub/**/*.py`, `firmware-ota-uuid/server/**/*.py` | FastAPI domain layout, layering, Ruff style, security |
| `rules/esp32-firmware-structure.mdc` | `esp32-firmware/**/*.{c,h,txt,md}` | ESP-IDF components, Kconfig, Espressif style, NVS token security |
| `skills/baseline-ui-dashboard/SKILL.md` | Dashboard / docs UI | Quiet editorial baseline-ui skill |
| `backlog/*.md` | Từng repo con | Việc còn nợ, gate, thứ tự ưu tiên — đọc trước khi code |

## Dùng trong repo bất kỳ

```bash
git submodule add https://github.com/ESP32-modules/system-rules.git .cursor/shared-skills
git submodule update --init --recursive
```

Link rules vào `.cursor/rules/` và skills vào `.cursor/skills/`:

```powershell
# Windows (hard link, không cần admin)
foreach ($r in @("ui-design.mdc","language.mdc","plugin-bot-structure.mdc","cloud-hub-structure.mdc","esp32-firmware-structure.mdc")) {
  New-Item -ItemType HardLink -Path ".cursor\rules\$r" -Target ".cursor\shared-skills\rules\$r" -Force
}
New-Item -ItemType HardLink -Path ".cursor\skills\baseline-ui-dashboard\SKILL.md" -Target ".cursor\shared-skills\skills\baseline-ui-dashboard\SKILL.md" -Force
```

```bash
# macOS / Linux
ln -s ../shared-skills/rules/ui-design.mdc .cursor/rules/ui-design.mdc
ln -s ../shared-skills/rules/language.mdc .cursor/rules/language.mdc
ln -s ../shared-skills/rules/plugin-bot-structure.mdc .cursor/rules/plugin-bot-structure.mdc
ln -s ../shared-skills/rules/cloud-hub-structure.mdc .cursor/rules/cloud-hub-structure.mdc
ln -s ../shared-skills/rules/esp32-firmware-structure.mdc .cursor/rules/esp32-firmware-structure.mdc
ln -s ../shared-skills/skills/baseline-ui-dashboard/SKILL.md .cursor/skills/baseline-ui-dashboard/SKILL.md
```

Dùng `globs` trong frontmatter `.mdc` để scope rule theo repo. Mọi repo con đọc `backlog/<repo>.md` trước khi nhận việc.

## Cập nhật everywhere

Sửa ở repo này → commit/push → ở mỗi repo consuming:

```bash
git submodule update --remote .cursor/shared-skills
```

Hard link / symlink tự lấy nội dung mới.
