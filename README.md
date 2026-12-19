# Abhishek's Dev & AI OS

An ultra-minimal, distraction-free study workspace built with **React (Vite)**, **Tailwind CSS v4**, **Lucide React**, and **canvas-confetti** for **Abhishek Mishra** (*"Becoming a Full Stack (MERN) AI Engineer"*). Zero backend required—everything persists in `localStorage` with full JSON backup & restore.

![React](https://img.shields.io/badge/React-18-06b6d4)
![Vite](https://img.shields.io/badge/Vite-6-646cff)
![Deploy](https://img.shields.io/badge/Deploy-Vercel-000000)

---

## Features

- **Clean 2-Column Study Workspace**
  - Slim single-row **Top Bar** with avatar (upload/replace photo, `AM` fallback), **Study Stopwatch** (`Start / Pause / Reset / Log`) + live **Today Studied** total, live clock & date (`IBM Plex Mono`), clickable **Streak / Activity** pill, dark/light toggle, and Export/Import JSON.
  - Fixed **`260px` Sidebar** (collapsible drawer on mobile) with `Full Stack AI` | `DSA Mastery` track switcher and compact phase counts (`Web & JS · 2/6`, `Frontend · 0/5`, `Backend & DB · 0/7`, etc.).
  - Main panel with **`Today's Top 3`** daily goals, **`Resume: [Last Active Topic] →`** shortcut, clean **single-line topic rows** (secondary actions shown on hover), and **`+ Add Topic`**.
- **3-Tab Right-Side Topic Drawer**
  1. **Overview & Notes:** Target days & live deadline countdown, status toggle (`Todo`, `In Progress`, `Done` with confetti + spaced repetition `+3 / +7 / +21 days`), auto-saving notes, resource links, and **Copy AI Prompt**.
  2. **YouTube Study Player:** Paste any video, Shorts, live stream, or playlist link (`youtube-nocookie.com/embed/...`), bookmark timestamps, and watch in a responsive **16:9 player side-by-side with Notes** (plus **Open on YouTube** fallback).
  3. **Code Snippet / Problem Log:** Monospace code snippet editor with one-click copy; for DSA topics, log problems with title, link, difficulty (`Easy / Medium / Hard`), time taken, approach note, and **Re-solve** toggle.
- **Activity Heatmap Modal**
  - 12w / 6m heatmap powered by completed topics, spaced repetition revisions, and logged **Stopwatch** sessions, plus today's due revisions queue.
- **Local-First Persistence (`abhishek_dev_ai_os_v2`)**
  - Automatically migrates existing `abhishek_dev_ai_os_v1` data if present.
  - Full **Export JSON / Import JSON** backup & restore with schema validation.

---

## Local Development

```bash
npm install
npm run dev
```

On Windows PowerShell (if `npm.ps1` is blocked):

```powershell
npm.cmd install
npm.cmd run dev
```

---

## Deploy on Vercel

Configured via `vercel.json` (`framework: vite`, `outputDirectory: dist`, SPA rewrite, security headers). Push to `main` to deploy automatically.
