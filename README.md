# plugin-bot

Companion PWA for the ESP32 voice-controlled robot. This app is for **reviewing and managing** your single bot — status, battery, firmware updates, Wi-Fi connection, and installed skills. Everything else is done by talking to the bot itself.

Live app: https://esp32-modules.github.io/plugin-bot/

## Features

- **Bé cưng (Pet)** — interactive 3D bot (Three.js) with mood expressions, autonomous idle motion, free X/Y orbit drag with locked angle, tap-to-talk with randomized fun lines, conversation starter hints, voice picker, and microphone toggle for direct voice chat.
- **Sức khỏe (Health)** — battery level, microSD storage, update status, "Find & connect" discovery, and Add to Home Screen shortcut.
- **Kỹ năng (Skills)** — read-only review of the bot's skills and voice-created schedules/devices, with delete where applicable.
- Four iOS 26 liquid-glass themes (`light`, `dark`, `blue`, `midnight`), shared with [documents](https://esp32-modules.github.io/documents/) via `localStorage['bot-theme']`.
- Vietnamese / English UI with language-matched TTS voices (never reads Vietnamese with an English voice).
- Offline app shell via service worker.

## First-time setup

1. Hold the button on the robot for 5 seconds to enter AP / broadcast mode.
2. In this web app, tap **Find** (`Tìm`) to discover the bot on your home Wi-Fi and connect it.
3. Add a shortcut to your Home Screen for one-tap access later.

Firmware and Hub/AI live in their own repositories; this repo is only the web companion.

## Development

```bash
npm install
npm run dev      # local dev server
npm run build    # tsc --noEmit && vite build
npm run preview  # serve dist/
```

Deployed to GitHub Pages from `main` (`gh-pages` / Pages workflow). Version tags follow semver (`v1.0.0`).

## Version

`1.0.0` — expressive 3D bot, voice selection, conversation hints, smooth free-orbit.
