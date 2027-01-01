# plugin-bot

Companion PWA for the ESP32 voice-controlled robot. This app is for **reviewing and managing** your single bot — status, battery, firmware updates, Wi-Fi connection, and skills. Everything else is done by talking to the bot itself.

Live app: https://esp32-modules.github.io/plugin-bot/

## Features

- **Bé cưng (Pet)** — interactive Three.js 3D bot with mood expressions, autonomous game-like locomotion (walks left/right, stands up / sits down, animated feet), free X/Y orbit drag with locked angle, tap-to-talk with randomized lines, conversation hints (including **play a song** from the bot's music library), voice picker, speaking-speed control, and microphone toggle for direct voice chat.
- **Sức khỏe (Health)** — battery level, microSD storage, one-tap firmware update status, "Find & connect" discovery, and Add to Home Screen shortcut.
- **Kỹ năng (Skills)** — skills overview and read-only review of bot-created schedules/devices, plus a music player listing tracks from the robot's `/sdcard/music` (with 3 built-in demo tracks from the Hub when offline).
- Four iOS 26 liquid-glass themes: `light` (soft blue), `dark`, `blum` (pink), `midnight` — shared with [documents](https://esp32-modules.github.io/documents/) via `localStorage['bot-theme']`.
- Vietnamese / English UI with language-matched TTS voices, bubble kept open until speech actually finishes, and speech replay when returning to the Pet tab.
- Offline app shell via service worker (cache version bumped on every deploy).

## First-time setup

1. Hold the button on the robot for 5 seconds to enter AP / broadcast mode.
2. Open this web app on the phone, tap **Find** (`Tìm`) to discover the bot on your home Wi-Fi and connect it.
3. Add a shortcut to your Home Screen for one-tap access later.

Firmware, Cloud Hub, and AI live in their own repositories; this repo is only the web companion:
- [`esp32-firmware`](https://github.com/ESP32-modules/esp32-firmware)
- [`cloud-hub`](https://github.com/ESP32-modules/cloud-hub)
- [`project-plan`](https://github.com/ESP32-modules/project-plan) — architecture, protocol, and OTA specification

## Firmware updates (1.0.0 → 1.0.1)

A git tag on **this web repo does not update the ESP32**. The Hub decides which robot gets which firmware, by device UUID. The full specification lives in:
- `project-plan/architectures/10-versioning-ota-uuid.md` (flow, security, per-UUID rollout)
- `project-plan/docs/14-local-storage-64gb.md` §9 (GitHub Release `version.json` manifest + SHA256)
- `project-plan/architectures/04-cloud-hub-protocol.md` (heartbeat / command protocol)

In short, to release firmware `1.0.1`:

1. Build `bot-v1.0.1.bin` (≤ 6 MiB) from `esp32-firmware`, compute SHA256, publish a GitHub Release `v1.0.1` with the `.bin` and `version.json` (`version`, `protocol_min`, `protocol_max`, `url`, `sha256`, `size_bytes`, `min_battery_percent`, `channel`).
2. Register release `1.0.1` (url + sha256) on the Hub and set `LATEST_FW_VERSION=1.0.1` — registering alone does **not** flash anything.
3. In this web app, the Health tab calls `GET /api/v1/devices/{uuid}/update-info?current_version=1.0.0`; the Hub compares versions and shows **Update now**.
4. Tapping update calls `POST /api/v1/devices/{uuid}/update` to assign `1.0.1` to **that one UUID only**; the bot receives the authenticated OTA command over the Hub channel, checks battery/size/SHA256, writes the inactive OTA slot, reboots, and marks the image valid after a ≤ 60 s health check (otherwise rolls back).

Current status: the web UI and Hub OTA endpoints are wired; `bot_ota` in `esp32-firmware` is still a stub, so end-to-end OTA flashing lands with the first real signed `.bin` release.

## Development

```bash
npm install
npm run dev      # local dev server
npm run build    # tsc --noEmit && vite build
npm run preview  # serve dist/
```

Deployed to GitHub Pages from `main`. Version tags follow semver (`v1.0.0`).

## Version

`1.0.0` — expressive 3D bot with autonomous locomotion, mood-aware speech/bubble, song playback, four themes, and mobile-responsive liquid-glass UI.
