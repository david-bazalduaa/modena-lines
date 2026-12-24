# Modena Lines

Interactive chess opening repertoire trainer built with Vite, Chessground, chess.js, and Firebase. Practice **56 opening repertoires** organized into **215 chapters** and **1,953 practical and punishment lines** with move-by-move coaching, a live evaluation bar, sound feedback, and cross-device progress sync.

[![Deploy to GitHub Pages](https://github.com/david-bazalduaa/modena-lines/actions/workflows/deploy.yml/badge.svg)](https://github.com/david-bazalduaa/modena-lines/actions/workflows/deploy.yml)
[![Live App](https://img.shields.io/badge/Live-david--bazalduaa.github.io%2Fmodena--lines-2ea44f?style=flat&logo=github)](https://david-bazalduaa.github.io/modena-lines/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

---

## Features

- **56 Openings, 215 Chapters, 1,953 Lines**
  - **34 White Openings** (130 chapters, 1,039 lines) and **22 Black Defenses** (85 chapters, 914 lines), focused on practical lines and opponent mistake punishments rather than dry 20-move theory.
- **4 Training Modes**
  - **Study**: Guided walkthrough with move-by-move explanations, hints, and full board replay controls.
  - **Recall**: Active recall practice on lines you have already studied.
  - **Sharpen**: Non-repeating round-robin blind streak test across mastered lines, with per-repertoire best streaks.
  - **Spar**: Full-module survival streak unlocked after reaching 100% completion in a chapter or opening.
- **Concrete Coaching & Line Summary**
  - Every move and completed line explains the specific squares, pieces, threats, and tactical ideas on the board.
  - A summary modal appears at the end of each line with the final evaluation, accuracy, and takeaway before advancing.
- **Live Evaluation Bar & Sound Effects**
  - Animated evaluation bar (vertical beside the board on desktop, horizontal above the board on mobile) backed by cached evaluations and cloud eval fallback.
  - Local audio feedback for standard moves, captures, checks, castling, mistakes, and completed lines.
- **3-Level Responsive Navigation**
  - Main catalog with White/Black toggle and live search -> chapter hub with category filters and mini-board previews -> focused study board optimized for both desktop and mobile/PWA.
- **Cloud Sync & Offline Guest Mode**
  - Uses Firebase Auth (Google and Email/Password) + Firestore to sync mastery, accuracy, and streaks across devices, with automatic fallback to `localStorage` when signed out.

---

## Opening Catalog

### White Openings (34 Repertoires, 1,039 Lines)
The Italian Game (90), Ruy Lopez (87), English Opening (77), Queen's Gambit (68), Bishop's Opening (59), Fried Liver Attack (51), Danish Gambit (47), London System (46), Scotch Game (41), Spanish Four Knights (40), King's Gambit (36), Ponziani Opening (35), Vienna Game (32), Counter the Scandinavian (26), Göring Gambit (25), Vienna Gambit (24), Scotch Gambit (22), Smith-Morra Gambit (22), 1. d4 Repertoire (21), Grand Prix Attack (20), Center Game (19), Evans Gambit (19), Jobava London (18), Réti Opening (18), Alapin Sicilian (16), Trompowsky Attack (15), Counter the Caro-Kann (12), Alien Gambit (11), Halloween Gambit (10), Nimzo-Larsen Attack (9), Catalan Opening (6), Counter the French (6), Moscow Variation (6), Zukertort Opening (5).

### Black Defenses (22 Repertoires, 914 Lines)
Sicilian Defense (178), Caro-Kann Defense (94), Traxler Counterattack (60), French Defense (57), Scandinavian Defense (57), Stafford Gambit (52), Petroff Defense (49), 1. e4 e5 Repertoire (45), King's Indian Defense (41), Rousseau Gambit (37), Albin Countergambit (36), Alekhine Defense (35), Pirc Defense (35), Counter the Vienna (30), Queen's Gambit Accepted (29), Budapest Gambit (23), Queen's Gambit Declined (22), Grünfeld Defense (10), Tarrasch Defense (8), Benoni Defense (6), Counter the London (5), Englund Gambit (5).

---

## Tech Stack

- **Frontend:** Vanilla ES Modules, HTML5, CSS3 (light neumorphic design system)
- **Board & Rules:** [Chessground](https://github.com/lichess-org/chessground) + [chess.js](https://github.com/jhlywa/chess.js)
- **Auth & Storage:** Firebase Auth & Firestore + LocalStorage fallback
- **Build & Hosting:** Vite 6, GitHub Actions, GitHub Pages

---

## Project Structure

```text
modena-lines/
├── .github/workflows/deploy.yml   # GitHub Pages build & deploy workflow
├── public/                        # PWA manifest, icons, and chess sound assets
├── scripts/                       # Automated test and validation suites
├── src/
│   ├── config/                    # Firebase config and trainer settings
│   ├── data/
│   │   ├── courses.js             # Course and chapter registry with lazy module loaders
│   │   └── lines/                 # Opening line modules (1,953 lines total)
│   ├── engine/
│   │   ├── board-renderer.js      # Chessground wrapper and mini-board previews
│   │   ├── chess-logic.js         # Move validation and FEN helpers
│   │   ├── drill-controller.js    # Non-repeating Sharpen/Spar deck controller
│   │   ├── eval-service.js        # Position evaluation lookup and win-probability mapping
│   │   ├── game-loop.js           # Turn handshake and pacing controller
│   │   ├── learn-controller.js    # Study/Recall queue progression
│   │   └── sound-manager.js       # Audio playback with autoplay unlock
│   ├── services/                  # Firebase initialization and auth wrapper
│   ├── storage/                   # Firestore + LocalStorage repository and state reconciliation
│   ├── ui/                        # Dashboard, chapter hub, trainer, eval bar, and modals
│   └── main.js                    # App entry point and 3-level view router
├── styles/                        # Variables, layout, components, and board stylesheets
├── index.html
├── package.json
└── vite.config.js
```

---

## Local Setup

Requires Node.js 18+ and npm 9+.

```bash
git clone https://github.com/david-bazalduaa/modena-lines.git
cd modena-lines
npm install
```

Optional: copy `.env.example` to `.env` and add your Firebase keys to enable cloud sync. Without `.env`, the app runs in local guest mode automatically.

```bash
npm run dev      # Start dev server at http://localhost:3000
npm run build    # Build production bundle into dist/
npm run preview  # Preview the production build locally
```

---

## Running Tests

```bash
node scripts/test-mobile-training-layout.js
node scripts/test-drill-deck-shuffle.js
node scripts/test-cloud-sync-reconciliation.js
node scripts/test-learn-queue-controller.js
```

---

## Deployment

Pushing to `main` automatically builds and deploys to GitHub Pages via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). You can also deploy manually with `npm run deploy`.

---

## License

[MIT](LICENSE)
