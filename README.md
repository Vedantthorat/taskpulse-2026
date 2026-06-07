# ⚡ TaskPulse — Gamified Daily Study Manager

A fully offline, client-side task manager that turns daily study routines into a gamified experience with points, streaks, ranks, and a 3D visualiser.

> **No backend, no servers, no sign-up required.** Everything stays on your device.

---

## ✨ Features

- **12 Prebuilt Daily Subjects** — Coding, CN, OS, DBMS, OOps, Python, AI, ML, DS, Communication, Aptitude, Interview Prep
- **Auto-generated Daily Tasks** — each subject gets a fresh task every day; nothing to configure
- **Complete / Uncomplete Toggle** — click a completed task to revert it and remove its points
- **Points & Streaks Engine** — earn points by completing tasks; lose streak when you miss a day
- **Rank Progression** — climb from Beginner → Scholar → Expert → Master → Grandmaster based on total points
- **Time-of-day Bonus** — completing tasks in the morning/afternoon/evening gives different multipliers
- **Login / Register** — simple email+password auth with SHA-256 hashing (localStorage only)
- **Light / Dark Mode** — persist your theme preference
- **Quote Banner** — random motivational quote with Unsplash image on every refresh
- **Voice Commands** — say "Add task..." or "Complete..." via the microphone button
- **3D Visualiser** — flying-task scene powered by Three.js (lazy-loaded)
- **Charts & Dashboard** — daily stats, streak calendar, category breakdown via Recharts
- **Fully Offline** — built as a PWA with service worker; works without internet after first load

---

## 🧱 Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | React 18 + Vite 5 |
| **Language** | JavaScript (JSX) |
| **State** | React Context + useReducer |
| **Storage** | IndexedDB (via `idb`) + localStorage |
| **Animations** | Framer Motion, GSAP |
| **3D Graphics** | Three.js, @react-three/fiber, @react-three/drei |
| **Charts** | Recharts |
| **Icons** | Lucide React |
| **Dates** | date-fns |
| **Voice** | Web Speech API (SpeechRecognition) |
| **Offline / PWA** | vite-plugin-pwa (Workbox `generateSW`) |
| **Password Hashing** | Web Crypto API (SHA-256) |
| **Font** | Space Grotesk (Google Fonts, degrades gracefully offline) |

---

## 📂 Project Structure

```
taskpulse/
├── index.html
├── vite.config.js          # PWA + React config
├── package.json
├── .gitignore
├── public/favicon.svg
└── src/
    ├── main.jsx             # Entry point, ErrorBoundary wrapper
    ├── App.jsx              # Root component, routing
    ├── AppContext.jsx       # (legacy, kept for reference)
    ├── store/
    │   ├── AppContext.jsx   # Central state (tasks, auth, theme, points)
    │   └── db.js            # IndexedDB ops + daily task seeding
    ├── components/
    │   ├── AuthModal.jsx        # Login / Register UI
    │   ├── ErrorBoundary.jsx    # React crash boundary
    │   ├── QuoteBanner.jsx      # Motivational quote + Unsplash image
    │   ├── Dashboard/Dashboard.jsx
    │   ├── Leaderboard/Leaderboard.jsx
    │   ├── TaskBoard/
    │   │   ├── TaskBoard.jsx
    │   │   ├── TaskCard.jsx
    │   │   └── AddTaskModal.jsx
    │   ├── Notifications/
    │   │   ├── PointsExplosion.jsx
    │   │   └── ToastContainer.jsx
    │   ├── Voice/
    │   │   ├── voice.js
    │   │   └── VoiceButton.jsx
    │   └── UI/
    │       └── PointsExplosion.jsx
    ├── 3d/
    │   └── Scene3D.jsx      # Three.js flying-task scene
    ├── engine/
    │   ├── scoring.js       # Points calculator, rank tiers, time bonuses
    │   ├── streak.js        # Streak calculation, calendar, penalty logic
    │   └── scheduler.js     # Alarm / reminder timers
    ├── styles/
    │   └── globals.css      # CSS variables for dark/light themes + animations
    └── hooks/
```

---

## 🚀 Getting Started

```bash
# Install dependencies
npm install

# Start dev server (default: http://localhost:3000)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Offline Use (after first build)

```bash
npm run build
npx serve dist
```

The service worker precaches all assets and caches Unsplash images via `NetworkFirst`. Once loaded, the app works without internet.

---

## 🔐 Auth Security

- Passwords are **SHA-256 hashed** via the Web Crypto API before storage.
- Plaintext passwords from previous sessions are automatically re-hashed on next login.
- All user data (accounts, tasks, points) stays in **localStorage + IndexedDB** on your device.
- **No data is ever sent to any server.**

---

## 🧠 Daily Task Subjects

| Subject | Category Tag |
|---|---|
| Coding | `coding` |
| Computer Networks | `CN` |
| Operating Systems | `OS` |
| Database Management Systems | `DBMS` |
| Object-Oriented Programming | `OOps` |
| Python | `Python` |
| Artificial Intelligence | `AI` |
| Machine Learning | `ML` |
| Data Science | `DS` |
| Communication | `Communication` |
| Aptitude | `Aptitude` |
| Interview Preparation | `interview prep` |

Each subject gets one auto-generated mandatory task per day. You can also add custom tasks via the ➕ button.

---

## 🏆 Rank Tiers

| Rank | Min Points |
|---|---|
| Beginner | 0 |
| Scholar | 500 |
| Expert | 1500 |
| Master | 3500 |
| Grandmaster | 7000 |

---

## 📜 License

MIT — free to use, modify, and share.
