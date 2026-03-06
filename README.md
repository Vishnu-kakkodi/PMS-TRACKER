# Staff Panel

A React-based staff monitoring panel with real-time activity tracking.

## Setup

```bash
npm install
npm start
```

## Features

- **Staff Login** via Staff ID (demo IDs: STF001–STF005)
- **Welcome popup** (blocking) shown on login with employee info & login time
- **Floating draggable work timer** with pause/resume controls
- **Keyboard idle monitoring** — alerts after 60 seconds of no keyboard activity
- **Warning system** — 3 idle warnings trigger a mandatory reason submission form
- **Tab switch detection** — notifies when switching tabs while session is active
- **Auto-logout on tab close** — session data is saved automatically
- **Session summary** shown after logout with total work time and idle stats
- **Minimizable tracker** — minimizes to a pill but never fully closeable while active

## Project Structure

```
src/
  components/
    LoginPage.jsx       — Staff ID login screen
    WorkTracker.jsx     — Floating draggable timer popup
    Dashboard.jsx       — Main panel after login
    SessionSummary.jsx  — Post-logout session recap
  hooks/
    useTimer.js         — Pause/resume timer logic
    useKeyboardMonitor.js — 60s idle detection
    useTabVisibility.js — Tab switch & beforeunload detection
  data/
    staffData.js        — Mock staff DB + session storage helpers
```

## Design

- **Theme**: Dark industrial / cyberpunk monitoring terminal
- **Fonts**: JetBrains Mono + Syne + DM Sans
- **Color**: Cyan (#22d3ee) on deep navy (#0a0f1e)
- **Built with**: React 18 + Tailwind CSS
