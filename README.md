# Abhishek's Dev & AI OS

A local-first developer learning workspace built with **React (Vite)**, **Tailwind CSS v4**, **Lucide React**, and **canvas-confetti** to track mastery across **Full Stack (MERN) AI Engineering** and **DSA**—with zero backend required.

![License](https://img.shields.io/badge/license-MIT-10b981)
![React](https://img.shields.io/badge/React-18-06b6d4)
![Vite](https://img.shields.io/badge/Vite-6-646cff)
![Deploy](https://img.shields.io/badge/Deploy-Vercel-000000)

---

## Features

- **Dual-Track Granular Roadmap (58 Pre-Populated Topics)**
  - **Full Stack (MERN) AI Engineer** — 5 phases, 27 topics (Web & JS → React & Next.js → Backend, DB & System Design → AI & LLM Engineering → AI Agents & Deployment).
  - **DSA Mastery** — 8 phases, 31 topics (Complexity & Maths → Arrays & Strings → Searching & Sorting → Linked List/Stack/Queue → Trees/BST/Tries → Heaps/Greedy/Backtracking → Graphs → Dynamic Programming).
  - Full support for **adding, editing, and deleting** custom topics.
- **Active Target & Countdown Tracker**
  - Searchable dropdown or one-click focus from any topic card.
  - Configurable target days with live remaining / due-today / overdue countdowns.
  - Confetti burst on completion, automatic streak/heatmap logging, and spaced-repetition scheduling (`+3d`, `+7d`, `+21d`).
- **Embedded YouTube Study Player**
  - Paste any YouTube video, Shorts, live stream, or playlist link (`youtube-nocookie.com` privacy-enhanced embeds).
  - **Split-view theater modal** with the 16:9 player beside auto-saving **Key Notes & Takeaways**.
  - Editable **Timestamp / Revision Bookmarks**, minimize dock, and direct **Open on YouTube** fallback.
- **Per-Topic Drawer**
  - Auto-saving notes, validated resource links (Docs / YouTube / LeetCode / Article), and a one-click **Copy AI Prompt** button.
  - **DSA-only Problem Log** with title, platform link, difficulty, time taken, approach notes, and **Re-solve later** star filtering.
- **Consistency & Deep Work Utilities**
  - **12w / 6m** GitHub-style activity heatmap with live streak tracking.
  - **Today's Revisions** queue for due/overdue spaced repetition checkpoints.
  - Floating **Focus Timer** (`25m Focus`, `50m Deep`, `5m Break`) with optional Web Audio completion chime.
- **Local-First Data Safety**
  - Persists automatically in `localStorage` under a single versioned key (`abhishek_dev_ai_os_v1`).
  - Full **Export JSON / Import JSON** backup & restore with schema validation and a guarded **Reset** confirmation modal.
- **Refined Dark / Light Theme**
  - Calm carbon dark mode default (`#09090B` canvas, `#111114` surfaces, hairline borders) inspired by Linear, Raycast, and Vercel, plus a soft modern light mode.
  - Profile avatar upload/replace/remove (compressed Base64 persisted locally) with initials fallback and editable social links.

---

## Tech Stack

- **React 18** + **Vite 6**
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **Lucide React**
- **canvas-confetti**
- Typography: **Space Grotesk**, **Inter**, **IBM Plex Mono**

---

## Local Development

```bash
git clone https://github.com/abhishekmishr07/Abhishek.dev.git
cd Abhishek.dev
npm install
npm run dev
```

On Windows PowerShell (if `npm.ps1` is blocked by execution policy), use:

```powershell
npm.cmd install
npm.cmd run dev
```

### Production Build

```bash
npm run build
npm run preview
```

---

## Deploy on Vercel

This repository includes a ready-to-use `vercel.json` configuration (`framework: vite`, `outputDirectory: dist`, SPA fallback rewrite, and security headers).

1. Sign in to [Vercel](https://vercel.com/) and click **Add New… → Project**.
2. Import **`abhishekmishr07/Abhishek.dev`**.
3. Keep the detected defaults (`Vite`, build command `npm run build`, output directory `dist`).
4. Click **Deploy** — your site will be live in under a minute.

*(Zero environment variables required.)*

---

## Project Structure

```text
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── ActiveFocusCard.jsx
│   │   ├── ConfirmModal.jsx
│   │   ├── Header.jsx
│   │   ├── Heatmap.jsx
│   │   ├── PhaseStepper.jsx
│   │   ├── PomodoroWidget.jsx
│   │   ├── RevisionsAlert.jsx
│   │   ├── StatsBar.jsx
│   │   ├── Toast.jsx
│   │   ├── TopicCard.jsx
│   │   ├── TopicDrawer.jsx
│   │   ├── TopicModal.jsx
│   │   └── YouTubePlayerModal.jsx
│   ├── data/
│   │   └── initialRoadmap.js
│   ├── utils/
│   │   ├── dateUtils.js
│   │   ├── sound.js
│   │   ├── storage.js
│   │   └── youtube.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
├── vercel.json
└── vite.config.js
```

---

Built by **Abhishek Mishra** — [GitHub](https://github.com/abhishekmishr07)
