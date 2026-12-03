<div align="center">

# 🐦 SKYFURY

**Fly high. Survive longer.**

A fast, polished Flappy-style arcade game for the browser — built with React, Vite, Tailwind CSS and HTML5 Canvas.

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Canvas](https://img.shields.io/badge/HTML5-Canvas-E34F26?logo=html5&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-ready-5A0FC8)

[**▶ Play Live**](#) · [Report a Bug](../../issues) · [Request a Feature](../../issues)

</div>

---

## 📸 Screenshots

<!-- Apne screenshots yahan daalo: docs/ folder me rakh kar link karo -->

|          Home          |            Gameplay            |            Game Over            |
| :--------------------: | :----------------------------: | :-----------------------------: |
| ![Home](docs/home.png) | ![Gameplay](docs/gameplay.png) | ![Game Over](docs/gameover.png) |

---

## ✨ Features

- 🎮 **Custom canvas game engine** — smooth physics, pipe generation, collision detection and parallax backgrounds
- 🐦 **3 birds** with different lives — Classic (1), Premium (2), Legendary (3). Same physics, so it's always fair
- 🌅 **3 worlds** — Morning Sky, Midnight Realm and Evening Glow, each with its own sky, pipes and mood
- 🪙 **Coins & shop** — collect coins while flying, spend them to unlock new birds and worlds
- 🏆 **Best score** tracking with a premium Game Over screen (stars, new-record celebration)
- 🔒 **Tamper-resistant saves** — progress is obfuscated and signed, so casual edits in DevTools don't work
- 🔊 **Sound & music** with master volume control
- 📱 **Mobile first** — tap, click or press `Space` to flap; layout capped at 500px for a proper game feel
- ⚡ **PWA** — installable and works offline

---

## 🛠️ Tech Stack

|                    |                                               |
| ------------------ | --------------------------------------------- |
| **UI**             | React 18                                      |
| **Build tool**     | Vite                                          |
| **Styling**        | Tailwind CSS                                  |
| **Game rendering** | HTML5 Canvas (custom engine, no game library) |
| **Audio**          | Web Audio / HTMLAudio                         |
| **Storage**        | localStorage (signed)                         |
| **Offline**        | Service Worker (PWA)                          |

---

## 🚀 Getting Started

```bash
# 1. Clone
git clone https://github.com/ravsahebdev/SKYFURY.git
cd SKYFURY

# 2. Install
npm install

# 3. Run dev server
npm run dev

# 4. Production build
npm run build
npm run preview
```

Open the URL shown in the terminal (usually `http://localhost:5173`).

---

## 🎮 How to Play

| Action            | Control                               |
| ----------------- | ------------------------------------- |
| Flap              | Tap screen · Click · `Space`          |
| Pause             | Pause button (top right)              |
| Retry (Game Over) | `Space` / `Enter` or the Retry button |

Fly through the gaps between pipes, grab coins on the way and don't run out of lives. Each pipe you pass is one point.

---

## 📁 Project Structure

```
src/
├── components/
│   ├── screens/        # Home, Gameplay, Bird/World select, Settings, Game Over
│   └── ui/             # Shared UI (CoinPill, ScreenContainer, ...)
├── engine/
│   └── gameEngine.js   # Game loop, physics, collisions, scoring, coins, lives
├── systems/
│   ├── environment.js  # Parallax layers, sky, ground for each world
│   └── audioManager.js # Music & sound effects
├── store/
│   └── persistence.js  # Signed localStorage: coins, best score, unlocks, settings
├── config/
│   └── gameConfig.js   # Birds, worlds, prices, physics values
├── utils/
│   └── assetRegistry.js# Image loading with placeholders
├── pwa/
│   └── registerSW.js   # Service worker registration
└── App.jsx             # Screen navigation & global state
```

---

## ⚙️ Configuration

Most game values live in [`src/config/gameConfig.js`](src/config/gameConfig.js): bird lives and prices, world prices, physics and coin settings.

> **Testing mode:** `testing.enabled` gives free coins for development. Keep it `false` in production.

---

## 🗺️ Roadmap

- [ ] Leaderboard
- [ ] More birds and worlds
- [ ] Power-ups (shield, magnet)
- [ ] Daily rewards

---

## 🤝 Contributing

Ideas and pull requests are welcome.

1. Fork the repo
2. Create a branch: `git checkout -b feature/my-feature`
3. Commit: `git commit -m "Add my feature"`
4. Push and open a Pull Request

---

## 👤 Author

**Ravsaheb Ashok Vagre** — [@ravsahebdev](https://github.com/ravsahebdev)

If you like the game, give it a ⭐ — it really helps!

---

<div align="center">Made with ❤️ using React, Vite, Tailwind & Canvas</div>
